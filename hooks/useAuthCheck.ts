import { useCreateCartMutation } from '@/services/CartService'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { cartSelector, setCart } from '@/redux/slices/cartSlice'

export function useAuthCheck() {
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [isAuthChecked, setIsAuthChecked] = useState(false)
    const cartData = useSelector(cartSelector).carts || []
    const [createCart] = useCreateCartMutation()
    const dispatch = useDispatch()

    useEffect(() => {
        const token = localStorage.getItem('accessToken')
        if (token) {
            setIsAuthenticated(true)
        }
        setIsAuthChecked(true)
    }, [])

    useEffect(() => {
        if (isAuthenticated && cartData?.length > 0) {
            // Gọi API POST /user/cart nhiều lần
            Promise.all(
                cartData.map(item =>
                    createCart({
                        variantCombinationId: item.variantCombinationId!,
                        quantity: item.quantity,
                        isSelected: item.isSelected
                    })
                )
            ).finally(() => dispatch(setCart([]))) // Xoá local
        }
    }, [isAuthenticated])

    return { isAuthenticated, isAuthChecked }
}
