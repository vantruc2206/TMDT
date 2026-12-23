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
  Newspaper,
} from 'lucide-react';
import { Product, Category, api } from '../services/api';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  products: Product[];
  categories: Category[];
  isLoading?: boolean;
  onSelectProduct: (product: Product) => void;
  onQuickAddToCart: (product: Product) => void;
  onNavigateCatalog: () => void;
  onSelectCategory?: (categoryId: number) => void;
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
  onOpenChat,
}) => {
  const [showFundProof, setShowFundProof] = useState(false);
  const [fundStats, setFundStats] = useState({
    total_extracted_vnd: 0,
    total_transferred_vnd: 0,
    delivered_orders_count: 0,
    updated_at: '',
  });

  useEffect(() => {
    api.getCompanionFund().then(setFundStats).catch(() => { });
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
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden border-b border-[#E2D7C5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-serif-heading text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#2C5E2E] leading-[1.12] tracking-tight [text-wrap:balance]">
              Giữ nếp Việt <br />
              <span className="text-[#2C5E2E]">trong từng sợi đan</span>
            </h1>

            <p className="text-sm sm:text-base text-[#5A4A3E] max-w-xl leading-relaxed [text-wrap:pretty]">
              Mỗi sản phẩm Nếp Tre được chuốt nan và đan tay tỉ mỉ bởi nghệ nhân làng nghề Thái Mỹ (Củ Chi, TP.HCM),
              xử lý nhiệt tự nhiên không hóa chất tẩy trắng — bền bỉ cho gia đình, quán cà phê và homestay.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onNavigateCatalog}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#2C5E2E] hover:bg-[#224924] text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
              >
                <span>Khám phá bộ sưu tập</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenChat}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#2A1D13]/40 bg-white hover:bg-[#F2ECE1] text-[#2A1D13] text-sm font-semibold transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tư vấn đặt hàng</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#E2D7C5] bg-[#F2ECE1] shadow-lg aspect-[4/3]">
              <img
                src="/images/neptre/hero_lang_nghe.jpg"
                alt="Quy trình đan lát thủ công làng nghề Thái Mỹ"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-[#2A1D13]/85 backdrop-blur-xs rounded-2xl px-4 py-3 text-white">
                <p className="text-xs uppercase tracking-widest text-[#F5E2AC] font-semibold">
                  100% Thủ công bản địa
                </p>
                <p className="font-serif-heading text-lg font-medium mt-0.5 text-white">
                  Từ bụi tre làng đến không gian sống hiện đại
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BAR (4 CỘT) */}
      <section className="bg-[#F2ECE1]/60 border-y border-[#E2D7C5]">
        <h2 className="sr-only">Cam kết chất lượng Nếp Tre</h2>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
            <div key={idx} className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-[#E2D7C5] shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#2C5E2E]/10 text-[#2C5E2E] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-[#2A1D13] [text-wrap:balance]">{item.title}</h3>
                <p className="text-xs text-[#5A4A3E] mt-0.5 leading-relaxed [text-wrap:pretty]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. DANH MỤC 4 NHÓM SẢN PHẨM CỐT LÕI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-semibold text-[#2A1D13] [text-wrap:balance]">
              Nhóm sản phẩm
            </h2>
          </div>
          <button
            onClick={onNavigateCatalog}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C5E2E] hover:underline cursor-pointer"
          >
            <span>Xem tất cả sản phẩm</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => (onSelectCategory ? onSelectCategory(cat.id) : onNavigateCatalog())}
              className="group relative text-left rounded-2xl overflow-hidden min-h-[230px] shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between p-6 border border-[#E2D7C5]/40"
            >
              {/* Full-bleed background image */}
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* Warm dark gradient overlay for crisp readability */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#1C140D]/90 via-[#1C140D]/65 to-[#1C140D]/30 group-hover:from-[#1C140D]/95 transition-colors" />

              {/* Overlaid content */}
              <div className="relative z-10 space-y-2">
                <span className="block text-[11px] uppercase tracking-[0.14em] text-[#F3D58D] font-semibold">
                  {cat.badge}
                </span>
                <h3 className="font-serif-heading text-lg sm:text-xl font-bold text-white leading-snug [text-wrap:balance]">
                  {cat.name}
                </h3>
                <p className="text-xs text-white/80 leading-relaxed line-clamp-2 [text-wrap:pretty]">
                  {cat.desc}
                </p>
              </div>

              <div className="relative z-10 pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white border-b border-white/70 pb-0.5 group-hover:border-[#F3D58D] group-hover:text-[#F3D58D] transition-colors">
                  <span>Khám phá ngay</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. SẢN PHẨM HIỆN CÓ TỪ DATABASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-semibold text-[#2A1D13] [text-wrap:balance]">
              Sản phẩm mới lên kệ
            </h2>
          </div>
          <button
            onClick={onNavigateCatalog}
            className="text-xs font-semibold text-[#2C5E2E] hover:underline cursor-pointer"
          >
            Xem toàn bộ →
          </button>
        </div>

        {isLoading && featuredProducts.length === 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="rounded-2xl border border-[#E2D7C5] bg-white p-4 space-y-3 animate-pulse">
                <div className="aspect-[4/3] rounded-xl bg-[#F2ECE1]" />
                <div className="h-4 bg-[#F2ECE1] rounded w-3/4" />
                <div className="h-4 bg-[#F2ECE1] rounded w-1/2" />
              </div>
            ))}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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

      {/* 5. CÂU CHUYỆN LÀNG NGHỀ */}
      <section id="village-story" className="bg-[#F2ECE1] border-y border-[#E2D7C5] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-semibold text-[#2A1D13] [text-wrap:balance]">
              Minh bạch từ xưởng đan đến tay người dùng
            </h2>
            <p className="text-xs sm:text-sm text-[#5A4A3E] leading-relaxed [text-wrap:pretty]">
              Nếp Tre hợp tác trực tiếp với các hộ nghệ nhân tại Thái Mỹ (Củ Chi), Hòa Thành (Tây Ninh)
              và Bình Dương. Tre được thu hoạch đúng vụ, phơi sấy và xử lý nhiệt tự nhiên để giữ màu vàng rơm
              ấm áp và độ bền lâu dài.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: 'Thái Mỹ · Củ Chi', specialty: 'Đồ bàn ăn & rổ rá nan mịn' },
              { name: 'Hòa Thành · Tây Ninh', specialty: 'Đèn mây tre & decor quán cà phê' },
              { name: 'Thủ Dầu Một · Bình Dương', specialty: 'Hộp quà tặng & văn phòng phẩm tre' },
            ].map((v) => (
              <div key={v.name} className="bg-white rounded-2xl p-5 border border-[#E2D7C5] space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C5E2E]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{v.name}</span>
                </div>
                <p className="text-xs text-[#5A4A3E] leading-relaxed [text-wrap:pretty]">{v.specialty}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WIDGET QUỸ ĐỒNG HÀNH NẾP TRE */}
      <section id="companion-fund" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-3xl bg-[#FAF8F4] border border-[#E2D7C5] overflow-hidden">
          {/* 1. Edge-to-edge Banner (no extra inner frame) */}
          <div className="relative bg-white border-b border-[#E2D7C5]/70">
            <img
              src="https://nguoikhuyettathcm.org/uploads/1e22d5e1384f2fb7f5cb12d872314e0e/images/banner.jpg"
              alt="Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh"
              className="w-full h-auto max-h-[220px] object-contain sm:object-cover mx-auto block"
            />
          </div>

          <div className="p-6 sm:p-10 space-y-8">
            {/* 2. Intro + Single Green Accent Summary Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2C5E2E]">
                  <HeartHandshake className="w-4 h-4" />
                  <span>Quỹ Đồng Hành Nếp Tre · Trích 2% mỗi đơn thành công</span>
                </div>
                <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[#2A1D13] leading-snug [text-wrap:balance]">
                  Gieo mầm hy vọng từ những sản phẩm thủ công mộc mạc
                </h2>
                <p className="text-sm text-[#5A4A3E] leading-relaxed max-w-prose [text-wrap:pretty]">
                  Với mỗi đơn hàng giao thành công, Nếp Tre trích <strong>2% giá trị sản phẩm</strong> (đã nằm sẵn trong giá bán, bạn không phải trả thêm) để gửi tới{' '}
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
                    <FileCheck2 className="w-4 h-4 text-[#F3D58D]" />
                    <span>Xem biên lai &amp; đối soát công khai</span>
                  </button>
                  <a
                    href="http://nguoikhuyettathcm.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A4A3E] hover:text-[#2C5E2E]"
                  >
                    <span>Trang chính thức của Hội</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#2C5E2E] text-[#FAF8F4] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#F3D58D]">
                    Bảng tổng hợp minh bạch
                  </span>
                  <span className="text-[11px] text-white/80">Định mức 2%</span>
                </div>
                <div className="grid grid-cols-2 gap-4 py-3.5 border-y border-white/20">
                  <div>
                    <span className="text-xs text-[#FAF8F4]/85 block">Tổng đã trích</span>
                    <span className="font-serif-heading text-xl font-bold text-white mt-1 block">
                      {totalExtractedVnd.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                  <div className="border-l border-white/20 pl-4">
                    <span className="text-xs text-[#FAF8F4]/85 block">Đã chuyển</span>
                    <span className="font-serif-heading text-xl font-bold text-[#F3D58D] mt-1 block">
                      {totalTransferredVnd.toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                </div>
                <div className="text-xs text-[#FAF8F4]/85 flex items-center justify-between">
                  <span>Cập nhật: {updatedDateStr}</span>
                  <span>Không tính phí vận chuyển</span>
                </div>
              </div>
            </div>

            {/* 3. Borderless 3-column Editorial Notes */}
            <div className="pt-7 border-t border-[#E2D7C5] grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x divide-[#E2D7C5]">
              <article className="md:pr-6 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#2C5E2E]">
                  01 · Giá trị kép
                </div>
                <h3 className="font-serif-heading text-base font-bold text-[#2A1D13]">
                  Từ đôi tay nghệ nhân đến nụ cười trẻ thơ
                </h3>
                <p className="text-xs text-[#5A4A3E] leading-relaxed">
                  Mỗi sản phẩm tre đan không chỉ tạo sinh kế cho làng nghề Việt mà còn góp 2% giá trị giúp các em nhỏ mồ côi có thêm sách vở, học bổng đến trường.
                </p>
              </article>

              <article className="md:px-6 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C6239]">
                  02 · Minh bạch từng đồng
                </div>
                <h3 className="font-serif-heading text-base font-bold text-[#2A1D13]">
                  Chỉ tính đơn thành công, không thu thêm phí
                </h3>
                <p className="text-xs text-[#5A4A3E] leading-relaxed">
                  Hệ thống chỉ ghi nhận quỹ trên đơn đã giao thành công và hết hạn đổi trả, loại trừ đơn hủy/hoàn. Biên lai chuyển khoản được công khai định kỳ.
                </p>
              </article>

              <article className="md:pl-6 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#2C5E2E]">
                  03 · Đơn vị thụ hưởng
                </div>
                <h3 className="font-serif-heading text-base font-bold text-[#2A1D13]">
                  Hội Bảo trợ NKT &amp; TMC TP. Hồ Chí Minh
                </h3>
                <p className="text-xs text-[#5A4A3E] leading-relaxed">
                  Tổ chức uy tín nhiều năm trong công tác trao xe lăn, hỗ trợ phẫu thuật, học bổng và đào tạo nghề cho người khuyết tật, trẻ mồ côi tại TP.HCM.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* Modal Biên lai & Đối soát Quỹ Đồng Hành */}
      {showFundProof && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#FAF8F4] border border-[#E2D7C5] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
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
