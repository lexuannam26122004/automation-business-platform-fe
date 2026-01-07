import { IFilter } from './Common'

export interface IProduct {
    id: number
    serialNumber: string
    discountRate: number
    discountPrice: number
    price: number
    image: string
    description: string
    productName: string
    categoryName: string
    supplierName: string
    unit: string
    warrantyPeriod: number
    stockQuantity: number
    soldCount: number
    minStockThreshold: number
    rating: number
    createdAt: string
    createdBy: string
}

export interface IProductCreate {
    productName: string
    description: string
    categoryId: number
    supplierId: number
    price: number
    discountPrice: number
    unit: string
    warrantyPeriod: number
    stockQuantity: number
    serialNumber: string
    minStockThreshold: number
    brand?: string
    sku?: string
    weight?: number
    length?: number
    width?: number
    height?: number
    seoTitle?: string
    seoDescription?: string
    seoKeywords?: string
    detailDescription?: string

    features: ProductFeature[]
    images: ProductImage[]
    variants: ProductVariantWithOptions[]
}

export interface ProductFeature {
    id: number
}

export interface ProductImage {
    url: string
    name: string
    isPrimary: boolean
}

export interface ProductVariantWithOptions {
    name: string
    options: VariantOptionWithValues[]
    combinations: VariantCombinationWithDetails[]
}

export interface VariantOptionWithValues {
    id?: number
    isHasImage: boolean
    optionName: string
    values: VariantOptionDetail[]
}

export interface VariantOptionDetail {
    id?: number
    value: string
    image?: string
    file?: File
}

export interface VariantCombinationWithDetails {
    sku: string
    price: number
    comparePrice: number
    inventory: number
    weight: number
    combinationDetails: CombinationDetail[]
}

export interface CombinationDetail {
    optionName: string
    optionValue: string
}

export interface IProductShort {
    id: number
    image?: string
    productName: string
    sku: string
    variants: string
    price: number
    discountPrice: number
    discountRate: number
    quantity: number
}

export interface IProductCompare extends IProductShort {
    rating: number
    descriptionDetail: string
    description: string
}

export interface IProductUpdate extends IProductCreate {}

export interface IProductAdminFilter extends IFilter {
    categoryId?: number
    status?: string
}

export interface IProductGetById {
    id: number
    name: string
    shortDescription: string
    detailDescription?: string

    categoryId: number
    categoryName: string
    supplierId: number
    supplierName: string
    brandId: number
    brandName: string

    unit: string
    serialNumber?: string
    warrantyPeriod?: number
    trackQuantity?: boolean
    continueSellingWhenOutOfStock?: boolean
    isActive: boolean

    favoriteCount: number
    soldCount: number
    rating: number
    reviewCount: number

    seoTitle?: string
    seoDescription?: string
    seoKeywords?: string
    createdAt?: string
    createdBy?: string
    updatedAt?: string
    updatedBy?: string

    primaryImageUrl?: string
    images: { id: number; imageUrl: string; name?: string; isPrimary: boolean }[]
    tags: string[]

    stockQuantityTotal: number
    productMinStockThreshold: number

    options: {
        id: number
        name: string
        hasImage: boolean
        sortOrder: number
        values: { id: number; value: string; sortOrder: number; imageUrl?: string }[]
    }[]
    features: { featureId: number; featureName: string }[]
    variants: {
        id: number
        combinationKey: string
        sku: string
        barcode?: string
        price?: number
        costPrice?: number
        compareAtPrice?: number
        stockQuantity: number
        minStockThreshold: number
        requiresShipping?: boolean
        weight?: number
        length?: number
        width?: number
        height?: number
        imageUrl?: string
        isDefault: boolean
        isActive: boolean
        details: { optionValueId: number; optionName: string; optionValue: string; optionValueImageUrl?: string }[]
    }[]
}

export interface IProductSearch {
    id: number

    productName: string
    brand: string

    price: number
    discountPrice: number
    discountRate: number

    stockQuantity: number
    soldCount: number
    rating: number

    image?: string | null
}

export interface IProductFilter extends IFilter {
    typeSection?: string
    keyword?: string
    categoryId?: number
    brands?: number[]
    stockStatus?: string
    priceRange?: string
    featureIds?: number[]
}
