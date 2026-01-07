export interface IOrderItem {
    id: number
    productId: string
    productName: string
    imageUrl: string
    variants: string
    quantity: number
    price: number
    discountPrice: number
    sku?: string
}
