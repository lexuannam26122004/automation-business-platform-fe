'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, X, Mic, Camera, Loader2 } from 'lucide-react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface AdvancedSearchInputProps {
    products: string[]
    onProductSelect: (productName: string) => void
}

const MAX_SUGGESTIONS = 10

const removeDiacritics = (str: string): string => {
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, c => (c === 'đ' ? 'd' : 'D'))
}

const levenshteinDistance = (str1: string, str2: string): number => {
    const len1 = str1.length
    const len2 = str2.length
    const matrix = Array(len2 + 1)
        .fill(null)
        .map(() => Array(len1 + 1).fill(0))

    for (let i = 0; i <= len1; i++) matrix[0][i] = i
    for (let j = 0; j <= len2; j++) matrix[j][0] = j

    for (let j = 1; j <= len2; j++) {
        for (let i = 1; i <= len1; i++) {
            const cost = str1[i - 1] === str2[j - 1] ? 0 : 1
            matrix[j][i] = Math.min(matrix[j][i - 1] + 1, matrix[j - 1][i] + 1, matrix[j - 1][i - 1] + cost)
        }
    }

    return matrix[len2][len1]
}

const calculateSimilarity = (str1: string, str2: string): number => {
    const maxLen = Math.max(str1.length, str2.length)
    if (maxLen === 0) return 1
    const distance = levenshteinDistance(str1, str2)
    return 1 - distance / maxLen
}

const smartSearch = (products: string[], query: string): string[] => {
    if (!query.trim()) return products.slice(0, MAX_SUGGESTIONS)

    const normalizedQuery = removeDiacritics(query.toLowerCase()).trim()
    const queryWords = normalizedQuery.split(/\s+/).filter(Boolean)

    const scored = products.map(product => {
        const normalizedProduct = removeDiacritics(product.toLowerCase())
        const productWords = normalizedProduct.split(/\s+/)
        let score = 0

        // 🔥 PRIORITY 1: Exact full match (100 điểm)
        if (normalizedProduct === normalizedQuery) {
            score += 100
        }

        // 🔥 PRIORITY 2: Contains full query (80 điểm)
        if (normalizedProduct.includes(normalizedQuery)) {
            score += 80
        }

        // 🔥 PRIORITY 3: Starts with query (60 điểm)
        if (normalizedProduct.startsWith(normalizedQuery)) {
            score += 60
        }

        // 🔥 PRIORITY 4: Word-level matching (quan trọng nhất!)
        queryWords.forEach(queryWord => {
            // Bỏ qua từ quá ngắn (1-2 ký tự) để tránh false positive
            if (queryWord.length <= 2) return

            productWords.forEach(productWord => {
                // 1. Exact word match (50 điểm)
                if (productWord === queryWord) {
                    score += 50
                }
                // 2. Word starts with query word (30 điểm)
                else if (productWord.startsWith(queryWord)) {
                    score += 30
                }
                // 3. Fuzzy match NHƯNG chỉ cho từ dài >= 4 ký tự
                else if (queryWord.length >= 4 && productWord.length >= 4) {
                    const similarity = calculateSimilarity(queryWord, productWord)
                    // Tăng ngưỡng từ 0.6 lên 0.75 để chặt chẽ hơn
                    if (similarity > 0.75) {
                        score += similarity * 15
                    }
                }
            })
        })

        // 🔥 PRIORITY 5: Acronym matching (ví dụ: "cb" -> "cảm biến")
        if (queryWords.length === 1 && queryWords[0].length <= 3) {
            const acronym = productWords.map(w => w[0]).join('')
            if (acronym.startsWith(queryWords[0])) {
                score += 25
            }
        }

        // 🔥 PRIORITY 6: Partial phrase match trong product
        if (normalizedQuery.length >= 4) {
            // Chỉ dùng cho query dài
            const similarity = calculateSimilarity(normalizedQuery, normalizedProduct)
            if (similarity > 0.5) {
                score += similarity * 10
            }
        }

        return { product, score }
    })

    return scored
        .filter(item => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_SUGGESTIONS)
        .map(item => item.product)
}

// const highlightMatch = (text: string, searchTerm: string): React.ReactNode => {
//     if (!searchTerm.trim()) return text
//     const normalizedSearch = removeDiacritics(searchTerm.toLowerCase())
//     const keywords = normalizedSearch.split(/\s+/).filter(Boolean)
//     const parts = text.split(/(\s+)/).map((part, idx) => {
//         const normalizedPart = removeDiacritics(part.toLowerCase())
//         const match = keywords.some(
//             kw =>
//                 normalizedPart.includes(kw) ||
//                 normalizedPart.startsWith(kw) ||
//                 calculateSimilarity(kw, normalizedPart) > 0.7
//         )
//         return match ? (
//             <span key={idx} className='bg-blue-100 text-blue-800 px-1 rounded font-medium'>
//                 {part}
//             </span>
//         ) : (
//             part
//         )
//     })
//     return <>{parts}</>
// }

