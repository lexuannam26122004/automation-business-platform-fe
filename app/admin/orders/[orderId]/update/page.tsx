'use client'

import React, { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Divider
} from '@mui/material'
import { Save, ArrowLeft } from 'lucide-react'
import { useGetByIdOrderQuery, useUpdateDeliveryMutation, useUpdateOrderStatusMutation } from '@/services/OrderService'
import { useToast } from '@/hooks/useToast'
import Loading from '@/components/Loading'
import EmptyState from '@/components/EmptyState'

function getStatusBgColor(status: string): string {
    const statusColors = {
        cancelled: 'var(--background-color-cancel-selected)',
        delivered: 'var(--background-color-success-selected)',
        pending: 'var(--background-color-pending-selected)',
        returned: 'var(--background-color-silver-selected)',
        processing: 'var(--background-color-pink-selected)',
        shipping: 'var(--background-color-blue-selected)'
    }
    return statusColors[status as keyof typeof statusColors] || statusColors.shipping
}

function getBorderColor(status: string): string {
    const borderColors = {
        cancelled: 'var(--border-color-cancel-selected)',
        delivered: 'var(--border-color-success-selected)',
        pending: 'var(--border-color-pending-selected)',
        returned: 'var(--border-color-silver-selected)',
        processing: 'var(--border-color-pink-selected)',
        shipping: 'var(--border-color-blue-selected)'
    }
    return borderColors[status as keyof typeof borderColors] || borderColors.shipping
}

function getStatusTextColor(status: string): string {
    const textColors = {
        cancelled: 'var(--text-color-cancel-selected)',
        delivered: 'var(--text-color-success-selected)',
        pending: 'var(--text-color-pending-selected)',
        returned: 'var(--text-color-silver-selected)',
        processing: 'var(--text-color-pink-selected)',
        shipping: 'var(--text-color-blue-selected)'
    }
    return textColors[status as keyof typeof textColors] || textColors.shipping
}

