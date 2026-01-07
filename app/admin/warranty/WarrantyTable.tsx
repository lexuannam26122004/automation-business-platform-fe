'use client'

import {
    Box,
    Typography,
    Tooltip,
    TableRow,
    TableBody,
    Table,
    TableCell,
    TableHead,
    TableContainer,
    TableSortLabel
} from '@mui/material'
import { CheckCircleIcon, Edit, EyeIcon, ShieldPlus, Trash2, XCircleIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IWarranty, IWarrantyFilter } from '@/models/Warranty'
import DialogDetail from './DialogDetail'

function getStatusBgColor(status: boolean): string {
    if (!status) {
        return 'var(--background-color-cancel)'
    } else {
        return 'var(--background-color-success)'
    }
}

function getBorderColor(status: boolean): string {
    if (!status) {
        return '1px solid var(--border-color-cancel)'
    } else {
        return '1px solid var(--border-color-success)'
    }
}

function getStatusTextColor(status: boolean): string {
    if (!status) {
        return 'var(--text-color-cancel)'
    } else {
        return 'var(--text-color-success)'
    }
}

interface IProps {
    data: IWarranty[]
    refetch: () => void
    setFilter: React.Dispatch<React.SetStateAction<IWarrantyFilter>>
}

function DataTable({ data, setFilter }: IProps) {
    const { t } = useTranslation('common')
    const [order, setOrder] = useState<'asc' | 'desc'>('asc')
    const [orderBy, setOrderBy] = useState<string>('')
    const [warranty, setWarranty] = useState<IWarranty | null>(null)

    const handleSort = (property: string) => {
        setFilter(prev => ({
            ...prev,
            sortBy: property,
            isDesc: orderBy === property && order === 'asc' ? true : false
        }))
        if (orderBy === property) {
            setOrder(order === 'asc' ? 'desc' : 'asc')
        } else {
            setOrder('asc')
        }
        setOrderBy(property)
    }

    return (
        <>
            <TableContainer
                sx={{
                    '&::-webkit-scrollbar': {
                        width: '7px',
                        height: '7px'
                    },
                    '&::-webkit-scrollbar-thumb': {
                        backgroundColor: 'var(--scrollbar-color)',
                        borderRadius: '10px'
                    }
                }}
            >
                <Table>
                    <TableHead>
                        <TableRow
                            sx={{
                                backgroundColor: 'var(--background-color-table-header)',
                                '&:last-child td, &:last-child th': {
                                    border: 'none'
                                }
                            }}
                        >
                            <TableCell sx={{ padding: '16px 30px 16px 24px' }}>
                                <TableSortLabel
                                    active={'orderCode' === orderBy}
                                    direction={orderBy === 'orderCode' ? order : 'asc'}
                                    onClick={() => handleSort('orderCode')}
                                    sx={{
                                        '& .MuiTableSortLabel-icon': {
                                            color: 'var(--text-color) !important'
                                        }
                                    }}
                                >
                                    <Typography
                                        sx={{
                                            fontWeight: 'bold',
                                            color: 'var(--text-color)',
                                            fontSize: '15px',
                                            overflow: 'hidden',
                                            maxWidth: '300px',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        {t('COMMON.WARRANTY.ORDER_ID')}
                                    </Typography>
                                </TableSortLabel>
                            </TableCell>

                            <TableCell sx={{ borderColor: 'var(--border-color)' }}>
                                <Typography
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'var(--text-color)',
                                        fontSize: '15px',
                                        minWidth: '120px',
                                        maxWidth: '280px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {t('COMMON.WARRANTY.PRODUCT_NAME')}
                                </Typography>
                            </TableCell>

                            <TableCell sx={{ borderColor: 'var(--border-color)' }}>
                                <Typography
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'var(--text-color)',
                                        fontSize: '15px',
                                        maxWidth: '280px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {t('COMMON.WARRANTY.SERIAL_NUMBER')}
                                </Typography>
                            </TableCell>

                            <TableCell sx={{ borderColor: 'var(--border-color)' }}>
                                <Typography
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'var(--text-color)',
                                        fontSize: '15px',
                                        maxWidth: '280px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {t('COMMON.WARRANTY.WARRANTY_START')}
                                </Typography>
                            </TableCell>

                            <TableCell sx={{ borderColor: 'var(--border-color)' }}>
                                <Typography
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'var(--text-color)',
                                        fontSize: '15px',
                                        maxWidth: '280px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {t('COMMON.WARRANTY.WARRANTY_END')}
                                </Typography>
                            </TableCell>

                            <TableCell sx={{ borderColor: 'var(--border-color)' }}>
                                <Typography
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'var(--text-color)',
                                        fontSize: '15px',
                                        textAlign: 'center',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {t('COMMON.WARRANTY.STATUS')}
                                </Typography>
                            </TableCell>

                            <TableCell sx={{ padding: '16px 50px' }}>
                                <Typography
                                    sx={{
                                        fontWeight: 'bold',
                                        color: 'var(--text-color)',
                                        fontSize: '15px',
                                        overflow: 'hidden',
                                        textAlign: 'center',
                                        minWidth: '90px',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {t('COMMON.SUPPLIERS.ACTIONS')}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {data &&
                            data.map((row: IWarranty, index: number) => {
                                const isExpired = new Date(row.warrantyEnd) < new Date()
                                return (
                                    <TableRow
                                        key={index}
                                        sx={{
                                            '&:last-child td, &:last-child th': {
                                                border: 'none'
                                            },
                                            transition: 'background-color 60ms ease-in-out',
                                            backgroundColor:
                                                index % 2 === 1 ? 'var(--background-color-table-body)' : 'transparent',
                                            '&:hover': {
                                                backgroundColor: 'var(--hover-color-table-body) !important'
                                            }
                                        }}
                                    >
                                        <TableCell
                                            sx={{
                                                borderColor: 'var(--border-color)',
                                                borderStyle: 'dashed',
                                                padding: '0 24px'
                                            }}
                                        >
                                            <Typography
                                                sx={{
                                                    fontSize: '15px',
                                                    maxWidth: '280px',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    fontWeight: 'bold',
                                                    color: 'var(--primary-color)'
                                                }}
                                            >
                                                {row.orderCode}
                                            </Typography>
                                        </TableCell>

                                        <TableCell sx={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }}>
                                            <Typography
                                                sx={{
                                                    color: 'var(--primary-color)',
                                                    fontSize: '15px',
                                                    maxWidth: '280px',
                                                    overflow: 'hidden',
                                                    fontWeight: 'bold',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {row.productName}
                                            </Typography>
                                        </TableCell>

                                        <TableCell
                                            sx={{
                                                borderColor: 'var(--border-color)',
                                                borderStyle: 'dashed',
                                                maxWidth: '280px',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                color: 'var(--text-color)',
                                                fontSize: '15px'
                                            }}
                                        >
                                            {row.serialNumber}
                                        </TableCell>

                                        <TableCell sx={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }}>
                                            <Typography
                                                sx={{
                                                    color: 'var(--text-color)',
                                                    fontSize: '15px',
                                                    maxWidth: '280px',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {new Date(row.warrantyStart).toLocaleDateString('vi-VN', {
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    year: 'numeric'
                                                })}
                                            </Typography>
                                        </TableCell>

                                        <TableCell sx={{ borderColor: 'var(--border-color)', borderStyle: 'dashed' }}>
                                            <Typography
                                                sx={{
                                                    color: 'var(--text-color)',
                                                    fontSize: '15px',
                                                    fontWeight: 'bold',
                                                    maxWidth: '280px',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}
                                            >
                                                {new Date(row.warrantyEnd).toLocaleDateString('vi-VN', {
                                                    day: '2-digit',
                                                    month: '2-digit',
                                                    year: 'numeric'
                                                })}
                                            </Typography>
                                        </TableCell>

                                        <TableCell
                                            sx={{
                                                borderStyle: 'dashed',
                                                borderColor: 'var(--border-color)'
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    borderRadius: '9999px',
                                                    maxWidth: '160px',
                                                    margin: 'auto',
                                                    padding: '7px 15px',
                                                    border: getBorderColor(!isExpired),
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px',
                                                    justifyContent: 'left',
                                                    backgroundColor: getStatusBgColor(!isExpired)
                                                }}
                                            >
                                                {!isExpired ? (
                                                    <CheckCircleIcon
                                                        style={{
                                                            width: 16,
                                                            height: 16,
                                                            marginRight: 1,
                                                            color: getStatusTextColor(!isExpired)
                                                        }}
                                                    />
                                                ) : (
                                                    <XCircleIcon
                                                        style={{
                                                            width: 16,
                                                            height: 16,
                                                            marginRight: 1,
                                                            color: getStatusTextColor(!isExpired)
                                                        }}
                                                    />
                                                )}
                                                <Typography
                                                    sx={{
                                                        fontSize: '13px',
                                                        overflow: 'hidden',
                                                        color: getStatusTextColor(!isExpired),
                                                        width: 'auto',
                                                        fontWeight: 'bold',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap'
                                                    }}
                                                >
                                                    {!isExpired
                                                        ? t('COMMON.WARRANTY.ACTIVE')
                                                        : t('COMMON.WARRANTY.EXPIRED')}
                                                </Typography>
                                            </Box>
                                        </TableCell>

                                        <TableCell
                                            sx={{
                                                padding: '0px 25px 0px',
                                                borderColor: 'var(--border-color)',
                                                width: '146px',
                                                borderStyle: 'dashed'
                                            }}
                                        >
                                            <Box display='flex' alignItems='center' justifyContent='center' gap='10px'>
                                                <Tooltip title={t('COMMON.BUTTON.DETAIL')}>
                                                    <Box
                                                        display='flex'
                                                        alignItems='center'
                                                        justifyContent='center'
                                                        sx={{
                                                            padding: '8px 12px',
                                                            cursor: 'pointer',
                                                            borderRadius: '8px',
                                                            backgroundColor: 'var(--background-color-button-view)',
                                                            border: '1px solid #bfdbfe',
                                                            '&:hover': {
                                                                backgroundColor: 'var(--hover-color-button-view)',
                                                                borderColor: '#96c5ff'
                                                            }
                                                        }}
                                                        onClick={() => setWarranty(row)}
                                                    >
                                                        <EyeIcon size={16} color='#2563eb' />
                                                    </Box>
                                                </Tooltip>

                                                <Tooltip title={t('COMMON.WARRANTY.WARRANTY')}>
                                                    <Box
                                                        display='flex'
                                                        alignItems='center'
                                                        justifyContent='center'
                                                        sx={{
                                                            padding: '8px 12px',
                                                            cursor: 'pointer',
                                                            borderRadius: '8px',
                                                            backgroundColor: '#d4f2e5ed',
                                                            border: '1px solid #abeec2',
                                                            '&:hover': {
                                                                backgroundColor: '#cbffe9',
                                                                borderColor: '#72deaf'
                                                            }
                                                        }}
                                                        onClick={() => {}}
                                                    >
                                                        <ShieldPlus size={16} color='#29b741' />
                                                    </Box>
                                                </Tooltip>

                                                <Tooltip title={t('COMMON.BUTTON.UPDATE')}>
                                                    <Box
                                                        display='flex'
                                                        alignItems='center'
                                                        justifyContent='center'
                                                        sx={{
                                                            padding: '8px 12px',
                                                            cursor: 'pointer',
                                                            borderRadius: '8px',
                                                            backgroundColor: 'var(--background-color-button-edit)',
                                                            border: '1px solid #fde68a',
                                                            '&:hover': {
                                                                backgroundColor: 'var(--hover-color-button-edit)',
                                                                borderColor: '#fadc5e'
                                                            }
                                                        }}
                                                        onClick={() => {}}
                                                    >
                                                        <Edit size={16} color='#d97706' />
                                                    </Box>
                                                </Tooltip>

                                                <Tooltip title={t('COMMON.BUTTON.DELETE')}>
                                                    <Box
                                                        display='flex'
                                                        alignItems='center'
                                                        justifyContent='center'
                                                        sx={{
                                                            padding: '8px 12px',
                                                            cursor: 'pointer',
                                                            borderRadius: '8px',
                                                            backgroundColor: 'var(--background-color-button-delete)',
                                                            border: '1px solid #fecaca',
                                                            '&:hover': {
                                                                backgroundColor: 'var(--hover-color-button-delete)',
                                                                borderColor: '#fba5a5'
                                                            }
                                                        }}
                                                        onClick={() => {}}
                                                    >
                                                        <Trash2 size={16} color='#dc2626' />
                                                    </Box>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                    </TableBody>
                </Table>
            </TableContainer>

            {warranty && (
                <DialogDetail isOpen={warranty !== null} onClose={() => setWarranty(null)} warranty={warranty} />
            )}
        </>
    )
}

export default DataTable
