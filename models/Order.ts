import { IFilter } from './Common'
import { IOrderItem } from './OrderItem'

export interface IOrder {
    id: number
    orderCode: string
    customerName?: string
    customerPhone?: string
    avatarUrl?: string
    customerId?: string
    productQuantity: number
    orderDate: string
    totalAmount: number
    orderStatus: string
    paymentMethod: string
    createdAt: string
}

export interface IOrderDetail extends IOrder {
    subTotal: number
    isConfirmed: boolean
    reviewTime?: string
    discountAmount?: number
    shippingFee: number
    customerNote?: string
    shippingEmail?: string
    customerIp: string
    shippingPhone: string
    shippingRecipient: string
    shippingDistrict: string
    shippingCity: string
    orderItems: IOrderItem[]
    shippingAddress: string
    billingAddress?: string
    shipBy?: string
    speedyDelivery?: string
    trackingCode?: string
    discountShippingFee?: number
    taxes?: number
    orderHistories: IOrderStatusHistory[]
    paymentTime?: string
    carrierDeliveryTime?: string
    deliveryTime?: string
    createdBy: string
    updatedAt?: string
    updatedBy?: string
    // Thông tin vận chuyển chi tiết
    shippingProvider?: string
    shippingProviderName?: string
    shippingServiceFee?: number
    shippingInsuranceFee?: number
    shippingEstimatedTime?: string
    shippingAreaName?: string
}

export interface IOrderStatusHistory {
    time: string
    title: string
}

export interface IOrderItemSelectionCreate {
    optionId: number
    optionValueId: number
}

export interface IOrderItemCreate {
    productId: number
    quantity: number
    price: number
    discountPrice: number
    discountType?: string
    discountValue?: number
    selections: IOrderItemSelectionCreate[]
}
// models/Order.ts

export interface IOrderItemSelectionCreate {
    optionId: number
    optionValueId: number
    // BẮT BUỘC thêm theo backend:
    optionName: string
    optionValue: string
}

export interface IOrderItemCreate {
    productId: number
    quantity: number
    price: number
    discountPrice: number
    discountType?: string
    discountValue?: number
    selections: IOrderItemSelectionCreate[]

    // BẮT BUỘC thêm theo backend:
    variantCombinationId: number
}

// (không bắt buộc) cho an toàn có thể để các field giảm giá là optional
export interface IOrderCreate {
    paymentMethod: string
    shippingFee: number
    paymentTime?: string
    customerNote: string
    taxes: number
    discountShippingFee?: number
    discountAmount?: number
    subTotal: number

    items: IOrderItemCreate[]
    couponIds: number[]

    shippingRecipient: string
    shippingPhone: string
    shippingEmail: string
    shippingAddress: string
    shippingDistrict: string
    shippingCity: string
    clientIpAddress?: string

    shippingProvider?: string
    shippingProvinceId?: number
    shippingDistrictId?: number
    shippingWardCode?: string

    // Thông tin vận chuyển chi tiết
    shippingProviderName?: string
    shippingServiceFee?: number
    shippingInsuranceFee?: number
    shippingEstimatedTime?: string
    shippingAreaName?: string
}

// Nếu bạn đang dùng interface dưới cho trang “đơn hàng của tôi”,
// backend summary KHÔNG trả items => cho optional để không vỡ type.
export interface IUserOrderGetAll {
    id: number
    orderCode: string
    orderStatus: string
    orderDate: string
    trackingCode: string
    totalAmount: number
    orderItems?: IOrderItemShort[] // <- đổi thành optional
}

export interface IOrderFilter extends IFilter {
    fromDate?: string
    toDate?: string
    orderStatus?: string
    paymentMethod?: string
}

export interface IUserOrderFilter {
    pageSize?: number
    pageNumber?: number
    status?: string
    orderCode?: string
}

export interface IOrderItemShort {
    imageUrl?: string
    productName: string
    sku: string
    variants: string
    price: number
    discountPrice: number
    quantity: number
}

export interface IShipOrderRequest {
    orderCode: string
    provider?: string
    note?: string
    requiredNote?: string
    serviceId?: number
    serviceTypeId?: number
    length?: number
    width?: number
    height?: number
    transport?: string
    pickDate?: string
    pickWorkShift?: number
    deliverWorkShift?: number
}

export interface IShipOrderFeeDetails {
    serviceFee: number
    insuranceFee: number
    couponDiscount?: number
    pickStationFee?: number
    deliverStationFee?: number
}

export interface IShipOrderResult {
    success: boolean
    provider: string
    trackingCode: string
    totalFee: number
    estimatedDeliveryTime?: string
    message: string
    feeDetails?: IShipOrderFeeDetails
}
