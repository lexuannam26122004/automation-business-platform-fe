'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { userSelector } from '@/redux/slices/userSlice'
import { GoogleGenAI } from '@google/genai'
import { useLazySearchOrderQuery } from '@/services/UserOrderService'
import { useLazyGetUserCouponQuery } from '@/services/UserCouponService'
import { useLazySearchProductQuery } from '@/services/UserProductService'

/* ================== Types ================== */
type Message = {
    id: number
    content: string
    isUser: boolean
    timestamp: Date
}

type UIBlock = {
    orders?: { code: string; status?: string; url: string }[]
    coupons?: { code: string; label?: string; description?: string }[]
    products?: {
        id: number
        name: string
        price: number
        originalPrice?: number
        discount?: number
        imageUrl: string
        url: string
    }[]
}

/* ================== Helpers ================== */
function splitContentAndUI(raw: string): { text: string; ui?: UIBlock } {
    if (!raw) return { text: '' }
    const uiRegex = /<ui>([\s\S]*?)<\/ui>/i
    const match = raw.match(uiRegex)
    if (!match) return { text: raw }
    let ui: UIBlock | undefined
    try {
        ui = JSON.parse(match[1])
    } catch {
        ui = undefined
    }
    const text = raw.replace(uiRegex, '').trim()
    return { text, ui }
}

