'use client'

import { Box } from '@mui/material'
import DisplayInfo from './DisplayInfo'
import CustomerRateChart from './CustomerRateChart'
import ChartOrderRevenue from './CustomerTrendChart'
import ReportTable from './ReportTable'
import { useGetCustomerGroupDistributionQuery, useGetCustomerOverviewQuery } from '@/services/CustomerReportService'
import Loading from '@/components/Loading'

// Mock data thực tế
const mockCustomerOverview = {
    success: true,
    data: {
        totalCustomers: 456,
        newCustomersThisMonth: 42,
        customerGrowthRate: 10.2,
        activeCustomers: 298,
        activeRate: 65.4,
        averageOrdersPerCustomer: 2.8,
        customerLifetimeValue: 5450000,
        repeatCustomerRate: 38.6,
        topSpendingCustomers: [
            { name: 'Nguyễn Văn A', totalSpent: 18670000, orders: 8 },
            { name: 'Trần Thị B', totalSpent: 15920000, orders: 6 },
            { name: 'Lê Văn C', totalSpent: 13560000, orders: 7 },
            { name: 'Phạm Thị D', totalSpent: 11870000, orders: 5 },
            { name: 'Hoàng Văn E', totalSpent: 9340000, orders: 4 }
        ]
    }
}

const mockGroupDistribution = {
    success: true,
    data: {
        bySpendingLevel: [
            { level: 'VIP (>20tr)', count: 12, percentage: 2.6, color: '#f59e0b' },
            { level: 'Cao (10-20tr)', count: 34, percentage: 7.5, color: '#10b981' },
            { level: 'Trung bình (3-10tr)', count: 156, percentage: 34.2, color: '#3b82f6' },
            { level: 'Thấp (<3tr)', count: 254, percentage: 55.7, color: '#6b7280' }
        ],
        byActivity: [
            { status: 'Hoạt động thường xuyên', count: 137, percentage: 30.0 },
            { status: 'Hoạt động vừa phải', count: 163, percentage: 35.7 },
            { status: 'Ít hoạt động', count: 156, percentage: 34.2 }
        ]
    }
}

export default function CustomerReportsPage() {
    const { data: overview, isLoading: isOverviewLoading } = useGetCustomerOverviewQuery()

    const { data: groupDistribution, isLoading: isGroupDistributionLoading } = useGetCustomerGroupDistributionQuery()

    // Sử dụng mock data nếu API chưa có
    const finalOverview = overview || mockCustomerOverview
    const finalGroupDistribution = groupDistribution || mockGroupDistribution

    if ((isOverviewLoading || isGroupDistributionLoading) && !overview && !groupDistribution) {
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
                <DisplayInfo responseData={finalOverview} />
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
                    <ChartOrderRevenue />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 3)'
                    }}
                >
                    <CustomerRateChart responseData={finalGroupDistribution} />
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
