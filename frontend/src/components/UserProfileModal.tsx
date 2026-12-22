import React, { useState, useEffect } from 'react';
import { X, User as UserIcon, Mail, Phone, MapPin, Shield, Edit3, Save, Package, CheckCircle2, Lock, Plus, Trash2 } from 'lucide-react';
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
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onOpenMyOrders,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#F6F1E7] w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-[#DFD3C3]">
        
        {/* Header Bar */}
        <div className="bg-[#1F4A20] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#DFD3C3] flex items-center justify-center font-bold text-lg text-[#2A1D13] shadow-inner">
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
          <div className="flex items-center justify-between bg-white p-3.5 rounded-2xl border border-[#DFD3C3]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5A4A3E]">
              <Shield className="w-4 h-4 text-[#1F4A20]" />
              <span>Hạng tài khoản: <span className="text-[#1F4A20] font-bold">{currentUser.role === 'admin' ? 'Quản trị viên' : 'Thành viên Nếp Tre'}</span></span>
            </div>
            <button
              onClick={() => {
                onClose();
                onOpenMyOrders();
              }}
              className="flex items-center gap-1.5 bg-[#1F4A20] hover:bg-[#163617] text-white text-xs font-semibold px-4 py-2 rounded-full transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4" />
              <span>Xem Đơn Hàng Đã Mua</span>
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            
            {/* Section 1: Personal Account Info */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#DFD3C3] pb-2">
                <h3 className="text-xs font-bold uppercase text-[#2A1D13] flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-[#1F4A20]" />
                  Thông Tin Tài Khoản
                </h3>
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="text-xs font-semibold text-[#1F4A20] hover:underline flex items-center gap-1 cursor-pointer"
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
              <div className="flex items-center justify-between border-b border-[#DFD3C3] pb-2">
                <h3 className="text-xs font-bold uppercase text-[#2A1D13] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#1F4A20]" />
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
                  className="text-xs font-semibold text-[#1F4A20] hover:underline flex items-center gap-1 cursor-pointer"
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
                        addr.is_default ? 'bg-[#1F4A20]/5 border-[#1F4A20]/40' : 'bg-white border-[#DFD3C3]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#2A1D13]">
                            {addr.receiver_name} · {addr.phone}
                          </span>
                          {addr.is_default && (
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#1F4A20] text-white font-semibold">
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
                            className="text-[11px] font-semibold text-[#1F4A20] hover:underline cursor-pointer"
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-4 rounded-2xl border border-[#DFD3C3]">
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
                    className="w-full bg-[#F6F1E7] border border-[#DFD3C3] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2A1D13] focus:border-[#1F4A20] focus:bg-white disabled:opacity-70 transition-all"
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
                    className="w-full bg-[#F6F1E7] border border-[#DFD3C3] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2A1D13] focus:border-[#1F4A20] focus:bg-white disabled:opacity-70 transition-all"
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
                    className="w-full bg-[#F6F1E7] border border-[#DFD3C3] rounded-xl px-3.5 py-2 text-xs font-semibold text-[#2A1D13] focus:border-[#1F4A20] focus:bg-white disabled:opacity-70 transition-all"
                  />
                  {detailAddress.trim() && (
                    <p className="text-[11px] text-[#1F4A20]">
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
                  className="flex items-center gap-1.5 bg-[#1F4A20] hover:bg-[#163617] text-white text-xs font-semibold px-5 py-2.5 rounded-full shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu Thay Đổi</span>
                </button>
              </div>
            )}

          </form>

          {/* Section 3: Đổi mật khẩu bằng OTP */}
          <div className="border-t border-[#DFD3C3] pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase text-[#2A1D13] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#1F4A20]" />
                Bảo mật &amp; Đổi mật khẩu (OTP)
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowChangePass(!showChangePass);
                  setPassStep('send');
                  setPassOtpInfo('');
                  setPassOtp('');
                  setPassResetToken('');
                  setNewPass('');
                  setConfirmNewPass('');
                  setErrorMessage('');
                }}
                className="text-xs font-semibold text-[#1F4A20] hover:underline cursor-pointer"
              >
                {showChangePass ? 'Đóng' : 'Đổi mật khẩu'}
              </button>
            </div>

            {showChangePass && (
              <div className="bg-white rounded-2xl border border-[#DFD3C3] p-4 space-y-3">
                {passStep === 'send' && (
                  <>
                    <p className="text-[11px] text-[#5A4A3E]">
                      Bước 1/3: Chọn kênh nhận mã OTP (hiệu lực 3 phút) để đổi mật khẩu:
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPassChannel('email')}
                        className={`flex-1 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                          passChannel === 'email'
                            ? 'bg-[#1F4A20] text-white border-[#1F4A20]'
                            : 'bg-[#F6F1E7] text-[#5A4A3E] border-[#DFD3C3]'
                        }`}
                      >
                        Gmail ({email || 'chưa có'})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPassChannel('phone')}
                        className={`flex-1 py-2 rounded-full text-xs font-semibold border cursor-pointer ${
                          passChannel === 'phone'
                            ? 'bg-[#1F4A20] text-white border-[#1F4A20]'
                            : 'bg-[#F6F1E7] text-[#5A4A3E] border-[#DFD3C3]'
                        }`}
                      >
                        SĐT ({phone || 'chưa có'})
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
                      className="w-full py-2.5 rounded-full bg-[#1F4A20] hover:bg-[#163617] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {passLoading ? 'Đang gửi mã...' : 'Gửi mã OTP xác nhận'}
                    </button>
                  </>
                )}

                {passStep === 'verify' && (
                  <div className="space-y-3">
                    {passOtpInfo && (
                      <div className="p-2.5 rounded-xl bg-[#EDE5D8] border border-[#DFD3C3] text-[11px] text-[#5A4A3E]">
                        {passOtpInfo}
                      </div>
                    )}
                    <input
                      type="text"
                      placeholder="Bước 2/3: Nhập mã OTP 6 số (hiệu lực 3 phút)"
                      value={passOtp}
                      onChange={(e) => setPassOtp(e.target.value)}
                      className="w-full bg-[#F6F1E7] border border-[#DFD3C3] rounded-xl px-3.5 py-2 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => { setPassStep('send'); setErrorMessage(''); }}
                        className="px-4 py-2.5 rounded-full border border-[#DFD3C3] text-xs font-semibold text-[#5A4A3E] cursor-pointer"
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
                        className="flex-1 py-2.5 rounded-full bg-[#1F4A20] hover:bg-[#163617] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {passLoading ? 'Đang kiểm tra...' : 'Xác nhận OTP'}
                      </button>
                    </div>
                  </div>
                )}

                {passStep === 'reset' && (
                  <div className="space-y-3">
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 font-medium">
                      Bước 3/3: Đã xác thực OTP thành công. Vui lòng nhập mật khẩu mới:
                    </div>
                    <input
                      type="password"
                      placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="w-full bg-[#F6F1E7] border border-[#DFD3C3] rounded-xl px-3.5 py-2 text-xs"
                    />
                    <input
                      type="password"
                      placeholder="Xác nhận lại mật khẩu mới"
                      value={confirmNewPass}
                      onChange={(e) => setConfirmNewPass(e.target.value)}
                      className="w-full bg-[#F6F1E7] border border-[#DFD3C3] rounded-xl px-3.5 py-2 text-xs"
                    />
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
                      className="w-full py-2.5 rounded-full bg-[#1F4A20] hover:bg-[#163617] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {passLoading ? 'Đang lưu...' : 'Xác nhận đổi mật khẩu'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
