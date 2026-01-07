'use client'

import React, { useState, useEffect } from 'react'
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    Select,
    MenuItem,
    Box,
    Typography,
    Divider,
    Alert
} from '@mui/material'
import { LoadingButton } from '@mui/lab'
import SaveIcon from '@mui/icons-material/Save'
import { Package } from 'lucide-react'
import { useShipOrderMutation } from '@/services/OrderService'
import { useToast } from '@/hooks/useToast'
import { IShipOrderRequest, IOrderDetail } from '@/models/Order'
import { formatCurrency } from '@/common/format'

interface ShipOrderModalProps {
    open: boolean
    onClose: () => void
    orderCode: string
    orderDetail?: IOrderDetail
    onSuccess: () => void
}

export default function ShipOrderModal({ open, onClose, orderCode, orderDetail, onSuccess }: ShipOrderModalProps) {
    const toast = useToast()
    const [shipOrder, { isLoading }] = useShipOrderMutation()

    const [formData, setFormData] = useState<IShipOrderRequest>({
        orderCode: orderCode,
        provider: orderDetail?.shippingProvider || 'ghn',
        note: '',
        requiredNote: 'CHOTHUHANG',
        serviceId: undefined,
        serviceTypeId: 2,
        length: 30,
        width: 20,
        height: 15,
        transport: 'road',
        pickDate: new Date().toISOString().split('T')[0],
        pickWorkShift: 1,
        deliverWorkShift: 1
    })

    const [result, setResult] = useState<any>(null)

    // Auto-fill data when orderDetail changes
    useEffect(() => {
        if (orderDetail && open) {
            setFormData(prev => ({
                ...prev,
                provider: orderDetail.shippingProvider || 'ghn',
                orderCode: orderCode
            }))
        }
    }, [orderDetail, orderCode, open])

    const handleSubmit = async () => {
        try {
            const response = await shipOrder(formData).unwrap()

            if (response.success && response.data) {
                setResult(response.data)
                toast('Tạo đơn vận chuyển thành công!', 'success')
                onSuccess()
            } else {
                toast(response.data?.message || 'Tạo đơn vận chuyển thất bại', 'error')
            }
        } catch (error: any) {
            toast(error?.data?.message || 'Có lỗi xảy ra khi tạo đơn vận chuyển', 'error')
        }
    }

    const handleClose = () => {
        setResult(null)
        setFormData({
            orderCode: orderCode,
            provider: orderDetail?.shippingProvider || 'ghn',
            note: '',
            requiredNote: 'CHOTHUHANG',
            serviceId: undefined,
            serviceTypeId: 2,
            length: 30,
            width: 20,
            height: 15,
            transport: 'road',
            pickDate: new Date().toISOString().split('T')[0],
            pickWorkShift: 1,
            deliverWorkShift: 1
        })
        onClose()
    }

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: '12px',
                        width: '55vw',
                        minWidth: '700px'
                    }
                }
            }}
            sx={{
                '& .MuiBackdrop-root': {
                    backgroundColor: 'rgba(0, 0, 0, 0.6)',
                    backdropFilter: 'blur(7px)'
                }
            }}
        >
            <DialogTitle
                sx={{
                    padding: '20px',
                    borderBottom: '1px solid var(--border-color)',
                    backgroundColor: 'var(--background-color)'
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Package size={24} color='var(--text-color)' />
                    <Box>
                        <Typography sx={{ fontWeight: 'bold', fontSize: '22px', color: 'var(--text-color)' }}>
                            Tạo đơn vận chuyển
                        </Typography>
                        <Typography sx={{ fontSize: '14px', color: 'var(--label-title-color)', marginTop: '3px' }}>
                            Xác nhận thông tin và tạo vận đơn cho đơn hàng #{orderCode}
                        </Typography>
                    </Box>
                </Box>
            </DialogTitle>

            <DialogContent
                sx={{
                    padding: '20px',
                    paddingTop: '20px !important',
                    backgroundColor: 'var(--background-color-item)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px'
                }}
            >
                {result ? (
                    <Box>
                        <Alert severity='success' sx={{ mb: 3 }}>
                            {result.message || 'Tạo đơn vận chuyển thành công!'}
                        </Alert>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <Box>
                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        color: 'var(--label-title-color)',
                                        fontWeight: '500',
                                        mb: '5px'
                                    }}
                                >
                                    Đơn vị vận chuyển
                                </Typography>
                                <Typography sx={{ fontSize: '15px', color: 'var(--text-color)', fontWeight: 'bold' }}>
                                    {result.provider?.toUpperCase()}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        color: 'var(--label-title-color)',
                                        fontWeight: '500',
                                        mb: '5px'
                                    }}
                                >
                                    Mã vận đơn
                                </Typography>
                                <Typography
                                    sx={{ fontSize: '15px', color: 'var(--primary-color)', fontWeight: 'bold' }}
                                >
                                    {result.trackingCode}
                                </Typography>
                            </Box>

                            <Box sx={{ display: 'flex', gap: '20px' }}>
                                <Box sx={{ flex: 1 }}>
                                    <Typography
                                        sx={{
                                            fontSize: '13px',
                                            color: 'var(--label-title-color)',
                                            fontWeight: '500',
                                            mb: '5px'
                                        }}
                                    >
                                        Tổng phí vận chuyển
                                    </Typography>
                                    <Typography
                                        sx={{ fontSize: '15px', color: 'var(--text-color)', fontWeight: 'bold' }}
                                    >
                                        {formatCurrency(result.totalFee)}
                                    </Typography>
                                </Box>

                                {result.estimatedDeliveryTime && (
                                    <Box sx={{ flex: 1 }}>
                                        <Typography
                                            sx={{
                                                fontSize: '13px',
                                                color: 'var(--label-title-color)',
                                                fontWeight: '500',
                                                mb: '5px'
                                            }}
                                        >
                                            Thời gian giao dự kiến
                                        </Typography>
                                        <Typography
                                            sx={{ fontSize: '15px', color: 'var(--text-color)', fontWeight: 'bold' }}
                                        >
                                            {new Date(result.estimatedDeliveryTime).toLocaleDateString('vi-VN')}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>

                            {result.feeDetails && (
                                <>
                                    <Divider sx={{ my: 1, borderColor: 'var(--border-color)' }} />
                                    <Typography
                                        sx={{ fontSize: '16px', fontWeight: 'bold', color: 'var(--text-color)', mb: 1 }}
                                    >
                                        Chi tiết phí
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: '20px' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography
                                                sx={{
                                                    fontSize: '13px',
                                                    color: 'var(--label-title-color)',
                                                    mb: '5px'
                                                }}
                                            >
                                                Phí dịch vụ
                                            </Typography>
                                            <Typography sx={{ fontSize: '15px', color: 'var(--text-color)' }}>
                                                {formatCurrency(result.feeDetails.serviceFee)}
                                            </Typography>
                                        </Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography
                                                sx={{
                                                    fontSize: '13px',
                                                    color: 'var(--label-title-color)',
                                                    mb: '5px'
                                                }}
                                            >
                                                Phí bảo hiểm
                                            </Typography>
                                            <Typography sx={{ fontSize: '15px', color: 'var(--text-color)' }}>
                                                {formatCurrency(result.feeDetails.insuranceFee)}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </>
                            )}
                        </Box>
                    </Box>
                ) : (
                    <Box component='form'>
                        {/* Thông tin đơn hàng */}
                        <Typography
                            sx={{
                                fontSize: '15px',
                                fontWeight: 'bold',
                                color: 'var(--text-color)',
                                mb: '15px'
                            }}
                        >
                            Thông tin giao hàng
                        </Typography>

                        <Box
                            sx={{
                                display: 'flex',
                                gap: '20px',
                                mb: '20px'
                            }}
                        >
                            <Box sx={{ flex: 1 }}>
                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        color: 'var(--label-title-color)',
                                        mb: '8px'
                                    }}
                                >
                                    Người nhận
                                </Typography>
                                <TextField
                                    fullWidth
                                    value={orderDetail?.shippingRecipient || ''}
                                    disabled
                                    slotProps={{
                                        input: {
                                            sx: {
                                                fontSize: '15px',
                                                height: '45px',
                                                borderRadius: '8px',
                                                color: 'var(--text-color)',
                                                backgroundColor: 'var(--background-color-secondary)'
                                            }
                                        }
                                    }}
                                    sx={{
                                        '& fieldset': {
                                            borderColor: 'var(--border-color)'
                                        }
                                    }}
                                />
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        color: 'var(--label-title-color)',
                                        mb: '8px'
                                    }}
                                >
                                    Số điện thoại
                                </Typography>
                                <TextField
                                    fullWidth
                                    value={orderDetail?.shippingPhone || ''}
                                    disabled
                                    slotProps={{
                                        input: {
                                            sx: {
                                                fontSize: '15px',
                                                height: '45px',
                                                borderRadius: '8px',
                                                color: 'var(--text-color)',
                                                backgroundColor: 'var(--background-color-secondary)'
                                            }
                                        }
                                    }}
                                    sx={{
                                        '& fieldset': {
                                            borderColor: 'var(--border-color)'
                                        }
                                    }}
                                />
                            </Box>
                        </Box>

                        <Box sx={{ mb: '20px' }}>
                            <Typography
                                sx={{
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    color: 'var(--label-title-color)',
                                    mb: '8px'
                                }}
                            >
                                Địa chỉ giao hàng
                            </Typography>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                value={`${orderDetail?.shippingAddress}, ${orderDetail?.shippingDistrict}, ${orderDetail?.shippingCity}`}
                                disabled
                                slotProps={{
                                    input: {
                                        sx: {
                                            fontSize: '15px',
                                            borderRadius: '8px',
                                            color: 'var(--text-color)',
                                            backgroundColor: 'var(--background-color-secondary)'
                                        }
                                    }
                                }}
                                sx={{
                                    '& fieldset': {
                                        borderColor: 'var(--border-color)'
                                    }
                                }}
                            />
                        </Box>

                        <Divider sx={{ my: '20px', borderColor: 'var(--border-color)' }} />

                        {/* Cấu hình vận chuyển */}
                        <Typography
                            sx={{
                                fontSize: '15px',
                                fontWeight: 'bold',
                                color: 'var(--text-color)',
                                mb: '15px'
                            }}
                        >
                            Cấu hình vận chuyển
                        </Typography>

                        <Box sx={{ display: 'flex', gap: '20px', mb: '20px' }}>
                            <Box sx={{ flex: 1 }}>
                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        color: 'var(--label-title-color)',
                                        mb: '8px'
                                    }}
                                >
                                    Đơn vị vận chuyển
                                </Typography>
                                <FormControl fullWidth>
                                    <Select
                                        value={formData.provider}
                                        onChange={e => setFormData({ ...formData, provider: e.target.value as string })}
                                        sx={{
                                            height: '45px',
                                            borderRadius: '8px',
                                            fontSize: '15px',
                                            color: 'var(--text-color)',
                                            '& fieldset': {
                                                borderColor: 'var(--border-color)'
                                            },
                                            '&:hover fieldset': {
                                                borderColor: 'var(--field-color-hover)'
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: 'var(--field-color-selected)'
                                            }
                                        }}
                                    >
                                        <MenuItem value='ghn'>Giao Hàng Nhanh (GHN)</MenuItem>
                                        <MenuItem value='ghtk'>Giao Hàng Tiết Kiệm (GHTK)</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>

                            <Box sx={{ flex: 1 }}>
                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        fontWeight: '500',
                                        color: 'var(--label-title-color)',
                                        mb: '8px'
                                    }}
                                >
                                    Yêu cầu khi giao
                                </Typography>
                                <FormControl fullWidth>
                                    <Select
                                        value={formData.requiredNote}
                                        onChange={e =>
                                            setFormData({ ...formData, requiredNote: e.target.value as string })
                                        }
                                        sx={{
                                            height: '45px',
                                            borderRadius: '8px',
                                            fontSize: '15px',
                                            color: 'var(--text-color)',
                                            '& fieldset': {
                                                borderColor: 'var(--border-color)'
                                            },
                                            '&:hover fieldset': {
                                                borderColor: 'var(--field-color-hover)'
                                            },
                                            '&.Mui-focused fieldset': {
                                                borderColor: 'var(--field-color-selected)'
                                            }
                                        }}
                                    >
                                        <MenuItem value='CHOTHUHANG'>Cho thử hàng</MenuItem>
                                        <MenuItem value='CHOXEMHANGKHONGTHU'>Cho xem hàng không thử</MenuItem>
                                        <MenuItem value='KHONGCHOXEMHANG'>Không cho xem hàng</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>
                        </Box>

                        {formData.provider === 'ghn' && (
                            <Box sx={{ display: 'flex', gap: '20px', mb: '20px' }}>
                                <Box sx={{ flex: 1 }}>
                                    <Typography
                                        sx={{
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            color: 'var(--label-title-color)',
                                            mb: '8px'
                                        }}
                                    >
                                        Kích thước gói hàng (cm)
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: '10px' }}>
                                        <TextField
                                            fullWidth
                                            type='number'
                                            placeholder='Dài'
                                            value={formData.length || ''}
                                            onChange={e => setFormData({ ...formData, length: Number(e.target.value) })}
                                            slotProps={{
                                                input: {
                                                    sx: {
                                                        fontSize: '15px',
                                                        height: '45px',
                                                        borderRadius: '8px',
                                                        color: 'var(--text-color)'
                                                    }
                                                }
                                            }}
                                            sx={{
                                                '& fieldset': {
                                                    borderColor: 'var(--border-color)'
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: 'var(--field-color-hover)'
                                                }
                                            }}
                                        />
                                        <TextField
                                            fullWidth
                                            type='number'
                                            placeholder='Rộng'
                                            value={formData.width || ''}
                                            onChange={e => setFormData({ ...formData, width: Number(e.target.value) })}
                                            slotProps={{
                                                input: {
                                                    sx: {
                                                        fontSize: '15px',
                                                        height: '45px',
                                                        borderRadius: '8px',
                                                        color: 'var(--text-color)'
                                                    }
                                                }
                                            }}
                                            sx={{
                                                '& fieldset': {
                                                    borderColor: 'var(--border-color)'
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: 'var(--field-color-hover)'
                                                }
                                            }}
                                        />
                                        <TextField
                                            fullWidth
                                            type='number'
                                            placeholder='Cao'
                                            value={formData.height || ''}
                                            onChange={e => setFormData({ ...formData, height: Number(e.target.value) })}
                                            slotProps={{
                                                input: {
                                                    sx: {
                                                        fontSize: '15px',
                                                        height: '45px',
                                                        borderRadius: '8px',
                                                        color: 'var(--text-color)'
                                                    }
                                                }
                                            }}
                                            sx={{
                                                '& fieldset': {
                                                    borderColor: 'var(--border-color)'
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: 'var(--field-color-hover)'
                                                }
                                            }}
                                        />
                                    </Box>
                                </Box>
                            </Box>
                        )}

                        {formData.provider === 'ghtk' && (
                            <Box sx={{ display: 'flex', gap: '20px', mb: '20px' }}>
                                <Box sx={{ flex: 1 }}>
                                    <Typography
                                        sx={{
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            color: 'var(--label-title-color)',
                                            mb: '8px'
                                        }}
                                    >
                                        Phương thức vận chuyển
                                    </Typography>
                                    <FormControl fullWidth>
                                        <Select
                                            value={formData.transport}
                                            onChange={e =>
                                                setFormData({ ...formData, transport: e.target.value as string })
                                            }
                                            sx={{
                                                height: '45px',
                                                borderRadius: '8px',
                                                fontSize: '15px',
                                                color: 'var(--text-color)',
                                                '& fieldset': {
                                                    borderColor: 'var(--border-color)'
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: 'var(--field-color-hover)'
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: 'var(--field-color-selected)'
                                                }
                                            }}
                                        >
                                            <MenuItem value='road'>Đường bộ</MenuItem>
                                            <MenuItem value='fly'>Đường bay</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Box>
                                <Box sx={{ flex: 1 }}>
                                    <Typography
                                        sx={{
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            color: 'var(--label-title-color)',
                                            mb: '8px'
                                        }}
                                    >
                                        Ngày lấy hàng
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        type='date'
                                        value={formData.pickDate || ''}
                                        onChange={e => setFormData({ ...formData, pickDate: e.target.value })}
                                        slotProps={{
                                            input: {
                                                sx: {
                                                    fontSize: '15px',
                                                    height: '45px',
                                                    borderRadius: '8px',
                                                    color: 'var(--text-color)'
                                                }
                                            }
                                        }}
                                        sx={{
                                            '& fieldset': {
                                                borderColor: 'var(--border-color)'
                                            },
                                            '&:hover fieldset': {
                                                borderColor: 'var(--field-color-hover)'
                                            }
                                        }}
                                    />
                                </Box>
                            </Box>
                        )}

                        <Box>
                            <Typography
                                sx={{
                                    fontSize: '13px',
                                    fontWeight: '500',
                                    color: 'var(--label-title-color)',
                                    mb: '8px'
                                }}
                            >
                                Ghi chú cho shipper
                            </Typography>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                placeholder='Nhập ghi chú (nếu có)...'
                                value={formData.note}
                                onChange={e => setFormData({ ...formData, note: e.target.value })}
                                slotProps={{
                                    input: {
                                        sx: {
                                            fontSize: '15px',
                                            borderRadius: '8px',
                                            color: 'var(--text-color)'
                                        }
                                    },
                                    htmlInput: {
                                        sx: {
                                            '&::placeholder': {
                                                color: 'var(--placeholder-color)',
                                                opacity: 1
                                            }
                                        }
                                    }
                                }}
                                sx={{
                                    '& fieldset': {
                                        borderColor: 'var(--border-color)'
                                    },
                                    '&:hover fieldset': {
                                        borderColor: 'var(--field-color-hover)'
                                    }
                                }}
                            />
                        </Box>
                    </Box>
                )}
            </DialogContent>

            <DialogActions
                sx={{
                    padding: '20px',
                    display: 'flex',
                    borderTop: '1px solid var(--border-color)',
                    alignItems: 'center',
                    gap: '20px',
                    justifyContent: 'center',
                    backgroundColor: 'var(--background-color)'
                }}
            >
                {!result && (
                    <LoadingButton
                        variant='contained'
                        loading={isLoading}
                        loadingPosition='start'
                        startIcon={<SaveIcon />}
                        sx={{
                            height: '50px',
                            backgroundColor: 'var(--background-color-button-save)',
                            width: 'auto',
                            padding: '0px 30px',
                            fontSize: '16px',
                            '&:hover': {
                                backgroundColor: 'var(--background-color-button-save-hover)'
                            },
                            borderRadius: '8px',
                            color: 'var(--text-color-button-save)',
                            fontWeight: 'bold',
                            whiteSpace: 'nowrap',
                            textTransform: 'none'
                        }}
                        onClick={handleSubmit}
                    >
                        Xác nhận tạo vận đơn
                    </LoadingButton>
                )}

                <Button
                    variant='contained'
                    sx={{
                        height: '50px',
                        backgroundColor: 'var(--background-color-button-cancel)',
                        width: 'auto',
                        fontSize: '16px',
                        '&:hover': {
                            backgroundColor: 'var(--background-color-button-cancel-hover)'
                        },
                        borderRadius: '8px',
                        padding: '0px 30px',
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap',
                        color: 'var(--text-color-button-cancel)',
                        textTransform: 'none'
                    }}
                    onClick={handleClose}
                >
                    {result ? 'Đóng' : 'Hủy'}
                </Button>
            </DialogActions>
        </Dialog>
    )
}
