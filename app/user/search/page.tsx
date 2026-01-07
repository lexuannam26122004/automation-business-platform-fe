'use client'

import { useState } from 'react'
import VoiceSearchButton from './VoiceSearchButton'
import ImageSearchButtonPro from './ImageSearchButtonPro'
import ProductCard from '../ProductCard'

export default function Home() {
    const [query, setQuery] = useState('')
    const [products, setProducts] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    const textSearch = async () => {
        if (!query.trim()) return
        setLoading(true)
        const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`)
        const data = await res.json()
        setProducts(data)
        setLoading(false)
    }

    const realImageSearch = async (file: File) => {
        setLoading(true)
        const form = new FormData()
        form.append('image', file)

        const res = await fetch('http://localhost:5000/api/products/search-by-image', {
            method: 'POST',
            body: form
        })
        const data = await res.json()
        setProducts(data)
        setLoading(false)
    }

    return (
        <div className='min-h-screen bg-gray-50'>
            <div className='max-w-7xl mx-auto p-6'>
                <h1 className='text-4xl font-bold text-center mb-8'>Tìm kiếm sản phẩm thông minh</h1>

                {/* Thanh tìm kiếm siêu pro */}
                <div className='bg-white rounded-2xl shadow-xl p-6 mb-10 border'>
                    <div className='flex flex-wrap gap-4 items-center'>
                        <input
                            type='text'
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && textSearch()}
                            placeholder='Nhập, nói hoặc chụp ảnh để tìm...'
                            className='flex-1 px-6 py-4 text-lg border rounded-xl outline-none focus:border-blue-500'
                        />
                        <VoiceSearchButton onTranscript={text => setQuery(text)} />
                        <ImageSearchButtonPro onSearch={async file => await realImageSearch(file)} />
                        <button
                            onClick={textSearch}
                            className='px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition'
                        >
                            Tìm kiếm
                        </button>
                    </div>
                </div>

                {/* Kết quả */}
                {loading && <p className='text-center text-xl'>Đang tìm kiếm bằng AI...</p>}
                <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6'>
                    {products.map((p: any) => (
                        <ProductCard key={p.id} product={p} source='search' />
                    ))}
                </div>
                {products.length === 0 && !loading && (
                    <p className='text-center text-gray-500 text-xl mt-20'>
                        Hãy thử nói hoặc chụp ảnh một sản phẩm nhé! 🎤📷
                    </p>
                )}
            </div>
        </div>
    )
}
