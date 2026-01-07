'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Filter, Shield, Clock, CheckCircle, XCircle, Package, AlertCircle } from 'lucide-react'
import InfiniteScroll from 'react-infinite-scroll-component'
import { useTranslation } from 'react-i18next'
import { useUserGetAllWarrantiesQuery } from '@/services/WarrantyService'
import { formatDate } from '@/common/format'
import { IWarrantyFilter, IWarranty } from '@/models/Warranty'
import Loading from '@/components/Loading'
import { debounce } from 'lodash'
import EmptyItem from '@/components/EmptyItem'

const WARRANTY_STATUSES = ['Active', 'Expired', 'Claimed']

export default function UserWarrantyContent() {
    const { t } = useTranslation('common')
    const router = useRouter()

    const [warranties, setWarranties] = useState<IWarranty[]>([])
    const [hasMore, setHasMore] = useState(true)
    const [showEmptyState, setShowEmptyState] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [isFilterOpen, setIsFilterOpen] = useState(false)

    const [filter, setFilter] = useState<IWarrantyFilter>({
        pageSize: 10,
        pageNumber: 1,
        warrantyStatus: undefined
    })

    const { data: warrantyData } = useUserGetAllWarrantiesQuery(filter, {
        refetchOnMountOrArgChange: true
    })

    useEffect(() => {
        if (warrantyData?.data?.items) {
            const newWarranties = warrantyData.data.items

            if (filter.pageNumber === 1) {
                setWarranties(newWarranties)
                setShowEmptyState(newWarranties.length === 0)
            } else {
                setWarranties(prev => [...prev, ...newWarranties])
            }

            setHasMore(newWarranties.length >= 10)
        }
        setIsLoading(false)
    }, [warrantyData, filter.pageNumber])

    const getStatusDetails = (status: string, endDate: string) => {
        const isExpired = new Date(endDate) < new Date()

        if (isExpired) {
            return {
                label: t('COMMON.WARRANTY.EXPIRED'),
                bgColor: '#ff5630',
                textColor: '#fff',
                icon: <XCircle className='w-5 h-5' />
            }
        }

        if (status === 'Active') {
            return {
                label: t('COMMON.WARRANTY.ACTIVE'),
                bgColor: '#15cf23',
                textColor: '#fff',
                icon: <CheckCircle className='w-5 h-5' />
            }
        }

        if (status === 'Claimed') {
            return {
                label: t('COMMON.WARRANTY.CLAIMED'),
                bgColor: '#ff9800',
                textColor: '#fff',
                icon: <AlertCircle className='w-5 h-5' />
            }
        }

        return {
            label: status,
            bgColor: '#607d8b',
            textColor: '#fff',
            icon: <Shield className='w-5 h-5' />
        }
    }

    const calculateRemainingDays = (endDate: string) => {
        const today = new Date()
        const end = new Date(endDate)
        const diffTime = end.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays
    }

    const handleChangeTab = (tab?: string) => {
        setFilter({
            ...filter,
            warrantyStatus: tab,
            pageNumber: 1
        })
        setWarranties([])
    }

    const debouncedSetFilter = useCallback(
        debounce(value => {
            setWarranties([])
            setFilter({
                ...filter,
                pageNumber: 1,
                serialNumber: value
            })
        }, 300),
        [filter]
    )

    const handleSearchKeyword = (value: string) => {
        debouncedSetFilter(value)
    }

    if (isLoading && filter.pageNumber === 1) return <Loading />

    return (
        <div className='min-h-screen'>
            <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
                <div className='mb-6'>
                    <h1 className='text-2xl font-bold text-gray-900 flex items-center gap-3'>
                        <Shield className='w-8 h-8 text-blue-600' />
                        Quản lý bảo hành
                    </h1>
                    <p className='text-gray-600 mt-1'>
                        Tra cứu và theo dõi tình trạng bảo hành các sản phẩm bạn đã mua.
                    </p>
                </div>

                {/* Search & Filter */}
                <div className='flex flex-col md:flex-row md:items-center justify-between gap-5 mb-6'>
                    <div className='relative w-full sm:max-w-xs'>
                        <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                            <Search className='h-5 w-5 text-gray-400' />
                        </div>
                        <input
                            type='text'
                            onChange={e => handleSearchKeyword(e.target.value.trim())}
                            className='pl-10 w-full sm:w-[400px] border border-gray-300 rounded-lg py-3 outline-none focus:ring-blue-500 focus:border-blue-500'
                            placeholder='Tìm kiếm theo số serial...'
                        />
                    </div>

                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className='px-6 py-3 bg-white border border-[#3675ff] text-[#3675ff] rounded-lg hover:bg-blue-50 transition flex items-center font-medium'
                    >
                        <Filter className='h-5 w-5 mr-2' />
                        {t('COMMON.USER.FILTER')}
                    </button>
                </div>

                {/* Status Tabs */}
                {isFilterOpen && (
                    <div className='mb-6 bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-wrap gap-3'>
                        <button
                            onClick={() => handleChangeTab(undefined)}
                            className={`px-5 py-2.5 rounded-lg text-base font-medium ${
                                !filter.warrantyStatus
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                        >
                            Tất cả
                        </button>
                        {WARRANTY_STATUSES.map(stt => (
                            <button
                                key={stt}
                                onClick={() => handleChangeTab(stt)}
                                className={`px-5 py-2.5 rounded-lg text-base font-medium ${
                                    filter.warrantyStatus === stt
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                            >
                                {stt === 'Active' && 'Đang bảo hành'}
                                {stt === 'Expired' && 'Hết hạn'}
                                {stt === 'Claimed' && 'Đã yêu cầu'}
                            </button>
                        ))}
                    </div>
                )}

                {/* No warranties */}
                {showEmptyState ? (
                    <EmptyItem
                        icon={<Shield className='w-10 h-10 text-blue-600' />}
                        title='Chưa có thông tin bảo hành'
                        description='Bạn chưa có sản phẩm nào trong danh sách bảo hành.'
                        buttonText='Mua sắm ngay'
                        onClick={() => router.push('/products')}
                    />
                ) : (
                    <InfiniteScroll
                        dataLength={warranties.length}
                        style={{ overflow: 'visible' }}
                        next={() => setFilter({ ...filter, pageNumber: filter.pageNumber + 1 })}
                        hasMore={hasMore}
                        loader={<Loading />}
                    >
                        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'>
                            {warranties.map(warranty => {
                                const statusDetails = getStatusDetails(warranty.warrantyStatus, warranty.warrantyEnd)
                                const remainingDays = calculateRemainingDays(warranty.warrantyEnd)
                                const isExpired = remainingDays < 0

                                return (
                                    <div
                                        key={warranty.id}
                                        className='group relative bg-white rounded-2xl border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300 overflow-hidden'
                                    >
                                        {/* Status Badge - Top Right */}
                                        {/* <div className='absolute top-4 right-4 z-10'>
                                            <span
                                                className='px-3 py-1 rounded-full text-xs font-semibold shadow-sm'
                                                style={{
                                                    backgroundColor: statusDetails.bgColor,
                                                    color: statusDetails.textColor
                                                }}
                                            >
                                                {statusDetails.label}
                                            </span>
                                        </div> */}

                                        {/* Product Info */}
                                        <div className='p-5 pb-4'>
                                            <div className='flex items-start gap-3 mb-4'>
                                                <div className='flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md'>
                                                    <Shield className='w-6 h-6 text-white' />
                                                </div>
                                                <div className='flex-1 min-w-0'>
                                                    <h3 className='text-base font-bold text-gray-900 leading-tight mb-1 line-clamp-2'>
                                                        {warranty.productName}
                                                    </h3>
                                                    <p className='text-xs text-gray-500 font-mono'>
                                                        {warranty.serialNumber}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Time Info */}
                                            <div className='space-y-3 mb-4'>
                                                <div className='flex items-center gap-2 text-sm'>
                                                    <Clock className='w-4 h-4 text-gray-400 flex-shrink-0' />
                                                    <div className='flex-1 min-w-0'>
                                                        <span className='text-gray-600 text-xs block'>
                                                            Hạn bảo hành
                                                        </span>
                                                        <span className='text-gray-900 font-medium'>
                                                            {formatDate(warranty.warrantyEnd)}
                                                        </span>
                                                    </div>
                                                </div>

                                                {warranty.orderCode && (
                                                    <div className='flex items-center gap-2 text-sm'>
                                                        <Package className='w-4 h-4 text-gray-400 flex-shrink-0' />
                                                        <div className='flex-1 min-w-0'>
                                                            <span className='text-gray-600 text-xs block'>
                                                                Đơn hàng
                                                            </span>
                                                            <span className='text-blue-600 font-medium'>
                                                                {warranty.orderCode}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Remaining Days Badge */}
                                            {!isExpired ? (
                                                <div className='flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-lg'>
                                                    <CheckCircle className='w-4 h-4 text-emerald-600' />
                                                    <span className='text-sm font-semibold text-emerald-700'>
                                                        Còn {remainingDays} ngày
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className='flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-lg'>
                                                    <XCircle className='w-4 h-4 text-red-600' />
                                                    <span className='text-sm font-semibold text-red-700'>
                                                        Hết hạn {Math.abs(remainingDays)} ngày
                                                    </span>
                                                </div>
                                            )}

                                            {/* Description */}
                                            {warranty.description && (
                                                <div className='mt-3 pt-3 border-t border-gray-100'>
                                                    <p className='text-xs text-gray-600 line-clamp-2'>
                                                        {warranty.description}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Action Buttons */}
                                        <div className='px-5 py-3 bg-gray-50/80 border-t border-gray-100 flex gap-2'>
                                            {!isExpired && warranty.warrantyStatus === 'active' && (
                                                <button
                                                    onClick={() => router.push('/#contact')}
                                                    className='flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors'
                                                >
                                                    Bảo hành
                                                </button>
                                            )}
                                            <button
                                                onClick={() => router.push('/#contact')}
                                                className='flex-1 px-3 py-2 bg-white hover:bg-gray-100 text-gray-700 text-sm font-medium rounded-lg border border-gray-200 transition-colors'
                                            >
                                                Hỗ trợ
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </InfiniteScroll>
                )}
            </div>
        </div>
    )
}
