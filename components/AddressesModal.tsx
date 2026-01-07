'use client'

import { useEffect, useState } from 'react'
import {
    MapPin,
    Edit,
    User2,
    PhoneCall,
    Mail,
    House,
    Building,
    CheckCircle,
    Trash2,
    X,
    Loader2,
    Save,
    ChevronDown
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
    useChangeDefaultCustomerAddressMutation,
    useCreateCustomerAddressMutation,
    useDeleteCustomerAddressMutation,
    useLazySearchCustomerAddressQuery,
    useUpdateCustomerAddressMutation
} from '@/services/CustomerAddressService'
import { ICustomerAddress, ICustomerAddressCreate, ICustomerAddressUpdate } from '@/models/CustomerAddress'
import { useToast } from '@/hooks/useToast'
import Loading from './Loading'
import { useAuthCheck } from '@/hooks/useAuthCheck'
import { useGetProvincesQuery, useGetDistrictsQuery, useGetWardsQuery } from '@/services/GhnService'

interface AddressManagerProps {
    isOpen: boolean
    onClose: () => void
    onSelectAddress?: (address: ICustomerAddress) => void
}

export default function AddressManager({ isOpen, onClose, onSelectAddress }: AddressManagerProps) {
    const { t } = useTranslation('common')
    const toast = useToast()
    const [editingAddress, setEditingAddress] = useState<ICustomerAddress | null>(null)
    const [isAddingAddress, setIsAddingAddress] = useState(false)
    const [formErrors, setFormErrors] = useState({
        recipient: '',
        phoneNumber: '',
        label: '',
        email: '',
        address: '',
        province: '',
        district: '',
        ward: ''
    })
    const [shippingAddress, setShippingAddress] = useState<ICustomerAddress[] | null>(null)
    const { isAuthChecked, isAuthenticated } = useAuthCheck()
    const [selectedProvinceId, setSelectedProvinceId] = useState<number | undefined>()
    const [selectedDistrictId, setSelectedDistrictId] = useState<number | undefined>()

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

    const [createCustomerAddress, { isLoading: isCreateLoading }] = useCreateCustomerAddressMutation()
    const [updateCustomerAddress, { isLoading: isUpdateLoading }] = useUpdateCustomerAddressMutation()
    const [deleteCustomerAddress, { isLoading: isDeleteLoading, originalArgs: originalDeleteArgs }] =
        useDeleteCustomerAddressMutation()
    const [changeDefaultCustomerAddress, { isLoading: isChangeDefaultLoading, originalArgs }] =
        useChangeDefaultCustomerAddressMutation()

    const [trigger, { isFetching, isLoading }] = useLazySearchCustomerAddressQuery()

    useEffect(() => {
        if (isAuthChecked && isAuthenticated) {
            trigger()
                .unwrap()
                .then(data => {
                    setShippingAddress(data.data)
                })
                .catch(() => {
                    setShippingAddress(null)
                })
        }
    }, [isAuthChecked, isAuthenticated])

    // Sync selected IDs khi editingAddress thay đổi
    useEffect(() => {
        if (editingAddress) {
            setSelectedProvinceId(editingAddress.provinceId)
            setSelectedDistrictId(editingAddress.districtId)
        }
    }, [editingAddress?.id])

    // Sync selected IDs khi editingAddress thay đổi
    useEffect(() => {
        if (editingAddress) {
            setSelectedProvinceId(editingAddress.provinceId)
            setSelectedDistrictId(editingAddress.districtId)
        }
    }, [editingAddress?.id])

    const handleCreateAddress = (address: ICustomerAddressCreate) => {
        createCustomerAddress(address)
            .unwrap()
            .then(() => {
                setEditingAddress(null)
                setIsAddingAddress(false)
                toast('Địa chỉ đã được thêm thành công', 'success')
                // Refresh danh sách
                trigger()
                    .unwrap()
                    .then(data => {
                        setShippingAddress(data.data)
                    })
            })
            .catch(error => {
                const errorMessage = error.data?.detail || 'Thêm địa chỉ không thành công'
                toast(errorMessage, 'error')
            })
    }

    const handleUpdateAddress = (id: number, address: ICustomerAddressUpdate) => {
        updateCustomerAddress({ id, body: address })
            .unwrap()
            .then(() => {
                setEditingAddress(null)
                setIsAddingAddress(false)
                toast('Địa chỉ đã được cập nhật thành công', 'success')
                // Refresh danh sách
                trigger()
                    .unwrap()
                    .then(data => {
                        setShippingAddress(data.data)
                    })
            })
            .catch(error => {
                const errorMessage = error.data?.detail || 'Cập nhật địa chỉ không thành công'
                toast(errorMessage, 'error')
            })
    }

    const handleDeleteAddress = (id: number) => {
        deleteCustomerAddress(id)
            .unwrap()
            .then(() => {
                toast('Địa chỉ đã được xóa thành công', 'success')
                // Refresh danh sách
                trigger()
                    .unwrap()
                    .then(data => {
                        setShippingAddress(data.data)
                    })
            })
            .catch(error => {
                const errorMessage = error.data?.detail || 'Xóa địa chỉ không thành công'
                toast(errorMessage, 'error')
            })
    }

    const handleSetDefaultAddress = (id: number) => {
        changeDefaultCustomerAddress(id)
            .unwrap()
            .then(() => {
                toast('Địa chỉ đã được đặt làm mặc định', 'success')
                // Refresh danh sách
                trigger()
                    .unwrap()
                    .then(data => {
                        setShippingAddress(data.data)
                    })
            })
            .catch(error => {
                const errorMessage = error.data?.detail || 'Đặt địa chỉ mặc định không thành công'
                toast(errorMessage, 'error')
            })
    }

    const closeModal = () => {
        onClose()
        setEditingAddress(null)
        setIsAddingAddress(false)
        setSelectedProvinceId(undefined)
        setSelectedDistrictId(undefined)
        setFormErrors({
            recipient: '',
            phoneNumber: '',
            email: '',
            label: '',
            address: '',
            province: '',
            district: '',
            ward: ''
        })
    }

    if (isLoading) {
        return <Loading />
    }

    return (
        <div>
            {isOpen && (
                <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
                    <div className='bg-white rounded-xl shadow-xl w-full flex flex-col max-w-[80w] md:max-w-4xl max-h-[90vh] overflow-y-hidden'>
                        <div className='sticky top-0 bg-white z-10 px-6 py-4 border-b flex items-center justify-between'>
                            <h2 className='font-bold text-[18px] text-gray-800 flex items-center'>
                                <MapPin size={20} className='w-5 h-5 text-blue-600 mr-3' color='#3675ff' />
                                {t('COMMON.USER.DELIVERY_ADDRESSES')}
                                <span className='ml-3 px-2 py-0.5 bg-blue-100 text-blue-700 text-sm rounded-full'>
                                    {shippingAddress?.length || 0}
                                </span>
                            </h2>

                            <div className='flex space-x-4 items-center'>
                                <button
                                    onClick={() => {
                                        setIsAddingAddress(true)
                                        setSelectedProvinceId(undefined)
                                        setSelectedDistrictId(undefined)
                                        setEditingAddress({
                                            id: 0,
                                            label: '',
                                            recipient: '',
                                            phoneNumber: '',
                                            email: '',
                                            address: '',
                                            district: '',
                                            city: '',
                                            isDefault: false
                                        })
                                    }}
                                    className='text-blue-600 hover:text-blue-800 flex items-center font-medium px-4 py-2 rounded-[8px] hover:bg-blue-50'
                                >
                                    <Edit size={16} className='mr-2' />
                                    {t('COMMON.USER.ADD_ADDRESS')}
                                </button>

                                <button
                                    onClick={closeModal}
                                    className='text-gray-500 hover:text-gray-700 p-1.5 w-fit h-fit rounded-full hover:bg-gray-100'
                                >
                                    <X size={24} />
                                </button>
                            </div>
                        </div>

                        {editingAddress ? (
                            <div className='space-y-4 p-6 '>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                                            {t('COMMON.USER.FULL_NAME')} *
                                        </label>
                                        <div className='relative'>
                                            <input
                                                type='text'
                                                value={editingAddress.recipient}
                                                onChange={e =>
                                                    setEditingAddress({ ...editingAddress, recipient: e.target.value })
                                                }
                                                className={`w-full border ${
                                                    formErrors.recipient ? 'border-red-500' : 'border-gray-300'
                                                } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                                                placeholder={t('COMMON.USER.ENTER_FULL_NAME')}
                                            />
                                            <User2 className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                                        </div>
                                        {formErrors.recipient && (
                                            <p className='mt-1 text-sm text-red-600'>{formErrors.recipient}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                                            {t('COMMON.USER.PHONE')} *
                                        </label>
                                        <div className='relative'>
                                            <input
                                                type='tel'
                                                value={editingAddress.phoneNumber}
                                                onChange={e =>
                                                    setEditingAddress({
                                                        ...editingAddress,
                                                        phoneNumber: e.target.value
                                                    })
                                                }
                                                className={`w-full border ${
                                                    formErrors.phoneNumber ? 'border-red-500' : 'border-gray-300'
                                                } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                                                placeholder={t('COMMON.USER.ENTER_PHONE')}
                                            />
                                            <PhoneCall className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                                        </div>
                                        {formErrors.phoneNumber && (
                                            <p className='mt-1 text-sm text-red-600'>{formErrors.phoneNumber}</p>
                                        )}
                                    </div>
                                </div>

                                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                                            {t('COMMON.USER.EMAIL')} *
                                        </label>
                                        <div className='relative'>
                                            <input
                                                type='email'
                                                value={editingAddress.email}
                                                onChange={e =>
                                                    setEditingAddress({ ...editingAddress, email: e.target.value })
                                                }
                                                className={`w-full border ${
                                                    formErrors.email ? 'border-red-500' : 'border-gray-300'
                                                } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                                                placeholder={t('COMMON.USER.ENTER_EMAIL')}
                                            />
                                            <Mail className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                                        </div>
                                        {formErrors.email && (
                                            <p className='mt-1 text-sm text-red-600'>{formErrors.email}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className='block text-sm font-medium text-gray-700 mb-1'>
                                            {t('COMMON.USER.ADDRESS_TITLE')}
                                        </label>
                                        <input
                                            type='text'
                                            value={editingAddress.label}
                                            onChange={e =>
                                                setEditingAddress({ ...editingAddress, label: e.target.value })
                                            }
                                            className={`w-full border ${
                                                formErrors.label ? 'border-red-500' : 'border-gray-300'
                                            } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                                            placeholder='Văn phòng, Nhà riêng, Kho hàng...'
                                        />
                                    </div>
                                </div>

                                {/* Địa chỉ cụ thể */}
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                                        {t('COMMON.USER.ADDRESS')} *
                                    </label>
                                    <div className='relative'>
                                        <input
                                            type='text'
                                            value={editingAddress.address}
                                            onChange={e =>
                                                setEditingAddress({ ...editingAddress, address: e.target.value })
                                            }
                                            className={`w-full border ${
                                                formErrors.address ? 'border-red-500' : 'border-gray-300'
                                            } rounded-lg pl-4 pr-10 py-3 focus:ring-blue-500 focus:border-blue-500 outline-none`}
                                            placeholder={t('COMMON.USER.ENTER_ADDRESS')}
                                        />
                                        <House className='w-5 h-5 text-blue-600 absolute right-3 top-1/2 transform -translate-y-1/2' />
                                    </div>
                                    {formErrors.address && (
                                        <p className='mt-1 text-sm text-red-600'>{formErrors.address}</p>
                                    )}
                                </div>

                                {/* Tỉnh/Thành phố */}
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                                        {t('COMMON.USER.CITY')} *
                                    </label>
                                    <div className='relative'>
                                        <select
                                            value={selectedProvinceId || ''}
                                            onChange={e => {
                                                const provinceId = Number(e.target.value)
                                                const province = provinces.find(p => p.province_id === provinceId)
                                                setSelectedProvinceId(provinceId)
                                                setSelectedDistrictId(undefined)
                                                setEditingAddress({
                                                    ...editingAddress,
                                                    provinceId: provinceId,
                                                    city: province?.province_name || '',
                                                    districtId: undefined,
                                                    district: '',
                                                    wardCode: '',
                                                    wardName: ''
                                                })
                                            }}
                                            disabled={isLoadingProvinces}
                                            className={`w-full border ${
                                                formErrors.province ? 'border-red-500' : 'border-gray-300'
                                            } rounded-lg px-4 py-3 pr-10 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none ${
                                                isLoadingProvinces ? 'bg-gray-50' : 'bg-white'
                                            }`}
                                        >
                                            <option value=''>
                                                {isLoadingProvinces ? 'Đang tải...' : 'Hãy chọn Tỉnh/Thành phố'}
                                            </option>
                                            {provinces.map(province => (
                                                <option key={province.province_id} value={province.province_id}>
                                                    {province.province_name}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none' />
                                    </div>
                                    {formErrors.province && (
                                        <p className='mt-1 text-sm text-red-600'>{formErrors.province}</p>
                                    )}
                                </div>

                                {/* Quận/Huyện */}
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                                        {t('COMMON.USER.DISTRICT')} *
                                    </label>
                                    <div className='relative'>
                                        <select
                                            value={selectedDistrictId || ''}
                                            onChange={e => {
                                                const districtId = Number(e.target.value)
                                                const district = districts.find(d => d.district_id === districtId)
                                                setSelectedDistrictId(districtId)
                                                setEditingAddress({
                                                    ...editingAddress,
                                                    districtId: districtId,
                                                    district: district?.district_name || '',
                                                    wardCode: '',
                                                    wardName: ''
                                                })
                                            }}
                                            disabled={!selectedProvinceId || isLoadingDistricts || isFetchingDistricts}
                                            className={`w-full border ${
                                                formErrors.district ? 'border-red-500' : 'border-gray-300'
                                            } rounded-lg px-4 py-3 pr-10 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none ${
                                                !selectedProvinceId || isLoadingDistricts || isFetchingDistricts
                                                    ? 'bg-gray-50'
                                                    : 'bg-white'
                                            }`}
                                        >
                                            <option value=''>
                                                {!selectedProvinceId
                                                    ? 'Chọn Tỉnh/Thành phố trước'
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
                                            <Loader2 className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none animate-spin' />
                                        ) : (
                                            <ChevronDown className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none' />
                                        )}
                                    </div>
                                    {formErrors.district && (
                                        <p className='mt-1 text-sm text-red-600'>{formErrors.district}</p>
                                    )}
                                </div>

                                {/* Phường/Xã */}
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>Phường/Xã *</label>
                                    <div className='relative'>
                                        <select
                                            value={editingAddress.wardCode || ''}
                                            onChange={e => {
                                                const wardCode = e.target.value
                                                const ward = wards.find(w => w.ward_code === wardCode)
                                                setEditingAddress({
                                                    ...editingAddress,
                                                    wardCode: wardCode,
                                                    wardName: ward?.ward_name || ''
                                                })
                                            }}
                                            disabled={!selectedDistrictId || isLoadingWards || isFetchingWards}
                                            className={`w-full border ${
                                                formErrors.ward ? 'border-red-500' : 'border-gray-300'
                                            } rounded-lg px-4 py-3 pr-10 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none ${
                                                !selectedDistrictId || isLoadingWards || isFetchingWards
                                                    ? 'bg-gray-50'
                                                    : 'bg-white'
                                            }`}
                                        >
                                            <option value=''>
                                                {!selectedDistrictId
                                                    ? 'Chọn Quận/Huyện trước'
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
                                            <Loader2 className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none animate-spin' />
                                        ) : (
                                            <ChevronDown className='w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none' />
                                        )}
                                    </div>
                                    {formErrors.ward && <p className='mt-1 text-sm text-red-600'>{formErrors.ward}</p>}
                                </div>

                                <div>
                                    <label className='flex items-center cursor-pointer w-fit'>
                                        <input
                                            type='checkbox'
                                            checked={editingAddress.isDefault}
                                            onChange={e =>
                                                setEditingAddress({
                                                    ...editingAddress,
                                                    isDefault: e.target.checked
                                                })
                                            }
                                            className='w-4 h-4 rounded-[10px] border-[#d1e0ff] accent-[#3675ff] rounded focus:ring-red-500'
                                        />
                                        <span className='ml-3 font-medium text-md text-gray-900'>
                                            {t('COMMON.USER.SET_AS_DEFAULT')}
                                        </span>
                                    </label>
                                </div>

                                <div className='flex justify-end space-x-6 pt-2'>
                                    <button
                                        onClick={() => {
                                            setEditingAddress(null)
                                            setFormErrors({
                                                recipient: '',
                                                phoneNumber: '',
                                                email: '',
                                                label: '',
                                                address: '',
                                                province: '',
                                                district: '',
                                                ward: ''
                                            })
                                            setIsAddingAddress(false)
                                        }}
                                        className='px-6 py-[11px] font-medium border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition'
                                    >
                                        {t('COMMON.USER.CANCEL')}
                                    </button>
                                    <button
                                        disabled={isCreateLoading || isUpdateLoading || isFetching}
                                        onClick={() => {
                                            if (isAddingAddress) {
                                                handleCreateAddress(editingAddress)
                                            } else {
                                                handleUpdateAddress(editingAddress.id, {
                                                    id: editingAddress.id,
                                                    recipient: editingAddress.recipient,
                                                    phoneNumber: editingAddress.phoneNumber,
                                                    email: editingAddress.email,
                                                    label: editingAddress.label,
                                                    address: editingAddress.address,
                                                    district: editingAddress.district,
                                                    city: editingAddress.city,
                                                    provinceId: editingAddress.provinceId,
                                                    districtId: editingAddress.districtId,
                                                    wardCode: editingAddress.wardCode,
                                                    wardName: editingAddress.wardName,
                                                    isDefault: editingAddress.isDefault
                                                })
                                            }
                                        }}
                                        className='px-6 py-[11px] font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center'
                                    >
                                        {isCreateLoading || isUpdateLoading || isFetching ? (
                                            <Loader2 size={16} className='mr-2 animate-spin' />
                                        ) : (
                                            <Save size={16} className='mr-2' />
                                        )}
                                        {t('COMMON.USER.SAVE')}
                                    </button>
                                </div>
                            </div>
                        ) : shippingAddress.length > 0 ? (
                            <div className='p-6 space-y-6 overflow-y-auto'>
                                {shippingAddress.map(address => (
                                    <div
                                        key={address.id}
                                        className={`bg-gray-50 rounded-[15px] relative ${
                                            onSelectAddress ? 'cursor-pointer hover:bg-gray-100' : ''
                                        }`}
                                        onClick={() => {
                                            if (onSelectAddress) {
                                                onSelectAddress(address)
                                                closeModal()
                                            }
                                        }}
                                    >
                                        <div className='p-6 space-y-3.5'>
                                            <div className='flex items-start'>
                                                <div className='min-w-[140px] text-gray-500'>
                                                    {t('COMMON.USER.RECIPIENT')}
                                                </div>
                                                <div className='font-medium text-gray-900 flex items-center'>
                                                    <User2 className='w-4 h-4 text-blue-600 mr-3' />
                                                    {address.recipient}
                                                </div>
                                            </div>

                                            <div className='flex items-start'>
                                                <div className='min-w-[140px] text-gray-500'>
                                                    {t('COMMON.USER.PHONE')}
                                                </div>
                                                <div className='font-medium text-gray-900 flex items-center'>
                                                    <PhoneCall className='w-4 h-4 text-blue-600 mr-3' />
                                                    {address.phoneNumber}
                                                </div>
                                            </div>

                                            <div className='flex items-start'>
                                                <div className='min-w-[140px] text-gray-500'>
                                                    {t('COMMON.USER.ADDRESS_TITLE')}
                                                </div>
                                                <div className='font-medium text-gray-900 flex items-center'>
                                                    <Building className='w-4 h-4 text-blue-600 mr-3' />
                                                    {address.label}
                                                </div>
                                            </div>

                                            <div className='flex items-start'>
                                                <div className='min-w-[140px] text-gray-500'>
                                                    {t('COMMON.USER.EMAIL')}
                                                </div>
                                                <div className='font-medium text-gray-900 flex items-center'>
                                                    <Mail className='w-4 h-4 text-blue-600 mr-3' />
                                                    {address.email}
                                                </div>
                                            </div>

                                            <div className='flex items-start'>
                                                <div className='min-w-[140px] text-gray-500'>
                                                    {t('COMMON.USER.ADDRESS')}
                                                </div>
                                                <div className=''>
                                                    <p className='font-medium text-gray-900 flex items-center'>
                                                        <House className='w-4 h-4 text-blue-600 mr-3' />
                                                        {address.address}, {address.district}, {address.city}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className='flex space-x-4 absolute right-6 top-6'>
                                            {/* {onSelectAddress && (
                                                <button
                                                    onClick={e => {
                                                        e.stopPropagation()
                                                        onSelectAddress(address)
                                                        closeModal()
                                                    }}
                                                    className='px-3 py-1 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700'
                                                >
                                                    Chọn
                                                </button>
                                            )} */}
                                            {!address.isDefault ? (
                                                <button
                                                    onClick={e => {
                                                        e.stopPropagation()
                                                        handleSetDefaultAddress(address.id)
                                                    }}
                                                    disabled={
                                                        isFetching ||
                                                        (isChangeDefaultLoading && address.id === originalArgs)
                                                    }
                                                    className='p-2 bg-green-50 rounded-full text-green-600 hover:bg-green-100 transition-colors'
                                                    title={t('COMMON.USER.SET_AS_DEFAULT')}
                                                >
                                                    {isFetching ||
                                                    (isChangeDefaultLoading && address.id === originalArgs) ? (
                                                        <Loader2 size={18} className='animate-spin' />
                                                    ) : (
                                                        <CheckCircle size={18} />
                                                    )}
                                                </button>
                                            ) : (
                                                <span className='px-3 flex items-center bg-green-50 text-green-600 text-sm font-medium rounded-full'>
                                                    {t('COMMON.USER.DEFAULT')}
                                                </span>
                                            )}

                                            <button
                                                onClick={e => {
                                                    e.stopPropagation()
                                                    setEditingAddress({ ...address })
                                                }}
                                                className='p-2 bg-blue-50 rounded-full text-blue-600 hover:bg-blue-100 transition-colors'
                                                title={t('COMMON.USER.EDIT')}
                                            >
                                                <Edit size={18} />
                                            </button>

                                            <button
                                                onClick={e => {
                                                    e.stopPropagation()
                                                    handleDeleteAddress(address.id)
                                                }}
                                                className='p-2 bg-red-50 rounded-full text-red-600 hover:bg-red-100 transition-colors'
                                                title={t('COMMON.USER.DELETE')}
                                            >
                                                {isDeleteLoading && address.id === originalDeleteArgs ? (
                                                    <Loader2 size={18} className='animate-spin' />
                                                ) : (
                                                    <Trash2 size={18} />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className='p-6 text-center text-gray-500'>
                                <div className='mb-6 inline-flex mb-4 p-4 bg-blue-50 rounded-full'>
                                    <MapPin className='mx-auto w-10 h-10 text-blue-600' />
                                </div>
                                <p>{t('COMMON.USER.NO_ADDRESSES')}</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
