'use client'

import { Box } from '@mui/material'
import DisplayInfo from './DisplayInfo'
import RateInventoryChart from './RateInventoryChart'
import ReportTable from './ReportTable'
import TopSellingProducts from './TopSellingProducts'
import TopPurchasedProducts from './TopPurchasedProducts'
import {
    useGetInventoryOverviewQuery,
    useGetStockDistributionQuery,
    useGetTopSellingProductsQuery,
    useGetTopImportedProductsQuery
} from '@/services/InventoryReportService'
import Loading from '@/components/Loading'

// Mock data thực tế
const mockInventoryOverview = {
    success: true,
    data: {
        totalProducts: 342,
        totalStockValue: 456780000,
        lowStockProducts: 28,
        outOfStockProducts: 12,
        overstockProducts: 18,
        stockTurnoverRate: 3.8,
        averageStockAge: 28,
        totalVariants: 867
    }
}

const mockStockDistribution = {
    success: true,
    data: [
        { name: 'Tồn kho tốt', value: 268 },
        { name: 'Sắp hết', value: 28 },
        { name: 'Hết hàng', value: 12 },
        { name: 'Tồn đọng', value: 18 },
        { name: 'Đang về', value: 16 }
    ]
}

const mockTopSellingProducts = {
    success: true,
    data: [
        { id: 1, name: 'iPhone 15 Pro Max 256GB', soldQuantity: 42, revenue: 126000000, stockRemaining: 15 },
        { id: 2, name: 'Samsung Galaxy S24 Ultra', soldQuantity: 35, revenue: 87500000, stockRemaining: 12 },
        { id: 3, name: 'MacBook Pro M3 14 inch', soldQuantity: 28, revenue: 140000000, stockRemaining: 8 },
        { id: 4, name: 'iPad Pro M2 11 inch', soldQuantity: 38, revenue: 95000000, stockRemaining: 14 },
        { id: 5, name: 'Dell XPS 13 9340', soldQuantity: 32, revenue: 80000000, stockRemaining: 10 },
        { id: 6, name: 'Sony WH-1000XM5', soldQuantity: 56, revenue: 19600000, stockRemaining: 28 },
        { id: 7, name: 'Apple Watch Series 9', soldQuantity: 45, revenue: 18000000, stockRemaining: 18 }
    ]
}

const mockTopImportedProducts = {
    success: true,
    data: [
        { id: 1, name: 'iPhone 15 Pro Max 256GB', importedQuantity: 80, totalCost: 216000000, supplier: 'Apple VN' },
        { id: 2, name: 'MacBook Pro M3 16 inch', importedQuantity: 35, totalCost: 210000000, supplier: 'Apple VN' },
        { id: 3, name: 'Samsung Galaxy S24 Ultra', importedQuantity: 60, totalCost: 138000000, supplier: 'Samsung VN' },
        { id: 4, name: 'Dell XPS 15 9530', importedQuantity: 45, totalCost: 135000000, supplier: 'Dell VN' },
        { id: 5, name: 'LG OLED TV 65 inch', importedQuantity: 18, totalCost: 108000000, supplier: 'LG VN' },
        { id: 6, name: 'Sony PlayStation 5', importedQuantity: 30, totalCost: 45000000, supplier: 'Sony VN' },
        { id: 7, name: 'iPad Pro M2 12.9 inch', importedQuantity: 40, totalCost: 120000000, supplier: 'Apple VN' }
    ]
}

export default function InventoryProductsPage() {
    const { data: inventoryOverviewData, isLoading: isInventoryOverviewLoading } = useGetInventoryOverviewQuery()
    const { data: stockDistributionData, isLoading: isStockDistributionLoading } = useGetStockDistributionQuery()
    const { data: topSellingData, isLoading: isTopSellingLoading } = useGetTopSellingProductsQuery()
    const { data: topImportedData, isLoading: isTopImportedLoading } = useGetTopImportedProductsQuery()

    // Sử dụng mock data nếu API chưa có
    const finalInventoryOverview = inventoryOverviewData || mockInventoryOverview
    const finalStockDistribution = stockDistributionData || mockStockDistribution
    const finalTopSelling = topSellingData || mockTopSellingProducts
    const finalTopImported = topImportedData || mockTopImportedProducts

    if (
        (isInventoryOverviewLoading || isTopSellingLoading || isTopImportedLoading || isStockDistributionLoading) &&
        !inventoryOverviewData &&
        !stockDistributionData &&
        !topSellingData &&
        !topImportedData
    ) {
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
                    <DisplayInfo responseData={finalInventoryOverview} />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 3)'
                    }}
                >
                    <RateInventoryChart responseData={finalStockDistribution} />
                </Box>
            </Box>

            {/* <OutOfStockTable /> */}

            <Box
                sx={{
                    display: 'flex',
                    gap: '24px',
                    alignItems: 'stretch'
                }}
            >
                <Box
                    sx={{
                        width: 'calc(100% / 2 - 12px)'
                    }}
                >
                    <TopSellingProducts data={finalTopSelling?.data} />
                </Box>

                <Box
                    sx={{
                        width: 'calc(100% / 2 - 12px)'
                    }}
                >
                    <TopPurchasedProducts data={finalTopImported?.data} />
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
