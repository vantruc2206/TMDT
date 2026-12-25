import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Flame,
  PackageCheck,
  MapPin,
  HeartHandshake,
  ExternalLink,
  MessageCircle,
  FileCheck2,
  X,
  Sprout,
  Eye,
  Calendar,
} from 'lucide-react';
import { Product, Category, Article, api } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { BambooLoader } from '../components/BambooLoader';

interface HomePageProps {
  products: Product[];
  categories: Category[];
  isLoading?: boolean;
  onSelectProduct: (product: Product) => void;
  onQuickAddToCart: (product: Product) => void;
  onNavigateCatalog: () => void;
  onSelectCategory?: (categoryId: number) => void;
  onSelectArticle?: (article: Article) => void;
  onOpenChat?: () => void;
}

const CATEGORY_VISUALS: Record<string, { desc: string; badge: string; image: string }> = {
  'do-ban-an-bep': {
    desc: 'Khay trà, rổ rá, lồng bàn, hộp đựng thực phẩm từ tre xử lý nhiệt an toàn.',
    badge: 'Đạt chuẩn tiếp xúc thực phẩm',
    image: '/images/neptre/cat_ban_an.jpg',
  },
  'decor-gon-nhe': {
    desc: 'Đèn mây tre, giỏ đựng đồ, bình hoa thủ công cho không gian tối giản.',
    badge: 'Không gian sống xanh',
    image: '/images/neptre/cat_decor.jpg',
  },
  'qua-tang-xanh': {
    desc: 'Set quà tặng doanh nghiệp, khay bút, hộp quà tre khắc tên theo yêu cầu.',
    badge: 'Hỗ trợ xuất VAT',
    image: '/images/neptre/cat_qua_tang.jpg',
  },
  'phu-kien-thu-cong': {
    desc: 'Túi cói, lót ly đan tay, phụ kiện mang nét mộc mạc làng nghề Việt.',
    badge: 'Đan tay 100%',
    image: '/images/neptre/cat_phu_kien.jpg',
  },
};

