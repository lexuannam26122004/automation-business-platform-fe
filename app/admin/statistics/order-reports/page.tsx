'use client'

import { Box } from '@mui/material'
import DisplayInfo from './DisplayInfo'
import OrderStatusChart from './OrderStatusChart'
import OrderValueChart from './OrderValueChart'
import ReportTable from './ReportTable'
import { useGetMonthlyOverviewQuery } from '@/services/OrderInsightsService'
import Loading from '@/components/Loading'

// Mock data thực tế
const mockMonthlyOverview = {
    success: true,
    data: {
        totalOrders: 234,
        totalRevenue: 456780000,
        averageOrderValue: 1952000,
        orderGrowthRate: 12.5,
        completedOrders: 198,
        completionRate: 84.6,
        cancelledOrders: 18,
        cancellationRate: 7.7,
        statusBreakdown: [
            { status: 'Hoàn thành', count: 198, percentage: 84.6, color: '#10b981' },
            { status: 'Đang xử lý', count: 12, percentage: 5.1, color: '#3b82f6' },
            { status: 'Đang giao', count: 6, percentage: 2.6, color: '#f59e0b' },
            { status: 'Đã hủy', count: 18, percentage: 7.7, color: '#ef4444' }
        ],
        orderValueDistribution: [
            { range: '< 500k', count: 48, percentage: 20.5 },
            { range: '500k - 2tr', count: 89, percentage: 38.0 },
            { range: '2tr - 5tr', count: 56, percentage: 23.9 },
            { range: '5tr - 10tr', count: 28, percentage: 12.0 },
            { range: '> 10tr', count: 13, percentage: 5.6 }
        ],
        topProducts: [
            { name: 'Laptop Dell XPS 13', orders: 18, revenue: 45000000 },
            { name: 'iPhone 15 Pro Max', orders: 32, revenue: 96000000 },
            { name: 'Samsung Galaxy S24 Ultra', orders: 24, revenue: 60000000 },
            { name: 'MacBook Pro M3', orders: 15, revenue: 75000000 },
            { name: 'iPad Pro 2024', orders: 21, revenue: 52500000 }
        ]
    }
}

export default function OrderReportsPage() {
    const { data: displayResponse, isLoading: isDisplayLoading } = useGetMonthlyOverviewQuery()

    // Sử dụng mock data nếu API chưa có
    const finalDisplayResponse = displayResponse || mockMonthlyOverview

    if (isDisplayLoading && !displayResponse) {
        return <Loading />
    }

    return (
        <Box
            sx={{
                maxWidth: '1200px',
                margin: '0 auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px'
            }}
        >
            <Box
                sx={{
                    width: '100%'
                }}
            >
                <DisplayInfo responseData={finalDisplayResponse} />
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    gap: '24px',
                    alignItems: 'stretch'
                }}
            >
                <Box
                    sx={{
                        width: 'calc(100% / 3 * 2 + 24px)'
                    }}
                >
                    <OrderStatusChart />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 3)'
                    }}
                >
                    <OrderValueChart />
                </Box>
            </Box>

            <Box
                sx={{
                    width: '100%',
                    boxShadow: 'var(--box-shadow-paper)',
                    borderRadius: '15px'
                }}
            >
                <ReportTable />
            </Box>
        </Box>
    )
}
