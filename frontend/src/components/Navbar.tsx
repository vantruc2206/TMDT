import React, { useState, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Package,
  Sprout,
  FileText,
  Home,
  Bell,
  Ticket,
  Check,
} from 'lucide-react';
import { Category, api } from '../services/api';

interface NavbarProps {
  cartCount: number;
  unpaidOrdersCount?: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onSearch: (query: string) => void;
  onSelectCategory: (categoryId?: number) => void;
  onNavigateHome: () => void;
  onNavigateCatalog: () => void;
  onOpenPolicy?: () => void;
  currentUser?: any;
  onLogout?: () => void;
  categories?: Category[];
  onOpenMyOrders?: () => void;
  onOpenProfile?: () => void;
  onOpenChat?: () => void;
  activeView?: 'home' | 'catalog' | 'product_detail' | 'policy';
  activeQuery?: string;
  activeCategoryId?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  unpaidOrdersCount = 0,
  onOpenCart,
  onOpenAuth,
  onSearch,
  onNavigateHome,
  onNavigateCatalog,
  onOpenPolicy,
  currentUser,
  onLogout,
  onOpenMyOrders,
  onOpenProfile,
  onOpenChat,
  activeView = 'home',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeHomeSection, setActiveHomeSection] = useState<'top' | 'village-story' | 'companion-fund'>('top');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [savingVoucherId, setSavingVoucherId] = useState<number | null>(null);
  const [notifError, setNotifError] = useState('');

  const loadNotifications = async () => {
    if (!currentUser) {
      setNotifications([]);
      return;
    }
    const list = await api.getNotifications();
    setNotifications(list);
  };

  useEffect(() => {
    loadNotifications();
  }, [currentUser]);

  const unreadNotifCount = notifications.filter((n) => !n.is_read).length;

  const handleSaveVoucherFromNotif = async (notif: any) => {
    if (!notif.voucher_id) return;
    setSavingVoucherId(notif.voucher_id);
    setNotifError('');
    try {
      await api.saveVoucher(notif.voucher_id);
      setNotifications((prev) =>
        prev.map((n) =>
          n.voucher_id === notif.voucher_id ? { ...n, is_saved: true, is_read: true } : n
        )
      );
      if (!notif.is_read) {
        api.markNotificationRead(notif.id).catch(() => {});
      }
    } catch (err: any) {
      setNotifError(err?.message || 'Không thể lưu mã giảm giá này.');
    } finally {
      setSavingVoucherId(null);
    }
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  useEffect(() => {
    if (activeView !== 'home') {
      setActiveHomeSection('top');
      return;
    }

    const detectSection = () => {
      const threshold = 180;
      const fundEl = document.getElementById('companion-fund');
      const storyEl = document.getElementById('village-story');

      if (fundEl) {
        const rect = fundEl.getBoundingClientRect();
        if (rect.top <= threshold && rect.bottom > 100) {
          setActiveHomeSection('companion-fund');
          return;
        }
      }
      if (storyEl) {
        const rect = storyEl.getBoundingClientRect();
        if (rect.top <= threshold && rect.bottom > 100) {
          setActiveHomeSection('village-story');
          return;
        }
      }
      setActiveHomeSection('top');
    };

    detectSection();
    window.addEventListener('scroll', detectSection, { passive: true });
    return () => window.removeEventListener('scroll', detectSection);
  }, [activeView]);

  const isStoryActive = activeView === 'home' && activeHomeSection === 'village-story';
  const isFundActive = activeView === 'home' && activeHomeSection === 'companion-fund';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    } else {
      onNavigateCatalog();
    }
  };

  const scrollToSection = (id: 'village-story' | 'companion-fund') => {
    setActiveHomeSection(id);
    onNavigateHome();
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F4]/95 backdrop-blur-md text-[#2A211B] border-b border-[#E2D7C5] shadow-2xs">
      {/* Top Eco-Bar */}
      <div className="bg-[#2C5E2E] text-[#FAF8F4] text-xs font-medium px-4 py-1.5 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <Sprout className="w-3.5 h-3.5 text-[#F3D58D] shrink-0" />
            <span className="truncate">
              Nếp Tre – Giữ nếp Việt trong từng sợi đan · Hỗ trợ phí ship đơn từ 250.000đ
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-4 shrink-0 text-xs">
            <button
              onClick={() => scrollToSection('companion-fund')}
              className="hover:text-[#E2D7C5] transition-colors cursor-pointer"
            >
              Quỹ Đồng Hành
            </button>
            <span className="opacity-40">|</span>
            <button
              onClick={() => scrollToSection('village-story')}
              className="hover:text-[#E2D7C5] transition-colors cursor-pointer"
            >
              Làng nghề
            </button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          {/* Logo Nếp Tre */}
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          >
            <img
              src="/images/neptre/logo.png"
              alt="Logo Nếp Tre"
              className="w-12 h-12 sm:w-14 sm:h-14 object-contain group-hover:scale-105 transition-transform"
            />
            <div className="text-left">
              <div className="font-serif-heading font-bold text-xl tracking-tight text-[#2C5E2E] leading-none">
                Nếp Tre
              </div>
              <div className="text-[11px] tracking-[0.1em] uppercase text-[#8C5A2B] font-semibold mt-0.5">
                Thủ công làng nghề
              </div>
            </div>
          </button>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md relative hidden md:block">
            <input
              type="text"
              placeholder="Tìm khay tre, giỏ đan, đèn mây tre, quà tặng xanh..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-xs text-[#2A211B] placeholder-[#7A6F66] pl-4 pr-10 py-2.5 rounded-full border border-[#E2D7C5] focus:border-[#2C5E2E] focus:outline-hidden transition-all"
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A4A3E] hover:text-[#2C5E2E] p-1 cursor-pointer transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => {
                  if (!currentUser) {
                    onOpenAuth();
                    return;
                  }
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) loadNotifications();
                }}
                aria-label="Thông báo & Ưu đãi"
                title="Thông báo & Mã giảm giá riêng"
                className="relative p-2.5 rounded-full bg-white text-[#2A211B] hover:border-[#2C5E2E] hover:text-[#2C5E2E] border border-[#E2D7C5] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#D97706] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none shadow-xs ring-2 ring-[#FAF8F4]">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {notifOpen && currentUser && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#E2D7C5] rounded-2xl shadow-xl z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E2D7C5] bg-[#FAF8F4] flex items-center justify-between">
                      <span className="text-xs font-bold text-[#2A1D13]">Thông báo &amp; Mã ưu đãi</span>
                      {unreadNotifCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] font-semibold text-[#2C5E2E] hover:underline cursor-pointer"
                        >
                          Đánh dấu đã đọc
                        </button>
                      )}
                    </div>
                    {notifError && (
                      <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-[11px] text-red-700 font-medium">
                        {notifError}
                      </div>
                    )}
                    <div className="max-h-80 overflow-y-auto divide-y divide-[#E2D7C5]/60">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#5A4A3E]">
                          Chưa có thông báo nào.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3.5 text-xs space-y-2 ${!n.is_read ? 'bg-[#FAF8F4]/70' : 'bg-white'}`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-semibold text-[#2A1D13]">{n.title}</div>
                              {!n.is_read && <span className="w-2 h-2 rounded-full bg-[#D97706] shrink-0 mt-1" />}
                            </div>
                            <p className="text-[#5A4A3E] leading-relaxed">{n.message}</p>
                            {n.voucher && (() => {
                              const v = n.voucher;
                              const isOutOfUses = v.usage_limit != null && (v.used_count || 0) >= v.usage_limit;
                              const isExpired = v.schedule_status === 'expired' && !isOutOfUses;
                              const isPaused = !v.is_active || v.schedule_status === 'paused';
                              const isUnavailable = isOutOfUses || isExpired || isPaused;
                              const remainingUses = v.usage_limit != null ? Math.max(0, v.usage_limit - (v.used_count || 0)) : null;

                              return (
                                <div className="space-y-1.5 pt-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2C5E2E]/10 text-[#2C5E2E] font-mono font-bold text-[11px]">
                                        <Ticket className="w-3.5 h-3.5" />
                                        <span>{v.code}</span>
                                      </div>
                                      {remainingUses !== null && (
                                        <span className={`text-[11px] font-medium ${remainingUses === 0 ? 'text-red-600' : 'text-[#5A4A3E]'}`}>
                                          {remainingUses === 0 ? 'Đã hết lượt' : `Còn ${remainingUses}/${v.usage_limit} lượt`}
                                        </span>
                                      )}
                                    </div>

                                    {isUnavailable ? (
                                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-gray-100 text-gray-500 font-semibold text-[11px] cursor-not-allowed">
                                        {isOutOfUses ? 'Hết lượt dùng' : isPaused ? 'Tạm ngừng' : 'Đã hết hạn'}
                                      </span>
                                    ) : n.is_saved ? (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                                        <Check className="w-3 h-3" /> Đã lưu vào ví
                                      </span>
                                    ) : (
                                      <button
                                        onClick={() => handleSaveVoucherFromNotif(n)}
                                        disabled={savingVoucherId === n.voucher_id}
                                        className="px-3 py-1 rounded-full bg-[#2C5E2E] text-white font-semibold text-[11px] hover:bg-[#234B25] disabled:opacity-50 cursor-pointer"
                                      >
                                        {savingVoucherId === n.voucher_id ? 'Đang lưu...' : 'Lưu mã'}
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Orders Button */}
            <button
              onClick={() => (currentUser ? onOpenMyOrders?.() : onOpenAuth())}
              aria-label="Đơn hàng của tôi"
              title={
                unpaidOrdersCount > 0
                  ? `Đơn hàng của tôi (${unpaidOrdersCount} đơn chưa thanh toán)`
                  : 'Đơn hàng của tôi'
              }
              className="relative p-2.5 rounded-full bg-white text-[#2A211B] hover:border-[#2C5E2E] hover:text-[#2C5E2E] border border-[#E2D7C5] transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4" />
              {unpaidOrdersCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center leading-none shadow-xs ring-2 ring-[#FAF8F4]">
                    {unpaidOrdersCount}
                  </span>
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              aria-label="Giỏ hàng"
              className="relative p-2.5 rounded-full bg-[#2C5E2E] text-white hover:bg-[#224924] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#2A1D13] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Account (far right, click to open profile) */}
            {currentUser ? (
              <button
                onClick={onOpenProfile}
                title="Thông tin tài khoản"
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-[#E2D7C5] bg-white hover:border-[#2C5E2E] transition-colors cursor-pointer"
              >
                <div className="w-7 h-7 bg-[#2C5E2E] text-white rounded-full flex items-center justify-center font-bold text-xs uppercase">
                  {currentUser.full_name?.charAt(0) || currentUser.email?.charAt(0) || 'U'}
                </div>
                <span className="hidden lg:block text-xs font-semibold text-[#2A1D13] max-w-[100px] truncate">
                  {currentUser.full_name || 'Thành viên'}
                </span>
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E2D7C5] bg-white hover:border-[#2C5E2E] text-xs font-semibold text-[#2A1D13] cursor-pointer transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#2C5E2E]" />
                <span className="hidden sm:inline">Đăng nhập</span>
              </button>
            )}
          </div>
        </div>

        {/* Sub-Navigation Menu */}
        <nav className="flex items-center gap-6 py-2.5 border-t border-[#E2D7C5]/80 text-xs font-medium text-[#5A4A3E] overflow-x-auto no-scrollbar">
          <button
            onClick={() => {
              onNavigateHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${activeView === 'home' && activeHomeSection === 'top'
              ? 'font-semibold text-[#2C5E2E]'
              : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
              }`}
          >
            <Home className={`w-3.5 h-3.5 ${activeView === 'home' && activeHomeSection === 'top' ? 'text-[#2C5E2E]' : 'text-[#5A4A3E]'}`} />
            <span>Trang chủ</span>
          </button>

          <button
            onClick={onNavigateCatalog}
            className={`shrink-0 transition-colors cursor-pointer ${activeView === 'catalog'
              ? 'font-semibold text-[#2C5E2E]'
              : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
              }`}
          >
            Sản phẩm
          </button>

          <button
            onClick={() => scrollToSection('village-story')}
            className={`shrink-0 transition-colors cursor-pointer ${isStoryActive
              ? 'font-semibold text-[#2C5E2E]'
              : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
              }`}
          >
            Câu chuyện làng nghề
          </button>

          <button
            onClick={() => scrollToSection('companion-fund')}
            className={`shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${isFundActive
              ? 'font-semibold text-[#2C5E2E]'
              : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
              }`}
          >
            <Sprout className={`w-3.5 h-3.5 ${isFundActive ? 'text-[#2C5E2E]' : 'text-[#5A4A3E]'}`} />
            <span>Quỹ Đồng Hành</span>
          </button>

          {onOpenPolicy && (
            <button
              onClick={onOpenPolicy}
              className={`shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${activeView === 'policy'
                ? 'font-semibold text-[#2C5E2E]'
                : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
                }`}
            >
              <FileText className={`w-3.5 h-3.5 ${activeView === 'policy' ? 'text-[#2C5E2E]' : 'text-[#5A4A3E]'}`} />
              <span>Điều khoản hỗ trợ</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
