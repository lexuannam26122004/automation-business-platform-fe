// components/ImageSearchPreview.tsx
'use client'

import { X, Loader2 } from 'lucide-react'

interface ImageSearchPreviewProps {
    imageUrl: string | null
    isLoading: boolean
    onClear: () => void
}

export default function ImageSearchPreview({ imageUrl, isLoading, onClear }: ImageSearchPreviewProps) {
    if (!imageUrl) return null

    return (
        <div className='mb-4 bg-white rounded-[15px] shadow-[0_4px_16px_rgba(0,0,0,0.1)] shadow border border-blue-100 overflow-hidden'>
            <div className='bg-gradient-to-r from-blue-600 flex items-center justify-between to-blue-400 px-6 py-4 rounded-t-[14px]'>
                <h2 className='text-white font-bold text-lg'>Kết quả tìm kiếm bằng ảnh</h2>
                <button onClick={onClear} className='hover:bg-white/20 rounded-full p-1 transition text-white'>
                    <X size={20} />
                </button>
            </div>

            <div className='p-6 flex flex-col md:flex-row items-center gap-6'>
                {/* Ảnh preview */}
                <div className='relative'>
                    <div className='rounded-xl overflow-hidden shadow-md border border-gray-200'>
                        <img
                            src={imageUrl}
                            alt='Ảnh bạn vừa tìm kiếm'
                            className={`w-64 h-64 object-cover transition-all ${isLoading ? 'blur-md' : ''}`}
                        />
                    </div>
                    {isLoading && (
                        <div className='absolute inset-0 bg-black/30 rounded-xl flex flex-col items-center justify-center'>
                            <Loader2 className='w-12 h-12 text-white animate-spin mb-3' />
                            <p className='text-white font-medium'>Đang tìm sản phẩm tương tự...</p>
                        </div>
                    )}
                </div>

                {/* Thông tin */}
                <div className='text-center md:text-left'>
                    <h3 className='text-xl font-semibold text-blue-500 mb-3'>
                        {isLoading ? 'AI đang phân tích ảnh...' : 'Đã tìm thấy sản phẩm tương tự!'}
                    </h3>
                    <p className='text-blue-500 leading-relaxed'>
                        {isLoading
                            ? 'Hệ thống đang sử dụng mô hình CLIP (OpenAI) để tìm sản phẩm có hình ảnh giống nhất trong kho hàng.'
                            : 'Dưới đây là các sản phẩm phù hợp nhất với ảnh bạn cung cấp. Độ tương đồng được tính bằng AI.'}
                    </p>
                    {!isLoading && (
                        <div className='mt-4 flex items-center justify-center md:justify-start gap-2 text-green-500 font-medium'>
                            <svg className='w-6 h-6' fill='currentColor' viewBox='0 0 20 20'>
                                <path
                                    fillRule='evenodd'
                                    d='M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
                                    clipRule='evenodd'
                                />
                            </svg>
                            Tìm kiếm thành công!
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
