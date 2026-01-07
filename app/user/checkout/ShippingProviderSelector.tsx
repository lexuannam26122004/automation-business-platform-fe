import React from 'react'
import { Check, Loader2, Truck, Clock, Info } from 'lucide-react'
import { formatCurrency } from '@/common/format'

export interface ShippingProvider {
    id: 'ghn' | 'ghtk'
    name: string
    logo: string
    fee?: number
    estimatedTime?: string
    loading?: boolean
    error?: string
    // Chi tiết phí cho GHN
    serviceFee?: number
    insuranceFee?: number
    // Chi tiết phí cho GHTK
    areaName?: string
}

interface ShippingProviderSelectorProps {
    providers: ShippingProvider[]
    selectedProvider: 'ghn' | 'ghtk'
    onProviderChange: (providerId: 'ghn' | 'ghtk') => void
    onFeeCalculated?: (providerId: 'ghn' | 'ghtk', fee: number) => void
}

const ShippingProviderSelector: React.FC<ShippingProviderSelectorProps> = ({
    providers,
    selectedProvider,
    onProviderChange
}) => {
    return (
        <div className='rounded-[15px] overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.1)] bg-white'>
            <div className='px-6 h-[66px] flex items-center border-b border-gray-100'>
                <Truck className='w-5 h-5 text-blue-600 mr-3' />
                <h2 className='font-bold text-[18px] text-gray-800'>Đơn vị vận chuyển</h2>
            </div>

            <div className='p-6'>
                <div className='space-y-5'>
                    {providers.map(provider => {
                        const isSelected = selectedProvider === provider.id
                        const hasData = provider.fee !== undefined

                        return (
                            <div
                                key={provider.id}
                                className={`group relative rounded-xl transition-all duration-300 ${
                                    isSelected
                                        ? 'bg-white shadow-md border-0'
                                        : 'bg-white hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] shadow'
                                }`}
                            >
                                <div
                                    className='p-5 cursor-pointer'
                                    onClick={() => !provider.loading && onProviderChange(provider.id)}
                                >
                                    <div className='flex items-center'>
                                        <div
                                            className={`w-6 h-6 flex-shrink-0 rounded-full border ${
                                                isSelected
                                                    ? 'border-blue-600 bg-blue-600'
                                                    : 'border-gray-300 group-hover:border-blue-400'
                                            } flex items-center justify-center`}
                                        >
                                            {isSelected && <Check className='w-4 h-4 text-white' />}
                                        </div>

                                        <div className='ml-4 bg-white rounded-lg shadow-sm'>
                                            <img
                                                src={provider.logo}
                                                alt={provider.name}
                                                className='w-10 h-10 rounded-[8px] object-cover shadow-[0_4px_16px_rgba(0,0,0,0.1)]'
                                            />
                                        </div>

                                        <div className='ml-4 flex-grow'>
                                            <label className='font-medium text-gray-800 cursor-pointer'>
                                                {provider.name}
                                            </label>

                                            {provider.loading ? (
                                                <div className='flex items-center text-gray-500 text-sm mt-0.5'>
                                                    <Loader2 className='w-3 h-3 animate-spin mr-2' />
                                                    Đang tính phí vận chuyển...
                                                </div>
                                            ) : provider.error ? (
                                                <p className='text-red-500 text-sm mt-0.5'>{provider.error}</p>
                                            ) : hasData ? (
                                                <div className='space-y-2 mt-1'>
                                                    {/* Tổng phí */}
                                                    <div className='flex items-center'>
                                                        <span className='text-sm text-gray-500 min-w-[110px]'>
                                                            Tổng phí:
                                                        </span>
                                                        <span className='font-bold text-blue-600 text-base'>
                                                            {formatCurrency(provider.fee!)}
                                                        </span>
                                                    </div>

                                                    {/* Chi tiết phí cho GHN */}
                                                    {provider.id === 'ghn' && provider.serviceFee !== undefined && (
                                                        <div className='pl-2 space-y-0.5 border-l-2 border-orange-200'>
                                                            <div className='flex items-center text-[13px]'>
                                                                <span className='text-gray-500 min-w-[100px]'>
                                                                    Phí dịch vụ:
                                                                </span>
                                                                <span className='text-gray-700 font-medium'>
                                                                    {formatCurrency(provider.serviceFee)}
                                                                </span>
                                                            </div>
                                                            {provider.insuranceFee !== undefined &&
                                                                provider.insuranceFee > 0 && (
                                                                    <div className='flex items-center text-[13px]'>
                                                                        <span className='text-gray-500 min-w-[100px]'>
                                                                            Phí bảo hiểm:
                                                                        </span>
                                                                        <span className='text-gray-700 font-medium'>
                                                                            {formatCurrency(provider.insuranceFee)}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                        </div>
                                                    )}

                                                    {/* Chi tiết phí cho GHTK */}
                                                    {provider.id === 'ghtk' && (
                                                        <div className='pl-2 space-y-0.5 border-l-2 border-green-200'>
                                                            {provider.areaName && (
                                                                <div className='flex items-center text-[13px]'>
                                                                    <span className='text-gray-500 min-w-[100px]'>
                                                                        Khu vực:
                                                                    </span>
                                                                    <span className='text-gray-700 font-medium capitalize'>
                                                                        {provider.areaName.replace('area', 'Vùng ')}
                                                                    </span>
                                                                </div>
                                                            )}
                                                            {provider.insuranceFee !== undefined &&
                                                                provider.insuranceFee > 0 && (
                                                                    <div className='flex items-center text-[13px]'>
                                                                        <span className='text-gray-500 min-w-[100px]'>
                                                                            Phí bảo hiểm:
                                                                        </span>
                                                                        <span className='text-gray-700 font-medium'>
                                                                            {formatCurrency(provider.insuranceFee)}
                                                                        </span>
                                                                    </div>
                                                                )}
                                                        </div>
                                                    )}

                                                    {/* Thời gian giao hàng */}
                                                    {provider.estimatedTime && (
                                                        <div className='flex items-center text-sm text-gray-500 pt-1'>
                                                            <Clock className='w-4 h-4 mr-2' />
                                                            <span className=''>{provider.estimatedTime}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className='text-gray-500 text-sm mt-0.5'>
                                                    Nhập đầy đủ địa chỉ để tính phí
                                                </p>
                                            )}
                                        </div>

                                        {hasData && !provider.loading && (
                                            <div className='ml-auto'>
                                                {isSelected && (
                                                    <div className='bg-green-50 text-green-600 px-3 py-1.5 rounded-full text-xs font-medium'>
                                                        Đã chọn
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {isSelected && hasData && !provider.loading && (
                                        <div className='mt-4 pl-10'>
                                            <div className='bg-blue-50 py-3 px-4 rounded-lg border border-blue-100'>
                                                <div className='flex items-start'>
                                                    <Info className='w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0' />
                                                    <div className='text-gray-700 text-[15px]'>
                                                        <p className='font-medium mb-1'>Dịch vụ {provider.name}</p>
                                                        <p>
                                                            {provider.id === 'ghn'
                                                                ? 'Giao hàng nhanh với hệ thống bưu cục rộng khắp'
                                                                : 'Giao hàng tiết kiệm với giá cước ưu đãi'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {isSelected && (
                                    <div className='absolute inset-0 border-2 border-blue-500 rounded-xl pointer-events-none'></div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* So sánh phí */}
                {providers.every(p => p.fee !== undefined && !p.loading) && (
                    <div className='mt-5 bg-gray-50/80 rounded-lg p-4 border border-gray-200'>
                        <div className='flex items-center justify-between'>
                            <div>
                                <p className='text-[15px] font-medium text-gray-700'>So sánh phí vận chuyển</p>
                                <p className='text-sm text-[#2563eb] mt-1'>
                                    Chênh lệch:{' '}
                                    {formatCurrency(Math.abs((providers[0].fee || 0) - (providers[1].fee || 0)))}
                                </p>
                            </div>
                            <div className='text-right'>
                                {providers[0].fee! < providers[1].fee! ? (
                                    <span className='text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-full font-medium'>
                                        {providers[0].name} rẻ hơn
                                    </span>
                                ) : providers[0].fee! > providers[1].fee! ? (
                                    <span className='text-xs bg-green-50 text-green-600 px-3 py-1.5 rounded-full font-medium'>
                                        {providers[1].name} rẻ hơn
                                    </span>
                                ) : (
                                    <span className='text-xs bg-gray-50 text-gray-600 px-3 py-1.5 rounded-full font-medium'>
                                        Phí bằng nhau
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ShippingProviderSelector