export const HomePage: React.FC<HomePageProps> = ({
  products,
  categories,
  isLoading = false,
  onSelectProduct,
  onQuickAddToCart,
  onNavigateCatalog,
  onSelectCategory,
  onSelectArticle,
  onOpenChat,
}) => {
  const [showFundProof, setShowFundProof] = useState(false);
  const [articles, setArticles] = useState<Article[]>([]);
  const [fundStats, setFundStats] = useState({
    total_extracted_vnd: 0,
    total_transferred_vnd: 0,
    delivered_orders_count: 0,
    updated_at: '',
  });

  useEffect(() => {
    api.getCompanionFund().then(setFundStats).catch(() => { });
    api.getArticles(6).then(setArticles).catch(() => { });
  }, []);

  const featuredProducts = products.slice(0, 8);
  const displayCategories = categories.map((cat) => {
    const meta = CATEGORY_VISUALS[cat.slug] || {
      desc: 'Sản phẩm mây tre đan thủ công làng nghề Việt.',
      badge: 'Thủ công bản địa',
      image: '/images/neptre/cat_ban_an.jpg',
    };
    return { ...cat, ...meta };
  });
  const totalExtractedVnd = fundStats.total_extracted_vnd;
  const totalTransferredVnd = fundStats.total_transferred_vnd;
  const updatedDateStr = fundStats.updated_at
    ? new Date(fundStats.updated_at).toLocaleDateString('vi-VN')
    : new Date().toLocaleDateString('vi-VN');

  return (
    <div className="bg-[#FAF8F4] text-[#2A1D13]">
      {/* 1. MOBILE COMPACT HERO BANNER (App-like visual banner, products right below) */}
      <section className="md:hidden px-3 pt-3 pb-2">
        <div
          onClick={onNavigateCatalog}
          className="relative rounded-2xl overflow-hidden aspect-[16/9] bg-[#F2ECE1] border border-[#E2D7C5] shadow-md cursor-pointer group"
        >
          <img
            src="/images/neptre/hero_lang_nghe.jpg"
            alt="Nếp Tre thủ công làng nghề"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A110B]/90 via-[#1A110B]/35 to-transparent" />
          <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#2A1D13]/65 backdrop-blur-xs border border-white/15 text-[10px] text-[#F5E2AC] font-semibold">
            <Sprout className="w-3 h-3" />
            <span>Thủ công làng nghề Việt</span>
          </div>
          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
            <div>
              <h1 className="font-serif-heading text-lg font-bold leading-tight">
                Giữ nếp Việt trong từng sợi đan
              </h1>
              <p className="text-[11px] text-white/80 mt-0.5">
                Tre nứa xử lý nhiệt · Không hóa chất
              </p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#2C5E2E] text-white text-[11px] font-semibold shadow-md">
              Mua ngay <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </section>

      {/* 1B. DESKTOP HERO BANNER */}
      <section className="hidden md:block relative overflow-hidden border-b border-[#E2D7C5] bg-[#FAF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <h1 className="font-serif-heading text-4xl sm:text-5xl lg:text-[56px] font-semibold text-[#2A1D13] leading-[1.1] tracking-[-0.025em] [text-wrap:balance]">
              Giữ nếp Việt <br />
              <span className="italic text-[#2C5E2E]">trong từng sợi đan</span>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#524236] max-w-[60ch] leading-relaxed [text-wrap:pretty]">
              Mỗi sản phẩm Nếp Tre được chuốt nan và đan tay tỉ mỉ bởi nghệ nhân làng nghề Thái Mỹ (Củ Chi, TP.HCM),
              xử lý nhiệt tự nhiên không hóa chất tẩy trắng — bền bỉ cho gia đình, quán cà phê và homestay.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                onClick={onNavigateCatalog}
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#2C5E2E] hover:bg-[#224924] text-[#FAF8F4] text-sm font-semibold transition-all cursor-pointer shadow-craft hover:-translate-y-0.5"
              >
                <span>Khám phá bộ sưu tập</span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onOpenChat}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#D4C4AC] bg-white hover:bg-[#F2ECE1] hover:border-[#2C5E2E]/50 text-[#2A1D13] text-sm font-semibold transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0 text-[#2C5E2E]" />
                <span>Tư vấn đặt hàng</span>
              </button>
            </div>

            {/* Subtle editorial craft strip */}
            <div className="pt-4 border-t border-[#E2D7C5] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#524236]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2C5E2E]" />
                3 làng nghề đối tác
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7A4E2A]" />
                Sấy nhiệt không tẩy trắng
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2C5E2E]" />
                Trích 2% Quỹ Đồng Hành
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
            <div className="relative rounded-2xl overflow-hidden bg-[#F2ECE1] shadow-craft aspect-[4/3] group">
              <img
                src="/images/neptre/hero_lang_nghe.jpg"
                alt="Quy trình đan lát thủ công làng nghề Thái Mỹ"
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, rgba(22, 14, 9, 0.82) 0%, rgba(22, 14, 9, 0.20) 48%, rgba(22, 14, 9, 0) 100%)',
                }}
              />
              <div className="absolute top-4 right-4 bg-[#FAF8F4]/95 rounded-xl px-3.5 py-2 shadow-md">
                <p className="text-[10px] uppercase tracking-wider text-[#7A4E2A] font-bold">Xuất xứ minh bạch</p>
                <p className="text-xs font-bold text-[#2A1D13] mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#2C5E2E]" />
                  Thái Mỹ · Củ Chi
                </p>
              </div>
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#F5E2AC] font-semibold">
                  100% Thủ công bản địa
                </p>
                <p className="font-serif-heading text-xl font-medium mt-1 text-white drop-shadow-sm">
                  Từ bụi tre làng đến không gian sống hiện đại
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BAR (Swipeable horizontal strip on mobile, 4-col grid on desktop) */}
      <section className="md:bg-[#F2ECE1]/60 md:border-y border-[#E2D7C5]">
        <h2 className="sr-only">Cam kết chất lượng Nếp Tre</h2>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 md:py-6 flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-5 overflow-x-auto no-scrollbar">
          {[
            {
              icon: Flame,
              title: '100% Tre nứa xử lý nhiệt',
              desc: 'Sấy nhiệt tự nhiên chống ẩm mốc, không hóa chất tẩy trắng.',
            },
            {
              icon: PackageCheck,
              title: 'Đóng gói 3 lớp chống móp',
              desc: 'Giấy chống ẩm, giấy tổ ong, thùng carton — đổi mới 100% nếu gãy nan.',
            },
            {
              icon: MapPin,
              title: 'Minh bạch nguồn gốc làng nghề',
              desc: 'Ghi rõ xuất xứ Thái Mỹ, Hòa Thành, Bình Dương trên từng sản phẩm.',
            },
            {
              icon: HeartHandshake,
              title: 'Trích 2% cho Quỹ Đồng Hành',
              desc: 'Nếp Tre trích 2% doanh thu mỗi đơn hàng giao thành công cho Quỹ Đồng Hành.',
            },
          ].map((item, idx) => (
            <div key={idx} className="shrink-0 w-[190px] md:w-auto flex items-center md:items-start gap-2.5 md:gap-3.5 p-2.5 md:p-3.5 rounded-xl md:rounded-2xl bg-white border border-[#E2D7C5] shadow-xs">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-[#2C5E2E]/10 text-[#2C5E2E] flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4 md:w-5 md:h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[11px] md:text-xs font-bold text-[#2A1D13] leading-snug">{item.title}</h3>
                <p className="hidden md:block text-xs text-[#5A4A3E] mt-0.5 leading-relaxed [text-wrap:pretty]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. DANH MỤC 4 NHÓM SẢN PHẨM CỐT LÕI */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-8 pb-6 md:pt-16 md:pb-12 space-y-4 md:space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <h2 className="font-serif-heading text-xl sm:text-3xl font-semibold text-[#2A1D13] tracking-[-0.02em] [text-wrap:balance]">
            Nhóm sản phẩm cốt lõi
          </h2>
          <button
            onClick={onNavigateCatalog}
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C5E2E] hover:underline cursor-pointer"
          >
            <span>Xem tất cả sản phẩm</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {displayCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => (onSelectCategory ? onSelectCategory(cat.id) : onNavigateCatalog())}
              className="group relative text-left rounded-2xl overflow-hidden min-h-[140px] sm:min-h-[265px] hover-lift cursor-pointer flex flex-col justify-between p-3.5 sm:p-6"
            >
              {/* Full-bleed background image */}
              <img
                src={cat.image}
                alt={cat.name}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              {/* Natural editorial bottom-to-top warm gradient overlay */}
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  background:
                    'linear-gradient(to top, rgba(22, 14, 9, 0.90) 0%, rgba(22, 14, 9, 0.58) 52%, rgba(22, 14, 9, 0.18) 100%)',
                }}
              />

              {/* Top pill badge */}
              <div className="relative z-10">
                <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-[#1C120B]/70 backdrop-blur-sm border border-[#F5E2AC]/35 text-[10px] uppercase tracking-[0.12em] text-[#F5E2AC] font-semibold shadow-sm">
                  {cat.badge}
                </span>
              </div>

              {/* Bottom overlaid content */}
              <div className="relative z-10 space-y-1.5 sm:space-y-2 mt-auto">
                <h3 className="font-serif-heading text-sm sm:text-xl font-bold text-white leading-snug drop-shadow-sm [text-wrap:balance]">
                  {cat.name}
                </h3>
                <p className="hidden sm:block text-xs text-[#FAF8F4]/90 leading-relaxed line-clamp-2 [text-wrap:pretty]">
                  {cat.desc}
                </p>
                <div className="pt-1 sm:pt-2">
                  <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-[#F5E2AC] group-hover:text-white transition-colors">
                    <span>Khám phá</span>
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. SẢN PHẨM HIỆN CÓ TỪ DATABASE */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-10 sm:pt-6 sm:pb-16 space-y-5 sm:space-y-7">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif-heading text-xl sm:text-3xl font-semibold text-[#2A1D13] tracking-[-0.02em] [text-wrap:balance]">
            Sản phẩm mới lên kệ
          </h2>

          <button
            onClick={onNavigateCatalog}
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C5E2E] hover:underline cursor-pointer shrink-0"
          >
            <span>Xem toàn bộ</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {isLoading && featuredProducts.length === 0 ? (
          <div className="w-full min-h-[240px] rounded-2xl border border-[#E2D7C5] bg-white py-14 px-4 flex items-center justify-center">
            <BambooLoader size="lg" label="Đang ươm mầm sản phẩm thủ công..." />
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E2D7C5]/60 bg-white p-10 text-center space-y-2">
            <p className="font-serif-heading text-lg font-semibold text-[#2A1D13]">
              Chưa có sản phẩm nào được đăng tải
            </p>
            <p className="text-xs text-[#5A4A3E] max-w-md mx-auto">
              Hãy thêm sản phẩm mới trong trang Quản trị để hiển thị tại cửa hàng Nếp Tre.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={onSelectProduct}
                onQuickAddToCart={onQuickAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* 5. CÂU CHUYỆN LÀNG NGHỀ (Bố cục báo chí / Tạp chí từ Database) */}
      <section id="village-story" className="bg-[#F2ECE1] border-y border-[#E2D7C5] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-serif-heading text-2xl sm:text-3xl font-semibold text-[#2A1D13] leading-snug tracking-[-0.02em] [text-wrap:balance]">
                Câu chuyện làng nghề
              </h2>
              <p className="text-xs sm:text-sm text-[#524236] leading-relaxed [text-wrap:pretty]">
                Những câu chuyện đời, chuyện nghề từ các làng mây tre đan Việt Nam — nơi đôi bàn tay nghệ nhân bền bỉ giữ gìn hồn cốt thủ công qua nhiều thế hệ.
              </p>
            </div>
          </div>

          {articles.length > 0 ? (() => {
            const leadArticle = articles.find((a) => a.is_featured) || articles[0];
            const sideArticles = articles.filter((a) => a.id !== leadArticle.id).slice(0, 4);
            const formatArtDate = (iso: string) => {
              try {
                return new Date(iso).toLocaleDateString('vi-VN');
              } catch {
                return '';
              }
            };

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Lead Newspaper Story */}
                <button
                  type="button"
                  onClick={() => onSelectArticle?.(leadArticle)}
                  className="lg:col-span-7 group text-left bg-white rounded-2xl border border-[#E2D7C5] overflow-hidden hover-lift cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full bg-[#E8DFD0] overflow-hidden">
                    <img
                      src={leadArticle.image_url || '/images/neptre/hero_lang_nghe.jpg'}
                      alt={leadArticle.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(22, 14, 9, 0.72) 0%, rgba(22, 14, 9, 0.12) 48%, rgba(22, 14, 9, 0) 100%)',
                      }}
                    />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#1C120B]/75 backdrop-blur-sm border border-[#F5E2AC]/35 text-[11px] font-semibold text-[#F5E2AC]">
                      <MapPin className="w-3 h-3" />
                      {leadArticle.village}
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <h3 className="font-serif-heading text-lg sm:text-2xl font-bold text-[#2A1D13] group-hover:text-[#2C5E2E] transition-colors leading-snug [text-wrap:balance]">
                        {leadArticle.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#524236] leading-relaxed line-clamp-3 [text-wrap:pretty]">
                        {leadArticle.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E2D7C5]/80 flex items-center justify-between gap-3 text-xs text-[#6B5B4E] tabular-nums">
                      <div className="flex items-center gap-3.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#7A4E2A]" />
                          {formatArtDate(leadArticle.created_at)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-[#7A4E2A]" />
                          {leadArticle.views.toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#2C5E2E] group-hover:underline">
                        Đọc bài viết <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </button>

                {/* Side Editorial Feed */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  {sideArticles.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => onSelectArticle?.(art)}
                      className="group text-left bg-white rounded-2xl border border-[#E2D7C5] p-3.5 sm:p-4 hover-lift cursor-pointer flex gap-3.5 items-start flex-1"
                    >
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-[#F2ECE1] shrink-0">
                        <img
                          src={art.image_url || '/images/neptre/cat_decor.jpg'}
                          alt={art.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between h-full space-y-1.5">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2C5E2E]">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{art.village}</span>
                          </span>
                          <h3 className="font-serif-heading text-sm sm:text-base font-bold text-[#2A1D13] group-hover:text-[#2C5E2E] transition-colors line-clamp-2 leading-snug">
                            {art.title}
                          </h3>
                          <p className="text-xs text-[#524236] line-clamp-2 leading-relaxed">
                            {art.summary}
                          </p>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#6B5B4E] pt-1 tabular-nums">
                          <span>{formatArtDate(art.created_at)}</span>
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {art.views.toLocaleString('vi-VN')}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })() : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  name: 'Thái Mỹ · Củ Chi',
                  specialty: 'Đồ bàn ăn & rổ rá nan mịn',
                  note: 'Kỹ thuật chuốt nan đều tay, an toàn tiếp xúc thực phẩm.',
                },
                {
                  name: 'Hòa Thành · Tây Ninh',
                  specialty: 'Đèn mây tre & decor quán cà phê',
                  note: 'Tạo hình uyển chuyển, ánh sáng ấm áp cho không gian xanh.',
                },
                {
                  name: 'Thủ Dầu Một · Bình Dương',
                  specialty: 'Hộp quà tặng & văn phòng phẩm tre',
                  note: 'Gia công tinh xảo, hỗ trợ khắc tên & xuất hóa đơn VAT.',
                },
              ].map((v) => (
                <div
                  key={v.name}
                  className="bg-white rounded-2xl p-5 border border-[#E2D7C5] flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C5E2E]">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{v.name}</span>
                    </div>
                    <p className="font-serif-heading text-[15px] font-semibold text-[#2A1D13] leading-snug">
                      {v.specialty}
                    </p>
                  </div>
                  <p className="text-xs text-[#524236] leading-relaxed pt-2.5 border-t border-[#E2D7C5]/70 [text-wrap:pretty]">
                    {v.note}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. WIDGET QUỸ ĐỒNG HÀNH NẾP TRE */}
      <section id="companion-fund" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="rounded-2xl bg-[#FAF8F4] border border-[#E2D7C5] overflow-hidden">
          {/* 1. Edge-to-edge Banner (no extra inner frame) */}
          <div className="relative bg-white border-b border-[#E2D7C5]/70">
            <img
              src="https://nguoikhuyettathcm.org/uploads/1e22d5e1384f2fb7f5cb12d872314e0e/images/banner.jpg"
              alt="Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh"
              loading="lazy"
              decoding="async"
              className="w-full h-auto max-h-[220px] object-contain sm:object-cover mx-auto block"
            />
          </div>

          <div className="p-4 sm:p-10 space-y-6 sm:space-y-8">
            {/* 2. Intro + Single Green Accent Summary Block */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="font-serif-heading text-xl sm:text-3xl font-bold text-[#2A1D13] leading-snug tracking-[-0.02em] [text-wrap:balance]">
                  Gieo mầm hy vọng từ những sản phẩm thủ công mộc mạc
                </h2>
                <p className="text-sm text-[#524236] leading-relaxed max-w-prose [text-wrap:pretty]">
                  Với mỗi đơn hàng giao thành công, Nếp Tre trích <strong>2% giá trị sản phẩm</strong> (đã nằm sẵn trong giá bán, bạn không phải trả thêm) vào <strong>Quỹ Đồng Hành Nếp Tre</strong> để gửi tới{' '}
                  <a
                    href="http://nguoikhuyettathcm.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#2C5E2E] underline hover:text-[#1E4420] inline-flex items-center gap-1"
                  >
                    Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh
                    <ExternalLink className="w-3 h-3 inline" />
                  </a>
                  .
                </p>
                <div className="flex flex-wrap items-center gap-5 pt-1">
                  <button
                    onClick={() => setShowFundProof(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold hover:bg-[#234B25] transition-colors cursor-pointer"
                  >
                    <FileCheck2 className="w-4 h-4 text-[#F5E2AC]" />
                    <span>Xem biên lai &amp; đối soát công khai</span>
                  </button>
                  <a
                    href="http://nguoikhuyettathcm.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#524236] hover:text-[#2C5E2E]"
                  >
                    <span>Trang chính thức của Hội</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#2C5E2E] text-[#FAF8F4] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#F5E2AC]">
                    Bảng tổng hợp minh bạch
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold text-white">
                    Định mức 2%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 py-3.5 border-y border-white/20 tabular-nums">
                  <div>
                    <span className="text-xs text-[#FAF8F4]/90 block">Tổng đã trích</span>
                    <span className="font-serif-heading text-xl font-bold text-white mt-1 block">
                      {totalExtractedVnd.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                  <div className="border-l border-white/20 pl-4">
                    <span className="text-xs text-[#FAF8F4]/90 block">Đã chuyển</span>
                    <span className="font-serif-heading text-xl font-bold text-[#F5E2AC] mt-1 block">
                      {totalTransferredVnd.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>
                <div className="text-xs text-[#FAF8F4]/90 flex items-center justify-between tabular-nums">
                  <span>Cập nhật: {updatedDateStr}</span>
                  <span>Không tính phí vận chuyển</span>
                </div>
              </div>
            </div>

            {/* 3. Borderless 3-column Editorial Notes */}
            <div className="pt-7 border-t border-[#E2D7C5] grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x divide-[#E2D7C5]">
              <article className="md:pr-6 space-y-1.5">
                <h3 className="font-serif-heading text-base font-bold text-[#2A1D13]">
                  Từ đôi tay nghệ nhân đến nụ cười trẻ thơ
                </h3>
                <p className="text-xs text-[#524236] leading-relaxed">
                  Mỗi sản phẩm tre đan không chỉ tạo sinh kế cho làng nghề Việt mà còn góp 2% giá trị giúp các em nhỏ mồ côi có thêm sách vở, học bổng đến trường.
                </p>
              </article>

              <article className="md:px-6 space-y-1.5">
                <h3 className="font-serif-heading text-base font-bold text-[#2A1D13]">
                  Chỉ tính đơn thành công, không thu thêm phí
                </h3>
                <p className="text-xs text-[#524236] leading-relaxed">
                  Hệ thống chỉ ghi nhận quỹ trên đơn đã giao thành công và hết hạn đổi trả, loại trừ đơn hủy/hoàn. Biên lai chuyển khoản được công khai định kỳ.
                </p>
              </article>

              <article className="md:pl-6 space-y-1.5">
                <h3 className="font-serif-heading text-base font-bold text-[#2A1D13]">
                  Hội Bảo trợ NKT &amp; TMC TP. Hồ Chí Minh
                </h3>
                <p className="text-xs text-[#524236] leading-relaxed">
                  Tổ chức uy tín nhiều năm trong công tác trao xe lăn, hỗ trợ phẫu thuật, học bổng và đào tạo nghề cho người khuyết tật, trẻ mồ côi tại TP.HCM.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Modal Biên lai & Đối soát Quỹ Đồng Hành */}
      {showFundProof && (
        <div
          className="fixed inset-0 z-50 bg-[#1C140D]/55 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowFundProof(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF8F4] border border-[#E2D7C5] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-scale-in"
          >
            <div className="flex items-center justify-between border-b border-[#E2D7C5] pb-3">
              <h3 className="font-serif-heading text-lg font-semibold text-[#2A1D13]">
                Đối soát Quỹ Đồng Hành Nếp Tre
              </h3>
              <button
                onClick={() => setShowFundProof(false)}
                className="p-1.5 rounded-full hover:bg-[#F2ECE1] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#5A4A3E]" />
              </button>
            </div>
            <p className="text-xs text-[#5A4A3E] leading-relaxed">
              Khoản trích <strong>2% giá trị sản phẩm</strong> (không tính phí vận chuyển) chỉ tính trên các đơn hàng
              đã giao thành công và hết thời hạn đổi trả. Biên lai chuyển khoản tới Hội Bảo trợ Người khuyết tật
              và Trẻ mồ côi TP. Hồ Chí Minh (đã che thông tin nhạy cảm) sẽ được đăng công khai tại đây sau mỗi kỳ chuyển.
            </p>
            <div className="rounded-2xl bg-white border border-[#E2D7C5] p-4 text-xs space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-[#5A4A3E]">Đơn vị thụ hưởng:</span>
                <a
                  href="http://nguoikhuyettathcm.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#2C5E2E] hover:underline inline-flex items-center gap-1 text-right"
                >
                  <span>Hội Bảo trợ NKT &amp; TMC TP.HCM</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3E]">Tổng số tiền đã trích:</span>
                <span className="font-semibold text-[#2C5E2E]">{totalExtractedVnd.toLocaleString('vi-VN')} đồng</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3E]">Đã chuyển:</span>
                <span className="font-semibold text-[#2A1D13]">{totalTransferredVnd.toLocaleString('vi-VN')} đồng</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3E]">Cập nhật:</span>
                <span className="font-medium text-[#5A4A3E]">{updatedDateStr}</span>
              </div>
            </div>
            <button
              onClick={() => setShowFundProof(false)}
              className="w-full py-2.5 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
