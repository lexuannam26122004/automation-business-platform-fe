import React, { useState } from 'react'
import { User2, PhoneCall, Mail, House, Loader2, ChevronDown } from 'lucide-react'
import { useGetProvincesQuery, useGetDistrictsQuery, useGetWardsQuery } from '@/services/GhnService'

interface AddressSelectorProps {
    value: {
        recipient?: string
        phoneNumber?: string
        email?: string
        address?: string
        provinceId?: number
        provinceName?: string
        districtId?: number
        districtName?: string
        wardCode?: string
        wardName?: string
        label?: string
    }
    onChange: (value: any) => void
    errors?: {
        recipient?: string
        phoneNumber?: string
        email?: string
        address?: string
        province?: string
        district?: string
        ward?: string
    }
    t: (key: string) => string
}

const AddressSelector: React.FC<AddressSelectorProps> = ({ value, onChange, errors, t }) => {
    const [selectedProvinceId, setSelectedProvinceId] = useState<number | undefined>(value?.provinceId)
    const [selectedDistrictId, setSelectedDistrictId] = useState<number | undefined>(value?.districtId)

    // Gọi API lấy danh sách tỉnh/thành
    const { data: provincesData, isLoading: isLoadingProvinces } = useGetProvincesQuery()
    const provinces = provincesData || []

    // Gọi API lấy danh sách quận/huyện khi đã chọn tỉnh
    const {
        data: districtsData,
        isLoading: isLoadingDistricts,
        isFetching: isFetchingDistricts
    } = useGetDistrictsQuery(selectedProvinceId!, {
        skip: !selectedProvinceId
    })
    const districts = districtsData || []

    // Gọi API lấy danh sách phường/xã khi đã chọn quận
    const {
        data: wardsData,
        isLoading: isLoadingWards,
        isFetching: isFetchingWards
    } = useGetWardsQuery(selectedDistrictId!, {
        skip: !selectedDistrictId
    })
    const wards = wardsData || []

    // Xử lý khi chọn tỉnh/thành
    const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const provinceId = Number(e.target.value)
        const province = provinces.find(p => p.province_id === provinceId)

        setSelectedProvinceId(provinceId)
        setSelectedDistrictId(undefined)

        onChange({
            ...value,
            provinceId: provinceId,
            provinceName: province?.province_name || '',
            districtId: undefined,
            districtName: '',
            wardCode: '',
            wardName: ''
        })
    }

    // Xử lý khi chọn quận/huyện
    const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const districtId = Number(e.target.value)
        const district = districts.find(d => d.district_id === districtId)

        setSelectedDistrictId(districtId)

        onChange({
            ...value,
            districtId: districtId,
            districtName: district?.district_name || '',
            wardCode: '',
            wardName: ''
        })
    }

    // Xử lý khi chọn phường/xã
    const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const wardCode = e.target.value
        const ward = wards.find(w => w.ward_code === wardCode)

        onChange({
            ...value,
            wardCode: wardCode,
            wardName: ward?.ward_name || ''
        })
    }

    return (
        <div className='space-y-4'>
            {/* Họ tên và Số điện thoại */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                        {t('COMMON.USER.FULL_NAME')} *
                    </label>
                    <div className='relative'>
                        <input
                            type='text'
                            value={value?.recipient || ''}
                            onChange={e => onChange({ ...value, recipient: e.target.value })}
                            className={`w-full border ${
                                errors?.recipient ? 'border-red-500' : 'border-gray-300'
                            } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                            placeholder={t('COMMON.USER.ENTER_FULL_NAME')}
                        />
                        <User2 className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                    </div>
                    {errors?.recipient && <p className='mt-1 text-sm text-red-600'>{errors.recipient}</p>}
                </div>

                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>{t('COMMON.USER.PHONE')} *</label>
                    <div className='relative'>
                        <input
                            type='tel'
                            value={value?.phoneNumber || ''}
                            onChange={e => onChange({ ...value, phoneNumber: e.target.value })}
                            className={`w-full border ${
                                errors?.phoneNumber ? 'border-red-500' : 'border-gray-300'
                            } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                            placeholder={t('COMMON.USER.ENTER_PHONE')}
                        />
                        <PhoneCall className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                    </div>
                    {errors?.phoneNumber && <p className='mt-1 text-sm text-red-600'>{errors.phoneNumber}</p>}
                </div>
            </div>

            {/* Email và Nhãn địa chỉ */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>{t('COMMON.USER.EMAIL')} *</label>
                    <div className='relative'>
                        <input
                            type='email'
                            value={value?.email || ''}
                            onChange={e => onChange({ ...value, email: e.target.value })}
                            className={`w-full border ${
                                errors?.email ? 'border-red-500' : 'border-gray-300'
                            } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                            placeholder={t('COMMON.USER.ENTER_EMAIL')}
                        />
                        <Mail className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                    </div>
                    {errors?.email && <p className='mt-1 text-sm text-red-600'>{errors.email}</p>}
                </div>

                <div>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                        {t('COMMON.USER.ADDRESS_TITLE')}
                    </label>
                    <input
                        type='text'
                        value={value?.label || ''}
                        onChange={e => onChange({ ...value, label: e.target.value })}
                        className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none'
                        placeholder='Văn phòng, Nhà riêng, Kho hàng...'
                    />
                </div>
            </div>

            {/* Tỉnh/Thành phố */}
            <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>{t('COMMON.USER.CITY')} *</label>
                <div className='relative'>
                    <select
                        value={selectedProvinceId || ''}
                        onChange={handleProvinceChange}
                        disabled={isLoadingProvinces}
                        className={`w-full border ${
                            errors?.province ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg px-4 py-3 pr-10 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none ${
                            isLoadingProvinces ? 'bg-gray-50' : 'bg-white'
                        }`}
                    >
                        <option value=''>{isLoadingProvinces ? 'Đang tải...' : 'Hãy chọn Tỉnh/Thành phố'}</option>
                        {provinces.map(province => (
                            <option key={province.province_id} value={province.province_id}>
                                {province.province_name}
                            </option>
                        ))}
                    </select>
                    {isLoadingProvinces ? (
                        <Loader2 className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2 animate-spin' />
                    ) : (
                        <ChevronDown className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none' />
                    )}
                </div>
                {errors?.province && <p className='mt-1 text-sm text-red-600'>{errors.province}</p>}
            </div>

            {/* Quận/Huyện */}
            <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>{t('COMMON.USER.DISTRICT')} *</label>
                <div className='relative'>
                    <select
                        value={selectedDistrictId || ''}
                        onChange={handleDistrictChange}
                        disabled={!selectedProvinceId || isLoadingDistricts || isFetchingDistricts}
                        className={`w-full border ${
                            errors?.district ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg px-4 py-3 pr-10 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none ${
                            !selectedProvinceId || isLoadingDistricts || isFetchingDistricts ? 'bg-gray-50' : 'bg-white'
                        }`}
                    >
                        <option value=''>
                            {!selectedProvinceId
                                ? 'Vui lòng chọn Tỉnh/Thành phố trước'
                                : isLoadingDistricts || isFetchingDistricts
                                ? 'Đang tải...'
                                : 'Hãy chọn Quận/Huyện'}
                        </option>
                        {districts.map(district => (
                            <option key={district.district_id} value={district.district_id}>
                                {district.district_name}
                            </option>
                        ))}
                    </select>
                    {isLoadingDistricts || isFetchingDistricts ? (
                        <Loader2 className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2 animate-spin' />
                    ) : (
                        <ChevronDown className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none' />
                    )}
                </div>
                {errors?.district && <p className='mt-1 text-sm text-red-600'>{errors.district}</p>}
            </div>

            {/* Phường/Xã */}
            <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>Phường/Xã *</label>
                <div className='relative'>
                    <select
                        value={value?.wardCode || ''}
                        onChange={handleWardChange}
                        disabled={!selectedDistrictId || isLoadingWards || isFetchingWards}
                        className={`w-full border ${
                            errors?.ward ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg px-4 py-3 pr-10 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none ${
                            !selectedDistrictId || isLoadingWards || isFetchingWards ? 'bg-gray-50' : 'bg-white'
                        }`}
                    >
                        <option value=''>
                            {!selectedDistrictId
                                ? 'Vui lòng chọn Quận/Huyện trước'
                                : isLoadingWards || isFetchingWards
                                ? 'Đang tải...'
                                : 'Hãy chọn Phường/Xã'}
                        </option>
                        {wards.map(ward => (
                            <option key={ward.ward_code} value={ward.ward_code}>
                                {ward.ward_name}
                            </option>
                        ))}
                    </select>
                    {isLoadingWards || isFetchingWards ? (
                        <Loader2 className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2 animate-spin' />
                    ) : (
                        <ChevronDown className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none' />
                    )}
                </div>
                {errors?.ward && <p className='mt-1 text-sm text-red-600'>{errors.ward}</p>}
            </div>

            {/* Địa chỉ chi tiết */}
            <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>{t('COMMON.USER.ADDRESS')} *</label>
                <div className='relative'>
                    <input
                        type='text'
                        value={value?.address || ''}
                        onChange={e => onChange({ ...value, address: e.target.value })}
                        className={`w-full border ${
                            errors?.address ? 'border-red-500' : 'border-gray-300'
                        } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                        placeholder='Số nhà, tên đường...'
                    />
                    <House className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                </div>
                {errors?.address && <p className='mt-1 text-sm text-red-600'>{errors.address}</p>}
            </div>
        </div>
    )
}

export default AddressSelector
