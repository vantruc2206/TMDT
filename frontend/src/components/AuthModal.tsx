import React, { useState, useEffect } from 'react';
import { X, User, Lock, Mail, ArrowRight, Gift, Award, Tag, Percent } from 'lucide-react';
import { api } from '../services/api';
import { loginWithGoogleOAuth, loginWithFacebookOAuth } from '../utils/oauth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: any) => void;
  initialTab?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  initialTab = 'login',
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'forgot'>(initialTab);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotChannel, setForgotChannel] = useState<'email' | 'phone'>('email');
  const [forgotStep, setForgotStep] = useState<'send' | 'verify' | 'reset'>('send');
  const [otpInfoMsg, setOtpInfoMsg] = useState('');
  const [recoveryInput, setRecoveryInput] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [confirmResetPassword, setConfirmResetPassword] = useState('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setErrorMessage('');
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username || !password) {
      setErrorMessage('Vui lòng nhập tên đăng nhập/email và mật khẩu');
      return;
    }
    setLoading(true);
    setErrorMessage('');

    try {
      await api.login(username, password);
      const currentUser = await api.getCurrentUser();
      onLoginSuccess(currentUser);
      onClose();
    } catch (err: any) {
      console.error('Lỗi đăng nhập Backend:', err);
      setErrorMessage(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại email/mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'Google' | 'Facebook') => {
    setLoading(true);
    setErrorMessage('');
    try {
      let oauthUser;
      if (provider === 'Google') {
        oauthUser = await loginWithGoogleOAuth();
      } else {
        oauthUser = await loginWithFacebookOAuth();
      }
      // Gọi Backend để upsert user vào iam.users Supabase và nhận JWT thật
      const tokenData = await api.socialLogin(oauthUser.email, oauthUser.full_name, oauthUser.avatar_url, oauthUser.provider);
      api.setToken(tokenData.access_token);
      const currentUser = await api.getCurrentUser();
      onLoginSuccess(currentUser);
      onClose();
    } catch (err: any) {
      console.error(`Lỗi xác thực ${provider} OAuth:`, err);
      setErrorMessage(err.message || `Đăng nhập ${provider} thất bại. Vui lòng thử lại.`);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !fullName || !registerPassword) {
      setErrorMessage('Vui lòng điền đầy đủ thông tin đăng ký');
      return;
    }
    setLoading(true);
    setErrorMessage('');

    try {
      const registeredUser = await api.register(email, registerPassword, fullName);
      // Tự động đăng nhập sau khi đăng ký thành công trên Backend & Supabase
      await api.login(email, registerPassword);
      const currentUser = await api.getCurrentUser();
      onLoginSuccess(currentUser || registeredUser);
      onClose();
    } catch (err: any) {
      console.error('Lỗi đăng ký Backend Supabase:', err);
      setErrorMessage(err.message || 'Đăng ký thất bại. Email có thể đã được sử dụng.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAF8F5] w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-[#E6DFD3] animate-scale-up grid grid-cols-1 md:grid-cols-12 relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 bg-white/90 hover:bg-white text-[#2B2B2B] rounded-full flex items-center justify-center transition-colors cursor-pointer shadow-sm border border-[#E6DFD3]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Column: Nếp Tre Member Poster */}
        <div className="md:col-span-5 bg-[#2D5A27] text-[#FAF8F5] p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-[#C89D54]/20 rounded-full blur-2xl"></div>

          <div className="space-y-6 relative z-10">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-[#C89D54] uppercase bg-white/10 px-3 py-1 rounded-full border border-[#C89D54]/30">
                Thủ công làng nghề Việt
              </span>
              <h3 className="font-serif-heading text-2xl sm:text-3xl font-semibold tracking-tight mt-3">
                Thành Viên Nếp Tre
              </h3>
              <p className="text-xs text-[#FAF8F5]/80 mt-1.5 leading-relaxed">
                Đăng nhập để theo dõi đơn hàng, tích lũy đóng góp Quỹ Trồng Rừng và nhận tư vấn B2B nhanh chóng.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/15 space-y-1">
                <Percent className="w-5 h-5 text-[#C89D54]" />
                <h4 className="text-xs font-bold">Ưu Đãi Thành Viên</h4>
                <p className="text-[10px] text-[#FAF8F5]/75">Hỗ trợ ship từ 250k</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/15 space-y-1">
                <Award className="w-5 h-5 text-[#C89D54]" />
                <h4 className="text-xs font-bold">Quỹ Trồng Rừng</h4>
                <p className="text-[10px] text-[#FAF8F5]/75">5.000đ mỗi đơn hàng</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/15 space-y-1">
                <Tag className="w-5 h-5 text-[#C89D54]" />
                <h4 className="text-xs font-bold">Đơn B2B &amp; VAT</h4>
                <p className="text-[10px] text-[#FAF8F5]/75">Quán cà phê · Homestay</p>
              </div>

              <div className="bg-white/10 backdrop-blur-xs p-3 rounded-2xl border border-white/15 space-y-1">
                <Gift className="w-5 h-5 text-[#C89D54]" />
                <h4 className="text-xs font-bold">Đổi Trả 100%</h4>
                <p className="text-[10px] text-[#FAF8F5]/75">Nếu gãy nan / móp méo</p>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-[#FAF8F5]/65 pt-6 relative z-10 border-t border-white/15">
            Bảo mật dữ liệu cá nhân tuân thủ Nghị định 356/2025/NĐ-CP.
          </div>
        </div>

        {/* Right Column: Auth Form */}
        <div className="md:col-span-7 p-8 space-y-6 flex flex-col justify-center bg-[#FAF8F5]">

          {/* Tab Switcher */}
          <div className="flex items-center gap-6 border-b border-[#E6DFD3] pb-3">
            <button
              onClick={() => { setActiveTab('login'); setErrorMessage(''); }}
              className={`font-serif-heading text-lg font-semibold transition-colors cursor-pointer pb-1 relative ${
                activeTab === 'login' ? 'text-[#2D5A27]' : 'text-[#5C5852] hover:text-[#2B2B2B]'
              }`}
            >
              Đăng Nhập
              {activeTab === 'login' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#2D5A27]"></div>}
            </button>

            <button
              onClick={() => { setActiveTab('register'); setErrorMessage(''); }}
              className={`font-serif-heading text-lg font-semibold transition-colors cursor-pointer pb-1 relative ${
                activeTab === 'register' ? 'text-[#2D5A27]' : 'text-[#5C5852] hover:text-[#2B2B2B]'
              }`}
            >
              Đăng Ký Mới
              {activeTab === 'register' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#2D5A27]"></div>}
            </button>
          </div>

          {activeTab === 'forgot' ? (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setLoading(true);
                setErrorMessage('');
                setResetSuccessMsg('');
                try {
                  if (forgotStep === 'send') {
                    const res = await api.forgotPassword(forgotEmail.trim(), forgotChannel);
                    setForgotStep('verify');
                    setOtpInfoMsg(res.message);
                  } else if (forgotStep === 'verify') {
                    const res = await api.verifyOtp(forgotEmail.trim(), recoveryInput.trim());
                    setResetToken(res.reset_token);
                    setForgotStep('reset');
                    setOtpInfoMsg(res.message);
                  } else {
                    if (newResetPassword !== confirmResetPassword) {
                      setErrorMessage('Mật khẩu xác nhận không khớp. Vui lòng nhập lại.');
                      setLoading(false);
                      return;
                    }
                    const res = await api.resetPassword(
                      forgotEmail.trim(),
                      newResetPassword,
                      resetToken
                    );
                    setResetSuccessMsg(res.message);
                    setTimeout(() => {
                      setActiveTab('login');
                      setForgotStep('send');
                      setOtpInfoMsg('');
                      setRecoveryInput('');
                      setResetToken('');
                      setNewResetPassword('');
                      setConfirmResetPassword('');
                      setUsername(forgotEmail.trim());
                    }, 2000);
                  }
                } catch (err: any) {
                  setErrorMessage(err?.message || 'Khôi phục mật khẩu thất bại.');
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-4"
            >
              <div className="p-3 bg-[#F3EFE8] border border-[#E6DFD3] rounded-xl text-[11px] text-[#5C5852] font-medium">
                {forgotStep === 'send'
                  ? 'Bước 1/3: Nhập Email hoặc Số điện thoại để nhận mã OTP (hiệu lực 3 phút).'
                  : forgotStep === 'verify'
                  ? otpInfoMsg || 'Bước 2/3: Nhập mã OTP 6 số để xác nhận trước khi đặt mật khẩu mới.'
                  : otpInfoMsg || 'Bước 3/3: Đã xác thực OTP. Nhập mật khẩu mới bên dưới.'}
              </div>

              {forgotStep === 'send' && (
                <>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setForgotChannel('email')}
                      className={`flex-1 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        forgotChannel === 'email'
                          ? 'bg-[#2D5A27] text-white border-[#2D5A27]'
                          : 'bg-white text-[#5C5852] border-[#E6DFD3]'
                      }`}
                    >
                      Gửi qua Gmail
                    </button>
                    <button
                      type="button"
                      onClick={() => setForgotChannel('phone')}
                      className={`flex-1 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                        forgotChannel === 'phone'
                          ? 'bg-[#2D5A27] text-white border-[#2D5A27]'
                          : 'bg-white text-[#5C5852] border-[#E6DFD3]'
                      }`}
                    >
                      Gửi qua SĐT
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#2B2B2B] uppercase tracking-wider block">
                      {forgotChannel === 'email' ? 'Email tài khoản' : 'Số điện thoại hoặc Email'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={forgotChannel === 'email' ? 'nhap.email@gmail.com' : '09xxxxxxxx'}
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-white text-xs text-[#2B2B2B] px-4 py-3 rounded-xl border border-[#E6DFD3] focus:border-[#2D5A27] focus:outline-hidden"
                    />
                  </div>
                </>
              )}

              {forgotStep === 'verify' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#2B2B2B] uppercase tracking-wider block">
                    Mã xác nhận OTP (hiệu lực 3 phút)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nhập mã 6 số đã nhận"
                    value={recoveryInput}
                    onChange={(e) => setRecoveryInput(e.target.value)}
                    className="w-full bg-white text-xs text-[#2B2B2B] px-4 py-3 rounded-xl border border-[#E6DFD3] focus:border-[#2D5A27] focus:outline-hidden"
                  />
                </div>
              )}

              {forgotStep === 'reset' && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#2B2B2B] uppercase tracking-wider block">
                      Mật khẩu mới
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Tối thiểu 6 ký tự"
                      value={newResetPassword}
                      onChange={(e) => setNewResetPassword(e.target.value)}
                      className="w-full bg-white text-xs text-[#2B2B2B] px-4 py-3 rounded-xl border border-[#E6DFD3] focus:border-[#2D5A27] focus:outline-hidden"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-[#2B2B2B] uppercase tracking-wider block">
                      Xác nhận lại mật khẩu mới
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Nhập lại mật khẩu mới"
                      value={confirmResetPassword}
                      onChange={(e) => setConfirmResetPassword(e.target.value)}
                      className="w-full bg-white text-xs text-[#2B2B2B] px-4 py-3 rounded-xl border border-[#E6DFD3] focus:border-[#2D5A27] focus:outline-hidden"
                    />
                  </div>
                </>
              )}

              {errorMessage && (
                <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-bold border border-red-200">{errorMessage}</div>
              )}
              {resetSuccessMsg && (
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl text-xs font-bold border border-emerald-200">{resetSuccessMsg}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2D5A27] hover:bg-[#23471E] text-white py-3.5 rounded-full text-xs font-semibold shadow-sm disabled:opacity-50 cursor-pointer transition-colors"
              >
                {loading
                  ? 'Đang xử lý...'
                  : forgotStep === 'send'
                  ? 'Gửi Mã OTP'
                  : forgotStep === 'verify'
                  ? 'Xác Nhận OTP'
                  : 'Đặt Lại Mật Khẩu'}
              </button>

              {forgotStep === 'verify' && (
                <button
                  type="button"
                  onClick={() => { setForgotStep('send'); setOtpInfoMsg(''); setErrorMessage(''); }}
                  className="w-full text-xs font-semibold text-[#8C6239] hover:underline cursor-pointer"
                >
                  Đổi Email / SĐT hoặc gửi lại mã
                </button>
              )}

              <button
                type="button"
                onClick={() => { setActiveTab('login'); setForgotStep('send'); setErrorMessage(''); }}
                className="w-full text-xs font-semibold text-[#5C5852] hover:text-[#2D5A27] cursor-pointer"
              >
                ← Quay lại Đăng Nhập
              </button>
            </form>
          ) : activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#111111] uppercase tracking-wider block">Email / Tên Đăng Nhập</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="nhap.email@example.com"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full bg-[#f5f5f5] text-xs text-[#111111] pl-10 pr-4 py-3 rounded-xl border border-transparent focus:border-[#111111] focus:bg-white focus:outline-hidden"
                  />
                  <User className="w-4 h-4 text-[#707072] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#111111] uppercase tracking-wider block">Mật Khẩu</label>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('forgot'); setErrorMessage(''); setResetSuccessMsg(''); }}
                    className="text-[11px] font-bold text-[#0072bc] hover:underline cursor-pointer"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-[#f5f5f5] text-xs text-[#111111] pl-10 pr-4 py-3 rounded-xl border border-transparent focus:border-[#111111] focus:bg-white focus:outline-hidden"
                  />
                  <Lock className="w-4 h-4 text-[#707072] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {errorMessage && (
                <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-bold border border-red-200">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2D5A27] hover:bg-[#23471E] text-white py-3.5 rounded-full text-xs font-semibold shadow-sm disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {loading ? 'Đang xác thực...' : 'Đăng Nhập Ngay'}
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Social Login Options */}
              <div className="pt-4 border-t border-[#e5e5e5] space-y-3">
                <div className="text-center text-[11px] text-[#707072] uppercase font-bold tracking-wider">
                  — Đăng nhập OAuth 2.0 với —
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Google')}
                    disabled={loading}
                    className="py-3 px-4 bg-white border border-[#e5e5e5] rounded-xl text-xs font-bold text-[#111111] hover:bg-[#f5f5f5] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    Google
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialLogin('Facebook')}
                    disabled={loading}
                    className="py-3 px-4 bg-[#1877f2] text-white rounded-xl text-xs font-bold hover:bg-[#165ebc] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:opacity-50"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                    Facebook
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#111111] uppercase tracking-wider block">Họ và Tên</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Nguyễn Văn A"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full bg-[#f5f5f5] text-xs text-[#111111] pl-10 pr-4 py-3 rounded-xl border border-transparent focus:border-[#111111] focus:bg-white focus:outline-hidden"
                  />
                  <User className="w-4 h-4 text-[#707072] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#111111] uppercase tracking-wider block">Địa chỉ Email</label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="nhap.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-[#f5f5f5] text-xs text-[#111111] pl-10 pr-4 py-3 rounded-xl border border-transparent focus:border-[#111111] focus:bg-white focus:outline-hidden"
                  />
                  <Mail className="w-4 h-4 text-[#707072] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#111111] uppercase tracking-wider block">Mật Khẩu</label>
                  <button
                    type="button"
                    onClick={() => { setActiveTab('forgot'); setErrorMessage(''); setResetSuccessMsg(''); }}
                    className="text-[11px] font-bold text-[#0072bc] hover:underline cursor-pointer"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Tối thiểu 6 ký tự"
                    value={registerPassword}
                    onChange={(e) => setRegisterPassword(e.target.value)}
                    required
                    className="w-full bg-[#f5f5f5] text-xs text-[#111111] pl-10 pr-4 py-3 rounded-xl border border-transparent focus:border-[#111111] focus:bg-white focus:outline-hidden"
                  />
                  <Lock className="w-4 h-4 text-[#707072] absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {errorMessage && (
                <div className="bg-red-50 text-red-700 p-3 rounded-xl text-xs font-bold border border-red-200">
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2D5A27] hover:bg-[#23471E] text-white py-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shadow-sm disabled:opacity-50"
              >
                {loading ? 'Đang tạo tài khoản...' : 'Tạo Tài Khoản Thành Viên Ngay'}
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
};
