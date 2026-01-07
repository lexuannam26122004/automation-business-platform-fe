'use client'

import { ICustomer } from '@/models/Customer'
import { Avatar, Box, Typography } from '@mui/material'
import { BadgeCheckIcon, PhoneCall, ShoppingBag, StarIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { keyframes } from '@emotion/react'
import { useEffect } from 'react'

const pulse = keyframes`
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.3);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
`
interface ITopCustomersProps {
    data: ICustomer[]
}

export const customers: ICustomer[] = [
    {
        id: 1,
        username: 'admin_namle',
        createdAt: '2023-01-15T09:30:00Z',
        rank: 'Gold',
        lastPurchase: '2025-06-15T11:30:00Z',
        totalOrders: 18,
        totalSpent: 125000000,
        isActive: true,
        fullName: 'Lê Xuân Nam',
        email: 'lexuannam6426@gmail.com',
        phoneNumber: '+84 912 000 111',
        address: 'Thủ Đức, Thành phố Hồ Chí Minh',
        birthday: '2004-01-20',
        avatar: 'https://res.cloudinary.com/dzwmjh7b8/image/upload/v1750268478/aem/mc0q9qqqndhgtclfec65.jpg',
        gender: true
    },
    {
        id: 2,
        username: 'p_team1014',
        createdAt: '2023-03-12T14:20:00Z',
        rank: 'Silver',
        lastPurchase: '2025-06-10T08:30:00Z',
        totalOrders: 12,
        totalSpent: 84500000,
        isActive: true,
        fullName: 'Thanh Lê',
        email: 'thanhle@gmail.com',
        phoneNumber: '+84 934 000 222',
        address: 'Hồ con Rùa',
        birthday: '2017-02-10',
        avatar: 'https://api-prod-minimal-v700.pages.dev/assets/images/avatar/avatar-8.webp',
        gender: true
    },
    {
        id: 3,
        username: 'buingocanh',
        createdAt: '2024-07-05T08:00:00Z',
        rank: 'Bronze',
        lastPurchase: '2025-06-11T09:30:00Z',
        totalOrders: 7,
        totalSpent: 42500000,
        isActive: true,
        fullName: 'Bùi Ngọc Anh',
        email: 'buingocanh@gmail.com',
        phoneNumber: '+84 931 111 333',
        address: '123 Đường Công Nghệ',
        birthday: '2025-06-16',
        avatar: 'https://api-prod-minimal-v700.pages.dev/assets/images/avatar/avatar-18.webp',
        gender: false
    },
    {
        id: 4,
        username: 'letuanhai',
        createdAt: '2023-11-01T10:15:00Z',
        rank: 'Silver',
        lastPurchase: '2025-06-16T10:30:00Z',
        totalOrders: 10,
        totalSpent: 69500000,
        isActive: true,
        fullName: 'Lê Tuấn Hải',
        email: 'letuanhai@gmail.com',
        phoneNumber: '+84 933 222 444',
        address: 'Gigamal',
        birthday: '2014-06-02',
        avatar: 'https://api-prod-minimal-v700.pages.dev/assets/images/avatar/avatar-5.webp',
        gender: true
    },
    {
        id: 5,
        username: 'vtyn2612',
        createdAt: '2023-09-20T17:45:00Z',
        rank: 'Bronze',
        lastPurchase: '2025-06-19T10:00:00Z',
        totalOrders: 5,
        totalSpent: 31800000,
        isActive: true,
        fullName: 'Vũ Thị Yến Nhi',
        email: 'lexuannamnew@gmail.com',
        phoneNumber: '+84 936 333 555',
        address: 'Hiệp Bình Chánh',
        birthday: '2008-02-19',
        avatar: 'https://api-prod-minimal-v700.pages.dev/assets/images/avatar/avatar-15.webp',
        gender: false
    }
]

export function TopCustomers({ data }: ITopCustomersProps) {
    const { t } = useTranslation('common')
    useEffect(() => {}, [data])

    const getRankBadge = (rank: string) => {
        switch (rank) {
            case 'gold_customer':
                return (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            whiteSpace: 'nowrap',
                            padding: '4px 8px',
                            color: 'white',
                            fontSize: '13px',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            backgroundColor: 'var(--background-color-pending-selected)'
                        }}
                    >
                        <StarIcon
                            style={{
                                width: '17px',
                                height: '17px',
                                marginRight: '8px'
                            }}
                        />
                        {t('COMMON.CUSTOMER.GOLD_CUSTOMER')}
                    </Box>
                )
            case 'silver_customer':
                return (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px 8px',
                            color: '#fff',
                            whiteSpace: 'nowrap',
                            fontSize: '13px',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            backgroundColor: 'var(--background-color-silver-selected)'
                        }}
                    >
                        <StarIcon
                            style={{
                                width: '17px',
                                height: '17px',
                                marginRight: '8px'
                            }}
                        />
                        {t('COMMON.CUSTOMER.SILVER_CUSTOMER')}
                    </Box>
                )
            default:
                return (
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '4px 8px',
                            color: 'white',
                            fontSize: '13px',
                            whiteSpace: 'nowrap',
                            borderRadius: '6px',
                            fontWeight: 'bold',
                            backgroundColor: 'var(--background-color-success-selected)'
                        }}
                    >
                        <BadgeCheckIcon
                            style={{
                                width: '17px',
                                height: '17px',
                                marginRight: '8px'
                            }}
                        />
                        {t('COMMON.CUSTOMER.NEW_CUSTOMER')}
                    </Box>
                )
        }
    }

    return (
        <>
            <Typography
                sx={{
                    color: 'var(--text-color)',
                    fontWeight: 'bold',
                    fontSize: '18px',
                    mb: '24px',
                    display: 'flex',
                    alignItems: 'center'
                }}
            >
                {t('COMMON.HOME.TOP_CUSTOMERS')}
            </Typography>

            {customers.map((item, index) => (
                <Box
                    key={item.id}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        mt: index === 0 ? '0' : '24px',
                        gap: '16px'
                    }}
                >
                    <Avatar
                        src={item.avatar}
                        sx={{
                            width: '48px',
                            height: '48px'
                        }}
                    />

                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', mb: '4px' }}>
                            <Typography
                                sx={{
                                    fontSize: '15px',
                                    maxWidth: '260px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    fontWeight: 'bold',
                                    color: 'var(--text-color)'
                                }}
                            >
                                {item.fullName}
                            </Typography>

                            {getRankBadge(item.rank.toLowerCase())}
                        </Box>

                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '15px'
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                }}
                            >
                                <PhoneCall size={16} color='var(--label-title-color)' />

                                <Typography
                                    sx={{
                                        color: 'var(--text-color)',
                                        fontSize: '13px',
                                        maxWidth: '260px',
                                        mt: '2px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                    }}
                                >
                                    {item.phoneNumber}
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px'
                                }}
                            >
                                <ShoppingBag size={16} color='var(--primary-color)' />

                                <Typography
                                    sx={{
                                        fontSize: '13px',
                                        textTransform: 'lowercase',
                                        mt: '2px',
                                        color: 'var(--text-color)'
                                    }}
                                >
                                    {item.totalOrders} {t('COMMON.CUSTOMER.ORDER')}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    <Box
                        sx={{
                            ml: 'auto',
                            padding: '10px',
                            backgroundColor:
                                index === 0
                                    ? 'rgba(12, 104, 233, 0.08)'
                                    : index === 1
                                    ? 'rgba(0, 184, 217, 0.08)'
                                    : 'rgba(255, 86, 48, 0.08)',
                            borderRadius: '50%',
                            animation: index === 0 ? `${pulse} 1.5s infinite` : 'none'
                        }}
                    >
                        {index === 0 && (
                            <Avatar
                                src='/images/first.svg'
                                style={{
                                    width: '24px',
                                    height: '24px'
                                }}
                            />
                        )}

                        {index === 1 && (
                            <Avatar
                                src='/images/second.svg'
                                style={{
                                    width: '24px',
                                    height: '24px'
                                }}
                            />
                        )}

                        {index >= 2 && (
                            <Avatar
                                src='/images/third.svg'
                                style={{
                                    width: '24px',
                                    height: '24px'
                                }}
                            />
                        )}
                    </Box>
                </Box>
            ))}
        </>
    )
}
