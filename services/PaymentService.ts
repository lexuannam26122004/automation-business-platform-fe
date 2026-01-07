import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './api'
import { IPaymentRequest, IPaymentResponse } from '@/models/Payment'

export const PaymentApis = createApi({
    reducerPath: 'PaymentApis',
    baseQuery: createBaseQuery('user/payment'),
    endpoints: builder => ({
        createVnpayUrl: builder.mutation<IPaymentResponse, IPaymentRequest>({
            query: body => ({
                url: '/create-vnpay-url',
                method: 'POST',
                body
            })
        }),
        updatePaidTime: builder.mutation<void, { orderCode: string; time: string }>({
            query: ({ orderCode, time }) => ({
                url: `/update-paid-time`,
                method: 'PUT',
                body: { orderCode, time }
            })
        }),

        // Stripe endpoints (mới)
        createStripeCheckout: builder.mutation({
            query: (data: { orderCode: string; amount: number }) => ({
                url: '/create-stripe-checkout',
                method: 'POST',
                body: data
            })
        }),
        stripeVerify: builder.query({
            query: (sessionId: string) => `/stripe-verify?sessionId=${sessionId}`
        })
    })
})

export const {
    useCreateVnpayUrlMutation,
    useUpdatePaidTimeMutation,
    useCreateStripeCheckoutMutation,
    useLazyStripeVerifyQuery,
    useStripeVerifyQuery
} = PaymentApis
