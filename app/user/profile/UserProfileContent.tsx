'use client'

import { useRef, useState } from 'react'
import {
    User,
    MapPin,
    Lock,
    Settings,
    LogOut,
    ChevronRight,
    Edit,
    Trash2,
    Eye,
    EyeOff,
    Save,
    House,
    User2,
    PhoneCall,
    Mail,
    Building,
    Loader2
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'next/navigation'
import GetStyleCustomer from '@/components/GetStyleCustomer'
import { useToast } from '@/hooks/useToast'
import { useChangePasswordMutation, useDeleteUserMutation, useUpdateUserMutation } from '@/services/UserService'
import { useDispatch, useSelector } from 'react-redux'
import { setUserInfo, userSelector } from '@/redux/slices/userSlice'
import { useLazyGetUserAuthMeQuery } from '@/services/UserAuthService'
import { useSearchCustomerAddressQuery } from '@/services/CustomerAddressService'
import { ICustomerAddress } from '@/models/CustomerAddress'
import uploadImageToCloudinary from '@/common/uploadImageToCloudinary'
import AddressManager from '@/components/AddressesModal'

export default function UserProfileComponent() {
    const { t } = useTranslation('common')
    const toast = useToast()
    const router = useRouter()
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [fileImage, setFileImage] = useState<File | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const userInfo = useSelector(userSelector).userInfo
    const [isLoadingSave, setIsLoadingSave] = useState(false)
    const [editingUser, setEditingUser] = useState({
        fullName: userInfo?.fullName || '',
        avatar: userInfo?.avatarUrl || '',
        email: userInfo?.email || '',
        phoneNumber: userInfo?.phoneNumber || '',
        taxCode: userInfo?.taxCode || '',
        companyName: userInfo?.companyName || ''
    })

    const handleClickBox = () => {
        if (!fileInputRef?.current) {
            return
        }
        fileInputRef.current.click()
    }

    const handleDeleteImage = () => {
        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
        setEditingUser({ ...editingUser, avatar: '' })
        setFileImage(null)
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files && e.target.files[0]

        if (!file) {
            return
        }

        const allowedTypes = ['.jpg', '.jpeg', '.png']
        const fileType = file.name.split('.').pop()?.toLowerCase()

        if (!allowedTypes.includes('.' + fileType)) {
            toast(t('COMMON.INVALID_FILE_TYPE') + { fileType }, 'error')
            return
        }

        const fileSize = file.size / 1024 / 1024
        if (fileSize > 3) {
            toast(t('COMMON.INVALID_FILE_SIZE'), 'error')
            if (fileInputRef.current) {
                fileInputRef.current.value = ''
                setEditingUser({ ...editingUser, avatar: '' })
                setFileImage(null)
            }
            return
        }

        const reader = new FileReader()

        reader.onloadend = () => {
            setEditingUser({ ...editingUser, avatar: reader.result as string })
        }

        reader.readAsDataURL(file)
        setFileImage(file)
    }

    const [activeTab, setActiveTab] = useState('profile')

    const [isEditing, setIsEditing] = useState(false)

    const [passwordForm, setPasswordForm] = useState({
        oldPassword: '',
        newPassword: '',
        confirmedNewPassword: ''
    })

    const [showPassword, setShowPassword] = useState({
        current: false,
        new: false,
        confirm: false
    })

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)

    const [changePassword] = useChangePasswordMutation()
    const [deleteUser] = useDeleteUserMutation()
    const { data: customerAddressResponse } = useSearchCustomerAddressQuery()
    const [updateUser] = useUpdateUserMutation()
    const dispatch = useDispatch()
    const [triggerGetMe] = useLazyGetUserAuthMeQuery()

    const addresses = (customerAddressResponse?.data as ICustomerAddress[]) || []

    const handleTabChange = (tab: string) => {
        setActiveTab(tab)
        setIsEditing(false)
        setShowDeleteConfirm(false)
    }

    const handleSaveProfile = async () => {
        try {
            setIsLoadingSave(true)

            let avatarPath: string | undefined = undefined
            if (fileImage) {
                avatarPath = await uploadImageToCloudinary(fileImage)
                if (!avatarPath) {
                    toast(t('COMMON.UPLOAD_IMAGE_FAIL'), 'error')
                }
            }
            const object = {
                fullName: editingUser.fullName,
                email: editingUser.email,
                phoneNumber: editingUser.phoneNumber,
                taxCode: editingUser.taxCode,
                companyName: editingUser.companyName,
                avatar: avatarPath
            }
            await updateUser(object).unwrap()
            const response = await triggerGetMe().unwrap()
            await dispatch(setUserInfo(response?.data))
            toast('Cập nhật thông tin thành công', 'success')
        } catch {
            toast('Cập nhật thông tin không thành công', 'error')
        } finally {
            setIsEditing(false)
            setIsLoadingSave(false)
        }
    }

    const handleChangePassword = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        if (passwordForm.newPassword !== passwordForm.confirmedNewPassword) {
            toast('Mật khẩu mới và xác nhận mật khẩu không khớp', 'error')
            return
        }

        changePassword(passwordForm)
            .unwrap()
            .then(() => {
                toast('Mật khẩu đã được thay đổi thành công', 'success')
                setPasswordForm({
                    oldPassword: '',
                    newPassword: '',
                    confirmedNewPassword: ''
                })
            })
            .catch(() => {
                toast('Đổi mật khẩu không thành công', 'error')
            })
    }

    const handleDeleteAccount = () => {
        if (confirmDelete) {
            deleteUser()
                .unwrap()
                .then(() => {
                    toast('Tài khoản đã được xóa thành công', 'success')
                    router.push('/login')
                })
                .catch(() => {
                    toast('Xóa tài khoản không thành công', 'error')
                })
        }
    }

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return renderProfileContent()
            case 'addresses':
                return renderAddressesContent()
            case 'password':
                return renderPasswordContent()
            case 'delete':
                return renderDeleteAccountContent()
            default:
                return renderProfileContent()
        }
    }

    const renderProfileContent = () => {
        return (
            <div className='bg-white rounded-[15px] shadow-[0_4px_16px_rgba(0,0,0,0.1)] overflow-hidden'>
                <div className='px-6 border-b flex items-center justify-between border-gray-100 h-[66px]'>
                    <h2 className='font-bold text-[18px] text-gray-800 flex items-center'>
                        <User size={20} className='w-5 h-5 text-blue-600 mr-3' color='#3675ff' />
                        {t('COMMON.USER.PERSONAL_INFORMATION')}
                    </h2>

                    {!isEditing && (
                        <button
                            onClick={() => {
                                setEditingUser({
                                    fullName: userInfo.fullName,
                                    email: userInfo.email,
                                    phoneNumber: userInfo.phoneNumber,
                                    avatar: userInfo.avatarUrl,
                                    taxCode: userInfo.taxCode,
                                    companyName: userInfo.companyName
                                })
                                setIsEditing(true)
                            }}
                            className='text-blue-600 hover:text-blue-800 flex items-center font-medium px-4 py-2 rounded-[8px] hover:bg-blue-50'
                        >
                            <Edit size={16} className='mr-2' />
                            {t('COMMON.USER.EDIT')}
                        </button>
                    )}
                </div>

                <div className='p-6'>
                    <div className='flex flex-col md:flex-row space-y-6 md:space-y-0 md:space-x-6'>
                        <div className='md:w-1/3 flex flex-col items-center overflow-hidden'>
                            <div className='relative'>
                                <div className='relative flex items-center justify-center w-[132px] h-[132px] rounded-full overflow-hidden'>
                                    <span className='absolute inset-0 bg-gradient-to-r from-[#ffc41f] to-[#3675ff] rounded-full animate-spin [animation-duration:5s] z-0' />
                                    <span className='absolute inset-[3px] bg-white rounded-full z-2' />
                                    <img
                                        src={editingUser.avatar || '/images/account.png'}
                                        alt={userInfo.fullName}
                                        className='w-[121px] h-[121px] rounded-full object-cover relative z-10'
                                    />
                                </div>

                                {isEditing && (
                                    <button
                                        className='absolute bottom-0 z-20 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors'
                                        onClick={handleClickBox}
                                    >
                                        <Edit size={16} />
                                        <input
                                            type='file'
                                            accept='.jpg, .jpeg, .png'
                                            style={{ display: 'none' }}
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                        />
                                    </button>
                                )}
                            </div>

                            <h3 className='font-bold text-lg text-center my-5'>{userInfo.fullName}</h3>

                            <GetStyleCustomer
                                customerRank={userInfo.rank}
                                padding='10px 18px'
                                fontSize='15px'
                                iconSize={24}
                            />

                            {isEditing && editingUser.avatar && (
                                <div
                                    onClick={handleDeleteImage}
                                    className='flex items-center gap-2 px-2.5 mt-5 py-1.5 rounded-[8px] border border-[--text-color-button-cancel] hover:cursor-pointer hover:border-[--background-color-button-cancel-hover] hover:bg-[--background-color-button-cancel-hover]'
                                >
                                    <Trash2 size={17} color='var(--text-color-button-cancel)' />
                                    <span className='text-[14px] text-[--text-color-button-cancel] font-bold text-center'>
                                        {t('COMMON.REMOVE_IMAGE')}
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className='md:w-2/3 space-y-4'>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                                        {t('COMMON.USER.FULL_NAME')}
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type='text'
                                            value={editingUser.fullName}
                                            onChange={e => setEditingUser({ ...editingUser, fullName: e.target.value })}
                                            className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500'
                                        />
                                    ) : (
                                        <p className='p-3 bg-gray-50 rounded-lg overflow-hidden'>{userInfo.fullName}</p>
                                    )}
                                </div>

                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                                        {t('COMMON.USER.EMAIL')}
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type='email'
                                            value={editingUser.email}
                                            onChange={e => setEditingUser({ ...editingUser, email: e.target.value })}
                                            className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500'
                                        />
                                    ) : (
                                        <p className='p-3 bg-gray-50 rounded-lg overflow-hidden'>{userInfo.email}</p>
                                    )}
                                </div>
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                                        {t('COMMON.USER.PHONE_NUMBER')}
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type='tel'
                                            value={editingUser.phoneNumber}
                                            onChange={e =>
                                                setEditingUser({ ...editingUser, phoneNumber: e.target.value })
                                            }
                                            className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500'
                                        />
                                    ) : (
                                        <p className='p-3 bg-gray-50 rounded-lg overflow-hidden'>
                                            {userInfo.phoneNumber}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                                        {t('COMMON.USER.TAX_CODE')}
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type='text'
                                            value={editingUser.taxCode || ''}
                                            onChange={e => setEditingUser({ ...editingUser, taxCode: e.target.value })}
                                            className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500'
                                        />
                                    ) : (
                                        <p className='p-3 bg-gray-50 min-h-[46.5px] rounded-lg overflow-hidden'>
                                            {userInfo.taxCode}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-1'>
                                    {t('COMMON.USER.COMPANY_NAME')}
                                </label>
                                {isEditing ? (
                                    <input
                                        type='text'
                                        value={editingUser.companyName || ''}
                                        onChange={e => setEditingUser({ ...editingUser, companyName: e.target.value })}
                                        className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500'
                                    />
                                ) : (
                                    <p className='p-3 bg-gray-50 min-h-[46.5px] rounded-lg overflow-hidden'>
                                        {userInfo.companyName}
                                    </p>
                                )}
                            </div>

                            {isEditing && (
                                <div className='flex justify-end space-x-6 pt-2'>
                                    <button
                                        disabled={isLoadingSave}
                                        onClick={() => {
                                            setIsEditing(false)
                                            setEditingUser({
                                                ...editingUser,
                                                avatar: userInfo.avatarUrl
                                            })
                                        }}
                                        className='px-6 py-[11px] font-medium border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition'
                                    >
                                        {t('COMMON.USER.CANCEL')}
                                    </button>
                                    <button
                                        onClick={handleSaveProfile}
                                        disabled={isLoadingSave}
                                        className='px-6 py-[11px] font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center'
                                    >
                                        {isLoadingSave ? (
                                            <Loader2 size={16} className='mr-2 animate-spin' />
                                        ) : (
                                            <Save size={16} className='mr-2' />
                                        )}
                                        {t('COMMON.USER.SAVE')}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // Render nội dung tab địa chỉ
    const renderAddressesContent = () => {
        return (
            <>
                <div className='bg-white rounded-[15px] shadow-[0_4px_16px_rgba(0,0,0,0.1)] overflow-hidden'>
                    <div className='px-6 border-b flex items-center justify-between border-gray-100 h-[66px]'>
                        <h2 className='font-bold text-[18px] text-gray-800 flex items-center'>
                            <MapPin size={20} className='w-5 h-5 text-blue-600 mr-3' color='#3675ff' />
                            {t('COMMON.USER.DELIVERY_ADDRESSES')}
                            <span className='ml-3 px-2 py-0.5 bg-blue-100 text-blue-700 text-sm rounded-full'>
                                {addresses.length}
                            </span>
                        </h2>

                        <button
                            onClick={() => setIsAddressModalOpen(true)}
                            className='text-blue-600 hover:text-blue-800 flex items-center font-medium px-4 py-2 rounded-[8px] hover:bg-blue-50'
                        >
                            <Edit size={16} className='mr-2' />
                            {t('COMMON.USER.MANAGE_ADDRESSES')}
                        </button>
                    </div>

                    {addresses.length > 0 ? (
                        <div className='p-6 space-y-6'>
                            {addresses.map(address => (
                                <div key={address.id} className='bg-gray-50/50 rounded-[15px] relative'>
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
                                            <div className='min-w-[140px] text-gray-500'>{t('COMMON.USER.PHONE')}</div>
                                            <div className='font-medium text-gray-900 flex items-center'>
                                                <PhoneCall className='w-4 h-4 text-blue-600 mr-3' />
                                                {address.phoneNumber}
                                            </div>
                                        </div>

                                        {address.label && (
                                            <div className='flex items-start'>
                                                <div className='min-w-[140px] text-gray-500'>
                                                    {t('COMMON.USER.ADDRESS_TITLE')}
                                                </div>
                                                <div className='font-medium text-gray-900 flex items-center'>
                                                    <Building className='w-4 h-4 text-blue-600 mr-3' />
                                                    {address.label}
                                                </div>
                                            </div>
                                        )}

                                        <div className='flex items-start'>
                                            <div className='min-w-[140px] text-gray-500'>{t('COMMON.USER.EMAIL')}</div>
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

                                        {address.isDefault && (
                                            <div className='absolute right-6 top-3'>
                                                <span className='px-3 py-1.5 flex items-center bg-green-50 text-green-600 text-sm font-medium rounded-full'>
                                                    {t('COMMON.USER.DEFAULT')}
                                                </span>
                                            </div>
                                        )}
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

                <AddressManager isOpen={isAddressModalOpen} onClose={() => setIsAddressModalOpen(false)} />
            </>
        )
    }

    const renderPasswordContent = () => {
        return (
            <div className='bg-white rounded-[15px] shadow-[0_4px_16px_rgba(0,0,0,0.1)] overflow-hidden'>
                <div className='px-6 border-b flex items-center border-gray-100 h-[66px]'>
                    <h2 className='font-bold text-[18px] text-gray-800 flex items-center'>
                        <Lock size={20} className='w-5 h-5 text-blue-600 mr-3' color='#3675ff' />
                        {t('COMMON.USER.CHANGE_PASSWORD')}
                    </h2>
                </div>

                <div className='p-6'>
                    <form onSubmit={handleChangePassword}>
                        <div className='space-y-4 max-w-lg'>
                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-1'>
                                    {t('COMMON.USER.CURRENT_PASSWORD')}
                                </label>
                                <div className='relative'>
                                    <input
                                        type={showPassword.current ? 'text' : 'password'}
                                        value={passwordForm.oldPassword}
                                        onChange={e =>
                                            setPasswordForm({ ...passwordForm, oldPassword: e.target.value })
                                        }
                                        className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 pr-10'
                                        required
                                    />
                                    <button
                                        type='button'
                                        className='absolute right-3 top-4 text-gray-500'
                                        onClick={() =>
                                            setShowPassword({ ...showPassword, current: !showPassword.current })
                                        }
                                    >
                                        {showPassword.current ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-1'>
                                    {t('COMMON.USER.NEW_PASSWORD')}
                                </label>
                                <div className='relative'>
                                    <input
                                        type={showPassword.new ? 'text' : 'password'}
                                        value={passwordForm.newPassword}
                                        onChange={e =>
                                            setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                                        }
                                        className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 pr-10'
                                        required
                                        minLength={8}
                                    />
                                    <button
                                        type='button'
                                        className='absolute right-3 top-4 text-gray-500'
                                        onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                                    >
                                        {showPassword.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                                <p className='text-sm text-gray-500 mt-1'>{t('COMMON.USER.PASSWORD_REQUIREMENTS')}</p>
                            </div>

                            <div>
                                <label className='block text-sm font-medium text-gray-700 mb-1'>
                                    {t('COMMON.USER.CONFIRM_PASSWORD')}
                                </label>
                                <div className='relative'>
                                    <input
                                        type={showPassword.confirm ? 'text' : 'password'}
                                        value={passwordForm.confirmedNewPassword}
                                        onChange={e =>
                                            setPasswordForm({ ...passwordForm, confirmedNewPassword: e.target.value })
                                        }
                                        className='w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 pr-10'
                                        required
                                    />
                                    <button
                                        type='button'
                                        className='absolute right-3 top-4 text-gray-500'
                                        onClick={() =>
                                            setShowPassword({ ...showPassword, confirm: !showPassword.confirm })
                                        }
                                    >
                                        {showPassword.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className='pt-2'>
                                <button
                                    type='submit'
                                    className='px-6 py-3 font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full md:w-auto'
                                >
                                    {t('COMMON.USER.UPDATE_PASSWORD')}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        )
    }

    // Render nội dung tab xóa tài khoản
    const renderDeleteAccountContent = () => {
        return (
            <div className='bg-white rounded-[15px] shadow-[0_4px_16px_rgba(0,0,0,0.1)] overflow-hidden'>
                <div className='px-6 border-b flex items-center border-gray-100 h-[66px]'>
                    <h2 className='font-bold text-[18px] text-gray-800 flex items-center'>
                        <Trash2 size={20} className='w-5 h-5 text-red-600 mr-3' color='#DC2626' />
                        {t('COMMON.USER.DELETE_ACCOUNT')}
                    </h2>
                </div>

                <div className='p-6'>
                    {!showDeleteConfirm ? (
                        <div>
                            <div className='bg-red-50 border border-red-100 rounded-[12px] p-6 mb-6'>
                                <h3 className='text-red-600 font-medium text-lg mb-3'>
                                    {t('COMMON.USER.DELETE_ACCOUNT_WARNING')}
                                </h3>
                                <p className='text-gray-700'>{t('COMMON.USER.DELETE_ACCOUNT_DESCRIPTION')}</p>
                                <ul className='list-disc list-inside text-gray-700 mt-3 space-y-1'>
                                    <li>{t('COMMON.USER.DELETE_ACCOUNT_POINT_1')}</li>
                                    <li>{t('COMMON.USER.DELETE_ACCOUNT_POINT_2')}</li>
                                    <li>{t('COMMON.USER.DELETE_ACCOUNT_POINT_3')}</li>
                                </ul>
                            </div>

                            <div className='flex justify-end'>
                                <button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className='px-6 py-3 bg-red-600 font-medium text-white rounded-lg hover:bg-red-700'
                                >
                                    {t('COMMON.USER.PROCEED_TO_DELETE')}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <div className='bg-red-50 border border-red-100 rounded-[12px] p-6 mb-6'>
                                <h3 className='text-red-700 font-medium text-lg mb-3'>
                                    {t('COMMON.USER.CONFIRM_DELETE')}
                                </h3>
                                <p className='text-gray-700'>{t('COMMON.USER.CONFIRM_DELETE_DESCRIPTION')}</p>

                                <div className='mt-4'>
                                    <label className='flex items-center'>
                                        <input
                                            type='checkbox'
                                            checked={confirmDelete}
                                            onChange={e => setConfirmDelete(e.target.checked)}
                                            className='w-4 h-4 rounded-[10px] border-[#d1e0ff] accent-[#3675ff] rounded focus:ring-red-500'
                                        />
                                        <span className='ml-2 text-sm text-gray-700'>
                                            {t('COMMON.USER.CONFIRM_UNDERSTOOD')}
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div className='flex justify-end space-x-4 mt-6'>
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className='px-6 py-[11px] bg-white font-medium border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50'
                                >
                                    {t('COMMON.USER.CANCEL')}
                                </button>

                                <button
                                    onClick={handleDeleteAccount}
                                    className='px-6 py-3 bg-red-600 font-medium text-white rounded-lg hover:bg-red-700'
                                >
                                    {t('COMMON.USER.DELETE_PERMANENTLY')}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className='max-w-7xl mx-auto sm:px-6 lg:px-8'>
            <div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
                {/* Sidebar */}
                <div className='lg:col-span-1'>
                    <div className='bg-white rounded-[15px] shadow-[0_4px_16px_rgba(0,0,0,0.1)] overflow-hidden'>
                        <div className='px-6 border-b flex items-center border-gray-100 h-[66px]'>
                            <h2 className='font-bold text-[18px] text-gray-800 flex items-center'>
                                <Settings size={20} className='w-5 h-5 text-blue-600 mr-3' color='#3675ff' />
                                {t('COMMON.USER.ACCOUNT_SETTINGS')}
                            </h2>
                        </div>

                        <div className='divide-y divide-gray-100'>
                            <button
                                onClick={() => handleTabChange('profile')}
                                className={`w-full flex items-center justify-between px-6 py-4 hover:bg-blue-50/50 transition-colors ${
                                    activeTab === 'profile' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                }`}
                            >
                                <div className='flex items-center font-medium'>
                                    <User
                                        size={18}
                                        className={`mr-3 ${
                                            activeTab === 'profile' ? 'text-blue-600' : 'text-gray-500'
                                        }`}
                                    />
                                    <span>{t('COMMON.USER.PERSONAL_INFORMATION')}</span>
                                </div>
                                <ChevronRight
                                    size={18}
                                    className={activeTab === 'profile' ? 'text-blue-600' : 'text-gray-400'}
                                />
                            </button>

                            <button
                                onClick={() => handleTabChange('addresses')}
                                className={`w-full flex items-center justify-between px-6 py-4 hover:bg-blue-50/50 transition-colors ${
                                    activeTab === 'addresses' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                }`}
                            >
                                <div className='flex items-center font-medium'>
                                    <MapPin
                                        size={18}
                                        className={`mr-3 ${
                                            activeTab === 'addresses' ? 'text-blue-600' : 'text-gray-500'
                                        }`}
                                    />
                                    <span>{t('COMMON.USER.DELIVERY_ADDRESSES')}</span>
                                </div>
                                <ChevronRight
                                    size={18}
                                    className={activeTab === 'addresses' ? 'text-blue-600' : 'text-gray-400'}
                                />
                            </button>

                            <button
                                onClick={() => handleTabChange('password')}
                                className={`w-full flex items-center justify-between px-6 py-4 hover:bg-blue-50/50 transition-colors ${
                                    activeTab === 'password' ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                                }`}
                            >
                                <div className='flex items-center font-medium'>
                                    <Lock
                                        size={18}
                                        className={`mr-3 ${
                                            activeTab === 'password' ? 'text-blue-600' : 'text-gray-500'
                                        }`}
                                    />
                                    <span>{t('COMMON.USER.CHANGE_PASSWORD')}</span>
                                </div>
                                <ChevronRight
                                    size={18}
                                    className={activeTab === 'password' ? 'text-blue-600' : 'text-gray-400'}
                                />
                            </button>

                            <button
                                onClick={() => handleTabChange('delete')}
                                className={`w-full flex items-center justify-between px-6 py-4 hover:bg-red-50/50 transition-colors ${
                                    activeTab === 'delete' ? 'bg-red-50 text-red-600' : 'text-gray-700'
                                }`}
                            >
                                <div className='flex items-center font-medium'>
                                    <Trash2
                                        size={18}
                                        className={`mr-3 ${activeTab === 'delete' ? 'text-red-600' : 'text-gray-500'}`}
                                    />
                                    <span>{t('COMMON.USER.DELETE_ACCOUNT')}</span>
                                </div>
                                <ChevronRight
                                    size={18}
                                    className={activeTab === 'delete' ? 'text-red-600' : 'text-gray-400'}
                                />
                            </button>

                            <div className='px-6 py-4'>
                                <button
                                    onClick={() => router.push('/login')}
                                    className='w-full px-4 py-3 font-medium text-red-500 hover:bg-red-100 bg-red-50 hover:text-red-600 rounded-lg transition-colors flex items-center justify-center'
                                >
                                    <LogOut size={18} className='mr-2' />
                                    {t('COMMON.USER.LOGOUT')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className='lg:col-span-3'>{renderContent()}</div>
            </div>
        </div>
    )
}
