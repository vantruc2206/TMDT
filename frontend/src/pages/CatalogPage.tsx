import React, { useState, useEffect, useRef } from 'react';
import { SlidersHorizontal, Search, RotateCcw, ChevronDown, ChevronUp, MapPin, X } from 'lucide-react';
import { Product, Category, api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { BambooLoader } from '../components/BambooLoader';

interface CatalogPageProps {
  categories: Category[];
  onSelectProduct: (product: Product) => void;
  onQuickAddToCart: (product: Product) => void;
  initialSearch?: string;
  initialCategoryId?: number;
}

const SORT_OPTIONS = [
  { value: 'default', label: 'Nổi bật nhất' },
  { value: 'price_asc', label: 'Giá: Thấp đến Cao' },
  { value: 'price_desc', label: 'Giá: Cao đến Thấp' },
  { value: 'name_asc', label: 'Tên: A → Z' },
];

const CRAFT_VILLAGES = [
  'Thái Mỹ - Củ Chi',
  'Hòa Thành - Tây Ninh',
  'Bình Dương',
];

const USAGE_NEEDS = [
  'Dùng cá nhân',
  'Set quà tặng',
  'Quán cà phê - Homestay',
];

const PRICE_RANGES = [
  { label: 'Dưới 200.000đ', min: '', max: '200000' },
  { label: '200.000đ – 500.000đ', min: '200000', max: '500000' },
  { label: 'Trên 500.000đ', min: '500000', max: '' },
];

export const CatalogPage: React.FC<CatalogPageProps> = ({
  categories,
  onSelectProduct,
  onQuickAddToCart,
  initialSearch = '',
  initialCategoryId,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategories, setActiveCategories] = useState<Category[]>(categories);

  const [filtersVisible, setFiltersVisible] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const filterHistoryPushedRef = useRef(false);
  const closingFilterViaHistoryRef = useRef(false);

  // Mobile swipe-back closes the filter bottom sheet instead of navigating away
  useEffect(() => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
    if (!isMobile) return;

    if (filtersVisible && !filterHistoryPushedRef.current) {
      window.history.pushState({ ...(window.history.state || {}), __filterSheet: true }, '');
      filterHistoryPushedRef.current = true;
    } else if (!filtersVisible && filterHistoryPushedRef.current) {
      filterHistoryPushedRef.current = false;
      closingFilterViaHistoryRef.current = true;
      window.history.back();
    }
  }, [filtersVisible]);

  useEffect(() => {
    const onPopState = () => {
      if (closingFilterViaHistoryRef.current) {
        closingFilterViaHistoryRef.current = false;
        return;
      }
      if (filterHistoryPushedRef.current) {
        filterHistoryPushedRef.current = false;
        setFiltersVisible(false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const [sortBy, setSortBy] = useState('default');
  const [sortOpen, setSortOpen] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);
  const [headerHeight, setHeaderHeight] = useState(128);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const updateHeaderHeight = () => {
      const header = document.querySelector('header');
      if (header) {
        setHeaderHeight(Math.round(header.getBoundingClientRect().height));
      }
    };
    updateHeaderHeight();
    const headerEl = document.querySelector('header');
    const ro = headerEl && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateHeaderHeight) : null;
    if (ro && headerEl) ro.observe(headerEl);
    window.addEventListener('resize', updateHeaderHeight);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateHeaderHeight);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY < 80) {
        setShowToolbar(true);
      } else if (currentY > lastScrollY.current + 6) {
        setShowToolbar(false);
        setSortOpen(false);
      } else if (currentY < lastScrollY.current - 6) {
        setShowToolbar(true);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const [catOpen, setCatOpen] = useState(true);
  const [villageOpen, setVillageOpen] = useState(true);
  const [needOpen, setNeedOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);

  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(initialCategoryId);
  const [selectedVillages, setSelectedVillages] = useState<string[]>([]);
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const fetchSeqRef = useRef(0);

  useEffect(() => {
    api.getCategories().then((cats) => {
      if (cats && cats.length > 0) setActiveCategories(cats);
    }).catch(console.error);
  }, [categories]);

  const fetchFilteredProducts = async (overrides?: {
    category_id?: number | null;
    search?: string;
    min_price?: string;
    max_price?: string;
  }) => {
    const seq = ++fetchSeqRef.current;
    setLoading(true);
    const catVal = overrides && 'category_id' in overrides ? (overrides.category_id ?? undefined) : selectedCategory;
    const searchVal = overrides && 'search' in overrides ? overrides.search : search;
    const minVal = overrides && 'min_price' in overrides ? overrides.min_price : minPrice;
    const maxVal = overrides && 'max_price' in overrides ? overrides.max_price : maxPrice;
    try {
      const data = await api.getProducts({
        category_id: catVal,
        search: searchVal || undefined,
        min_price: minVal ? Number(minVal) : undefined,
        max_price: maxVal ? Number(maxVal) : undefined,
      });
      if (seq !== fetchSeqRef.current) return;
      setProducts(data || []);
    } catch (err) {
      if (seq !== fetchSeqRef.current) return;
      console.error('Lỗi lấy danh sách sản phẩm:', err);
      setProducts([]);
    } finally {
      if (seq === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (initialCategoryId !== undefined) {
      setSelectedCategory(initialCategoryId);
      setSearch('');
    } else if (initialSearch) {
      setSearch(initialSearch);
      setSelectedCategory(undefined);
    } else {
      setSearch('');
      setSelectedCategory(undefined);
    }
  }, [initialCategoryId, initialSearch]);

  useEffect(() => {
    fetchFilteredProducts();
  }, [search, selectedCategory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFilteredProducts();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory(undefined);
    setSelectedVillages([]);
    setSelectedNeeds([]);
    setMinPrice('');
    setMaxPrice('');
    fetchFilteredProducts({ category_id: null, search: '', min_price: '', max_price: '' });
  };

  const toggleItem = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setList(list.includes(val) ? list.filter((item) => item !== val) : [...list, val]);
  };

  const filteredProducts = products.filter((p) => {
    const attrsText = (p.variants || [])
      .map((v) => JSON.stringify(v.attributes || {}))
      .join(' ')
      .toLowerCase();
    const fullText = `${p.name} ${p.description || ''} ${p.category?.name || ''} ${attrsText}`.toLowerCase();

    if (selectedVillages.length > 0) {
      const matchVillage = selectedVillages.some((v) => {
        const key = v.split('-')[0].trim().toLowerCase();
        return fullText.includes(key);
      });
      if (!matchVillage) return false;
    }

    if (selectedNeeds.length > 0) {
      const matchNeed = selectedNeeds.some((n) => {
        if (n === 'Set quà tặng') return fullText.includes('quà') || fullText.includes('set');
        if (n === 'Quán cà phê - Homestay') return fullText.includes('decor') || fullText.includes('đèn') || fullText.includes('cà phê') || fullText.includes('homestay');
        return true; // Dùng cá nhân phù hợp hầu hết sản phẩm
      });
      if (!matchNeed) return false;
    }

    return true;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price_asc') return (a.base_price || 0) - (b.base_price || 0);
    if (sortBy === 'price_desc') return (b.base_price || 0) - (a.base_price || 0);
    if (sortBy === 'name_asc') return (a.name || '').localeCompare(b.name || '');
    return 0;
  });

  const selectedCatObj = activeCategories.find((c) => c.id === selectedCategory);
  const currentSortLabel = SORT_OPTIONS.find((s) => s.value === sortBy)?.label || 'Nổi bật nhất';
  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    selectedVillages.length +
    selectedNeeds.length +
    (minPrice || maxPrice ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#2A1D13]">
      {/* Top Toolbar */}
      <div
        style={{ top: `${headerHeight}px` }}
        className={`sticky z-30 bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E2D7C5] transition-all duration-300 ${
          showToolbar ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="font-serif-heading text-lg sm:text-xl font-semibold text-[#2A1D13] truncate">
              {selectedCatObj ? selectedCatObj.name : search ? `Tìm kiếm: "${search}"` : 'Bộ sưu tập Nếp Tre'}
            </h1>
            <span className="text-xs font-medium text-[#5A4A3E] shrink-0">
              ({sortedProducts.length} sản phẩm)
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => setFiltersVisible(!filtersVisible)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#2C5E2E] hover:text-[#224924] cursor-pointer px-2.5 py-1.5 rounded-full bg-[#2C5E2E]/10 sm:bg-transparent sm:p-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>
                {filtersVisible ? 'Ẩn lọc' : 'Bộ lọc'}
                {activeFilterCount > 0 && ` (${activeFilterCount})`}
              </span>
            </button>

            <div className="relative">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#2A1D13] hover:text-[#2C5E2E] cursor-pointer"
              >
                <span className="hidden sm:inline text-[#5A4A3E] font-normal">Sắp xếp:</span>
                <span>{currentSortLabel}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
              </button>

              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E2D7C5] rounded-2xl shadow-xl py-1.5 z-20 animate-scale-in">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setSortBy(opt.value);
                          setSortOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                          sortBy === opt.value
                            ? 'font-bold text-[#2C5E2E] bg-[#FAF8F4]'
                            : 'text-[#5A4A3E] hover:bg-[#FAF8F4]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-7 pb-24 lg:pb-12">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* Sidebar Bộ lọc thông minh (Bottom sheet on mobile/tablet, sticky sidebar on desktop) */}
          {filtersVisible && (
            <div className="fixed inset-0 z-50 bg-[#1C140D]/55 backdrop-blur-xs flex items-end lg:sticky lg:top-36 lg:inset-auto lg:z-auto lg:bg-transparent lg:backdrop-blur-none lg:block">
              <div
                className="fixed inset-0 lg:hidden"
                onClick={() => setFiltersVisible(false)}
              />
              <aside className="relative z-10 w-full max-h-[82dvh] overflow-y-auto overscroll-contain lg:max-h-[calc(100vh-160px)] lg:w-[265px] shrink-0 bg-white border border-[#E2D7C5] rounded-t-3xl lg:rounded-2xl p-5 space-y-5 shadow-2xl lg:shadow-xs">
                <div className="flex items-center justify-between lg:hidden pb-2 border-b border-[#E2D7C5]">
                  <span className="font-serif-heading text-base font-bold text-[#2A1D13]">Bộ lọc sản phẩm</span>
                  <button
                    type="button"
                    onClick={() => setFiltersVisible(false)}
                    className="px-3 py-1 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold cursor-pointer"
                  >
                    Xem {sortedProducts.length} SP
                  </button>
                </div>
              {/* Search */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc chất liệu..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#FAF8F4] text-xs text-[#2A1D13] placeholder-[#8C847B] pl-3.5 pr-9 py-2.5 rounded-xl border border-[#E2D7C5] focus:border-[#2C5E2E] focus:outline-hidden"
                />
                <button type="submit" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A4A3E] hover:text-[#2C5E2E] cursor-pointer">
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {activeFilterCount > 0 && (
                <button
                  onClick={handleResetFilters}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-full border border-[#2A1D13]/40 text-xs font-semibold text-[#2A1D13] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Xóa bộ lọc ({activeFilterCount})
                </button>
              )}

              {/* 1. Nhóm công năng */}
              <div className="border-t border-[#E2D7C5] pt-4">
                <button
                  onClick={() => setCatOpen(!catOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2A1D13] mb-2.5 cursor-pointer"
                >
                  <span>Nhóm công năng</span>
                  {catOpen ? <ChevronUp className="w-4 h-4 text-[#2A1D13]" /> : <ChevronDown className="w-4 h-4 text-[#2A1D13]" />}
                </button>
                {catOpen && (
                  <div className="space-y-1.5 text-xs">
                    <button
                      onClick={() => setSelectedCategory(undefined)}
                      className={`block w-full text-left py-1 transition-colors cursor-pointer ${
                        selectedCategory === undefined ? 'font-bold text-[#2C5E2E]' : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
                      }`}
                    >
                      Tất cả sản phẩm
                    </button>
                    {activeCategories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(selectedCategory === cat.id ? undefined : cat.id)}
                        className={`block w-full text-left py-1 transition-colors cursor-pointer ${
                          selectedCategory === cat.id ? 'font-bold text-[#2C5E2E]' : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Làng nghề xuất xứ */}
              <div className="border-t border-[#E2D7C5] pt-4">
                <button
                  onClick={() => setVillageOpen(!villageOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2A1D13] mb-2.5 cursor-pointer"
                >
                  <span>Làng nghề xuất xứ</span>
                  {villageOpen ? <ChevronUp className="w-4 h-4 text-[#2A1D13]" /> : <ChevronDown className="w-4 h-4 text-[#2A1D13]" />}
                </button>
                {villageOpen && (
                  <div className="space-y-2">
                    {CRAFT_VILLAGES.map((v) => (
                      <label key={v} className="flex items-center gap-2 text-xs text-[#5A4A3E] cursor-pointer hover:text-[#2A1D13]">
                        <input
                          type="checkbox"
                          checked={selectedVillages.includes(v)}
                          onChange={() => toggleItem(selectedVillages, setSelectedVillages, v)}
                          className="rounded accent-[#2C5E2E]"
                        />
                        <MapPin className="w-3 h-3 text-[#2A1D13]" />
                        <span>{v}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Nhu cầu sử dụng */}
              <div className="border-t border-[#E2D7C5] pt-4">
                <button
                  onClick={() => setNeedOpen(!needOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2A1D13] mb-2.5 cursor-pointer"
                >
                  <span>Nhu cầu</span>
                  {needOpen ? <ChevronUp className="w-4 h-4 text-[#2A1D13]" /> : <ChevronDown className="w-4 h-4 text-[#2A1D13]" />}
                </button>
                {needOpen && (
                  <div className="space-y-2">
                    {USAGE_NEEDS.map((n) => (
                      <label key={n} className="flex items-center gap-2 text-xs text-[#5A4A3E] cursor-pointer hover:text-[#2A1D13]">
                        <input
                          type="checkbox"
                          checked={selectedNeeds.includes(n)}
                          onChange={() => toggleItem(selectedNeeds, setSelectedNeeds, n)}
                          className="rounded accent-[#2C5E2E]"
                        />
                        <span>{n}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Khoảng giá */}
              <div className="border-t border-[#E2D7C5] pt-4">
                <button
                  onClick={() => setPriceOpen(!priceOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2A1D13] mb-2.5 cursor-pointer"
                >
                  <span>Khoảng giá</span>
                  {priceOpen ? <ChevronUp className="w-4 h-4 text-[#2A1D13]" /> : <ChevronDown className="w-4 h-4 text-[#2A1D13]" />}
                </button>
                {priceOpen && (
                  <div className="space-y-2">
                    {PRICE_RANGES.map((r) => (
                      <button
                        key={r.label}
                        onClick={() => {
                          setMinPrice(r.min);
                          setMaxPrice(r.max);
                          fetchFilteredProducts({ min_price: r.min, max_price: r.max });
                        }}
                        className={`block w-full text-left text-xs py-1 cursor-pointer transition-colors ${
                          minPrice === r.min && maxPrice === r.max
                            ? 'font-bold text-[#2C5E2E]'
                            : 'text-[#5A4A3E] hover:text-[#2C5E2E]'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="number"
                        placeholder="Từ"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="w-1/2 px-2.5 py-1.5 bg-[#FAF8F4] border border-[#E2D7C5] rounded-lg text-xs"
                      />
                      <span className="text-[#8C847B]">-</span>
                      <input
                        type="number"
                        placeholder="Đến"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-1/2 px-2.5 py-1.5 bg-[#FAF8F4] border border-[#E2D7C5] rounded-lg text-xs"
                      />
                    </div>
                    <button
                      onClick={() => fetchFilteredProducts()}
                      className="w-full py-2 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold hover:bg-[#224924] transition-colors cursor-pointer"
                    >
                      Áp dụng khoảng giá
                    </button>
                  </div>
                )}
              </div>
            </aside>
            </div>
          )}

          {/* Product Grid */}
          <main className="w-full flex-1 min-w-0 space-y-4">
            {/* Active Filter Chips */}
            {(activeFilterCount > 0 || search) && (
              <div className="flex flex-wrap items-center gap-2">
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2D7C5] text-xs font-medium text-[#2A1D13] hover:border-[#2C5E2E] cursor-pointer"
                  >
                    <span>Từ khóa: &ldquo;{search}&rdquo;</span>
                    <X className="w-3 h-3 text-[#5A4A3E]" />
                  </button>
                )}
                {selectedCatObj && (
                  <button
                    onClick={() => setSelectedCategory(undefined)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2C5E2E]/10 border border-[#2C5E2E]/25 text-xs font-semibold text-[#2C5E2E] hover:bg-[#2C5E2E]/15 cursor-pointer"
                  >
                    <span>{selectedCatObj.name}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {selectedVillages.map((v) => (
                  <button
                    key={v}
                    onClick={() => toggleItem(selectedVillages, setSelectedVillages, v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2D7C5] text-xs font-medium text-[#2A1D13] hover:border-[#2C5E2E] cursor-pointer"
                  >
                    <MapPin className="w-3 h-3 text-[#8C5A2B]" />
                    <span>{v}</span>
                    <X className="w-3 h-3 text-[#5A4A3E]" />
                  </button>
                ))}
                {selectedNeeds.map((n) => (
                  <button
                    key={n}
                    onClick={() => toggleItem(selectedNeeds, setSelectedNeeds, n)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2D7C5] text-xs font-medium text-[#2A1D13] hover:border-[#2C5E2E] cursor-pointer"
                  >
                    <span>{n}</span>
                    <X className="w-3 h-3 text-[#5A4A3E]" />
                  </button>
                ))}
                {(minPrice || maxPrice) && (
                  <button
                    onClick={() => {
                      setMinPrice('');
                      setMaxPrice('');
                      fetchFilteredProducts({ min_price: '', max_price: '' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2D7C5] text-xs font-medium text-[#2A1D13] hover:border-[#2C5E2E] cursor-pointer"
                  >
                    <span>
                      Giá: {minPrice ? `${Number(minPrice).toLocaleString('vi-VN')}đ` : '0đ'} –{' '}
                      {maxPrice ? `${Number(maxPrice).toLocaleString('vi-VN')}đ` : 'Trở lên'}
                    </span>
                    <X className="w-3 h-3 text-[#5A4A3E]" />
                  </button>
                )}
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-[#8C5A2B] hover:text-[#2C5E2E] underline px-1 cursor-pointer"
                >
                  Xóa tất cả
                </button>
              </div>
            )}

            {loading ? (
              <div className="w-full min-h-[260px] bg-white rounded-2xl border border-[#E2D7C5] py-14 px-4 flex items-center justify-center">
                <BambooLoader size="lg" label="Đang tìm sản phẩm phù hợp..." />
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="bg-white border border-dashed border-[#E2D7C5]/60 rounded-2xl p-12 text-center space-y-3">
                <p className="font-serif-heading text-lg font-semibold text-[#2A1D13]">
                  Không tìm thấy sản phẩm phù hợp
                </p>
                <p className="text-xs text-[#5A4A3E]">
                  Thử thay đổi bộ lọc hoặc quay lại tất cả sản phẩm Nếp Tre.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold cursor-pointer"
                >
                  Xem tất cả sản phẩm
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={onSelectProduct}
                    onQuickAddToCart={onQuickAddToCart}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
