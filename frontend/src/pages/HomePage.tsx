import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Flame,
  PackageCheck,
  MapPin,
  HeartHandshake,
  ExternalLink,
  MessageCircle,
  FileCheck2,
  X,
} from 'lucide-react';
import { Product, Category, api } from '../services/api';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  products: Product[];
  categories: Category[];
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
    <div className="bg-[#F6F1E7] text-[#2A1D13]">
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden border-b border-[#DFD3C3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="font-serif-heading text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#1F4A20] leading-[1.12] tracking-tight [text-wrap:balance]">
              Giữ nếp Việt <br />
              <span className="text-[#1F4A20]">trong từng sợi đan</span>
            </h1>

            <p className="text-sm sm:text-base text-[#5A4A3E] max-w-xl leading-relaxed [text-wrap:pretty]">
              Mỗi sản phẩm Nếp Tre được chuốt nan và đan tay tỉ mỉ bởi nghệ nhân làng nghề Thái Mỹ (Củ Chi, TP.HCM),
              xử lý nhiệt tự nhiên không hóa chất tẩy trắng — bền bỉ cho gia đình, quán cà phê và homestay.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onNavigateCatalog}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1F4A20] hover:bg-[#163617] text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
              >
                <span>Khám phá bộ sưu tập</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onOpenChat}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#2A1D13]/40 bg-white hover:bg-[#EDE5D8] text-[#2A1D13] text-sm font-semibold transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Tư vấn đặt hàng</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-[#DFD3C3] bg-[#EDE5D8] shadow-lg aspect-[4/3]">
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
      <section className="bg-[#EDE5D8]/60 border-y border-[#DFD3C3]">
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
            <div key={idx} className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white border border-[#DFD3C3] shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#1F4A20]/10 text-[#1F4A20] flex items-center justify-center shrink-0">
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
              4 Nhóm sản phẩm mây tre Nếp Tre
            </h2>
          </div>
          <button
            onClick={onNavigateCatalog}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F4A20] hover:underline cursor-pointer"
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
              className="group text-left rounded-2xl overflow-hidden bg-white border border-[#DFD3C3] hover:border-[#1F4A20]/50 hover-lift transition-all cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EDE5D8] relative">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#F6F1E7]/95 text-[#1F4A20] text-[11px] font-semibold border border-[#DFD3C3]">
                  {cat.badge}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif-heading text-base font-semibold text-[#2A1D13] group-hover:text-[#1F4A20] transition-colors [text-wrap:balance]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#5A4A3E] mt-1.5 leading-relaxed [text-wrap:pretty]">{cat.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2A1D13]">
                  <span>Khám phá nhóm này</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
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
            className="text-xs font-semibold text-[#1F4A20] hover:underline cursor-pointer"
          >
            Xem toàn bộ →
          </button>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DFD3C3]/60 bg-white p-10 text-center space-y-2">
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
      <section id="village-story" className="bg-[#EDE5D8] border-y border-[#DFD3C3] py-14">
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
              <div key={v.name} className="bg-white rounded-2xl p-5 border border-[#DFD3C3] space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F4A20]">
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
        <div className="rounded-3xl bg-[#1F4A20] text-[#F6F1E7] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#F6F1E7] text-xs font-semibold">
              <HeartHandshake className="w-3.5 h-3.5 text-[#F3D58D]" />
              <span>Quỹ Đồng Hành Nếp Tre</span>
            </div>
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-semibold [text-wrap:balance]">
              Nếp Tre trích 2% mỗi đơn giao thành công cho Quỹ Đồng Hành
            </h2>
            <p className="text-xs sm:text-sm text-[#F6F1E7]/95 leading-relaxed max-w-prose [text-wrap:pretty]">
              Mỗi sản phẩm tre nứa bạn chọn tại Nếp Tre đều mang theo một phần sẻ chia. Với mỗi đơn hàng giao thành công,
              Nếp Tre trích <strong>2% giá trị sản phẩm</strong> để chuyển tới{' '}
              <a
                href="http://nguoikhuyettathcm.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#F3D58D] underline hover:text-white inline-flex items-center gap-1"
              >
                Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh
                <ExternalLink className="w-3 h-3 inline" />
              </a>
              , góp phần chăm lo cho người khuyết tật và trẻ mồ côi có hoàn cảnh khó khăn trên địa bàn thành phố.
            </p>
            <p className="text-xs text-[#F6F1E7]/90 leading-relaxed max-w-prose [text-wrap:pretty]">
              Khoản này đã nằm sẵn trong giá bán, bạn không phải trả thêm đồng nào. Chúng tôi chỉ tính trên đơn đã giao thành công
              và hết thời hạn đổi trả, không tính phí vận chuyển. Sau mỗi lần chuyển khoản, Nếp Tre đăng biên lai và bảng tổng hợp để bạn tự kiểm chứng.
            </p>
            <button
              onClick={() => setShowFundProof(true)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#F3D58D] hover:text-white hover:underline cursor-pointer pt-1"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Xem biên lai &amp; bảng tổng hợp đối soát công khai</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-white/20 lg:pl-8 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#FCE8B2]">
              Bảng tổng hợp minh bạch
            </div>
            <div className="grid grid-cols-2 gap-4 py-3 border-y border-white/20">
              <div>
                <span className="text-xs text-[#F6F1E7]/90 block">Tổng số tiền đã trích</span>
                <span className="font-serif-heading text-lg font-bold text-white mt-0.5 block">
                  {totalExtractedVnd.toLocaleString('vi-VN')} đồng
                </span>
              </div>
              <div className="border-l border-white/20 pl-4">
                <span className="text-xs text-[#F6F1E7]/90 block">Đã chuyển</span>
                <span className="font-serif-heading text-lg font-bold text-[#FCE8B2] mt-0.5 block">
                  {totalTransferredVnd.toLocaleString('vi-VN')} đồng
                </span>
              </div>
            </div>
            <div className="text-xs text-[#F6F1E7]/90 flex items-center justify-between">
              <span>Cập nhật: {updatedDateStr}</span>
              <span>Định mức: 2% giá trị SP</span>
            </div>
          </div>
        </div>
      </section>

      {/* Modal Biên lai & Đối soát Quỹ Đồng Hành */}
      {showFundProof && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#F6F1E7] border border-[#DFD3C3] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DFD3C3] pb-3">
              <h3 className="font-serif-heading text-lg font-semibold text-[#2A1D13]">
                Đối soát Quỹ Đồng Hành Nếp Tre
              </h3>
              <button
                onClick={() => setShowFundProof(false)}
                className="p-1.5 rounded-full hover:bg-[#EDE5D8] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#5A4A3E]" />
              </button>
            </div>
            <p className="text-xs text-[#5A4A3E] leading-relaxed">
              Khoản trích <strong>2% giá trị sản phẩm</strong> (không tính phí vận chuyển) chỉ tính trên các đơn hàng
              đã giao thành công và hết thời hạn đổi trả. Biên lai chuyển khoản tới Hội Bảo trợ Người khuyết tật
              và Trẻ mồ côi TP. Hồ Chí Minh (đã che thông tin nhạy cảm) sẽ được đăng công khai tại đây sau mỗi kỳ chuyển.
            </p>
            <div className="rounded-2xl bg-white border border-[#DFD3C3] p-4 text-xs space-y-2">
              <div className="flex justify-between items-center gap-2">
                <span className="text-[#5A4A3E]">Đơn vị thụ hưởng:</span>
                <a
                  href="http://nguoikhuyettathcm.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1F4A20] hover:underline inline-flex items-center gap-1 text-right"
                >
                  <span>Hội Bảo trợ NKT &amp; TMC TP.HCM</span>
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3E]">Tổng số tiền đã trích:</span>
                <span className="font-semibold text-[#1F4A20]">{totalExtractedVnd.toLocaleString('vi-VN')} đồng</span>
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
              className="w-full py-2.5 rounded-full bg-[#1F4A20] text-white text-xs font-semibold cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
