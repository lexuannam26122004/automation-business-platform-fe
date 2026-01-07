import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './api'

// Types
export interface GhnProvince {
    province_id: number
    province_name: string
    code?: string
}

export interface GhnDistrict {
    district_id: number
    district_name: string
    province_id: number
}

export interface GhnWard {
    ward_code: string
    ward_name: string
    district_id: number
}

export interface GhnService {
    service_id: number
    short_name: string
    service_type_id: number
    expected_delivery_time: number
}

export interface AvailableServicesRequestDto {
    to_district: number
    weight?: number
    length?: number
    width?: number
    height?: number
}

export interface GhnCalculateFeeRequestDto {
    to_district_id: number
    to_ward_code: string
    service_id: number
    service_type_id?: number
    weight: number
    length: number
    width: number
    height: number
    insurance_value: number
    cod_failed_amount: number
    coupon?: string
    items: GhnItemFee[]
}

export interface GhnItemFee {
    name: string
    quantity: number
    height: number
    weight: number
    length: number
    width: number
}

export interface GhnShippingFeeDto {
    total: number
    service_fee: number
    insurance_fee: number
}

export interface EstimateDeliveryTimeRequestDto {
    to_district_id: number
    to_ward_code: string
    service_id: number
}

export interface LeadtimeOrder {
    from_estimate_date: string
    to_estimate_date: string
}

export interface EstimateDeliveryTimeResultDto {
    expected_delivery_time: string
    leadtime_order: LeadtimeOrder
}

export interface GhnResponse<T> {
    code: number
    message?: string
    data?: T
}

export const GhnApis = createApi({
    reducerPath: 'GhnApis',
    baseQuery: createBaseQuery('ghn'),
    endpoints: builder => ({
        getProvinces: builder.query<GhnProvince[], void>({
            query: () => 'provinces'
        }),

        getDistricts: builder.query<GhnDistrict[], number>({
            query: provinceId => `districts?provinceId=${provinceId}`
        }),

        getWards: builder.query<GhnWard[], number>({
            query: districtId => `wards?districtId=${districtId}`
        }),

        getAvailableServices: builder.mutation<GhnService[], AvailableServicesRequestDto>({
            query: body => ({
                url: 'available-services',
                method: 'POST',
                body
            })
        }),

        calculateFee: builder.mutation<GhnShippingFeeDto, GhnCalculateFeeRequestDto>({
            query: body => ({
                url: 'calculate-fee',
                method: 'POST',
                body
            })
        }),

        estimateDeliveryTime: builder.mutation<EstimateDeliveryTimeResultDto, EstimateDeliveryTimeRequestDto>({
            query: body => ({
                url: 'estimate-delivery-time',
                method: 'POST',
                body
            })
        })
    })
})

export const {
    useGetProvincesQuery,
    useGetDistrictsQuery,
    useGetWardsQuery,
    useGetAvailableServicesMutation,
    useCalculateFeeMutation,
    useEstimateDeliveryTimeMutation
} = GhnApis
