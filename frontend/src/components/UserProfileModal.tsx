import React, { useState, useEffect } from 'react';
import { X, User as UserIcon, Mail, Phone, MapPin, Shield, Edit3, Save, Package, CheckCircle2, Lock, Plus, Trash2, LogOut } from 'lucide-react';
import { api } from '../services/api';
import {
  FALLBACK_PROVINCES,
  VietnamProvince,
  getVietnamLocations,
  cleanDetailAddress,
  formatFullAddress,
} from '../data/vietnamLocations';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  onUpdateUser: (updatedUser: any) => void;
  onOpenMyOrders: () => void;
  onLogout?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onOpenMyOrders,
  onLogout,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  
  // Address fields according to iam.addresses
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [province, setProvince] = useState('TP. Hồ Chí Minh');
  const [district, setDistrict] = useState('Quận 1');
  const [ward, setWard] = useState('Phường Bến Nghé');
  const [detailAddress, setDetailAddress] = useState('123 Nguyễn Huệ');
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [addingNewAddress, setAddingNewAddress] = useState(false);
  const [provincesList, setProvincesList] = useState<VietnamProvince[]>(FALLBACK_PROVINCES);

  useEffect(() => {
    getVietnamLocations().then(setProvincesList);
  }, []);

  const currentProvinceObj = provincesList.find((p) => p.name === province) || provincesList[0];
  const wardsList = currentProvinceObj?.wards || [];
  
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Đổi mật khẩu qua OTP (dùng chung quy trình với Quên mật khẩu)
  const [showChangePass, setShowChangePass] = useState(false);
  const [passChannel, setPassChannel] = useState<'email' | 'phone'>('email');
  const [passStep, setPassStep] = useState<'send' | 'verify' | 'reset'>('send');
  const [passOtpInfo, setPassOtpInfo] = useState('');
  const [passOtp, setPassOtp] = useState('');
  const [passResetToken, setPassResetToken] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');
  const [passLoading, setPassLoading] = useState(false);

  useEffect(() => {
    if (currentUser && isOpen) {
      setFullName(currentUser.full_name || currentUser.username || '');
      setEmail(currentUser.email || '');
      setPhone(currentUser.phone || '');

      // Load sổ địa chỉ thật từ Backend
      api.getAddresses().then((addresses) => {
        setSavedAddresses(addresses || []);
        if (addresses && addresses.length > 0) {
          const defaultAddr = addresses.find((a: any) => a.is_default) || addresses[0];
          setReceiverName(defaultAddr.receiver_name || currentUser.full_name || '');
          setReceiverPhone(defaultAddr.phone || currentUser.phone || '');
          setProvince(defaultAddr.province || 'TP. Hồ Chí Minh');
          setDistrict(defaultAddr.district || '');
          setWard(defaultAddr.ward || '');
          setDetailAddress(defaultAddr.detail || '');
          setAddingNewAddress(false);
        } else {
          setReceiverName(currentUser.full_name || '');
          setReceiverPhone(currentUser.phone || '');
          setProvince('TP. Hồ Chí Minh');
          setDistrict('');
          setWard('');
          setDetailAddress('');
          setAddingNewAddress(true);
        }
      }).catch((err) => {
        console.error('Không thể lấy địa chỉ:', err);
      });
    }
  }, [currentUser, isOpen]);

  if (!isOpen || !currentUser) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Cập nhật thông tin cá nhân
      await api.updateProfile({
        full_name: fullName,
        phone: phone,
      });

      // 2. Thêm địa chỉ mới nếu đang nhập hoặc có nội dung chi tiết (đã lọc trùng lặp)
      if ((addingNewAddress || savedAddresses.length === 0) && detailAddress.trim()) {
        const cleaned = cleanDetailAddress(detailAddress, ward, province);
        await api.saveAddress({
          receiver_name: receiverName || fullName,
          phone: receiverPhone || phone,
          province,
          district: '',
          ward,
          detail: cleaned || detailAddress.trim(),
          is_default: savedAddresses.length === 0,
        });
      }

      const [latestUser, updatedAddrs] = await Promise.all([
        api.getCurrentUser(),
        api.getAddresses().catch(() => []),
      ]);
      onUpdateUser(latestUser);
      setSavedAddresses(updatedAddrs || []);
      setAddingNewAddress(false);

      setIsEditing(false);
      setSuccessMessage('Đã lưu thông tin và địa chỉ nhận hàng thành công!');

      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err: any) {
      console.error('Lỗi khi lưu thông tin:', err);
      setErrorMessage('Không thể lưu thông tin vào CSDL: ' + (err.message || err));
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF8F4] w-full max-w-2xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] border border-[#E2D7C5]">
        
        {/* Header Bar */}
        <div className="bg-[#2C5E2E] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#E2D7C5] flex items-center justify-center font-bold text-lg text-[#2A1D13] shadow-inner">
              {(fullName[0] || 'U').toUpperCase()}
            </div>
            <div>
              <h2 className="font-serif-heading text-lg font-semibold tracking-tight">Thông Tin Cá Nhân</h2>
              <p className="text-[11px] text-white/80">Quản lý hồ sơ &amp; sổ địa chỉ nhận hàng Nếp Tre</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-xl">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold p-3 rounded-xl flex items-center gap-2 animate-in slide-in-from-top-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Quick Action Navigation Bar */}
          <div className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-[#E2D7C5]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5A4A3E]">
              <Shield className="w-4 h-4 text-[#2C5E2E]" />
              <span>Hạng tài khoản: <span className="text-[#2C5E2E] font-bold">{currentUser.role === 'admin' ? 'Quản trị viên' : 'Thành viên Nếp Tre'}</span></span>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenMyOrders();
              }}
              className="flex items-center gap-1.5 bg-[#2C5E2E] hover:bg-[#224924] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>Xem Đơn Hàng Đã Mua</span>
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            
            {/* Section 1: Personal Account Info */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2D7C5] pb-2">
                <h3 className="text-xs font-bold uppercase text-[#2A1D13] flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-[#2C5E2E]" />
                  Thông Tin Tài Khoản
                </h3>
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="text-xs font-semibold text-[#2C5E2E] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Chỉnh sửa
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-[#2A1D13]">Đang chế độ chỉnh sửa</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold text-gray-700 uppercase mb-1">
                    Họ và Tên
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-900 focus:ring-2 focus:ring-[#0072bc] focus:bg-white disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-gray-700 uppercase mb-1">
                    Địa chỉ Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      disabled={!isEditing}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-9 pr-3.5 py-2 text-xs font-bold text-gray-900 focus:ring-2 focus:ring-[#0072bc] focus:bg-white disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                    />
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-extrabold text-gray-700 uppercase mb-1">
                    Số Điện Thoại Đăng Ký
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Nhập số điện thoại..."
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl pl-9 pr-3.5 py-2 text-xs font-bold text-gray-900 focus:ring-2 focus:ring-[#0072bc] focus:bg-white disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                    />
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Sổ Địa Chỉ Giao Hàng (nhiều địa chỉ) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#E2D7C5] pb-2">
                <h3 className="text-xs font-bold uppercase text-[#2A1D13] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#2C5E2E]" />
                  Sổ Địa Chỉ Giao Hàng ({savedAddresses.length})
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setAddingNewAddress(true);
                    setIsEditing(true);
                    setReceiverName(fullName);
                    setReceiverPhone(phone);
                    setDetailAddress('');
                  }}
                  className="text-xs font-semibold text-[#2C5E2E] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm địa chỉ mới
                </button>
              </div>

              {savedAddresses.length > 0 && (
                <div className="space-y-2">
                  {savedAddresses.map((addr) => (
                    <div
                      key={addr.id}
                      className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                        addr.is_default ? 'bg-[#2C5E2E]/5 border-[#2C5E2E]/40' : 'bg-white border-[#E2D7C5]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#2A1D13]">
                            {addr.receiver_name} · {addr.phone}
                          </span>
                          {addr.is_default && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#2C5E2E] text-white font-semibold">
                              Mặc định
                            </span>
                          )}
                        </div>
                        <p className="text-[#5A4A3E]">
                          {[addr.detail, addr.ward, addr.district, addr.province].filter(Boolean).join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {!addr.is_default && (
                          <button
                            type="button"
                            onClick={async () => {
                              await api.setDefaultAddress(addr.id);
                              const list = await api.getAddresses();
                              setSavedAddresses(list);
                            }}
                            className="text-[11px] font-semibold text-[#2C5E2E] hover:underline cursor-pointer"
                          >
                            Đặt mặc định
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteAddress(addr.id);
                            const list = await api.getAddresses();
                            setSavedAddresses(list);
                          }}
                          className="p-1 text-[#8C847B] hover:text-red-600 cursor-pointer"
                          title="Xóa địa chỉ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(addingNewAddress || savedAddresses.length === 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-4 rounded-2xl border border-[#E2D7C5]">
                <div>
                  <label className="block text-[11px] font-extrabold text-gray-700 uppercase mb-1">
                    Tên Người Nhận
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-900 focus:ring-2 focus:ring-[#0072bc] focus:bg-white disabled:opacity-70 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-gray-700 uppercase mb-1">
                    Số Điện Thoại Nhận Hàng
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={receiverPhone}
                    onChange={(e) => setReceiverPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-900 focus:ring-2 focus:ring-[#0072bc] focus:bg-white disabled:opacity-70 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5A4A3E] uppercase mb-1">
                    Tỉnh / Thành Phố (34 tỉnh/TP)
                  </label>
                  <select
                    disabled={!isEditing && !addingNewAddress}
                    value={province}
                    onChange={(e) => {
                      const nextProv = e.target.value;
                      setProvince(nextProv);
                      const foundProv = provincesList.find((p) => p.name === nextProv);
                      setWard(foundProv?.wards[0] || '');
                    }}
                    className="w-full bg-[#FAF8F4] border border-[#E2D7C5] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2A1D13] focus:border-[#2C5E2E] focus:bg-white disabled:opacity-70 transition-all"
                  >
                    {provincesList.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5A4A3E] uppercase mb-1">
                    Phường / Xã / Đặc Khu ({wardsList.length})
                  </label>
                  <select
                    disabled={!isEditing && !addingNewAddress}
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full bg-[#FAF8F4] border border-[#E2D7C5] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2A1D13] focus:border-[#2C5E2E] focus:bg-white disabled:opacity-70 transition-all"
                  >
                    {wardsList.length === 0 && <option value="">Chọn Phường / Xã</option>}
                    {wardsList.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-[11px] font-bold text-[#5A4A3E] uppercase mb-1">
                    Số nhà, tên đường (không cần nhập lại Phường/Xã, Tỉnh/TP)
                  </label>
                  <input
                    type="text"
                    disabled={!isEditing && !addingNewAddress}
                    value={detailAddress}
                    onChange={(e) => setDetailAddress(e.target.value)}
                    onBlur={() => setDetailAddress((prev) => cleanDetailAddress(prev, ward, province))}
                    placeholder="Ví dụ: 123 Nguyễn Huệ"
                    className="w-full bg-[#FAF8F4] border border-[#E2D7C5] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2A1D13] focus:border-[#2C5E2E] focus:bg-white disabled:opacity-70 transition-all"
                  />
                  {detailAddress.trim() && (
                    <p className="text-[11px] text-[#2C5E2E]">
                      Địa chỉ lưu: <strong>{formatFullAddress(detailAddress, ward, province)}</strong>
                    </p>
                  )}
                </div>
              </div>
              )}
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 bg-[#2C5E2E] hover:bg-[#224924] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu Thay Đổi</span>
                </button>
              </div>
            )}

          </form>

          {/* Section 3: Đổi mật khẩu bằng OTP */}
          <div className="border-t border-[#E2D7C5] pt-5">
            <div className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-[#E2D7C5] p-4">
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold uppercase text-[#2A1D13] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#2C5E2E]" />
                  Bảo mật &amp; Đổi mật khẩu (OTP)
                </h3>
                <p className="text-[11px] text-[#5A4A3E]">
                  Xác thực qua Gmail hoặc SĐT để cập nhật mật khẩu mới an toàn.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowChangePass(true);
                  setPassStep('send');
                  setPassOtpInfo('');
                  setPassOtp('');
                  setPassResetToken('');
                  setNewPass('');
                  setConfirmNewPass('');
                  setErrorMessage('');
                }}
                className="px-4 py-2 rounded-full bg-[#2C5E2E]/10 hover:bg-[#2C5E2E] text-[#2C5E2E] hover:text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                Đổi mật khẩu
              </button>
            </div>
          </div>

          {onLogout && (
            <div className="pt-4 border-t border-[#E2D7C5] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất tài khoản</span>
              </button>
            </div>
          )}

        </div>

      </div>

      {/* Dedicated Change Password Modal */}
      {showChangePass && (
        <div className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF8F4] w-full max-w-md rounded-3xl border border-[#E2D7C5] shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="bg-[#2C5E2E] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  <Lock className="w-4 h-4 text-[#F3D58D]" />
                </div>
                <div>
                  <h3 className="font-serif-heading text-base font-bold">Đổi mật khẩu tài khoản</h3>
                  <p className="text-[11px] text-white/80">Xác thực bảo mật 3 bước qua OTP</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowChangePass(false);
                  setErrorMessage('');
                }}
                className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Stepper */}
              <div className="grid grid-cols-3 gap-2 text-[11px] font-semibold">
                {[
                  { id: 'send', label: '1. Nhận OTP' },
                  { id: 'verify', label: '2. Xác thực' },
                  { id: 'reset', label: '3. Mật khẩu mới' },
                ].map((st, idx) => {
                  const stepOrder = { send: 0, verify: 1, reset: 2 };
                  const currentIdx = stepOrder[passStep];
                  const isActive = idx === currentIdx;
                  const isDone = idx < currentIdx;
                  return (
                    <div
                      key={st.id}
                      className={`text-center py-2 px-2 rounded-xl border transition-colors ${
                        isActive
                          ? 'bg-[#2C5E2E] text-white border-[#2C5E2E]'
                          : isDone
                            ? 'bg-emerald-50 text-[#2C5E2E] border-emerald-200'
                            : 'bg-white text-[#7A6A5C] border-[#E2D7C5]'
                      }`}
                    >
                      {st.label}
                    </div>
                  );
                })}
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {errorMessage}
                </div>
              )}

              {passStep === 'send' && (
                <div className="space-y-4">
                  <p className="text-xs text-[#5A4A3E] leading-relaxed">
                    Chọn phương thức nhận mã OTP (hiệu lực 3 phút) để xác nhận chủ tài khoản:
                  </p>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setPassChannel('email')}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        passChannel === 'email'
                          ? 'bg-white border-[#2C5E2E] ring-2 ring-[#2C5E2E]/15'
                          : 'bg-white/70 border-[#E2D7C5] hover:border-[#2C5E2E]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Mail className="w-4 h-4 text-[#2C5E2E] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#2A1D13]">Gửi qua Gmail</div>
                          <div className="text-[11px] text-[#5A4A3E] truncate">{email || 'Chưa cập nhật email'}</div>
                        </div>
                      </div>
                      <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${passChannel === 'email' ? 'border-[#2C5E2E]' : 'border-[#C8B9A6]'}`}>
                        {passChannel === 'email' && <span className="w-2 h-2 rounded-full bg-[#2C5E2E]" />}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPassChannel('phone')}
                      className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        passChannel === 'phone'
                          ? 'bg-white border-[#2C5E2E] ring-2 ring-[#2C5E2E]/15'
                          : 'bg-white/70 border-[#E2D7C5] hover:border-[#2C5E2E]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Phone className="w-4 h-4 text-[#2C5E2E] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#2A1D13]">Gửi qua Số điện thoại</div>
                          <div className="text-[11px] text-[#5A4A3E] truncate">{phone || 'Chưa cập nhật SĐT'}</div>
                        </div>
                      </div>
                      <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${passChannel === 'phone' ? 'border-[#2C5E2E]' : 'border-[#C8B9A6]'}`}>
                        {passChannel === 'phone' && <span className="w-2 h-2 rounded-full bg-[#2C5E2E]" />}
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={passLoading}
                    onClick={async () => {
                      const target = passChannel === 'email' ? email : phone;
                      if (!target) {
                        setErrorMessage('Vui lòng cập nhật Email hoặc Số điện thoại trước.');
                        return;
                      }
                      setPassLoading(true);
                      setErrorMessage('');
                      try {
                        const res = await api.forgotPassword(target, passChannel);
                        setPassStep('verify');
                        setPassOtpInfo(res.message);
                      } catch (err: any) {
                        setErrorMessage(err?.message || 'Không thể gửi mã OTP.');
                      } finally {
                        setPassLoading(false);
                      }
                    }}
                    className="w-full py-3 rounded-full bg-[#2C5E2E] hover:bg-[#224924] text-white text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    {passLoading ? 'Đang gửi mã...' : 'Gửi mã OTP xác nhận'}
                  </button>
                </div>
              )}

              {passStep === 'verify' && (
                <div className="space-y-4">
                  {passOtpInfo && (
                    <div className="p-3 rounded-xl bg-[#F2ECE1] border border-[#E2D7C5] text-xs text-[#5A4A3E] leading-relaxed">
                      {passOtpInfo}
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold text-[#2A1D13] mb-1.5">
                      Mã OTP 6 chữ số
                    </label>
                    <input
                      type="text"
                      placeholder="Nhập mã OTP (hiệu lực 3 phút)"
                      value={passOtp}
                      onChange={(e) => setPassOtp(e.target.value)}
                      className="w-full bg-white border border-[#E2D7C5] rounded-xl px-4 py-2.5 text-sm font-mono tracking-widest text-center outline-none focus:border-[#2C5E2E]"
                    />
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => { setPassStep('send'); setErrorMessage(''); }}
                      className="px-4 py-2.5 rounded-full border border-[#E2D7C5] bg-white text-xs font-semibold text-[#5A4A3E] hover:bg-[#F2ECE1] cursor-pointer"
                    >
                      Gửi lại mã
                    </button>
                    <button
                      type="button"
                      disabled={passLoading}
                      onClick={async () => {
                        if (!passOtp.trim()) {
                          setErrorMessage('Vui lòng nhập mã OTP.');
                          return;
                        }
                        setPassLoading(true);
                        setErrorMessage('');
                        try {
                          const target = passChannel === 'email' ? email : phone;
                          const res = await api.verifyOtp(target, passOtp.trim());
                          setPassResetToken(res.reset_token);
                          setPassStep('reset');
                          setPassOtpInfo(res.message);
                        } catch (err: any) {
                          setErrorMessage(err?.message || 'Mã OTP không chính xác hoặc đã hết hạn.');
                        } finally {
                          setPassLoading(false);
                        }
                      }}
                      className="flex-1 py-2.5 rounded-full bg-[#2C5E2E] hover:bg-[#224924] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {passLoading ? 'Đang kiểm tra...' : 'Xác nhận OTP'}
                    </button>
                  </div>
                </div>
              )}

              {passStep === 'reset' && (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Đã xác thực OTP thành công. Hãy nhập mật khẩu mới của bạn:</span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#2A1D13] mb-1">Mật khẩu mới</label>
                      <input
                        type="password"
                        placeholder="Tối thiểu 6 ký tự"
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        className="w-full bg-white border border-[#E2D7C5] rounded-xl px-4 py-2.5 text-xs outline-none focus:border-[#2C5E2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#2A1D13] mb-1">Xác nhận mật khẩu mới</label>
                      <input
                        type="password"
                        placeholder="Nhập lại mật khẩu mới"
                        value={confirmNewPass}
                        onChange={(e) => setConfirmNewPass(e.target.value)}
                        className="w-full bg-white border border-[#E2D7C5] rounded-xl px-4 py-2.5 text-xs outline-none focus:border-[#2C5E2E]"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={passLoading}
                    onClick={async () => {
                      if (newPass.length < 6) {
                        setErrorMessage('Mật khẩu mới cần ít nhất 6 ký tự.');
                        return;
                      }
                      if (newPass !== confirmNewPass) {
                        setErrorMessage('Mật khẩu xác nhận không khớp. Vui lòng nhập lại.');
                        return;
                      }
                      setPassLoading(true);
                      setErrorMessage('');
                      try {
                        const target = passChannel === 'email' ? email : phone;
                        const res = await api.resetPassword(target, newPass, passResetToken);
                        setSuccessMessage(res.message);
                        setShowChangePass(false);
                        setPassStep('send');
                        setPassOtp('');
                        setPassResetToken('');
                        setNewPass('');
                        setConfirmNewPass('');
                        setTimeout(() => setSuccessMessage(''), 3000);
                      } catch (err: any) {
                        setErrorMessage(err?.message || 'Đổi mật khẩu thất bại.');
                      } finally {
                        setPassLoading(false);
                      }
                    }}
                    className="w-full py-3 rounded-full bg-[#2C5E2E] hover:bg-[#224924] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {passLoading ? 'Đang lưu...' : 'Xác nhận đổi mật khẩu'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