const highlightMatch = (text: string, searchTerm: string): React.ReactNode => {
    if (!searchTerm.trim()) return text

    const normalizedSearch = removeDiacritics(searchTerm.toLowerCase())
    const normalizedText = removeDiacritics(text.toLowerCase())
    const keywords = normalizedSearch.split(/\s+/).filter(w => w.length > 2) // Chỉ highlight từ dài

    // Tìm vị trí match chính xác
    const matches: { start: number; end: number }[] = []

    // 1. Highlight exact phrase
    const idx = normalizedText.indexOf(normalizedSearch)
    if (idx !== -1) {
        matches.push({ start: idx, end: idx + normalizedSearch.length })
    } else {
        // 2. Highlight individual words
        keywords.forEach(keyword => {
            const words = normalizedText.split(/\s+/)
            let position = 0
            words.forEach(word => {
                const wordStart = normalizedText.indexOf(word, position)
                if (word === keyword || word.startsWith(keyword)) {
                    matches.push({ start: wordStart, end: wordStart + word.length })
                }
                position = wordStart + word.length
            })
        })
    }

    if (matches.length === 0) return text

    // Merge overlapping matches
    matches.sort((a, b) => a.start - b.start)
    const merged: { start: number; end: number }[] = []
    matches.forEach(match => {
        if (merged.length === 0 || merged[merged.length - 1].end < match.start) {
            merged.push(match)
        } else {
            merged[merged.length - 1].end = Math.max(merged[merged.length - 1].end, match.end)
        }
    })

    // Build highlighted result
    const result: React.ReactNode[] = []
    let lastIndex = 0
    merged.forEach(({ start, end }) => {
        result.push(text.substring(lastIndex, start))
        result.push(
            <span key={start} className='bg-blue-100 text-blue-800 rounded font-medium'>
                {text.substring(start, end)}
            </span>
        )
        lastIndex = end
    })
    result.push(text.substring(lastIndex))

    return <>{result}</>
}

