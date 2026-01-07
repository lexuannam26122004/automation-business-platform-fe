// components/ImageSearchButtonPro.tsx
'use client'

import { Camera, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'

export default function ImageSearchButtonPro({ onSearch }: { onSearch: (file: File) => Promise<void> }) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const handleFile = async (file: File) => {
        if (!file) return

        // 1. Tạo preview ngay lập tức cho người dùng thấy
        const url = URL.createObjectURL(file)
        setPreviewUrl(url)
        setLoading(true)

        try {
            // 2. Gọi hàm search thật (của bạn – visual search CLIP)
            await onSearch(file)
        } catch {
            alert('Lỗi khi tìm kiếm ảnh, thử lại nhé!')
        } finally {
            setLoading(false)
        }
    }

    const closePreview = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl)
        setPreviewUrl(null)
        setLoading(false)
    }

    return (
        <>
            {/* Nút bấm chụp/tải ảnh */}
            <button
                onClick={() => inputRef.current?.click()}
                disabled={loading}
                className={`relative px-8 py-4 rounded-xl font-bold text-white transition-all shadow-lg flex items-center gap-3
          ${
              loading
                  ? 'bg-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-2xl hover:scale-105'
          }`}
            >
                <Camera size={26} />
                Tìm bằng ảnh
                {loading && <Loader2 className='animate-spin ml-2' />}
            </button>

            {/* Input ẩn */}
            <input
                type='file'
                accept='image/*'
                capture='environment'
                ref={inputRef}
                className='hidden'
                onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
            />

            {/* Preview + Loading overlay – đẹp như Shopee */}
            {previewUrl && (
                <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 p-6'>
                    <div className='relative max-w-lg w-full'>
                        {/* Nút đóng */}
                        <button
                            onClick={closePreview}
                            className='absolute -top-4 -right-4 bg-white rounded-full p-2 shadow-xl hover:bg-gray-200 transition z-10'
                        >
                            <X size={28} />
                        </button>

                        {/* Ảnh preview */}
                        <div className='relative rounded-2xl overflow-hidden shadow-2xl'>
                            <img
                                src={previewUrl}
                                alt='Ảnh bạn vừa chọn'
                                className={`w-full max-h-screen object-contain transition-all ${
                                    loading ? 'blur-sm brightness-50' : ''
                                }`}
                            />

                            {/* Loading overlay siêu đẹp */}
                            {loading && (
                                <div className='absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-60'>
                                    <Loader2 className='w-16 h-16 text-white animate-spin mb-4' />
                                    <p className='text-white text-xl font-semibold animate-pulse'>
                                        Đang phân tích bằng AI...
                                    </p>
                                    <p className='text-gray-300 text-sm mt-2'>Vui lòng chờ 2-3 giây</p>
                                </div>
                            )}
                        </div>

                        {!loading && (
                            <p className='text-center text-white mt-4 text-lg font-medium'>
                                Đã tìm thấy sản phẩm tương tự! 👇
                            </p>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}
