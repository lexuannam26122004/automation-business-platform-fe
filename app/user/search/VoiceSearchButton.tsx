'use client'

import { Mic, MicOff } from 'lucide-react'
import { useState } from 'react'

export default function VoiceSearchButton({ onTranscript }: { onTranscript: (text: string) => void }) {
    const [listening, setListening] = useState(false)

    const start = () => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

        if (!SpeechRecognition) {
            alert('Trình duyệt của bạn chưa hỗ trợ Voice Search 🥲 (Hãy dùng Chrome/Edge nhé!)')
            return
        }

        const recognition = new SpeechRecognition()
        recognition.lang = 'vi-VN' // auto detect Vietnamese + English
        recognition.interimResults = false
        recognition.maxAlternatives = 1

        recognition.onresult = (e: any) => {
            const text = e.results[0][0].transcript
            onTranscript(text.trim())
        }

        recognition.onend = () => setListening(false)
        recognition.onerror = (e: any) => {
            console.error('Voice error:', e.error)
            setListening(false)
        }

        recognition.start()
        setListening(true)
    }

    return (
        <button
            onClick={start}
            disabled={listening}
            className={`p-4 rounded-xl transition-all shadow-lg ${
                listening ? 'bg-red-500 animate-pulse' : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-xl'
            } text-white`}
        >
            {listening ? <MicOff size={28} /> : <Mic size={28} />}
            {listening && <span className='ml-2 text-sm'>Đang nghe...</span>}
        </button>
    )
}
