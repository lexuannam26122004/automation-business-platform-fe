import { IFilter } from './Common'

export interface IWarrantyCreate {
    orderId: number
    productId: number
    serialNumber: string
    warrantyStart: string
    warrantyEnd: string
    warrantyStatus?: string
    description?: string
}

export interface IWarrantyUpdate {
    orderId?: number
    productId?: number
    serialNumber?: string
    warrantyStart?: string
    warrantyEnd?: string
    warrantyStatus?: string
    description?: string
}

export interface IWarrantyStatusUpdate {
    warrantyStatus: string
    description?: string
}

export interface IWarranty {
    id: number
    orderId: number
    orderCode: string
    productId: number
    productName: string
    description?: string
    serialNumber: string
    warrantyStatus: string
    warrantyStart: string
    warrantyEnd: string
    createdAt?: string
}

export interface IWarrantyFilter extends IFilter {
    userId?: string
    warrantyStatus?: string
    serialNumber?: string
    productName?: string
    fromDate?: string
    toDate?: string
}
