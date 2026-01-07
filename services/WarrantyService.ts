import { createApi } from '@reduxjs/toolkit/query/react'
import { createBaseQuery } from './api'
import { IResponse } from '@/models/Common'
import { IWarrantyFilter, IWarrantyCreate, IWarrantyUpdate, IWarrantyStatusUpdate } from '@/models/Warranty'

// Admin Warranty Service
export const AdminWarrantyApis = createApi({
    reducerPath: 'AdminWarrantyApis',
    baseQuery: createBaseQuery('admin/warranties'),
    endpoints: builder => ({
        getAllWarranties: builder.query<IResponse, IWarrantyFilter>({
            query: filter => {
                const params = new URLSearchParams()

                if (filter) {
                    if (filter.pageSize) params.append('PageSize', filter.pageSize.toString())
                    if (filter.pageNumber) params.append('PageNumber', filter.pageNumber.toString())
                    if (filter.userId) params.append('UserId', filter.userId)
                    if (filter.warrantyStatus) params.append('Status', filter.warrantyStatus)
                    if (filter.serialNumber) params.append('SerialNumber', filter.serialNumber)
                    if (filter.productName) params.append('ProductName', filter.productName)
                    if (filter.fromDate) params.append('FromDate', filter.fromDate)
                    if (filter.toDate) params.append('ToDate', filter.toDate)
                    if (filter.sortBy) params.append('SortBy', filter.sortBy)
                    if (filter.isDesc !== undefined) params.append('IsDescending', filter.isDesc.toString())
                }

                const queryString = params.toString()
                return queryString ? `?${queryString}` : ''
            }
        }),
        getWarrantyById: builder.query<IResponse, number>({
            query: id => `${id}`
        }),
        getWarrantyBySerialNumber: builder.query<IResponse, string>({
            query: serialNumber => `serial/${serialNumber}`
        }),
        createWarranty: builder.mutation<IResponse, IWarrantyCreate>({
            query: body => ({
                url: '',
                method: 'POST',
                body: body
            })
        }),
        updateWarranty: builder.mutation<IResponse, { id: number; data: IWarrantyUpdate }>({
            query: ({ id, data }) => ({
                url: `${id}`,
                method: 'PUT',
                body: data
            })
        }),
        updateWarrantyStatus: builder.mutation<IResponse, { id: number; data: IWarrantyStatusUpdate }>({
            query: ({ id, data }) => ({
                url: `${id}/status`,
                method: 'PUT',
                body: data
            })
        }),
        deleteWarranty: builder.mutation<IResponse, number>({
            query: id => ({
                url: `${id}`,
                method: 'DELETE'
            })
        })
    })
})

// User Warranty Service
export const UserWarrantyApis = createApi({
    reducerPath: 'UserWarrantyApis',
    baseQuery: createBaseQuery('user/warranties'),
    endpoints: builder => ({
        getAllWarranties: builder.query<IResponse, IWarrantyFilter>({
            query: filter => {
                const params = new URLSearchParams()

                if (filter) {
                    if (filter.pageSize) params.append('PageSize', filter.pageSize.toString())
                    if (filter.pageNumber) params.append('PageNumber', filter.pageNumber.toString())
                    if (filter.warrantyStatus) params.append('Status', filter.warrantyStatus)
                    if (filter.serialNumber) params.append('SerialNumber', filter.serialNumber)
                    if (filter.productName) params.append('ProductName', filter.productName)
                    if (filter.fromDate) params.append('FromDate', filter.fromDate)
                    if (filter.toDate) params.append('ToDate', filter.toDate)
                }

                const queryString = params.toString()
                return queryString ? `?${queryString}` : ''
            }
        }),
        getWarrantyById: builder.query<IResponse, number>({
            query: id => `${id}`
        }),
        getWarrantyBySerialNumber: builder.query<IResponse, string>({
            query: serialNumber => `serial/${serialNumber}`
        })
    })
})

// Export hooks for admin
export const {
    useGetAllWarrantiesQuery: useAdminGetAllWarrantiesQuery,
    useGetWarrantyByIdQuery: useAdminGetWarrantyByIdQuery,
    useGetWarrantyBySerialNumberQuery: useAdminGetWarrantyBySerialNumberQuery,
    useCreateWarrantyMutation: useAdminCreateWarrantyMutation,
    useUpdateWarrantyMutation: useAdminUpdateWarrantyMutation,
    useUpdateWarrantyStatusMutation: useAdminUpdateWarrantyStatusMutation,
    useDeleteWarrantyMutation: useAdminDeleteWarrantyMutation
} = AdminWarrantyApis

// Export hooks for user
export const {
    useGetAllWarrantiesQuery: useUserGetAllWarrantiesQuery,
    useGetWarrantyByIdQuery: useUserGetWarrantyByIdQuery,
    useGetWarrantyBySerialNumberQuery: useUserGetWarrantyBySerialNumberQuery
} = UserWarrantyApis
