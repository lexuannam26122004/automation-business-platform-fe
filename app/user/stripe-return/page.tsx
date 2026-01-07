'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CheckCircle, XCircle, Home, ShoppingBag, Receipt, CreditCard, Calendar, Building } from 'lucide-react'
import { useLazyStripeVerifyQuery } from '@/services/PaymentService'
import { useUpdatePaidTimeMutation } from '@/services/PaymentService'

export default function StripeReturn() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const [paymentData, setPaymentData] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [triggerVerify] = useLazyStripeVerifyQuery()
    const [updatePaidTime] = useUpdatePaidTimeMutation()

    useEffect(() => {
        const sessionId = searchParams.get('session_id')
        const orderCode = searchParams.get('order_code')
        const canceled = searchParams.get('canceled')

        const getLocalTimeString = () => {
            const now = new Date()
            const pad = n => n.toString().padStart(2, '0')
            return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(
                now.getMinutes()
            )}:${pad(now.getSeconds())}`
        }

        if (canceled === 'true') {
            setPaymentData({
                isSuccess: false,
                orderCode,
                message: 'Giao dịch đã bị hủy'
            })
            setTimeout(() => setIsLoading(false), 1500)
            return
        }

        if (sessionId) {
            triggerVerify(sessionId)
                .unwrap()
                .then(async data => {
                    const isSuccess = data.paymentStatus === 'paid'

                    if (isSuccess) {
                        await updatePaidTime({
                            orderCode: data.orderCode,
                            time: getLocalTimeString()
                        })
                    }

                    setPaymentData({
                        isSuccess,
                        orderCode: data.orderCode,
                        amount: ((data.amountTotal || 0) / 100).toFixed(2),
                        currency: data.currency?.toUpperCase(),
                        email: data.customerEmail,
                        paymentIntentId: data.paymentIntentId,
                        payDate: new Date().toLocaleString('vi-VN'),
                        message: isSuccess ? 'Giao dịch thành công' : 'Giao dịch thất bại'
                    })
                })
                .catch(() => {
                    setPaymentData({
                        isSuccess: false,
                        orderCode,
                        message: 'Không thể xác minh giao dịch'
                    })
                })
                .finally(() => {
                    setTimeout(() => setIsLoading(false), 1500)
                })
        } else {
            setPaymentData({
                isSuccess: false,
                message: 'Thiếu thông tin giao dịch'
            })
            setTimeout(() => setIsLoading(false), 1500)
        }
    }, [searchParams])

    if (isLoading) {
        return (
            <div className='flex items-center justify-center p-20'>
                <div className='rounded-[15px] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.1)] bg-white p-12 max-w-md w-full text-center'>
                    <div className='relative w-16 h-16 mx-auto mb-6'>
                        <div className='absolute inset-0 rounded-full border-4 border-blue-100'></div>
                        <div className='absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 animate-spin'></div>
                        <div className='absolute inset-2 rounded-full border-2 border-transparent border-t-blue-400 animate-spin animate-reverse'></div>
                    </div>
                    <h2 className='text-xl font-bold text-gray-900 mb-3'>Đang xử lý</h2>
                    <p className='text-gray-600'>Vui lòng chờ trong giây lát...</p>
                    <div className='flex justify-center space-x-1 mt-6'>
                        <div className='w-2 h-2 bg-blue-400 rounded-full animate-bounce'></div>
                        <div
                            className='w-2 h-2 bg-blue-400 rounded-full animate-bounce'
                            style={{ animationDelay: '0.1s' }}
                        ></div>
                        <div
                            className='w-2 h-2 bg-blue-400 rounded-full animate-bounce'
                            style={{ animationDelay: '0.2s' }}
                        ></div>
                    </div>
                </div>
            </div>
        )
    }

    if (!paymentData) {
        return (
            <div className='max-w-3xl py-12 mx-auto'>
                <div className='rounded-[15px] relative px-8 py-10 text-center overflow-hidden w-full shadow-[0_4px_16px_rgba(0,0,0,0.1)] bg-[var(--background-color-item)]'>
                    <div className='w-[85px] h-[85px] relative mb-6 mx-auto rounded-full flex items-center justify-center bg-gradient-to-br from-red-100 to-red-200 shadow-lg'>
                        <XCircle className='w-[45px] h-[45px] text-red-600' />
                    </div>
                    <h2 className='text-[22px] font-bold mb-4 text-black'>Có lỗi xảy ra</h2>
                    <p className='text-gray-600 mb-8'>Không thể xử lý thông tin thanh toán</p>
                    <button
                        onClick={() => router.push('/user')}
                        className='group bg-gradient-to-r mx-auto from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform shadow-lg flex items-center justify-center space-x-3'
                    >
                        <Home className='w-5 h-5 transition-transform' />
                        <span>Về trang chủ</span>
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div>
            <div className='max-w-3xl mx-auto'>
                <div className='rounded-[15px] overflow-hidden w-full shadow-[0_4px_16px_rgba(0,0,0,0.1)] bg-[var(--background-color-item)]'>
                    {/* Hero Section */}
                    <div className='relative px-8 py-10 text-center'>
                        <div className='absolute inset-0 opacity-5'>
                            <div className='absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full transform translate-x-16 -translate-y-16'></div>
                            <div className='absolute bottom-0 left-0 w-24 h-24 bg-purple-500 rounded-full transform -translate-x-12 translate-y-12'></div>
                        </div>

                        <div
                            className={`w-[85px] h-[85px] relative mb-8 mx-auto rounded-full flex items-center justify-center ${
                                paymentData.isSuccess
                                    ? 'bg-gradient-to-br from-emerald-100 to-emerald-200'
                                    : 'bg-gradient-to-br from-red-100 to-red-200'
                            } shadow-lg`}
                        >
                            {paymentData.isSuccess && (
                                <div className='absolute inset-0 rounded-full border-4 border-emerald-200 animate-ping'></div>
                            )}
                            {paymentData.isSuccess ? (
                                <CheckCircle className='w-[45px] h-[45px] text-emerald-600' />
                            ) : (
                                <XCircle className='w-[45px] h-[45px] text-red-600' />
                            )}
                        </div>

                        {/* Stripe Brand */}
                        <div className='flex items-center justify-center mb-6'>
                            <div className='bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl px-6 py-3 font-bold text-lg shadow-lg'>
                                STRIPE
                            </div>
                        </div>

                        {/* Status Title */}
                        <h1
                            className={`text-[26px] font-bold mb-4 ${
                                paymentData.isSuccess ? 'text-emerald-500' : 'text-red-500'
                            }`}
                        >
                            {paymentData.isSuccess ? 'Thanh toán thành công!' : 'Thanh toán thất bại'}
                        </h1>

                        {/* Status Message */}
                        <p className='text-gray-600 text-md max-w-2xl mx-auto leading-relaxed'>{paymentData.message}</p>

                        {/* Amount Display */}
                        {paymentData.amount && (
                            <div className='inline-block mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100 shadow-sm'>
                                <div className='text-sm text-blue-600 mb-2 font-medium flex items-center justify-center'>
                                    <CreditCard className='w-6 h-6 mr-3' />
                                    Số tiền thanh toán
                                </div>
                                <div className='text-3xl font-bold text-blue-700'>
                                    ${paymentData.amount} {paymentData.currency}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Transaction Details */}
                    {(paymentData.orderCode ||
                        paymentData.paymentIntentId ||
                        paymentData.email ||
                        paymentData.payDate) && (
                        <div className='bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-8 border-t border-gray-100'>
                            <h3 className='text-lg font-bold text-gray-900 mb-7 flex items-center'>
                                <Receipt className='w-5 h-5 mr-3 text-blue-600' />
                                Chi tiết giao dịch
                            </h3>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                {paymentData.orderCode && (
                                    <div className='bg-white rounded-xl p-4 shadow-sm border border-gray-100'>
                                        <div className='flex items-center justify-between'>
                                            <div>
                                                <div className='text-sm text-gray-500 mb-1 font-medium'>
                                                    Mã đơn hàng
                                                </div>
                                                <div className='font-bold text-gray-900'>{paymentData.orderCode}</div>
                                            </div>
                                            <div className='w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center'>
                                                <ShoppingBag className='w-5 h-5 text-blue-600' />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {paymentData.paymentIntentId && (
                                    <div className='bg-white rounded-xl p-4 shadow-sm border border-gray-100'>
                                        <div className='flex items-center justify-between'>
                                            <div>
                                                <div className='text-sm text-gray-500 mb-1 font-medium'>
                                                    Mã giao dịch
                                                </div>
                                                <div className='font-bold text-gray-900 text-sm'>
                                                    {paymentData.paymentIntentId}
                                                </div>
                                            </div>
                                            <div className='w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center'>
                                                <Receipt className='w-5 h-5 text-purple-600' />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {paymentData.email && (
                                    <div className='bg-white rounded-xl p-4 shadow-sm border border-gray-100'>
                                        <div className='flex items-center justify-between'>
                                            <div>
                                                <div className='text-sm text-gray-500 mb-1 font-medium'>Email</div>
                                                <div className='font-bold text-gray-900'>{paymentData.email}</div>
                                            </div>
                                            <div className='w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center'>
                                                <Building className='w-5 h-5 text-green-600' />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {paymentData.payDate && (
                                    <div className='bg-white rounded-xl p-4 shadow-sm border border-gray-100'>
                                        <div className='flex items-center justify-between'>
                                            <div>
                                                <div className='text-sm text-gray-500 mb-1 font-medium'>Thời gian</div>
                                                <div className='font-bold text-gray-900'>{paymentData.payDate}</div>
                                            </div>
                                            <div className='w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center'>
                                                <Calendar className='w-5 h-5 text-orange-600' />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className='p-8 bg-white'>
                        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-md mx-auto'>
                            <button
                                onClick={() => router.push('/user')}
                                className='group bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform shadow-lg flex items-center justify-center space-x-3'
                            >
                                <Home className='w-5 h-5 transition-transform' />
                                <span>Về trang chủ</span>
                            </button>

                            <button
                                onClick={() => router.push('/user/orders')}
                                className='group bg-white hover:bg-blue-50 text-blue-600 px-6 py-3 rounded-xl font-semibold transform border border-blue-500 shadow-sm flex items-center justify-center space-x-3'
                            >
                                <ShoppingBag className='w-5 h-5 transition-transform' />
                                <span>Đơn hàng của tôi</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
