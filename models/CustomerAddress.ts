export interface ICustomerAddress {
    id: number
    recipient: string
    phoneNumber: string
    label: string
    email: string
    address: string
    district: string
    city: string

    // Thông tin GHN IDs (để tính phí vận chuyển)
    provinceId?: number
    districtId?: number
    wardCode?: string
    wardName?: string

    isDefault: boolean
}

export interface ICustomerAddressCreate {
    recipient: string
    phoneNumber: string
    label: string
    email: string
    address: string
    district: string
    city: string

    // Thông tin GHN IDs
    provinceId?: number
    districtId?: number
    wardCode?: string
    wardName?: string

    isDefault?: boolean
}

export interface ICustomerAddressUpdate {
    id: number
    recipient: string
    phoneNumber: string
    label: string
    email: string
    address: string
    district: string
    city: string

    // Thông tin GHN IDs
    provinceId?: number
    districtId?: number
    wardCode?: string
    wardName?: string

    isDefault?: boolean
}
