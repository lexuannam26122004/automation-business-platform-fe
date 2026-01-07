import { ICartCreate, ICartUpdate } from '@/models/Cart'
import { IResponse } from '@/models/Common'
import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './api'

export const CartApis = createApi({
    reducerPath: 'CartApis',
    baseQuery: createBaseQuery('user/cart'),
    tagTypes: ['Cart'],
    endpoints: builder => ({
        // GET /api/user/cart
        searchCart: builder.query<IResponse, void>({
            query: () => ''
        }),

        // POST /api/user/cart/items
        createCart: builder.mutation<void, ICartCreate>({
            query: body => ({
                url: 'items',
                method: 'POST',
                body
            }),
            invalidatesTags: ['Cart']
        }),

        // PUT /api/user/cart/items/{itemId}
        updateCart: builder.mutation<void, ICartUpdate>({
            query: body => ({
                url: `items/${body.id}`,
                method: 'PUT',
                body: {
                    quantity: body.quantity,
                    isSelected: body.isSelected
                }
            }),
            invalidatesTags: ['Cart']
        }),

        // DELETE /api/user/cart/items/{itemId}
        deleteCart: builder.mutation<void, number>({
            query: id => ({
                url: `items/${id}`,
                method: 'DELETE'
            }),
            invalidatesTags: ['Cart']
        }),

        // POST /api/user/cart/merge  (gửi kèm header X-Session-Id)
        mergeGuestCart: builder.mutation<void, { sessionId: string }>({
            query: ({ sessionId }) => ({
                url: 'merge',
                method: 'POST',
                // body rỗng, header chứa session id
                body: {},
                headers: { 'X-Session-Id': sessionId }
            }),
            invalidatesTags: ['Cart']
        }),

        // (Optional) GET /api/user/cart (đếm ở FE) — nếu còn dùng getCartCount cũ, bạn có thể dùng searchCart rồi tính
        getCartCount: builder.query<IResponse, void>({
            query: () => `count`, // ⚠️ BE chưa có endpoint count; giữ lại nếu code khác còn gọi, nhưng nên thay bằng searchCart
            providesTags: [{ type: 'Cart' }]
        })
    })
})

export const {
    useLazySearchCartQuery,
    useCreateCartMutation,
    useUpdateCartMutation,
    useDeleteCartMutation,
    useMergeGuestCartMutation,
    useGetCartCountQuery
} = CartApis
