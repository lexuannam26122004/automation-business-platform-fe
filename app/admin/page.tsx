'use client'

import { Box } from '@mui/material'
import DisplayInfo from './DisplayInfo'
import OrdersStatusChart from './OrdersStatusChart'
import FinancialOverviewChart from './FinancialOverviewChart'
import { TopProducts } from './TopProducts'
import { TopCustomers } from './TopCustomers'
import ComponentButtons from './ComponentButtons'
import ChartOrderRevenue from './ChartOrderRevenue'
import {
    useGetDashboardCardsQuery,
    useGetFinancialOverviewQuery,
    useGetOrderStatusRatioQuery,
    useGetRevenueAndOrdersQuery,
    useGetTodayStatsQuery,
    useGetTopSalesSummaryQuery
} from '@/services/HomeService'
import Loading from '@/components/Loading'

// Mock data đầy đủ cho dashboard
const mockTodayStats = {
    success: true,
    data: {
        statsByDay: [
            {
                revenue: 25680000,
                orders: 18,
                newCustomers: 7
            }
        ],
        rate: {
            revenue: 12.5,
            orders: 8.3,
            newCustomers: 15.2
        }
    }
}

const mockTopSales = {
    success: true,
    data: {
        topProducts: [
            {
                id: 1,
                productName: 'PLC Siemens S7-1200 CPU Series',
                sku: 'PLC-S7-1200',
                soldCount: 42,
                revenue: 126000000,
                rating: 4.8,
                status: 'low_stock',
                image: '/images/products/plc.jpg'
            },
            {
                id: 2,
                productName: 'HMI Omron NB7W Series 7" TFT',
                sku: 'HMI-NB7W',
                soldCount: 35,
                revenue: 87500000,
                rating: 4.7,
                status: 'low_stock',
                image: '/images/products/hmi.jpg'
            },
            {
                id: 3,
                productName: 'Cảm biến tiệm cận Keyence PR-M18',
                sku: 'PR-M18-NPN',
                soldCount: 28,
                revenue: 56000000,
                rating: 4.9,
                status: 'low_stock',
                image: '/images/products/sensor.jpg'
            },
            {
                id: 4,
                productName: 'Biến tần ABB ACS580 3P-380V',
                sku: 'ACS580-1.5KW',
                soldCount: 22,
                revenue: 44000000,
                rating: 4.6,
                status: 'low_stock',
                image: '/images/products/inverter.jpg'
            },
            {
                id: 5,
                productName: 'Cảm biến quang Omron E3Z Series',
                sku: 'E3Z-D87',
                soldCount: 18,
                revenue: 27000000,
                rating: 4.5,
                status: 'low_stock',
                image: '/images/products/photoelectric.jpg'
            }
        ],
        topCustomers: [
            { id: 1, name: 'Nguyễn Văn A', email: 'nguyenvana@gmail.com', orders: 8, totalSpent: 18670000 },
            { id: 2, name: 'Trần Thị B', email: 'tranthib@gmail.com', orders: 6, totalSpent: 15920000 },
            { id: 3, name: 'Lê Văn C', email: 'levanc@gmail.com', orders: 7, totalSpent: 13560000 },
            { id: 4, name: 'Phạm Thị D', email: 'phamthid@gmail.com', orders: 5, totalSpent: 11870000 },
            { id: 5, name: 'Hoàng Văn E', email: 'hoangvane@gmail.com', orders: 4, totalSpent: 9340000 }
        ]
    }
}

const mockRevenue = {
    success: true,
    data: {
        labels: ['01/01', '02/01', '03/01', '04/01', '05/01', '06/01', '07/01'],
        revenueSeries: [2800000, 3200000, 3500000, 4200000, 3900000, 4500000, 4800000],
        ordersSeries: [4, 5, 5, 7, 6, 7, 8]
    }
}

const mockFinancial = {
    success: true,
    data: {
        revenue: [15600000, 18200000, 22400000, 26500000, 28900000, 32100000],
        expenses: [9360000, 10920000, 13440000, 15900000, 17340000, 19260000],
        months: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    }
}

const mockDashboard = {
    success: true,
    data: {
        cards: [
            {
                title: 'Tổng sản phẩm',
                value: 342,
                change: 12.5,
                trend: 'up'
            },
            {
                title: 'Danh mục',
                value: 28,
                change: 3.2,
                trend: 'up'
            },
            {
                title: 'Nhà cung cấp',
                value: 15,
                change: 6.7,
                trend: 'up'
            },
            {
                title: 'Nhân viên',
                value: 12,
                change: 0,
                trend: 'neutral'
            },
            {
                title: 'Sắp hết hàng',
                value: 23,
                change: -8.3,
                trend: 'down'
            },
            {
                title: 'Hết hàng',
                value: 8,
                change: -15.2,
                trend: 'down'
            }
        ]
    }
}