export default function OrderUpdatePage() {
    const { t } = useTranslation('common')
    const router = useRouter()
    const toast = useToast()
    const pathName = usePathname()
    const orderId = String(pathName.split('/')[3])

    const { data: orderDetailResponse, isLoading, error, refetch } = useGetByIdOrderQuery(orderId)
    const [updateDelivery, { isLoading: isUpdatingDelivery }] = useUpdateDeliveryMutation()
    const [updateOrderStatus, { isLoading: isUpdatingStatus }] = useUpdateOrderStatusMutation()

    const orderDetail = orderDetailResponse?.data

    const [formData, setFormData] = useState({
        orderStatus: orderDetail?.orderStatus || '',
        shipBy: orderDetail?.shipBy || '',
        speedyDelivery: orderDetail?.speedyDelivery || '',
        trackingCode: orderDetail?.trackingCode || ''
    })

    React.useEffect(() => {
        if (orderDetail) {
            setFormData({
                orderStatus: orderDetail.orderStatus || '',
                shipBy: orderDetail.shipBy || '',
                speedyDelivery: orderDetail.speedyDelivery || '',
                trackingCode: orderDetail.trackingCode || ''
            })
        }
    }, [orderDetail])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            // Update delivery info
            await updateDelivery({
                orderCode: orderId,
                deliveryInfo: {
                    shipBy: formData.shipBy,
                    speedyDelivery: formData.speedyDelivery,
                    trackingCode: formData.trackingCode
                }
            }).unwrap()

            // Update status if changed
            if (formData.orderStatus !== orderDetail?.orderStatus) {
                await updateOrderStatus({
                    orderCode: orderId,
                    status: formData.orderStatus,
                    dateTime: new Date().toISOString()
                }).unwrap()
            }

            toast(t('COMMON.ORDER.UPDATE_SUCCESS'), 'success')
            refetch()
            router.push(`/admin/orders/${orderId}`)
        } catch {
            toast(t('COMMON.ORDER.UPDATE_FAIL'), 'error')
        }
    }

    if (isLoading) {
        return <Loading />
    }

    if (error) {
        return (
            <div className='mt-24'>
                <EmptyState />
            </div>
        )
    }

    return (
        <Box sx={{ maxWidth: '1200px', margin: '0 auto', mt: '24px' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '16px', mb: '24px' }}>
                <Button
                    startIcon={<ArrowLeft />}
                    onClick={() => router.back()}
                    sx={{
                        color: 'var(--text-color)',
                        textTransform: 'none',
                        fontSize: '16px'
                    }}
                >
                    {t('COMMON.BUTTON.BACK')}
                </Button>
            </Box>

            <Paper
                sx={{
                    padding: '32px',
                    borderRadius: '15px',
                    backgroundColor: 'var(--background-color-item)'
                }}
            >
                <Typography
                    sx={{
                        fontSize: '24px',
                        fontWeight: 'bold',
                        color: 'var(--text-color)',
                        mb: '24px'
                    }}
                >
                    {t('COMMON.ORDER.UPDATE_ORDER')} #{orderDetail?.orderCode}
                </Typography>

                <Divider sx={{ mb: '24px', borderColor: 'var(--border-color)' }} />

                <Box component='form' onSubmit={handleSubmit}>
                    {/* Order Status */}
                    <Box sx={{ mb: '24px' }}>
                        <FormControl fullWidth>
                            <InputLabel>{t('COMMON.ORDER.STATUS')}</InputLabel>
                            <Select
                                value={formData.orderStatus}
                                label={t('COMMON.ORDER.STATUS')}
                                onChange={e => setFormData({ ...formData, orderStatus: e.target.value })}
                                sx={{
                                    backgroundColor: formData.orderStatus && getStatusBgColor(formData.orderStatus),
                                    color: formData.orderStatus && getStatusTextColor(formData.orderStatus),
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: formData.orderStatus && getBorderColor(formData.orderStatus)
                                    }
                                }}
                            >
                                <MenuItem value='pending'>{t('COMMON.ORDER.PENDING')}</MenuItem>
                                <MenuItem value='processing'>{t('COMMON.ORDER.PROCESSING')}</MenuItem>
                                <MenuItem value='shipping'>{t('COMMON.ORDER.SHIPPING')}</MenuItem>
                                <MenuItem value='delivered'>{t('COMMON.ORDER.DELIVERED')}</MenuItem>
                                <MenuItem value='cancelled'>{t('COMMON.ORDER.CANCELLED')}</MenuItem>
                                <MenuItem value='returned'>{t('COMMON.ORDER.RETURNED')}</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Delivery Information */}
                    <Typography
                        sx={{
                            fontSize: '18px',
                            fontWeight: 'bold',
                            color: 'var(--text-color)',
                            mb: '16px'
                        }}
                    >
                        {t('COMMON.ORDER.DELIVERY_INFO')}
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <TextField
                            fullWidth
                            label={t('COMMON.ORDER.SHIP_BY')}
                            value={formData.shipBy}
                            onChange={e => setFormData({ ...formData, shipBy: e.target.value })}
                            placeholder='Nhập tên người giao hàng'
                        />

                        <TextField
                            fullWidth
                            label={t('COMMON.ORDER.SPEEDY_DELIVERY')}
                            value={formData.speedyDelivery}
                            onChange={e => setFormData({ ...formData, speedyDelivery: e.target.value })}
                            placeholder='Nhập thời gian giao hàng dự kiến'
                        />

                        <TextField
                            fullWidth
                            label={t('COMMON.ORDER.TRACKING_CODE')}
                            value={formData.trackingCode}
                            onChange={e => setFormData({ ...formData, trackingCode: e.target.value })}
                            placeholder='Nhập mã vận đơn'
                        />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', mt: '32px' }}>
                        <Button
                            variant='outlined'
                            onClick={() => router.back()}
                            sx={{
                                textTransform: 'none',
                                fontSize: '16px',
                                padding: '10px 24px',
                                borderColor: 'var(--border-color)',
                                color: 'var(--text-color)'
                            }}
                        >
                            {t('COMMON.BUTTON.CANCEL')}
                        </Button>

                        <Button
                            type='submit'
                            variant='contained'
                            startIcon={<Save />}
                            disabled={isUpdatingDelivery || isUpdatingStatus}
                            sx={{
                                textTransform: 'none',
                                fontSize: '16px',
                                padding: '10px 24px',
                                backgroundColor: '#3675ff',
                                '&:hover': {
                                    backgroundColor: '#2563eb'
                                }
                            }}
                        >
                            {isUpdatingDelivery || isUpdatingStatus
                                ? t('COMMON.BUTTON.SAVING')
                                : t('COMMON.BUTTON.SAVE')}
                        </Button>
                    </Box>
                </Box>
            </Paper>
        </Box>
    )
}
