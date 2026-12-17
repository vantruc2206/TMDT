import React, { useState, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Package,
  MessageCircle,
  Sprout,
  Compass,
} from 'lucide-react';
import { MegaMenu } from './MegaMenu';
import { Category } from '../services/api';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onSearch: (query: string) => void;
  onSelectCategory: (categoryId?: number) => void;
  onNavigateHome: () => void;
  onNavigateCatalog: () => void;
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

const CORE_MENU_GROUPS = [
  { label: 'Đồ bàn ăn & bếp', slug: 'do-ban-an-bep' },
  { label: 'Decor gọn nhẹ', slug: 'decor-gon-nhe' },
  { label: 'Quà tặng xanh', slug: 'qua-tang-xanh' },
  { label: 'Phụ kiện', slug: 'phu-kien-thu-cong' },
];

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  onOpenAuth,
  onSearch,
  onSelectCategory,
  onNavigateHome,
  onNavigateCatalog,
  currentUser,
  onLogout,
  categories = [],
  onOpenMyOrders,
  onOpenProfile,
  onOpenChat,
  activeView = 'home',
  activeQuery = '',
  activeCategoryId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [activeHomeSection, setActiveHomeSection] = useState<'top' | 'village-story' | 'companion-fund'>('top');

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

  const activeCat = categories.find((c) => c.id === activeCategoryId);
  const normalizedActiveQuery = activeQuery.trim().toLowerCase();
  const matchedGroup =
    activeView === 'catalog'
      ? CORE_MENU_GROUPS.find(
          (g) =>
            (activeCat && activeCat.slug === g.slug) ||
            (normalizedActiveQuery && g.label.toLowerCase().includes(normalizedActiveQuery))
        )?.label
      : undefined;

  const isAllCategoriesActive =
    isMegaMenuOpen ||
    (activeView === 'catalog' && !matchedGroup) ||
    (activeView === 'home' && activeHomeSection === 'top');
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
    setIsMegaMenuOpen(false);
    setActiveHomeSection(id);
    onNavigateHome();
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6DFD3]">
      {/* Top Eco-Bar */}
      <div className="bg-[#2D5A27] text-[#FAF8F5] text-xs font-medium px-4 py-1.5 flex items-center justify-between">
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
              className="hover:text-[#C89D54] transition-colors cursor-pointer"
            >
              Quỹ Đồng Hành
            </button>
            <span className="opacity-40">|</span>
            <button
              onClick={() => scrollToSection('village-story')}
              className="hover:text-[#C89D54] transition-colors cursor-pointer"
            >
              Làng nghề Thái Mỹ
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
              src="/images/neptre/logo.jpg"
              alt="Logo Nếp Tre"
              className="w-10 h-10 rounded-xl object-cover border border-[#E6DFD3] shadow-xs group-hover:scale-105 transition-transform"
            />
            <div className="text-left">
              <div className="font-serif-heading font-bold text-xl tracking-tight text-[#2B2B2B] leading-none">
                Nếp Tre
              </div>
              <div className="text-[11px] tracking-[0.1em] uppercase text-[#8C6239] font-semibold mt-0.5">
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
              className="w-full bg-white text-xs text-[#2B2B2B] placeholder-[#6B655E] pl-4 pr-10 py-2.5 rounded-full border border-[#E6DFD3] focus:border-[#2D5A27] focus:outline-hidden transition-all"
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C5852] hover:text-[#2D5A27] p-1 cursor-pointer transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Consultation */}
            <button
              onClick={onOpenChat}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#2D5A27]/30 bg-[#2D5A27]/5 hover:bg-[#2D5A27] text-[#2D5A27] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              title="Tư vấn trực tuyến"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Tư vấn</span>
            </button>

            {/* User Account */}
            {currentUser ? (
              <div className="relative group">
                <button
                  onClick={onOpenProfile}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-full border border-[#E6DFD3] bg-white hover:border-[#2D5A27] transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 bg-[#2D5A27] text-white rounded-full flex items-center justify-center font-bold text-xs uppercase">
                    {currentUser.full_name?.charAt(0) || currentUser.email?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden lg:block text-xs font-semibold text-[#2B2B2B] max-w-[100px] truncate">
                    {currentUser.full_name || 'Thành viên'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5C5852]" />
                </button>

                <div className="absolute right-0 mt-1 w-52 bg-white border border-[#E6DFD3] rounded-2xl shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                  <div className="px-4 py-2 border-b border-[#E6DFD3] text-[11px] text-[#5C5852]">
                    <p className="font-bold text-[#2B2B2B] truncate">{currentUser.full_name || 'Khách hàng'}</p>
                    <p className="truncate">{currentUser.email}</p>
                  </div>
                  {onOpenProfile && (
                    <button
                      onClick={onOpenProfile}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-[#2B2B2B] hover:bg-[#FAF8F5] flex items-center gap-2 cursor-pointer"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#2D5A27]" />
                      Thông tin tài khoản
                    </button>
                  )}
                  {onOpenMyOrders && (
                    <button
                      onClick={onOpenMyOrders}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-[#2B2B2B] hover:bg-[#FAF8F5] flex items-center gap-2 cursor-pointer"
                    >
                      <Package className="w-3.5 h-3.5 text-[#2D5A27]" />
                      Đơn hàng của tôi
                    </button>
                  )}
                  {onLogout && (
                    <button
                      onClick={onLogout}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer border-t border-[#E6DFD3] mt-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Đăng xuất
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E6DFD3] bg-white hover:border-[#2D5A27] text-xs font-semibold text-[#2B2B2B] cursor-pointer transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#2D5A27]" />
                <span className="hidden sm:inline">Đăng nhập</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              aria-label="Giỏ hàng"
              className="relative p-2.5 rounded-full bg-[#2D5A27] text-white hover:bg-[#23471E] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#8C6239] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-xs">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Sub-Navigation Menu */}
        <nav className="flex items-center gap-6 py-2.5 border-t border-[#E6DFD3]/70 text-xs font-medium text-[#5C5852] overflow-x-auto no-scrollbar">
          <button
            onClick={() => setIsMegaMenuOpen(!isMegaMenuOpen)}
            className={`flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
              isAllCategoriesActive
                ? 'font-semibold text-[#2D5A27]'
                : 'text-[#5C5852] hover:text-[#2D5A27]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Tất cả danh mục</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {CORE_MENU_GROUPS.map((item) => {
            const isActive = matchedGroup === item.label;
            const matchedCat = categories.find((c) => c.slug === item.slug);
            return (
              <button
                key={item.label}
                onClick={() => {
                  setIsMegaMenuOpen(false);
                  if (matchedCat) {
                    onSelectCategory(matchedCat.id);
                  } else {
                    onSearch(item.label);
                  }
                }}
                className={`shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'font-semibold text-[#2D5A27]'
                    : 'text-[#5C5852] hover:text-[#2D5A27]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <button
            onClick={() => scrollToSection('village-story')}
            className={`shrink-0 transition-colors cursor-pointer ${
              isStoryActive
                ? 'font-semibold text-[#2D5A27]'
                : 'text-[#5C5852] hover:text-[#2D5A27]'
            }`}
          >
            Câu chuyện làng nghề
          </button>

          <button
            onClick={() => scrollToSection('companion-fund')}
            className={`shrink-0 transition-colors cursor-pointer flex items-center gap-1 ${
              isFundActive
                ? 'font-semibold text-[#2D5A27]'
                : 'text-[#5C5852] hover:text-[#2D5A27]'
            }`}
          >
            <Sprout className={`w-3.5 h-3.5 ${isFundActive ? 'text-[#2D5A27]' : 'text-[#5C5852]'}`} />
            <span>Quỹ Đồng Hành</span>
          </button>
        </nav>
      </div>

      {/* Expandable Mega Menu */}
      <MegaMenu
        categories={categories}
        isOpen={isMegaMenuOpen}
        onClose={() => setIsMegaMenuOpen(false)}
        onSelectCategory={(categoryId) => {
          onSelectCategory(categoryId);
          setIsMegaMenuOpen(false);
        }}
      />
    </header>
  );
};
