import { IFilter } from './Common'

/** =======================
 *  LOCAL CART (guest) – dùng cho Redux local
 *  Không cần khớp BE, giữ để hiển thị offline
 *  ======================= */
export interface ICart {
    id: number
    productId: number
    productName: string
    image: string
    favoriteId: number | null
    sku: string
    isFavorite: boolean
    variantCombinationId: number
    originalPrice: number
    discountRate: number
    discountPrice: number
    isSelected: boolean
    variants: string
    quantity: number
    selections: ICartItem[]
}

/** FE gửi lên BE: CreateCartItemDto */
export interface ICartCreate {
    variantCombinationId: number
    quantity: number
    isSelected: boolean
}

/** FE update 1 item: path param id + body UpdateCartItemDto */
export interface ICartUpdate {
    id: number
    quantity: number
    isSelected: boolean
}

/** FE dùng để biểu diễn selections (UI) */
export interface ICartItem {
    optionId: number
    optionValueId: number
    optionName?: string
    optionValue?: string
}

export interface ICartFilter extends IFilter {}

/** =======================
 *  SERVER CONTRACT (khớp BE)
 *  ======================= */

/** BE: SelectedOptionDto */
export interface SelectedOptionDto {
    optionId: number
    optionName: string
    optionValueId: number
    optionValue: string
    optionHasImage: boolean
    optionValueImageUrl?: string | null
}

/** BE: CartItemListDto */
export interface CartItemListDto {
    id: number
    variantCombinationId: number
    quantity: number
    isSelected: boolean

    productId: number
    productName: string

    variantImageUrl?: string | null
    sku: string

    price?: number | null
    compareAtPrice?: number | null

    stockQuantity: number
    variantIsActive: boolean
    productIsActive: boolean

    requiresShipping?: boolean | null

    selectedOptions: SelectedOptionDto[] // ✅ mới
    combinationKey: string // ✅ optional nhưng BE đang trả
}

/** BE: CartSummaryDto */
export interface CartSummaryDto {
    items: CartItemListDto[]
    subtotal: number
    compareAtSubtotal: number
    totalSelectedItems: number
}
