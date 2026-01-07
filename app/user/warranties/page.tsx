'use client'

import { useEffect, useState } from 'react'
import LoginRequired from '@/components/LoginRequired'
import UserWarrantyContent from './UserWarrantyContent'

export default function UserWarranties() {
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isAuthChecked, setIsAuthChecked] = useState(false)

    useEffect(() => {
        const token = localStorage.getItem('accessToken')
        if (token) {
            setIsAuthenticated(true)
        }
        setIsAuthChecked(true)
    }, [])

    if (!isAuthChecked) return null
    if (!isAuthenticated) return <LoginRequired type='warranties' />

    return <UserWarrantyContent />
}
