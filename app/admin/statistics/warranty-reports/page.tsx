'use client'

import { Box } from '@mui/material'
import DisplayInfo from './DisplayInfo'
import { TopProducts } from './TopProducts'
import ReportTable from './ReportTable'
import WarrantyRateChart from './WarrantyRateChart'
import EmployeeCountChart from './AverageTimeChart'

// Mock data thực tế cho warranty reports
const mockWarrantyData = {
    totalWarranties: 167,
    activeWarranties: 123,
    expiredWarranties: 44,
    warrantyClaimRate: 6.5,
    averageProcessingTime: 3.8,
    topProductsWithWarranty: [
        { name: 'Laptop Dell XPS 13', warrantyCount: 28, claimRate: 7.1 },
        { name: 'iPhone 15 Pro Max', warrantyCount: 35, claimRate: 5.7 },
        { name: 'Samsung Galaxy S24', warrantyCount: 22, claimRate: 9.1 },
        { name: 'MacBook Pro M3', warrantyCount: 18, claimRate: 5.6 },
        { name: 'iPad Pro 2024', warrantyCount: 16, claimRate: 6.3 }
    ],
    warrantyByStatus: [
        { status: 'Đang hoạt động', count: 123, percentage: 73.7, color: '#10b981' },
        { status: 'Đã hết hạn', count: 44, percentage: 26.3, color: '#6b7280' }
    ],
    monthlyTrend: [
        { month: 'T1', newWarranties: 24, claims: 2 },
        { month: 'T2', newWarranties: 28, claims: 3 },
        { month: 'T3', newWarranties: 26, claims: 2 },
        { month: 'T4', newWarranties: 31, claims: 3 },
        { month: 'T5', newWarranties: 29, claims: 2 },
        { month: 'T6', newWarranties: 29, claims: 3 }
    ]
}

export default function WarrantyReportsPage() {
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
                <DisplayInfo mockData={mockWarrantyData} />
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
                        width: 'calc(100% / 2 - 12px)',
                        flex: 1
                    }}
                >
                    <TopProducts mockData={mockWarrantyData} />
                </Box>

                <Box
                    sx={{
                        flex: 1,
                        width: 'calc(100% / 2 - 12px)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '24px'
                    }}
                >
                    <WarrantyRateChart mockData={mockWarrantyData} />

                    <Box
                        sx={{
                            flex: 1
                        }}
                    >
                        <EmployeeCountChart mockData={mockWarrantyData} />
                    </Box>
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