const AdvancedSearchInput: React.FC<AdvancedSearchInputProps> = ({ products, onProductSelect }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [suggestions, setSuggestions] = useState<string[]>([])
    const [selectedIndex, setSelectedIndex] = useState<number>(-1)
    const [searchQuery, setSearchQuery] = useState('')
    const [listening, setListening] = useState(false)
    const router = useRouter()

    const containerRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const searchParams = useSearchParams()
    const keyword = searchParams.get('keyword') || ''

    useEffect(() => {
        setSearchQuery(keyword)
    }, [keyword])
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSuggestions(products.slice(0, MAX_SUGGESTIONS))
            return
        }
        const matches = smartSearch(products, searchQuery)
        setSuggestions(matches)
        setSelectedIndex(-1)
    }, [searchQuery, products])

    // Click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // === VOICE SEARCH ===
    const startVoice = () => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        if (!SpeechRecognition) {
            alert('Trình duyệt chưa hỗ trợ giọng nói (dùng Chrome/Edge nhé!)')
            return
        }
        const recognition = new SpeechRecognition()
        recognition.lang = 'vi-VN'
        recognition.interimResults = true

        recognition.onresult = (e: any) => {
            const transcript = Array.from(e.results)
                .map((result: any) => result[0].transcript)
                .join('')
            setSearchQuery(transcript)
        }

        recognition.onend = () => setListening(false)
        recognition.onerror = () => setListening(false)

        recognition.start()
        setListening(true)
    }

    const pathname = usePathname()

    const handleImageSelect = async (file: File) => {
        // Tạo preview URL
        const previewUrl = URL.createObjectURL(file)

        // Lưu file vào sessionStorage để persist qua navigation
        const reader = new FileReader()
        reader.onload = e => {
            const base64 = e.target?.result as string
            sessionStorage.setItem('imageSearchFile', base64)
            sessionStorage.setItem('imageSearchFileName', file.name)
            sessionStorage.setItem('imageSearchFileType', file.type)
        }
        reader.readAsDataURL(file)

        // Luôn luôn update URL để trigger useEffect trong AutomationShop
        const params = new URLSearchParams(window.location.search)
        params.set('search_by_image', 'true')
        params.set('img_preview', previewUrl)

        if (pathname?.includes('/user/products')) {
            // Nếu đang ở trang products → replace URL (không tạo history mới)
            router.replace(`/user/products?${params.toString()}`)
        } else {
            // Nếu ở trang khác → push để navigate
            router.push(`/user/products?${params.toString()}`)
        }
    }

    // Các hàm cũ giữ nguyên
    const handleInputFocus = () => {
        setIsDropdownOpen(true)
        if (!searchQuery.trim()) setSuggestions(products.slice(0, MAX_SUGGESTIONS))
    }

    useEffect(() => {
        const clear = () => {
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }

        window.addEventListener('clear-image-search', clear)
        return () => window.removeEventListener('clear-image-search', clear)
    }, [])

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isDropdownOpen) return

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault()
                setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev))
                break
            case 'ArrowUp':
                e.preventDefault()
                setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1))
                break
            case 'Enter':
                e.preventDefault()
                if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                    handleSuggestionClick(suggestions[selectedIndex])
                } else if (searchQuery.trim()) {
                    onProductSelect(searchQuery)
                    setIsDropdownOpen(false)
                }
                break
            case 'Escape':
                setIsDropdownOpen(false)
                inputRef.current?.blur()
                break
        }
    }

    const handleSuggestionClick = (item: string) => {
        setSearchQuery(item)
        onProductSelect(item)
        setIsDropdownOpen(false)
        inputRef.current?.blur()
    }
    const clearSearch = () => {
        setSearchQuery('')
        setSuggestions(products.slice(0, MAX_SUGGESTIONS))
        inputRef.current?.focus()
    }

    return (
        <>
            <div ref={containerRef} className='hidden md:flex flex-1 w-[562px] max-w-xl mx-6 relative'>
                <div
                    className={`flex w-full items-center overflow-hidden rounded-full border bg-white shadow-md transition-all duration-100 ${
                        isDropdownOpen
                            ? 'border-blue-500 shadow-lg shadow-blue-100/50'
                            : 'border-gray-200 hover:border-gray-300'
                    }`}
                >
                    <input
                        ref={inputRef}
                        type='text'
                        placeholder='Tìm kiếm sản phẩm...'
                        className='w-full py-3 pl-4 pr-2 focus:outline-none bg-transparent text-gray-800 placeholder-gray-400'
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        onFocus={handleInputFocus}
                        onKeyDown={handleKeyDown}
                    />

                    {searchQuery && (
                        <button
                            onClick={clearSearch}
                            className='mr-2 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all'
                        >
                            <X size={16} />
                        </button>
                    )}

                    {/* VOICE + CAMERA ICONS – NHỎ XINH, KHÔNG LẤN ÁT */}
                    <button
                        onClick={startVoice}
                        className={`p-2 rounded-full transition-all ${
                            listening
                                ? 'bg-red-500 text-white animate-pulse'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                        }`}
                        title='Tìm bằng giọng nói'
                    >
                        {listening ? <Loader2 size={16} className='animate-spin' /> : <Mic size={16} />}
                    </button>

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className='p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all'
                        title='Tìm bằng ảnh'
                    >
                        <Camera size={16} />
                    </button>

                    <button
                        onClick={() => onProductSelect(searchQuery)}
                        className='mr-2 p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-all'
                    >
                        <Search size={16} />
                    </button>
                </div>

                {/* Dropdown gợi ý – giữ nguyên đẹp lung linh */}
                {isDropdownOpen && (
                    <div className='absolute top-full left-0 right-0 mt-1 bg-white shadow-xl rounded-xl border border-gray-100 z-50 overflow-hidden'>
                        {suggestions.length > 0 ? (
                            <div className='py-2'>
                                {!searchQuery.trim() && (
                                    <div className='px-4 py-2 text-xs font-medium text-gray-600 uppercase tracking-wide border-b border-gray-100'>
                                        Sản phẩm gợi ý
                                    </div>
                                )}
                                {suggestions.map((item, idx) => (
                                    <div
                                        key={idx}
                                        className={`px-4 py-3 cursor-pointer flex items-center ${
                                            idx === selectedIndex
                                                ? 'bg-blue-50 border-l-4 border-blue-500'
                                                : 'hover:bg-gray-50 border-l-4 border-transparent'
                                        }`}
                                        onMouseDown={() => handleSuggestionClick(item)}
                                        onMouseEnter={() => setSelectedIndex(idx)}
                                    >
                                        <div className='flex-1 text-gray-800'>{highlightMatch(item, searchQuery)}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className='py-8 px-4 text-center text-gray-500'>Không tìm thấy sản phẩm phù hợp</div>
                        )}
                    </div>
                )}
            </div>

            {/* INPUT ẨN CHO CHỤP/CHỌN ẢNH */}
            <input
                type='file'
                accept='image/*'
                capture='environment'
                ref={fileInputRef}
                className='hidden'
                onChange={e => {
                    const file = e.target.files?.[0]
                    if (!file) return

                    handleImageSelect(file)

                    e.target.value = ''
                }}
            />
        </>
    )
}

export default AdvancedSearchInput
