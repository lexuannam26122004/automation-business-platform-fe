'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    Star,
    ShoppingBag,
    ShoppingCart,
    Flame,
    Heart,
    ThumbsUp,
    ThumbsDown,
    FileText,
    ArrowRight,
    Loader2
} from 'lucide-react'
import ImageGallery from '@/components/ImageGallery'
import ImageGalleryThumbnail from '@/components/ImageGalleryThumbnail'
import { useTranslation } from 'react-i18next'
import { formatCurrency, formatDate, formatTime } from '@/common/format'
import EnhancedPagination from '@/components/EnhancedPagination'
import ProductCard from '../../ProductCard'
import { IProductGetById, IProductSearch } from '@/models/Product'
import { useGetByIdProductQuery, useSearchProductQuery } from '@/services/UserProductService'
import { usePathname, useRouter } from 'next/navigation'
import Loading from '@/components/Loading'
import ObjectEmptyState from '@/components/ObjectEmptyState'
import { useDeleteFavoriteByProductIdMutation, useGetFavoriteCountByProductQuery } from '@/services/FavoriteService'
import FavoriteFormModal from '@/components/FavoriteFormModal'
import { useGetReviewByProductIdQuery } from '@/services/ReviewService'
import { useCreateInteractiveReviewMutation } from '@/services/InteractiveReviewService'
import ProjectFormModal from '@/components/ProjectFormModal'
import { useCreateCartMutation } from '@/services/CartService'
import { ICartItem } from '@/models/Cart'
import { useToast } from '@/hooks/useToast'
import { useAuthCheck } from '@/hooks/useAuthCheck'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart, generateLocalCartId } from '@/redux/slices/cartSlice'
import { useTrackViewMutation } from '@/services/RecommendationService'
import { userSelector } from '@/redux/slices/userSlice'

type ProductHotSaleProps = {
    title: string
    products: IProductSearch[]
    viewAll?: boolean
}

