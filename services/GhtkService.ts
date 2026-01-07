import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './api'

// Types
export interface GhtkCalculateFeeRequestDto {
    province: string
    district: string
    weight: number
    value: number
    transport: string
}

export interface GhtkShippingFeeDto {
    name: string
    total_fee: number
    insurance_fee: number
}

export interface GhtkResponse<T> {
    success: boolean
    message?: string
    data?: T
}

export const GhtkApis = createApi({
    reducerPath: 'GhtkApis',
    baseQuery: createBaseQuery('ghtk'),
    endpoints: builder => ({
        calculateFee: builder.mutation<GhtkShippingFeeDto, GhtkCalculateFeeRequestDto>({
            query: body => ({
                url: 'calculate-fee',
                method: 'POST',
                body
            })
        })
    })
})

export const { useCalculateFeeMutation: useGhtkCalculateFeeMutation } = GhtkApis