const mockOrderStatus = {
    success: true,
    data: {
        byStatus: {
            success: 198,
            returned: 18,
            cancelled: 35
        },
        percentage: {
            success: 78.88,
            returned: 7.17,
            cancelled: 13.95
        }
    }
}

const mockComponentButtons = {
    success: true,
    data: {
        pendingQuotations: 12,
        pendingOrders: 8,
        unpaidPurchaseOrders: 5
    }
}

export default function HomePage() {
    const { data: todayResponse, isLoading } = useGetTodayStatsQuery()
    const { data: topSalesResponse, isLoading: isTopSalesLoading } = useGetTopSalesSummaryQuery()
    const { data: revenueResponse, isLoading: isRevenueLoading } = useGetRevenueAndOrdersQuery(14)
    const { data: financialResponse, isLoading: isFinancialLoading } = useGetFinancialOverviewQuery()
    const { data: dashboardResponse, isLoading: isDashboardLoading } = useGetDashboardCardsQuery()
    const { data: orderStatusResponse, isLoading: isOrderStatusLoading } = useGetOrderStatusRatioQuery()

    // Sử dụng mock data nếu API chưa có
    const finalTodayData = todayResponse || mockTodayStats
    const finalTopSalesData = topSalesResponse || mockTopSales
    const finalRevenueData = revenueResponse || mockRevenue
    const finalFinancialData = financialResponse || mockFinancial
    const finalOrderStatusData = orderStatusResponse || mockOrderStatus
    const finalComponentButtonsData = mockComponentButtons // ComponentButtons cần mock riêng

    if (
        (isLoading ||
            isTopSalesLoading ||
            isRevenueLoading ||
            isFinancialLoading ||
            isDashboardLoading ||
            isOrderStatusLoading) &&
        !todayResponse &&
        !topSalesResponse &&
        !revenueResponse &&
        !financialResponse &&
        !dashboardResponse &&
        !orderStatusResponse
    ) {
        return <Loading />
    }

    return (
        <Box
            sx={{
                maxWidth: '1200px',
                margin: '0 auto'
            }}
        >
            <DisplayInfo dataResponse={finalTodayData} />

            <Box
                sx={{
                    mt: '24px',
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'stretch',
                    gap: '24px'
                }}
            >
                <Box
                    sx={{
                        width: 'calc(100% / 3 * 2 + 24px)',
                        boxShadow: 'var(--box-shadow-paper)',
                        borderRadius: '15px',
                        overflow: 'hidden'
                    }}
                >
                    <FinancialOverviewChart responseData={finalFinancialData} />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 3)',
                        boxShadow: 'var(--box-shadow-paper)',
                        borderRadius: '15px'
                    }}
                >
                    <OrdersStatusChart responseData={finalOrderStatusData} />
                </Box>
            </Box>

            <Box
                sx={{
                    mt: '24px',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'stretch',
                    gap: '24px'
                }}
            >
                <Box
                    sx={{
                        width: 'calc(100% / 3)',
                        borderRadius: '15px'
                    }}
                >
                    <ComponentButtons responseData={finalComponentButtonsData} />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 3 * 2 + 24px)',
                        boxShadow: 'var(--box-shadow-paper)',
                        borderRadius: '15px',
                        backgroundColor: 'var(--background-color-item)',
                        padding: '24px'
                    }}
                >
                    <ChartOrderRevenue responseData={finalRevenueData} />
                </Box>
            </Box>

            <Box
                sx={{
                    mt: '24px',
                    width: '100%',
                    display: 'flex',
                    alignItems: 'stretch',
                    gap: '24px'
                }}
            >
                <Box
                    sx={{
                        width: 'calc(100% / 2 - 12px)',
                        boxShadow: 'var(--box-shadow-paper)',
                        borderRadius: '15px',
                        backgroundColor: 'var(--background-color-item)',
                        padding: '24px'
                    }}
                >
                    <TopProducts data={finalTopSalesData.data.topProducts} />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 2 - 12px)',
                        boxShadow: 'var(--box-shadow-paper)',
                        borderRadius: '15px',
                        backgroundColor: 'var(--background-color-item)',
                        padding: '24px'
                    }}
                >
                    <TopCustomers data={finalTopSalesData.data.topCustomers} />
                </Box>
            </Box>
        </Box>
    )
}
