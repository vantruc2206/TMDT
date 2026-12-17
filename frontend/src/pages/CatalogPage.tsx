import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, Search, RotateCcw, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { Product, Category, api } from '../services/api';
import { ProductCard } from '../components/ProductCard';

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

  const [filtersVisible, setFiltersVisible] = useState(true);
  const [sortBy, setSortBy] = useState('default');
  const [sortOpen, setSortOpen] = useState(false);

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

  useEffect(() => {
    api.getCategories().then((cats) => {
      if (cats && cats.length > 0) setActiveCategories(cats);
    }).catch(console.error);
  }, [categories]);

  const fetchFilteredProducts = async (overrideMin?: string, overrideMax?: string) => {
    setLoading(true);
    const minVal = overrideMin !== undefined ? overrideMin : minPrice;
    const maxVal = overrideMax !== undefined ? overrideMax : maxPrice;
    try {
      const data = await api.getProducts({
        category_id: selectedCategory,
        search: search || undefined,
        min_price: minVal ? Number(minVal) : undefined,
        max_price: maxVal ? Number(maxVal) : undefined,
      });
      setProducts(data || []);
    } catch (err) {
      console.error('Lỗi lấy danh sách sản phẩm:', err);
      setProducts([]);
    } finally {
      setLoading(false);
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
    fetchFilteredProducts('', '');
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
    <div className="min-h-screen bg-[#FAF8F5] text-[#2B2B2B]">
      {/* Top Toolbar */}
      <div className="sticky top-[106px] z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6DFD3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="font-serif-heading text-lg sm:text-xl font-semibold text-[#2B2B2B] truncate">
              {selectedCatObj ? selectedCatObj.name : search ? `Tìm kiếm: "${search}"` : 'Bộ sưu tập Nếp Tre'}
            </h1>
            <span className="text-xs font-medium text-[#5C5852] shrink-0">
              ({sortedProducts.length} sản phẩm)
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => setFiltersVisible(!filtersVisible)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#2D5A27] hover:text-[#23471E] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">
                {filtersVisible ? 'Ẩn bộ lọc' : 'Hiện bộ lọc'}
                {activeFilterCount > 0 && ` (${activeFilterCount})`}
              </span>
            </button>

            <div className="relative">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#2B2B2B] hover:text-[#2D5A27] cursor-pointer"
              >
                <span className="hidden sm:inline text-[#5C5852] font-normal">Sắp xếp:</span>
                <span>{currentSortLabel}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
              </button>

              {sortOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E6DFD3] rounded-2xl shadow-xl py-1.5 z-20">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setSortBy(opt.value);
                          setSortOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs transition-colors cursor-pointer ${
                          sortBy === opt.value
                            ? 'font-bold text-[#2D5A27] bg-[#FAF8F5]'
                            : 'text-[#5C5852] hover:bg-[#FAF8F5]'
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Sidebar Bộ lọc thông minh */}
          {filtersVisible && (
            <aside className="w-full lg:w-[260px] shrink-0 bg-white border border-[#E6DFD3] rounded-2xl p-5 space-y-5">
              {/* Search */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  placeholder="Tìm theo tên hoặc chất liệu..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#FAF8F5] text-xs text-[#2B2B2B] placeholder-[#8C847B] pl-3.5 pr-9 py-2.5 rounded-xl border border-[#E6DFD3] focus:border-[#2D5A27] focus:outline-hidden"
                />
                <button type="submit" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5C5852] hover:text-[#2D5A27] cursor-pointer">
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {activeFilterCount > 0 && (
                <button
                  onClick={handleResetFilters}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-full border border-[#8C6239]/40 text-xs font-semibold text-[#8C6239] hover:bg-[#F3EFE8] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Xóa bộ lọc ({activeFilterCount})
                </button>
              )}

              {/* 1. Nhóm công năng */}
              <div className="border-t border-[#E6DFD3] pt-4">
                <button
                  onClick={() => setCatOpen(!catOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2B2B2B] mb-2.5 cursor-pointer"
                >
                  <span>Nhóm công năng</span>
                  {catOpen ? <ChevronUp className="w-4 h-4 text-[#8C6239]" /> : <ChevronDown className="w-4 h-4 text-[#8C6239]" />}
                </button>
                {catOpen && (
                  <div className="space-y-1.5 text-xs">
                    <button
                      onClick={() => setSelectedCategory(undefined)}
                      className={`block w-full text-left py-1 transition-colors cursor-pointer ${
                        selectedCategory === undefined ? 'font-bold text-[#2D5A27]' : 'text-[#5C5852] hover:text-[#2D5A27]'
                      }`}
                    >
                      Tất cả sản phẩm
                    </button>
                    {activeCategories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(selectedCategory === cat.id ? undefined : cat.id)}
                        className={`block w-full text-left py-1 transition-colors cursor-pointer ${
                          selectedCategory === cat.id ? 'font-bold text-[#2D5A27]' : 'text-[#5C5852] hover:text-[#2D5A27]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Làng nghề xuất xứ */}
              <div className="border-t border-[#E6DFD3] pt-4">
                <button
                  onClick={() => setVillageOpen(!villageOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2B2B2B] mb-2.5 cursor-pointer"
                >
                  <span>Làng nghề xuất xứ</span>
                  {villageOpen ? <ChevronUp className="w-4 h-4 text-[#8C6239]" /> : <ChevronDown className="w-4 h-4 text-[#8C6239]" />}
                </button>
                {villageOpen && (
                  <div className="space-y-2">
                    {CRAFT_VILLAGES.map((v) => (
                      <label key={v} className="flex items-center gap-2 text-xs text-[#5C5852] cursor-pointer hover:text-[#2B2B2B]">
                        <input
                          type="checkbox"
                          checked={selectedVillages.includes(v)}
                          onChange={() => toggleItem(selectedVillages, setSelectedVillages, v)}
                          className="rounded accent-[#2D5A27]"
                        />
                        <MapPin className="w-3 h-3 text-[#8C6239]" />
                        <span>{v}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Nhu cầu sử dụng */}
              <div className="border-t border-[#E6DFD3] pt-4">
                <button
                  onClick={() => setNeedOpen(!needOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2B2B2B] mb-2.5 cursor-pointer"
                >
                  <span>Nhu cầu</span>
                  {needOpen ? <ChevronUp className="w-4 h-4 text-[#8C6239]" /> : <ChevronDown className="w-4 h-4 text-[#8C6239]" />}
                </button>
                {needOpen && (
                  <div className="space-y-2">
                    {USAGE_NEEDS.map((n) => (
                      <label key={n} className="flex items-center gap-2 text-xs text-[#5C5852] cursor-pointer hover:text-[#2B2B2B]">
                        <input
                          type="checkbox"
                          checked={selectedNeeds.includes(n)}
                          onChange={() => toggleItem(selectedNeeds, setSelectedNeeds, n)}
                          className="rounded accent-[#2D5A27]"
                        />
                        <span>{n}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Khoảng giá */}
              <div className="border-t border-[#E6DFD3] pt-4">
                <button
                  onClick={() => setPriceOpen(!priceOpen)}
                  className="w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2B2B2B] mb-2.5 cursor-pointer"
                >
                  <span>Khoảng giá</span>
                  {priceOpen ? <ChevronUp className="w-4 h-4 text-[#8C6239]" /> : <ChevronDown className="w-4 h-4 text-[#8C6239]" />}
                </button>
                {priceOpen && (
                  <div className="space-y-2">
                    {PRICE_RANGES.map((r) => (
                      <button
                        key={r.label}
                        onClick={() => {
                          setMinPrice(r.min);
                          setMaxPrice(r.max);
                          fetchFilteredProducts(r.min, r.max);
                        }}
                        className={`block w-full text-left text-xs py-1 cursor-pointer transition-colors ${
                          minPrice === r.min && maxPrice === r.max
                            ? 'font-bold text-[#2D5A27]'
                            : 'text-[#5C5852] hover:text-[#2D5A27]'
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
                        className="w-1/2 px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E6DFD3] rounded-lg text-xs"
                      />
                      <span className="text-[#8C847B]">-</span>
                      <input
                        type="number"
                        placeholder="Đến"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-1/2 px-2.5 py-1.5 bg-[#FAF8F5] border border-[#E6DFD3] rounded-lg text-xs"
                      />
                    </div>
                    <button
                      onClick={() => fetchFilteredProducts()}
                      className="w-full py-2 rounded-full bg-[#2D5A27] text-white text-xs font-semibold hover:bg-[#23471E] transition-colors cursor-pointer"
                    >
                      Áp dụng khoảng giá
                    </button>
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* Product Grid */}
          <main className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white rounded-2xl border border-[#E6DFD3] p-4 animate-pulse space-y-3">
                    <div className="aspect-square bg-[#F3EFE8] rounded-xl" />
                    <div className="h-4 bg-[#F3EFE8] rounded w-3/4" />
                    <div className="h-4 bg-[#F3EFE8] rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="bg-white border border-dashed border-[#C89D54]/60 rounded-2xl p-12 text-center space-y-3">
                <p className="font-serif-heading text-lg font-semibold text-[#2B2B2B]">
                  Không tìm thấy sản phẩm phù hợp
                </p>
                <p className="text-xs text-[#5C5852]">
                  Thử thay đổi bộ lọc hoặc quay lại tất cả sản phẩm Nếp Tre.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-full bg-[#2D5A27] text-white text-xs font-semibold cursor-pointer"
                >
                  Xem tất cả sản phẩm
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
