import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './api'
import { IResponse } from '@/models/Common'
import { IRecommendation, ITrackClickRequest, ITrackViewRequest } from '@/models/Recommendation'

export const RecommendationApis = createApi({
    reducerPath: 'RecommendationApis',
    baseQuery: createBaseQuery('recommendations'),
    endpoints: builder => ({
        searchRecommendation: builder.query<IResponse, IRecommendation>({
            query: filter => {
                const params = new URLSearchParams()

                if (filter) {
                    filter.userId && params.append('userId', filter.userId)
                    if (filter.limit) params.append('limit', filter.limit.toString())
                }

                const queryString = params.toString()
                return queryString ? `?${queryString}` : ''
            }
        }),
        trackView: builder.mutation<IResponse, ITrackViewRequest>({
            query: body => ({
                url: `track/view`,
                method: 'POST',
                body: body
            })
        }),
        trackClick: builder.mutation<IResponse, ITrackClickRequest>({
            query: body => ({
                url: `track/click`,
                method: 'POST',
                body: body
            })
        })
    })
})

export const {
    useSearchRecommendationQuery,
    useLazySearchRecommendationQuery,
    useTrackViewMutation,
    useTrackClickMutation
} = RecommendationApis
