'use client'

import { Box } from '@mui/material'
import CouponUsageChart from './CouponUsageChart'
import DisplayInfo from './DisplayInfo'
import SalesHeatmapByTime from './SalesHeatmapByTime'
import ReportTable from './ReportTable'
import {
    useGetCouponUsageRateQuery,
    useGetQuotationOrderStatsQuery,
    useGetWeeklySalesHeatmapQuery
} from '@/services/RevenueServices'
import Loading from '@/components/Loading'

// Mock data thực tế
const mockQuotationStats = {
    success: true,
    data: {
        totalQuotations: 45,
        totalOrders: 89,
        quotationToOrderRate: 50.6,
        totalRevenue: 187500000,
        averageOrderValue: 2100000,
        quotationConversionTrend: 8.5
    }
}

const mockCouponUsageRate = {
    success: true,
    data: {
        totalCouponsIssued: 320,
        totalCouponsUsed: 156,
        usageRate: 48.8,
        totalDiscountAmount: 12350000,
        mostUsedCouponType: 'percentage',
        byType: [
            { type: 'Giảm giá sản phẩm', count: 512, percentage: 60.4 },
            { type: 'Giảm phí vận chuyển', count: 335, percentage: 39.6 }
        ]
    }
}

const mockHeatmap = {
    success: true,
    data: {
        heatmapData: [
            { day: 'Thứ 2', hour: '6-9h', value: 15 },
            { day: 'Thứ 2', hour: '9-12h', value: 45 },
            { day: 'Thứ 2', hour: '12-15h', value: 38 },
            { day: 'Thứ 2', hour: '15-18h', value: 52 },
            { day: 'Thứ 2', hour: '18-21h', value: 68 },
            { day: 'Thứ 2', hour: '21-24h', value: 35 },
            { day: 'Thứ 2', hour: '0-6h', value: 5 },
            { day: 'Thứ 3', hour: '6-9h', value: 18 },
            { day: 'Thứ 3', hour: '9-12h', value: 52 },
            { day: 'Thứ 3', hour: '12-15h', value: 42 },
            { day: 'Thứ 3', hour: '15-18h', value: 58 },
            { day: 'Thứ 3', hour: '18-21h', value: 72 },
            { day: 'Thứ 3', hour: '21-24h', value: 40 },
            { day: 'Thứ 3', hour: '0-6h', value: 8 },
            { day: 'Thứ 4', hour: '6-9h', value: 20 },
            { day: 'Thứ 4', hour: '9-12h', value: 48 },
            { day: 'Thứ 4', hour: '12-15h', value: 45 },
            { day: 'Thứ 4', hour: '15-18h', value: 55 },
            { day: 'Thứ 4', hour: '18-21h', value: 70 },
            { day: 'Thứ 4', hour: '21-24h', value: 38 },
            { day: 'Thứ 4', hour: '0-6h', value: 6 },
            { day: 'Thứ 5', hour: '6-9h', value: 22 },
            { day: 'Thứ 5', hour: '9-12h', value: 55 },
            { day: 'Thứ 5', hour: '12-15h', value: 50 },
            { day: 'Thứ 5', hour: '15-18h', value: 62 },
            { day: 'Thứ 5', hour: '18-21h', value: 75 },
            { day: 'Thứ 5', hour: '21-24h', value: 42 },
            { day: 'Thứ 5', hour: '0-6h', value: 7 },
            { day: 'Thứ 6', hour: '6-9h', value: 25 },
            { day: 'Thứ 6', hour: '9-12h', value: 60 },
            { day: 'Thứ 6', hour: '12-15h', value: 55 },
            { day: 'Thứ 6', hour: '15-18h', value: 70 },
            { day: 'Thứ 6', hour: '18-21h', value: 85 },
            { day: 'Thứ 6', hour: '21-24h', value: 50 },
            { day: 'Thứ 6', hour: '0-6h', value: 10 }
        ]
    }
}

export default function RevenuePage() {
    const { data: quotationStats, isLoading: isLoadingQuotation } = useGetQuotationOrderStatsQuery()
    const { data: couponUsageRate, isLoading: isLoadingCouponUsage } = useGetCouponUsageRateQuery()
    const { data: heatmap, isLoading: isLoadingHeatmap } = useGetWeeklySalesHeatmapQuery()

    // Sử dụng mock data nếu API chưa có
    const finalQuotationStats = quotationStats || mockQuotationStats
    const finalCouponUsageRate = couponUsageRate || mockCouponUsageRate
    const finalHeatmap = heatmap || mockHeatmap

    if (isLoadingQuotation || isLoadingHeatmap || isLoadingCouponUsage) {
        return <Loading />
    }

    return (
        <Box
            sx={{
                maxWidth: '1200px',
                margin: '0 auto'
            }}
        >
            <Box
                sx={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'stretch',
                    gap: '24px'
                }}
            >
                <Box
                    sx={{
                        width: 'calc(100% / 3 * 2 + 24px)'
                    }}
                >
                    <DisplayInfo dataResponse={finalQuotationStats} />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 3)',
                        boxShadow: 'var(--box-shadow-paper)',
                        borderRadius: '15px'
                    }}
                >
                    <CouponUsageChart responseData={finalCouponUsageRate} />
                </Box>
            </Box>

            <Box
                sx={{
                    width: '100%',
                    mt: '24px',
                    boxShadow: 'var(--box-shadow-paper)',
                    borderRadius: '15px'
                }}
            >
                <SalesHeatmapByTime responseData={finalHeatmap} />
            </Box>

            <Box
                sx={{
                    width: '100%',
                    mt: '24px',
                    boxShadow: 'var(--box-shadow-paper)',
                    borderRadius: '15px'
                }}
            >
                <ReportTable />
            </Box>
        </Box>
    )
}