const ProductDetail = () => {
    const { t } = useTranslation('common')
    const [activeTab, setActiveTab] = useState('info')
    const [pageNumber, setPageNumber] = useState(1)
    const pathName = usePathname()
    const productId = pathName.split('/').pop()
    const [copied, setCopied] = useState(false)
    const timeoutRef = useRef<NodeJS.Timeout | null>(null)
    const [isShowProjectModal, setIsShowProjectModal] = useState(false)
    const [isShowFavoriteModal, setIsShowFavoriteModal] = useState(false)
    const [reviews, setReviews] = useState<any[]>([])
    const [favoriteCount, setFavoriteCount] = useState({ isFavorite: false, count: 0 })
    const [selectedOptions, setSelectedOptions] = useState({} as Record<number, number>)
    const { isAuthenticated, isAuthChecked } = useAuthCheck()

    const {
        data: reviewsResponse,
        isLoading: isReviewsLoading,
        refetch: reviewRefetch
    } = useGetReviewByProductIdQuery({
        productId: Number(productId),
        pageNumber: pageNumber
    })
    const { data: productResponse, isLoading: isProductLoading } = useGetByIdProductQuery(Number(productId))
    const [createCart, { isLoading: isAddCartLoading }] = useCreateCartMutation()

    const { data: dataResponseFlashSale, isLoading: isLoadingResponseFlashSale } = useSearchProductQuery({
        pageSize: 6,
        pageNumber: 1,
        typeSection: 'hot_sale'
    })

    const [deleteFavorite] = useDeleteFavoriteByProductIdMutation()
    const [createInteractiveReview] = useCreateInteractiveReviewMutation()

    const {
        data: favoriteCountResponse,
        isLoading: isFavoriteCountLoading,
        refetch: refetchFavoriteCount
    } = useGetFavoriteCountByProductQuery(Number(productId))

    const rating = reviewsResponse?.data?.rating || 5
    const oneStarCount = reviewsResponse?.data?.oneStarCount || 0
    const twoStarCount = reviewsResponse?.data?.twoStarCount || 0
    const threeStarCount = reviewsResponse?.data?.threeStarCount || 0
    const fourStarCount = reviewsResponse?.data?.fourStarCount || 0
    const fiveStarCount = reviewsResponse?.data?.fiveStarCount || 0
    const reviewCount = reviewsResponse?.data?.reviewCount || 0
    const reviewData = useMemo(() => {
        return reviewsResponse?.data?.reviews || []
    }, [reviewsResponse])

    const favoriteCountData = useMemo(() => {
        return favoriteCountResponse?.data || { isFavorite: false, count: 0 }
    }, [favoriteCountResponse])

    const product = productResponse?.data as IProductGetById

    const productsFlashSale = (dataResponseFlashSale?.data?.items as IProductSearch[]) || []
    const toast = useToast()
    const router = useRouter()
    const dispatch = useDispatch()
    const userInfo = useSelector(userSelector)?.userInfo
    const [trackView] = useTrackViewMutation()
    const viewStartTimeRef = useRef<number>(Date.now())

    // Track view when component mounts and when leaving
    useEffect(() => {
        viewStartTimeRef.current = Date.now()

        return () => {
            // Track view duration when user leaves the page
            if (userInfo?.id && productId) {
                const viewDuration = Math.floor((Date.now() - viewStartTimeRef.current) / 1000)
                trackView({
                    userId: String(userInfo.id),
                    productId: Number(productId),
                    viewDurationSeconds: viewDuration
                }).catch(err => console.error('Failed to track view:', err))
            }
        }
    }, [productId, userInfo?.id])

    // ---- IMAGE ADAPTER (giữ nguyên UI) ----
    const galleryImages = useMemo(() => {
        return (product?.images ?? []).map(img => ({
            ...img,
            url: (img as any).imageUrl ?? (img as any).url
        }))
    }, [product])

    // ---- OPTION UI SOURCE (giữ nguyên UI) ----
    const variantBlocks = useMemo(() => {
        if (!product?.options) return []
        return [
            {
                options: product.options.map(op => ({
                    id: op.id,
                    optionName: op.name,
                    isHasImage: op.hasImage,
                    values: op.values.map(v => ({
                        id: v.id,
                        value: v.value,
                        image: v.imageUrl
                    }))
                }))
            }
        ]
    }, [product])

    // ---- AUTO INIT: chọn value đầu tiên của mỗi option (GIỮ UI, chỉ set state) ----
    useEffect(() => {
        setSelectedOptions({})
    }, [product])

    // ---- MAP: optionValueId -> optionId (để khớp combination) ----
    const valueIdToOptionId = useMemo(() => {
        const map: Record<number, number> = {}
        product?.options?.forEach(op => {
            op.values.forEach(v => {
                map[v.id] = op.id
            })
        })
        return map
    }, [product])

    // ---- BASE VARIANT (fallback) ----
    const baseVariant = useMemo(() => {
        if (!product?.variants?.length) return undefined
        return (
            product.variants.find(v => v.isDefault) ||
            product.variants.find(v => (v.details?.length ?? 0) === 0) ||
            product.variants[0]
        )
    }, [product])

    // Kiểu Shopee:
    // - Khi chưa chọn gì -> base
    // - Khi đã chọn 1 phần -> tìm variant nào chứa TẤT CẢ selections hiện tại trong details
    //   (partial match). Ưu tiên match có nhiều detail nhất.
    // - Nếu không có match -> base
    const matchVariantBySelections = (selections: Record<number, number>) => {
        if (!product?.variants?.length) return undefined

        const selectedPairs = Object.entries(selections) // [ [optionId, optionValueId], ... ]
            .map(([opId, valId]) => [Number(opId), Number(valId)] as [number, number])

        // Chưa chọn gì: trả về base
        if (selectedPairs.length === 0) return baseVariant

        let best: (typeof product.variants)[number] | undefined = undefined
        let bestScore = -1

        for (const v of product.variants) {
            const dets = v.details ?? []
            // build map optionId -> optionValueId của variant
            const vMap: Record<number, number> = {}
            dets.forEach(d => {
                const opId = valueIdToOptionId[d.optionValueId]
                if (opId) vMap[opId] = d.optionValueId
            })

            // kiểm tra: mọi selection hiện tại đều nằm trong variant này
            const allSelectedMatch = selectedPairs.every(([opId, valId]) => vMap[opId] === valId)

            if (!allSelectedMatch) continue

            // score = số detail của variant (càng cụ thể càng ưu tiên)
            const score = dets.length
            if (score > bestScore) {
                best = v
                bestScore = score
            }
        }

        return best ?? baseVariant
    }

    // ---- TÍNH GIÁ HIỂN THỊ (variant ưu tiên; thiếu thì fallback product-level) ----
    const computeDisplayPricing = (v?: (typeof product.variants)[number]) => {
        if (v && (v.price != null || v.compareAtPrice != null)) {
            const price = v.price ?? 0
            const compare = v.compareAtPrice ?? 0
            const discountRate = compare > 0 ? Math.max(0, Math.round((1 - price / compare) * 100)) : 0
            let stockQuantity = v.stockQuantity ?? 0
            if (v.combinationKey.includes('BASE')) {
                stockQuantity = 0
            }
            const saveAmount = compare > price ? compare - price : 0
            return { price, compare, discountRate, saveAmount, stockQuantity }
        }
        return { price: 0, compare: 0, discountRate: 0, saveAmount: 0, stockQuantity: 0 }
    }

    // ---- CURRENT VARIANT + PRICING (đầu vào cho UI, KHÔNG đổi giao diện) ----
    const currentVariant = useMemo(() => {
        if (!product) return undefined
        return matchVariantBySelections(selectedOptions)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [product, selectedOptions, valueIdToOptionId])

    const {
        price: uiPrice,
        compare: uiCompare,
        stockQuantity: uiStockQuantity,
        discountRate: uiDiscountRate,
        saveAmount: uiSave
    } = useMemo(() => computeDisplayPricing(currentVariant), [currentVariant])

    const uiSku = currentVariant?.sku ?? (product as any)?.defaultSku ?? ''

    // ---- FAVORITE/REVIEWS SYNC (giữ nguyên) ----
    useEffect(() => {
        const newReviews = reviewData
        const isEqual = JSON.stringify(reviews) === JSON.stringify(newReviews)
        if (!isEqual) setReviews(newReviews)
    }, [reviewData])

    useEffect(() => {
        const newCount = favoriteCountData || { isFavorite: false, count: 0 }
        const isEqual = JSON.stringify(favoriteCount) === JSON.stringify(newCount)
        if (!isEqual) setFavoriteCount(newCount)
    }, [favoriteCountData])

    const ProductSection = ({ title, products, viewAll = false }: ProductHotSaleProps) => {
        return (
            <div>
                <div className='flex justify-between items-center mb-6'>
                    <h2 className='text-xl font-bold text-gray-800'>{title}</h2>
                    {viewAll && (
                        <button className='text-blue-600 flex items-center hover:text-blue-800'>
                            {t('COMMON.USER.SEE_ALL')} <ArrowRight size={16} className='ml-1' />
                        </button>
                    )}
                </div>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'>
                    {products.slice(0, 4).map((product, index) => (
                        <ProductCard product={product} key={index} source='recommendation' />
                    ))}
                </div>
            </div>
        )
    }

    const renderStars = (rating: number, size = 'w-[18px] h-[18px]', spacing = 'space-x-1') => {
        const fullStars = Math.floor(rating)
        const hasHalfStar = rating % 1 !== 0

        return (
            <div className={`flex items-center ${spacing}`}>
                {[...Array(fullStars)].map((_, i) => (
                    <Star key={i} className={`${size} fill-[#ffba17] text-[#ffba17]`} />
                ))}
                {hasHalfStar && <Star className={`${size} fill-[#ffba17] text-[#ffba17] opacity-50`} />}
            </div>
        )
    }

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href)
            setCopied(true)
            if (timeoutRef.current) clearTimeout(timeoutRef.current)
            timeoutRef.current = setTimeout(() => setCopied(false), 2000)
        } catch {}
    }

    const handleOptionChange = (optionId: number, valueId: number) => {
        setSelectedOptions(prev => ({
            ...prev,
            [optionId]: valueId
        }))
    }

    const handleAddToCartUnAuth = async (p: IProductGetById) => {
        // Nếu sản phẩm có options nhưng chưa chọn gì → nhắc chọn
        const hasOptions = (p.options?.length ?? 0) > 0
        const variantId = (currentVariant as any)?.id ?? (currentVariant as any)?.variantCombinationId
        if (hasOptions && !variantId) {
            toast('Vui lòng chọn biến thể trước khi thêm vào giỏ hàng!', 'error')
            return
        }

        const primaryUrl = galleryImages.find(img => (img as any).isPrimary)?.url ?? p.primaryImageUrl ?? ''

        await dispatch(
            addToCart({
                id: generateLocalCartId(
                    p.id,
                    Object.entries(selectedOptions).map(([optionId, optionValueId]) => ({
                        optionId: Number(optionId),
                        optionValueId,
                        optionName: p.options.find(op => op.id === Number(optionId))?.name ?? '',
                        optionValue:
                            p.options.find(op => op.id === Number(optionId))?.values.find(v => v.id === optionValueId)
                                ?.value ?? ''
                    }))
                ),
                productId: p.id,
                productName: p.name,
                image: primaryUrl,
                sku: uiSku, // đã lấy từ currentVariant
                originalPrice: uiCompare || uiPrice,
                discountRate: uiDiscountRate,
                discountPrice: uiPrice,
                favoriteId: null,
                isFavorite: false,
                isSelected: false, // Add to cart chứ không phải buy now
                // (tuỳ chọn) lưu kèm variantCombinationId cho dễ sync sau này
                variantCombinationId: variantId ?? null,
                variants:
                    (p.options ?? [])
                        .map(op => {
                            const selectedValue = op.values.find(v => v.id === selectedOptions[op.id])
                            return `${op.name}: ${selectedValue?.value ?? '—'}`
                        })
                        .join(', ') || '',
                quantity: 1,
                selections: Object.entries(selectedOptions).map(([optionId, optionValueId]) => ({
                    optionId: Number(optionId),
                    optionValueId
                }))
            } as any) // nếu slice chưa khai báo variantCombinationId thì có thể bỏ dòng này hoặc mở rộng type
        )

        toast('Thêm vào giỏ hàng thành công!', 'success')
    }

    const handleBuyNowUnAuth = async (p: IProductGetById) => {
        const primaryUrl = galleryImages.find(img => (img as any).isPrimary)?.url ?? p.primaryImageUrl ?? ''
        await dispatch(
            addToCart({
                id: generateLocalCartId(
                    p.id,
                    Object.entries(selectedOptions).map(([optionId, optionValueId]) => ({
                        optionId: Number(optionId),
                        optionValueId
                    }))
                ),
                productId: p.id,
                productName: p.name,
                image: primaryUrl,
                sku: uiSku,
                originalPrice: uiCompare || uiPrice,
                discountRate: uiDiscountRate,
                discountPrice: uiPrice,
                favoriteId: null,
                isFavorite: false,
                variantCombinationId:
                    (currentVariant as any)?.id ?? (currentVariant as any)?.variantCombinationId ?? null,
                isSelected: true,
                variants:
                    (product.options ?? [])
                        .map(op => {
                            const selectedValue = op.values.find(v => v.id === selectedOptions[op.id])
                            return `${op.name}: ${selectedValue?.value}`
                        })
                        .join(', ') || '',
                quantity: 1,
                selections: Object.entries(selectedOptions).map(([optionId, optionValueId]) => ({
                    optionId: Number(optionId),
                    optionValueId
                }))
            })
        )
        router.push('/user/cart?from-buy=true')
    }

    const handleAddToCart = async () => {
        const variantId = (currentVariant as any)?.id ?? (currentVariant as any)?.variantCombinationId
        if (!variantId) {
            toast('Vui lòng chọn biến thể trước khi thêm vào giỏ hàng!', 'error')
            return
        }
        if (isAuthChecked && !isAuthenticated) {
            await handleAddToCartUnAuth(product)
            return
        }
        const payload = { variantCombinationId: variantId, quantity: 1, isSelected: false }
        createCart(payload)
            .unwrap()
            .then(() => toast('Thêm vào giỏ hàng thành công!', 'success'))
            .catch(() => toast('Thêm vào giỏ hàng thất bại!', 'error'))
    }

    const handleBuyNow = async () => {
        const variantId = (currentVariant as any)?.id ?? (currentVariant as any)?.variantCombinationId
        if (!variantId) {
            toast('Vui lòng chọn biến thể trước khi mua!', 'error')
            return
        }
        if (isAuthChecked && !isAuthenticated) {
            await handleBuyNowUnAuth(product)
            return
        }
        const payload = { variantCombinationId: variantId, quantity: 1, isSelected: true }
        createCart(payload)
            .unwrap()
            .then(() => router.push('/user/cart?from-buy=true'))
            .catch(() => toast('Không thể mua ngay. Vui lòng thử lại!', 'error'))
    }

    useEffect(() => {
        reviewRefetch()
    }, [pageNumber])

    const handleFavorite = async () => {
        const snapshot = { ...favoriteCount }
        if (favoriteCount.isFavorite) {
            setFavoriteCount(prev => ({ ...prev, isFavorite: false, count: prev.count - 1 }))
            try {
                await deleteFavorite(Number(productId)).unwrap()
            } catch {
                setFavoriteCount(snapshot) // rollback
            }
        } else {
            setIsShowFavoriteModal(true)
        }
    }

    const handleLikeDislike = (reviewId: number, type: 'like' | 'dislike') => {
        const snapshot = reviews.map(item => ({ ...item }))

        const updated = reviews.map(review => {
            if (review.id !== reviewId) return review

            const isLiked = review.myInteraction === 'like'
            const isDisliked = review.myInteraction === 'dislike'

            let newInteractionType: 'like' | 'dislike' | null = review.myInteraction

            if (type === review.myInteraction) {
                newInteractionType = null
            } else {
                newInteractionType = type
            }

            return {
                ...review,
                myInteraction: newInteractionType,
                likes:
                    type === 'like'
                        ? review.likes + (isLiked ? -1 : isDisliked ? 1 : 1)
                        : review.likes - (isLiked ? 1 : 0),
                dislikes:
                    type === 'dislike'
                        ? review.dislikes + (isDisliked ? -1 : isLiked ? 1 : 1)
                        : review.dislikes - (isDisliked ? 1 : 0)
            }
        })

        setReviews(updated)

        createInteractiveReview({
            reviewId,
            interactionType: type
        })
            .unwrap()
            .catch(() => {
                setReviews(snapshot)
            })
    }

    if (isProductLoading || isLoadingResponseFlashSale || isFavoriteCountLoading || isReviewsLoading) {
        return <Loading />
    }

    return (
        <div className='max-w-7xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8'>
            {product ? (
                <div>
                    <div className='flex flex-col lg:flex-row gap-12'>
                        {/* Product Images */}
                        <div className='flex-1 max-w-lg'>
                            <ImageGallery images={galleryImages} />
                            <div className='flex items-center gap-5 mt-6'>
                                <button
                                    onClick={() => setIsShowProjectModal(true)}
                                    className='group flex items-center gap-2 px-4 py-3 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all duration-100 hover:shadow-md'
                                >
                                    <svg
                                        className='w-[18px] h-[18px] group-hover:scale-110 transition-transform'
                                        fill='none'
                                        viewBox='0 0 24 24'
                                        stroke='currentColor'
                                    >
                                        <path
                                            strokeLinecap='round'
                                            strokeLinejoin='round'
                                            strokeWidth={2}
                                            d='M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'
                                        />
                                    </svg>
                                    <span className='font-medium text-sm'>{t('COMMON.USER.ADD_TO_PROJECT')}</span>
                                </button>

                                <div className='relative'>
                                    <button
                                        onClick={handleCopyLink}
                                        className='group flex items-center gap-2 px-4 py-3 bg-green-50 hover:bg-green-100 text-green-600 rounded-lg transition-all duration-100 hover:shadow-md'
                                    >
                                        <svg
                                            className='w-[18px] h-[18px] group-hover:scale-110 transition-transform'
                                            fill='none'
                                            viewBox='0 0 24 24'
                                            stroke='currentColor'
                                        >
                                            <path
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                strokeWidth={2}
                                                d='M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z'
                                            />
                                        </svg>
                                        <span className='font-medium text-sm'>{t('COMMON.USER.SHARE')}</span>
                                    </button>

                                    {copied && (
                                        <div className='absolute top-full mt-2 left-1/2 whitespace-nowrap -translate-x-1/2 px-3 py-2 text-xs bg-green-50 text-green-600 rounded shadow'>
                                            Đã sao chép liên kết!
                                        </div>
                                    )}
                                </div>

                                <button
                                    className={`group flex items-center ${
                                        favoriteCount.isFavorite ? 'bg-[#e94c4c] text-white' : 'text-[#f11212]'
                                    } gap-2 px-4 py-[11px] border border-[#f11212] rounded-lg transition-all duration-100 hover:shadow-md`}
                                    onClick={handleFavorite}
                                >
                                    <Heart
                                        size={18}
                                        className={`group-hover:scale-110 ${
                                            !favoriteCount.isFavorite
                                                ? 'text-[#f11212] fill-[#f11212]'
                                                : 'text-white fill-white'
                                        } transition-transform`}
                                    />
                                    <span className='font-medium text-sm'>{t('COMMON.USER.FAVORITE')}</span>
                                </button>
                            </div>
                        </div>

                        {/* Product Info */}
                        <div className='flex-1'>
                            {/* Title & Stock Status */}
                            <div className='space-y-5 pb-5 border-b border-gray-200'>
                                <h1 className='text-3xl font-bold text-gray-900'>{product.name}</h1>
                                <div className='flex items-center gap-3'>
                                    <span className='inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-green-100 text-green-500'>
                                        <div className='w-2 h-2 bg-green-400 rounded-full mr-2'></div>
                                        {t('COMMON.PRODUCT.IN_STOCK')}
                                    </span>
                                    <span className='text-gray-500'>{t('COMMON.USER.READY_TO_SHIP')}</span>
                                </div>

                                {/* Rating & Reviews */}
                                <div className='flex items-center gap-6'>
                                    <div className='flex items-center space-x-2'>
                                        {renderStars(product.rating)}
                                        <span className='text-sm font-semibold text-gray-700'>{product.rating}</span>
                                    </div>

                                    <div className='w-px h-4 bg-gray-300'></div>

                                    <div className='flex items-center gap-2 text-sm text-gray-600'>
                                        <Heart size={18} color='#f11212' fill='#f11212' />
                                        <span className='font-semibold text-gray-700'>{favoriteCount.count}</span>
                                    </div>

                                    <div className='w-px h-4 bg-gray-300'></div>

                                    <div className='flex items-center gap-6 text-sm text-gray-700'>
                                        <div className='flex items-center gap-1.5'>
                                            <span className='font-medium'>{reviewCount}</span>
                                            <span>{t('COMMON.PRODUCT.REVIEWS')}</span>
                                        </div>
                                        <div className='w-px h-4 bg-gray-300'></div>
                                        <div className='flex items-center gap-1.5'>
                                            <span className='font-medium'>{product.soldCount}</span>
                                            <span>{t('COMMON.PRODUCT.SOLD')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Price */}
                            <div className='bg-blue-50 rounded-lg p-6 mt-6'>
                                <div className='flex items-center gap-5'>
                                    <div className='text-3xl font-bold text-blue-600'>{formatCurrency(uiPrice)}</div>
                                    <div className='text-lg text-gray-500 line-through'>
                                        {formatCurrency(uiCompare)}
                                    </div>
                                    <div className='bg-gradient-to-r from-red-500 to-pink-500 text-white animate-pulse px-3.5 py-1.5 rounded-full text-sm font-bold flex items-center space-x-1.5 shadow-lg'>
                                        <Flame className='w-4 h-4' />
                                        <span>-{uiDiscountRate}%</span>
                                    </div>
                                </div>
                                <div className='flex items-center gap-5 mt-2'>
                                    <div className='text-green-500 font-medium'>
                                        {t('COMMON.USER.ECONOMICAL')} {formatCurrency(uiSave)}
                                    </div>
                                    <p className='text-gray-600'>{t('COMMON.USER.SPECIAL_LAUNCH_PRICE')}</p>
                                </div>
                            </div>

                            {/* Description */}
                            <p className='text-[#6b7280] leading-relaxed my-5'>{product.shortDescription}</p>

                            {/* Features */}
                            {product.features && product.features.length > 0 && (
                                <div className='space-y-1 border border-blue-200 rounded-xl p-2'>
                                    <ul className='grid grid-cols-1 sm:grid-cols-2'>
                                        {product.features.map((feat, index) => (
                                            <li key={index} className='flex items-center gap-3 px-3 py-1.5 rounded-lg'>
                                                <span className='w-1.5 h-1.5 rounded-full bg-blue-500'></span>
                                                <span className='text-gray-800 text-sm font-medium'>
                                                    {feat.featureName}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {variantBlocks.length > 0 &&
                                variantBlocks.map((variant, index) => (
                                    <div className='space-y-5 mt-5' key={index}>
                                        {variant.options.map((option: any, optionIdx: number) => (
                                            <div key={optionIdx} className='space-y-3'>
                                                <h3 className='font-semibold text-gray-900'>{option.optionName}</h3>
                                                <div className='flex flex-wrap gap-4'>
                                                    {!option.isHasImage
                                                        ? option.values.map((value: any, valueIdx: number) => (
                                                              <button
                                                                  key={valueIdx}
                                                                  onClick={() =>
                                                                      handleOptionChange(option.id, value.id)
                                                                  }
                                                                  className={`px-4 py-2.5 rounded-lg border-[1px] font-medium ${
                                                                      selectedOptions[option.id] === value.id
                                                                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                                                                          : 'border-gray-200 hover:border-blue-500 text-gray-700'
                                                                  }`}
                                                              >
                                                                  {value.value}
                                                              </button>
                                                          ))
                                                        : option.values.map((value: any, valueIdx: number) => (
                                                              <button
                                                                  key={valueIdx}
                                                                  onClick={() =>
                                                                      handleOptionChange(option.id, value.id)
                                                                  }
                                                                  className={`flex items-center gap-4 p-3 rounded-xl border-[1px] transition-all duration-100 text-left ${
                                                                      selectedOptions[option.id] === value.id
                                                                          ? 'border-blue-500 bg-blue-50'
                                                                          : 'border-gray-200 hover:border-blue-500 bg-white'
                                                                  }`}
                                                              >
                                                                  {value.image && (
                                                                      <img
                                                                          src={value.image}
                                                                          alt={value.value}
                                                                          className='w-10 h-10 rounded-lg object-cover bg-gray-100'
                                                                      />
                                                                  )}
                                                                  <div className='flex-1'>
                                                                      <div className='font-medium text-gray-900'>
                                                                          {value.value}
                                                                      </div>
                                                                  </div>
                                                                  {selectedOptions[option.id] === value.id && (
                                                                      <div className='ml-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center'>
                                                                          <div className='w-2 h-2 bg-white rounded-full'></div>
                                                                      </div>
                                                                  )}
                                                              </button>
                                                          ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ))}

                            {uiStockQuantity < 10 && uiStockQuantity > 0 && (
                                <div className='text-sm font-semibold text-red-500 mt-3'>
                                    Only {uiStockQuantity} left in stock!
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className='flex gap-6 mt-6 pb-1'>
                                <button
                                    onClick={() =>
                                        isAuthChecked && !isAuthenticated
                                            ? handleAddToCartUnAuth(product)
                                            : handleAddToCart()
                                    }
                                    className='flex-1 flex items-center justify-center border border-[1px] border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-3 px-6 rounded-lg transition-colors duration-100'
                                >
                                    {isAddCartLoading ? (
                                        <Loader2 size={18} className='inline-block mr-2 animate-spin' />
                                    ) : (
                                        <ShoppingBag size={18} className='inline-block mr-2' />
                                    )}
                                    {t('COMMON.USER.ADD_TO_CART')}
                                </button>

                                <button
                                    onClick={() =>
                                        isAuthChecked && !isAuthenticated ? handleBuyNowUnAuth(product) : handleBuyNow()
                                    }
                                    className='flex-1 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-100'
                                >
                                    <ShoppingCart size={18} className='inline-block mr-2' />
                                    {t('COMMON.USER.BUY_NOW')}
                                </button>
                            </div>

                            {/* Additional Info (giữ nguyên, đang comment) */}
                            {/* ... */}
                        </div>
                    </div>

                    <div className='mt-6 rounded-[15px] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.1)] bg-white'>
                        <div className='flex border-b border-gray-200'>
                            <button
                                onClick={() => setActiveTab('info')}
                                className={`flex items-center gap-3 px-6 py-4 font-semibold ${
                                    activeTab === 'info'
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                                }`}
                            >
                                <FileText className='w-5 h-5' />
                                {t('COMMON.USER.PRODUCT_DESCRIPTION')}
                            </button>
                            <button
                                onClick={() => setActiveTab('reviews')}
                                className={`flex items-center gap-3 px-6 py-4 font-semibold ${
                                    activeTab === 'reviews'
                                        ? 'bg-blue-600 text-white border-blue-600'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                                }`}
                            >
                                <Star className='w-5 h-5' />
                                {t('COMMON.USER.CUSTOMER_REVIEWS')}
                            </button>
                        </div>

                        <div>
                            {activeTab === 'info' && (
                                <div
                                    className='max-w-none tinymce'
                                    dangerouslySetInnerHTML={{ __html: product.detailDescription }}
                                />
                            )}

                            {activeTab === 'reviews' && (
                                <div className='space-y-6 p-6'>
                                    {/* Rating Summary */}
                                    <div className='flex flex-col lg:flex-row justify-center items-center gap-8 md:gap-6 py-2'>
                                        {/* Overall Rating */}
                                        <div className='text-center space-y-4'>
                                            <p className='text-lg font-semibold text-gray-700'>
                                                {t('COMMON.USER.AVERAGE_RATING')}
                                            </p>
                                            <div className='text-4xl font-bold text-blue-600'>{rating}/5</div>
                                            {renderStars(rating, 'w-[25px] h-[25px]', 'space-x-2.5')}
                                            <p className='text-sm text-gray-500'>
                                                {t('COMMON.USER.BASED_ON_REVIEWS', {
                                                    count: reviewCount
                                                })}
                                            </p>
                                        </div>

                                        {/* Rating Breakdown */}
                                        <div className='space-y-3 min-w-[350px]'>
                                            <RatingBar
                                                label={'5 ' + t('COMMON.USER.STARS')}
                                                value={fiveStarCount}
                                                total={reviewCount}
                                            />
                                            <RatingBar
                                                label={'4 ' + t('COMMON.USER.STARS')}
                                                value={fourStarCount}
                                                total={reviewCount}
                                            />
                                            <RatingBar
                                                label={'3 ' + t('COMMON.USER.STARS')}
                                                value={threeStarCount}
                                                total={reviewCount}
                                            />
                                            <RatingBar
                                                label={'2 ' + t('COMMON.USER.STARS')}
                                                value={twoStarCount}
                                                total={reviewCount}
                                            />
                                            <RatingBar
                                                label={'1 ' + t('COMMON.USER.STARS')}
                                                value={oneStarCount}
                                                total={reviewCount}
                                            />
                                        </div>
                                    </div>

                                    <hr className='border-gray-300 border-dashed -mx-6' />

                                    {/* Individual Reviews */}
                                    {reviews && reviews.length > 0 ? (
                                        <div className='space-y-8 px-0 md:px-24 pt-6'>
                                            {reviews.map((review, index) => (
                                                <div
                                                    key={index}
                                                    className='flex gap-6 pb-8 border-b border-gray-100 last:border-b-0'
                                                >
                                                    {/* User Info */}
                                                    <div className='flex flex-col items-center space-y-2 max-w-[220px] w-[220px]'>
                                                        <img
                                                            src={review.avatar || '/images/account.png'}
                                                            alt={review.fullName}
                                                            className='w-16 h-16 rounded-full object-cover border-2 border-gray-200'
                                                        />
                                                        <div className='text-center'>
                                                            <p className='font-semibold text-gray-800'>
                                                                {review.fullName}
                                                            </p>
                                                            <p className='text-sm mt-1 text-gray-500'>
                                                                {formatTime(review.createdAt)}
                                                            </p>
                                                            <p className='text-sm mt-0.5 text-gray-500'>
                                                                {formatDate(review.createdAt)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Review Content */}
                                                    <div className='flex-1 space-y-3'>
                                                        <StarRating rating={review.rating} />
                                                        <p className='text-gray-700 leading-relaxed'>
                                                            {review.comment}
                                                        </p>
                                                        {review.imageUrls && review.imageUrls.length > 0 && (
                                                            <ImageGalleryThumbnail
                                                                images={review.imageUrls.map((image, index) => ({
                                                                    id: index,
                                                                    src: image,
                                                                    alt: image.split('/').pop() || 'Image'
                                                                }))}
                                                            />
                                                        )}

                                                        <div className='flex items-center gap-8 pt-1'>
                                                            <button
                                                                onClick={() => {
                                                                    if (isAuthenticated)
                                                                        handleLikeDislike(review.id, 'like')
                                                                }}
                                                                className='flex items-center hover:scale-105 gap-2 text-green-500 hover:text-green-600 transition-colors'
                                                            >
                                                                <ThumbsUp
                                                                    className={`w-4 h-4 ${
                                                                        review.myInteraction === 'like' &&
                                                                        'fill-green-500'
                                                                    }`}
                                                                />
                                                                <span className='text-sm font-medium'>
                                                                    {review.likes}
                                                                </span>
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    if (isAuthenticated)
                                                                        handleLikeDislike(review.id, 'dislike')
                                                                }}
                                                                className='flex items-center hover:scale-105 gap-2 text-red-500 hover:text-red-600 transition-colors'
                                                            >
                                                                <ThumbsDown
                                                                    className={`w-4 h-4 ${
                                                                        review.myInteraction === 'dislike' &&
                                                                        'fill-red-500'
                                                                    }`}
                                                                />
                                                                <span className='text-sm font-medium'>
                                                                    {review.dislikes}
                                                                </span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <ObjectEmptyState isShowButton={false} title='Chưa có bài đánh giá nào' />
                                    )}

                                    <EnhancedPagination
                                        totalItems={reviewsResponse?.data?.totalItems || 0}
                                        itemsPerPage={5}
                                        currentPage={pageNumber}
                                        onPageChange={value => setPageNumber(value)}
                                        siblingCount={1}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <ProjectFormModal
                        isOpen={isShowProjectModal}
                        onClose={() => setIsShowProjectModal(false)}
                        productId={Number(productId) || 0}
                        selections={Object.entries(selectedOptions).map(([optionId, optionValueId]) => ({
                            optionId: Number(optionId),
                            optionValueId
                        }))}
                        productName={product.name}
                        currentPrice={uiPrice}
                    />

                    <FavoriteFormModal
                        isOpen={isShowFavoriteModal}
                        onClose={() => setIsShowFavoriteModal(false)}
                        productId={Number(productId) || 0}
                        variants={Object.entries(selectedOptions).map(([optionId, optionValueId]) => ({
                            optionId: Number(optionId),
                            optionValueId
                        }))}
                        productName={product.name}
                        currentPrice={uiPrice}
                        onChange={() => {
                            setFavoriteCount(prev => ({ ...prev, isFavorite: true, count: prev.count + 1 }))
                            refetchFavoriteCount()
                        }}
                    />
                </div>
            ) : (
                <ObjectEmptyState title='Không tìm thấy sản phẩm' type='product' />
            )}

            <ProductSection title={t('COMMON.USER.RECOMMENDED_PRODUCTS')} products={productsFlashSale} viewAll={true} />
        </div>
    )
}

type RatingBarProps = {
    label: string
    value: number
    total: number
}

const RatingBar = ({ label, value, total }: RatingBarProps) => {
    const valuePercentage = Math.round((value / (total || 1)) * 100)

    return (
        <div className='flex items-center gap-5'>
            <span className='font-medium text-gray-700 w-12'>{label}</span>
            <div className='flex-1 bg-gray-200 rounded-full h-2 overflow-hidden'>
                <div
                    className='bg-blue-600 h-2 rounded-full transition-all duration-100'
                    style={{ width: `${valuePercentage}%` }}
                />
            </div>
            <span className='text-gray-500 w-8'>{value}</span>
        </div>
    )
}

type StarRatingProps = {
    rating: number
    size?: string
}

const StarRating = ({ rating }: StarRatingProps) => {
    return (
        <div className='flex items-center gap-1'>
            {[...Array(5)].map((_, i) => (
                <Star
                    key={i}
                    className={`w-[18px] h-[18px] ${i < rating ? 'fill-[#ffba17] text-[#ffba17]' : 'text-gray-300'}`}
                />
            ))}
        </div>
    )
}

export default ProductDetail