const mapStatus = (raw?: string) => {
    const s = (raw || '').toLowerCase().trim()
    const vnDirect = ['đang xử lý', 'đã đóng gói', 'chuẩn bị giao', 'đang giao', 'đã giao', 'đã hủy', 'hoàn trả']
    if (vnDirect.includes(s)) {
        return { label: raw!, badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' }
    }
    const dict: Record<string, string> = {
        processing: 'Đang xử lý',
        packed: 'Đã đóng gói',
        ready_to_ship: 'Chuẩn bị giao',
        out_for_delivery: 'Đang giao',
        delivering: 'Đang giao',
        shipped: 'Đang giao',
        delivered: 'Đã giao',
        completed: 'Đã giao',
        cancelled: 'Đã hủy',
        canceled: 'Đã hủy',
        failed: 'Thất bại',
        returned: 'Hoàn trả',
        pending: 'Chờ xử lý'
    }
    const label = dict[s] || raw || ''
    const badgeClass =
        label === 'Đang giao'
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : label === 'Đã giao'
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : label === 'Đã hủy'
            ? 'bg-rose-50 text-rose-700 border-rose-200'
            : 'bg-slate-100 text-slate-700 border-slate-200'
    return { label, badgeClass }
}

/* ================== Component ================== */
interface Props {
    isOpen: boolean
    onClose: () => void
}

const ModernChatbot: React.FC<Props> = ({ isOpen, onClose }) => {
    const [messages, setMessages] = useState<Message[]>([])
    const [inputValue, setInputValue] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement | null>(null)
    const textareaRef = useRef<HTMLTextAreaElement | null>(null)

    const userInfo: any = useSelector(userSelector)?.userInfo ?? {}

    // Lazy queries - only fetch when needed
    const [triggerSearchOrders] = useLazySearchOrderQuery()
    const [triggerGetCoupons] = useLazyGetUserCouponQuery()
    const [triggerSearchProducts] = useLazySearchProductQuery()

    const ORDER_INTENT_RE =
        /(đơn|mã\s*đơn|trạng\s*thái\s*đơn|vận\s*chuyển|bao\s*giờ\s*giao|chuẩn bị giao|đơn\s*gần\s*đây|xem\s*đơn|order|giao\b)/i
    const COUPON_INTENT_RE =
        /(mã\s*giảm|coupon|khuyến\s*mãi|ưu\s*đãi|mã\s*tốt|mã\s*nào|còn\s*bao\s*nhiêu\s*mã|freeship|miễn\s*phí\s*vận\s*chuyển)/i
    const FLASHSALE_INTENT_RE =
        /(flash\s*sale|giảm\s*giá|khuyến\s*mãi\s*sản\s*phẩm|sản\s*phẩm\s*giảm|sale|hot\s*sale|ưu\s*đãi\s*sản\s*phẩm|sản\s*phẩm\s*sale|có\s*gì\s*giảm|đang\s*sale)/i

    const createSystemPrompt = () => {
        return `Bạn là SmartBot – trợ lý AI của ShopFinity (thiết bị tự động hóa).

CHẾ ĐỘ NGHIÊM NGẶT VỀ Ý ĐỊNH:
- CHỈ trả lời về ĐƠN HÀNG, MÃ GIẢM GIÁ, hoặc SẢN PHẨM FLASH SALE khi tin nhắn có ý định rõ ràng.
- Nếu KHÔNG có intent: chỉ chào hỏi/tư vấn sản phẩm, TUYỆT ĐỐI KHÔNG nhắc đơn hàng/mã giảm giá/flash sale. KHÔNG sinh <ui>.

DỮ LIỆU:
- Nhận context <ctx>{User, RecentOrders[], Coupons[], FlashSaleProducts[]}</ctx> từ API thật.
- CHỈ dựa vào dữ liệu trong <ctx>. KHÔNG bịa.

QUY TẮC:
- Tối đa 3-4 câu, rõ ràng, gạch đầu dòng.
- Link đơn: http://localhost:3000/user/orders/<OrderCode>
- Giữ nguyên tiếng Việt của trạng thái.

KHỐI UI (CHỈ khi có intent + data):
Ở CUỐI câu trả lời, sinh:
<ui>{"orders":[{"code":string,"status":string,"url":string}],"coupons":[{"code":string,"label":string,"description":string}],"products":[{"id":number,"name":string,"price":number,"originalPrice":number,"discount":number,"imageUrl":string,"url":string}]}</ui>

KHÔNG bọc trong markdown, CHỈ JSON thuần túy.

ORDER intent: Liệt TỐI ĐA 5 đơn từ <ctx>.RecentOrders
COUPON intent: Liệt TỐI ĐA 5 mã từ <ctx>.Coupons
FLASHSALE intent: Liệt TỐI ĐA 6 sản phẩm từ <ctx>.FlashSaleProducts. Map từ FlashSaleProducts: id=id, name=name, price=price, originalPrice=originalPrice, discount=discount, imageUrl=imageUrl, url="http://localhost:3000/user/products/{id}"

Ví dụ COUPON:
Có 2 mã phù hợp:
- ALL20: Giảm 20% tối đa 50K
- FREESHIP: Miễn phí vận chuyển

<ui>{"coupons":[{"code":"ALL20","label":"Dùng ALL20","description":"-20% tối đa 50K"},{"code":"FREESHIP","label":"Dùng FREESHIP","description":"Miễn phí ship"}]}</ui>

Ví dụ FLASHSALE:
Hiện có 3 sản phẩm đang giảm giá:
- PLC S7-1200 giảm 15% còn 8.5 triệu
- HMI 7 inch giảm 20% còn 4 triệu

<ui>{"products":[{"id":123,"name":"PLC S7-1200","price":8500000,"originalPrice":10000000,"discount":15,"imageUrl":"...","url":"http://localhost:3000/user/products/123"}]}</ui>

Ví dụ KHÔNG intent:
Chào bạn! Tôi có thể tư vấn PLC, HMI, cảm biến... Bạn cần gì?
(Không sinh <ui>)`
    }

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            setMessages([
                {
                    id: Date.now(),
                    content:
                        'Xin chào! Tôi là SmartBot - trợ lý AI của ShopFinity 🤖\n\nChúng tôi chuyên cung cấp thiết bị tự động hóa công nghiệp: PLC, HMI, Cảm biến, Biến tần...\n\nBạn cần tư vấn sản phẩm gì hôm nay? ⚡',
                    isUser: false,
                    timestamp: new Date()
                }
            ])
        }
        if (isOpen) {
            scrollToBottom()
            requestAnimationFrame(() => textareaRef.current?.focus())
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen])

    const adjustTextareaHeight = () => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
            const scrollHeight = textareaRef.current.scrollHeight
            const maxHeight = 120

            if (scrollHeight > maxHeight) {
                textareaRef.current.style.height = maxHeight + 'px'
                textareaRef.current.style.overflowY = 'auto'
            } else {
                textareaRef.current.style.height = scrollHeight + 'px'
                textareaRef.current.style.overflowY = 'hidden'
            }
        }
    }

    useEffect(() => {
        adjustTextareaHeight()
    }, [inputValue])

    const handleSendMessage = async () => {
        if (!inputValue.trim()) return

        const userMessage: Message = {
            id: Date.now(),
            content: inputValue.trim(),
            isUser: true,
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMessage])
        setInputValue('')
        setIsLoading(true)

        try {
            // Intent detection
            const hasOrderIntent = ORDER_INTENT_RE.test(userMessage.content)
            const hasCouponIntent = COUPON_INTENT_RE.test(userMessage.content)
            const hasFlashSaleIntent = FLASHSALE_INTENT_RE.test(userMessage.content)

            // Fetch fresh data based on intent (realtime API calls)
            let recentOrders: any[] = []
            let availableCoupons: any[] = []
            let flashSaleProducts: any[] = []

            if (hasOrderIntent) {
                try {
                    const ordersResponse = await triggerSearchOrders({ pageSize: 10, pageNumber: 1 }).unwrap()
                    recentOrders =
                        ordersResponse?.data?.items?.slice(0, 3).map((order: any) => ({
                            OrderCode: order.orderCode,
                            Status: order.orderStatus,
                            UpdatedAt: order.orderDate,
                            TotalAmount: order.totalAmount
                        })) || []
                } catch (err) {
                    console.error('Failed to fetch orders:', err)
                }
            }

            if (hasCouponIntent) {
                try {
                    const couponsResponse = await triggerGetCoupons().unwrap()
                    availableCoupons =
                        couponsResponse?.data?.slice(0, 5).map((coupon: any) => ({
                            CouponCode: coupon.couponCode,
                            Title: coupon.title,
                            DiscountType: coupon.discountType,
                            DiscountValue: coupon.discountValue,
                            MinimumOrderValue: coupon.minimumOrderValue,
                            MaximumDiscount: coupon.maximumDiscount
                        })) || []
                } catch (err) {
                    console.error('Failed to fetch coupons:', err)
                }
            }

            if (hasFlashSaleIntent) {
                try {
                    const productsResponse = await triggerSearchProducts({
                        pageSize: 6,
                        pageNumber: 1,
                        typeSection: 'hot_sale'
                    }).unwrap()
                    flashSaleProducts =
                        productsResponse?.data?.items?.slice(0, 6).map((product: any) => ({
                            id: product.id || product.productId,
                            name: product.productName,
                            price: product.discountPrice || product.price,
                            originalPrice: product.price,
                            discount: product.discountRate || product.discountPercentage || 0,
                            imageUrl: product.image || product.images?.[0] || '',
                            stockQuantity: product.stockQuantity
                        })) || []
                } catch (err) {
                    console.error('Failed to fetch flash sale products:', err)
                }
            }

            // Build context for Gemini
            const contextJson = {
                User: { Id: userInfo?.id || '', FullName: userInfo?.fullName || '' },
                RecentOrders: recentOrders,
                Coupons: availableCoupons,
                FlashSaleProducts: flashSaleProducts
            }

            // Build conversation history
            const conversationHistory = messages
                .slice(-4)
                .map(msg => `${msg.isUser ? 'Người dùng' : 'Bot'}: ${splitContentAndUI(msg.content).text}`)
                .join('\n')

            // Create prompt for Gemini
            const includeContext = hasOrderIntent || hasCouponIntent || hasFlashSaleIntent
            let fullPrompt = `${createSystemPrompt()}\n\n`

            if (conversationHistory) {
                fullPrompt += `Lịch sử chat:\n${conversationHistory}\n\n`
            }

            fullPrompt += `Câu hỏi mới: ${userMessage.content}`

            if (includeContext) {
                fullPrompt += `\n\n<ctx>${JSON.stringify(contextJson, null, 2)}</ctx>`
            }

            // Call Gemini API
            const ai = new GoogleGenAI({
                apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || ''
            })

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: fullPrompt
            })

            let botResponse = response.text || ''

            // Clean markdown code blocks if any
            botResponse = botResponse
                .replace(/```json?\n?/g, '')
                .replace(/```/g, '')
                .trim()

            if (botResponse) {
                const assistantMessage: Message = {
                    id: Date.now() + 1,
                    content: botResponse,
                    isUser: false,
                    timestamp: new Date()
                }
                setMessages(prev => [...prev, assistantMessage])
            } else {
                throw new Error('Không nhận được phản hồi hợp lệ')
            }
        } catch (error) {
            console.error('Chatbot error:', error)
            const errorMessage: Message = {
                id: Date.now() + 1,
                content:
                    'Xin lỗi, hệ thống đang bận. Vui lòng thử lại sau hoặc liên hệ:\n📞 Hotline: 0833.367.548\n📧 Email: support@smarttech.vn',
                isUser: false,
                timestamp: new Date()
            }
            setMessages(prev => [...prev, errorMessage])
        } finally {
            setIsLoading(false)
            requestAnimationFrame(() => {
                textareaRef.current?.focus()
            })
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSendMessage()
            requestAnimationFrame(() => textareaRef.current?.focus())
        }
    }

    const formatTime = (date: Date) => {
        try {
            return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        } catch {
            return ''
        }
    }

    if (!isOpen) return null

    return (
        <div className='fixed bottom-4 right-4 z-50 font-sans'>
            <div className='w-[680px] bg-white/95 overflow-hidden backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 transform transition-all duration-500 animate-slideIn'>
                <div className='relative bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 p-5 rounded-t-2xl overflow-hidden'>
                    <div className='absolute inset-0 bg-white/10 backdrop-blur-sm'>
                        <div className='absolute inset-0 bg-gradient-to-br from-white/5 to-transparent'></div>
                        <div className='absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full -translate-x-16 -translate-y-16 animate-pulse-slow'></div>
                        <div className='absolute bottom-0 right-2 w-24 h-24 bg-white/5 rounded-full translate-x-12 translate-y-12 animate-float'></div>
                        <div className='absolute top-1/2 left-1/2 w-20 h-20 bg-white/5 rounded-full -translate-x-10 -translate-y-10 animate-drift'></div>
                    </div>

                    <div className='relative flex items-center justify-between'>
                        <div className='flex items-center space-x-3'>
                            <div className='relative'>
                                <div className='w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg ring-2 ring-white/30'>
                                    <div className='w-8 h-8 bg-gradient-to-br from-white to-blue-100 rounded-lg flex items-center justify-center'>
                                        <svg
                                            className='w-5 h-5 text-blue-600'
                                            fill='none'
                                            stroke='currentColor'
                                            viewBox='0 0 24 24'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2.5}
                                                d='M13 10V3L4 14h7v7l9-11h-7z'
                                            />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className='text-white font-semibold text-lg leading-tight'>ShopFinity AI</h3>
                                <div className='flex items-center space-x-2 mt-0.5'>
                                    <div className='w-2 mt-[2px] h-2 bg-green-500 rounded-full animate-pulse'></div>
                                    <span className='text-green-400 text-sm font-medium'>Trực tuyến</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className='w-9 h-9 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-all duration-200 backdrop-blur-sm group'
                        >
                            <svg
                                className='w-5 h-5 text-white group-hover:rotate-90 transition-transform duration-200'
                                fill='none'
                                stroke='currentColor'
                                viewBox='0 0 24 24'
                            >
                                <path
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                    strokeWidth={2}
                                    d='M6 18L18 6M6 6l12 12'
                                />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className='h-[500px] overflow-y-auto p-5 pb-2 space-y-2.5 bg-gradient-to-b from-slate-50/50 to-white scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-transparent'>
                    {messages.map(message => (
                        <div
                            key={message.id}
                            className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} group`}
                        >
                            <div
                                className={`flex items-start space-x-3 max-w-[85%] ${
                                    message.isUser ? 'flex-row-reverse space-x-reverse' : ''
                                }`}
                            >
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                                        message.isUser ? '' : 'bg-gradient-to-br from-slate-100 to-slate-200'
                                    }`}
                                >
                                    {message.isUser ? (
                                        <img
                                            className='w-10 h-10 object-cover rounded-full'
                                            src={userInfo?.avatar || '/images/account.png'}
                                            alt='user'
                                        />
                                    ) : (
                                        <svg
                                            className='w-5 h-5 text-blue-600'
                                            fill='none'
                                            stroke='currentColor'
                                            viewBox='0 0 24 24'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M13 10V3L4 14h7v7l9-11h-7z'
                                            />
                                        </svg>
                                    )}
                                </div>

                                <div className='flex flex-col space-y-1.5'>
                                    <div
                                        className={`relative px-5 py-3.5 rounded-2xl shadow-sm backdrop-blur-sm transition-all duration-200 group-hover:shadow-md ${
                                            message.isUser
                                                ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-br-md'
                                                : 'bg-white/90 text-slate-700 border border-slate-200/70 rounded-bl-md'
                                        }`}
                                    >
                                        {(() => {
                                            const { text, ui } = splitContentAndUI(message.content)
                                            return (
                                                <>
                                                    <div className='relative text-[15px] leading-relaxed whitespace-pre-wrap font-medium'>
                                                        {text || (ui ? '' : '')}
                                                    </div>

                                                    {/* UI: Orders */}
                                                    {ui?.orders && ui.orders.length > 0 && (
                                                        <div className='mt-3 space-y-2.5'>
                                                            {ui.orders.map((o, idx) => {
                                                                const { label, badgeClass } = mapStatus(o.status)
                                                                return (
                                                                    <a
                                                                        key={`${o.code}-${idx}`}
                                                                        href={o.url}
                                                                        target='_blank'
                                                                        rel='noreferrer'
                                                                        className='group/order block rounded-2xl border border-slate-200/80 bg-white/95 hover:bg-white shadow-sm hover:shadow-md transition p-4 ring-1 ring-transparent hover:ring-blue-100'
                                                                    >
                                                                        <div className='flex items-center justify-between'>
                                                                            <div className='flex items-center gap-3'>
                                                                                <span className='text-[14px] font-semibold text-blue-700 bg-blue-50 rounded-md px-2.5 py-1 shadow-sm ring-1 ring-blue-100'>
                                                                                    #{o.code}
                                                                                </span>
                                                                                {label && (
                                                                                    <span
                                                                                        className={`text-xs px-2 py-0.5 rounded-full border ${badgeClass}`}
                                                                                    >
                                                                                        {label}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                            <span className='inline-flex items-center gap-1.5 text-sm text-blue-600 underline-offset-2 group-hover/order:underline'>
                                                                                Mở chi tiết
                                                                                <svg
                                                                                    width='16'
                                                                                    height='16'
                                                                                    viewBox='0 0 24 24'
                                                                                    fill='none'
                                                                                    stroke='currentColor'
                                                                                    strokeWidth='2'
                                                                                    strokeLinecap='round'
                                                                                    strokeLinejoin='round'
                                                                                >
                                                                                    <path d='M7 17L17 7' />
                                                                                    <path d='M7 7h10v10' />
                                                                                </svg>
                                                                            </span>
                                                                        </div>
                                                                        <div className='mt-2 text-[13px] text-slate-400 truncate'>
                                                                            http://localhost:3000/user/orders/{o.code}
                                                                        </div>
                                                                    </a>
                                                                )
                                                            })}
                                                        </div>
                                                    )}

                                                    {/* UI: Coupons */}
                                                    {ui?.coupons && ui.coupons.length > 0 && (
                                                        <div className='mt-3 flex flex-wrap gap-2'>
                                                            {ui.coupons.map((c, idx) => (
                                                                <button
                                                                    key={`${c.code}-${idx}`}
                                                                    onClick={() => {
                                                                        try {
                                                                            navigator?.clipboard?.writeText?.(c.code)
                                                                        } catch {}
                                                                    }}
                                                                    className='px-3.5 py-1.5 rounded-full text-[13px] border border-blue-200 bg-blue-50/80 text-blue-700 hover:bg-blue-50 hover:shadow transition'
                                                                    title={c.description || c.code}
                                                                >
                                                                    {c.label || `Dùng ${c.code}`}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* UI: Flash Sale Products */}
                                                    {ui?.products && ui.products.length > 0 && (
                                                        <div className='mt-3 grid grid-cols-2 gap-2.5'>
                                                            {ui.products.map((p, idx) => (
                                                                <a
                                                                    key={`${p.id}-${idx}`}
                                                                    href={p.url}
                                                                    target='_blank'
                                                                    rel='noreferrer'
                                                                    className='group/product block rounded-xl border border-slate-200/80 bg-white/95 hover:bg-white shadow-sm hover:shadow-md transition overflow-hidden'
                                                                >
                                                                    <div className='aspect-square relative overflow-hidden bg-slate-100'>
                                                                        <img
                                                                            src={
                                                                                p.imageUrl ||
                                                                                '/images/product-placeholder.png'
                                                                            }
                                                                            alt={p.name}
                                                                            className='w-full h-full object-cover group-hover/product:scale-105 transition-transform duration-300'
                                                                        />
                                                                        {p.discount && p.discount > 0 && (
                                                                            <div className='absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow'>
                                                                                -{p.discount}%
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div className='p-3'>
                                                                        <h4 className='text-sm font-medium text-slate-700 line-clamp-2 mb-2 group-hover/product:text-blue-600 transition'>
                                                                            {p.name}
                                                                        </h4>
                                                                        <div className='flex items-center gap-2'>
                                                                            <span className='text-base font-bold text-red-600'>
                                                                                {new Intl.NumberFormat('vi-VN', {
                                                                                    style: 'currency',
                                                                                    currency: 'VND'
                                                                                }).format(p.price)}
                                                                            </span>
                                                                            {p.originalPrice &&
                                                                                p.originalPrice > p.price && (
                                                                                    <span className='text-xs text-slate-400 line-through'>
                                                                                        {new Intl.NumberFormat(
                                                                                            'vi-VN',
                                                                                            {
                                                                                                style: 'currency',
                                                                                                currency: 'VND'
                                                                                            }
                                                                                        ).format(p.originalPrice)}
                                                                                    </span>
                                                                                )}
                                                                        </div>
                                                                    </div>
                                                                </a>
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            )
                                        })()}
                                    </div>

                                    <div
                                        className={`text-xs text-slate-400 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${
                                            message.isUser ? 'text-right' : 'text-left'
                                        }`}
                                    >
                                        {formatTime(message.timestamp)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Typing Indicator */}
                    {isLoading && (
                        <div className='pb-[19px] flex justify-start animate-fadeInUp'>
                            <div className='flex items-start space-x-3 max-w-[85%]'>
                                <div className='w-10 h-10 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center flex-shrink-0 shadow-sm'>
                                    <svg
                                        className='w-5 h-5 text-blue-600'
                                        fill='none'
                                        stroke='currentColor'
                                        viewBox='0 0 24 24'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M13 10V3L4 14h7v7l9-11h-7z'
                                        />
                                    </svg>
                                </div>
                                <div className='bg-white/90 border border-slate-200/70 rounded-2xl rounded-bl-md px-5 py-3.5 shadow-sm backdrop-blur-sm'>
                                    <div className='flex space-x-1 mt-[2px]'>
                                        <div className='w-[7px] h-[7px] rounded-full bg-blue-500 animate-bounce'></div>
                                        <div
                                            className='w-[7px] h-[7px] rounded-full bg-blue-500 animate-bounce'
                                            style={{ animationDelay: '0.1s' }}
                                        ></div>
                                        <div
                                            className='w-[7px] h-[7px] rounded-full bg-blue-500 animate-bounce'
                                            style={{ animationDelay: '0.2s' }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className='p-4 bg-white/60 backdrop-blur-sm border-t border-slate-200/70'>
                    <div className='flex items-end space-x-4'>
                        <textarea
                            ref={textareaRef}
                            value={inputValue}
                            onChange={e => setInputValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder='Nhập câu hỏi của bạn'
                            className='flex-1 min-h-[46px] max-h-[120px] px-4 py-3 bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-lg resize-none outline-none focus:border-blue-600/80 focus:bg-white transition-all duration-200 text-[15px] placeholder-slate-400 scrollbar-thin scrollbar-thumb-blue-500 scrollbar-track-transparent'
                            disabled={isLoading}
                            rows={1}
                        />

                        <button
                            onClick={handleSendMessage}
                            disabled={!inputValue.trim() || isLoading}
                            className='w-[48px] h-[48px] bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 disabled:from-slate-300 disabled:to-slate-400 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-all duration-200 shadow-lg hover:shadow-xl transform disabled:transform-none disabled:shadow-none'
                        >
                            {isLoading ? (
                                <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin'></div>
                            ) : (
                                <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                    <path
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                        strokeWidth={2}
                                        d='M12 19l9 2-9-18-9 18 9-2zm0 0v-8'
                                    />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Styles */}
            <style jsx>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateX(100%) scale(0.9);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0) scale(1);
                    }
                }
                @keyframes float {
                    0%,
                    100% {
                        transform: translateY(0px) translateX(16px);
                    }
                    50% {
                        transform: translateY(-10px) translateX(20px);
                    }
                }
                @keyframes drift {
                    0%,
                    100% {
                        transform: translate(-10px, -10px);
                    }
                    50% {
                        transform: translate(-5px, -15px);
                    }
                }
                @keyframes pulse-slow {
                    0%,
                    100% {
                        opacity: 0.3;
                    }
                    50% {
                        opacity: 0.1;
                    }
                }
                .animate-fadeInUp {
                    animation: fadeInUp 0.4s ease-out forwards;
                }
                .animate-slideIn {
                    animation: slideIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
                }
                .animate-drift {
                    animation: drift 6s ease-in-out infinite;
                }
                .animate-float {
                    animation: float 4s ease-in-out infinite;
                }
                .animate-pulse-slow {
                    animation: pulse-slow 3s ease-in-out infinite;
                }
                .scrollbar-thin::-webkit-scrollbar {
                    width: 6px;
                }
                .scrollbar-thumb-blue-500::-webkit-scrollbar-thumb {
                    background: linear-gradient(to bottom, #60a5fa, #60a5fa);
                    border-radius: 3px;
                }
                .scrollbar-track-transparent::-webkit-scrollbar-track {
                    background: transparent;
                }
                .scrollbar-thumb-blue-500::-webkit-scrollbar-thumb:hover {
                    background: linear-gradient(to bottom, #60a5fa, #3b82f6);
                }
            `}</style>
        </div>
    )
}

export default ModernChatbot
