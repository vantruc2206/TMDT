import React, { useState, useEffect } from 'react';
import {
  Star,
  ShoppingBag,
  ArrowLeft,
  Check,
  ShieldCheck,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  BadgeCheck,
  MapPin,
  Ruler,
  PackageCheck,
  MessageCircle,
  FileText,
  Sparkles,
} from 'lucide-react';
import { Product, ProductVariant, RatingSummary, api } from '../services/api';
import { BambooLoader } from '../components/BambooLoader';

interface ProductDetailPageProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (
    sku: string,
    quantity: number,
    meta?: { product_name?: string; price?: number; image_url?: string; max_stock?: number },
    openCheckout?: boolean
  ) => void;
  onOpenChat?: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onBack,
  onAddToCart,
  onOpenChat,
}) => {
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [variantOptions, setVariantOptions] = useState<Record<string, string[]>>({});
  const [selectedAttributes, setSelectedAttributes] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState<number>(1);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [zoomModalOpen, setZoomModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'reviews' | 'care' | 'policy'>('reviews');

  // Reviews state — backed by real API
  const [ratingSummary, setRatingSummary] = useState<RatingSummary>({
    avg_rating: Number(product.avg_rating) || 0,
    review_count: product.review_count || 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    reviews: [],
  });
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState('');
  const [myRating, setMyRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setReviewsLoading(true);
    api
      .getProductReviews(product.id)
      .then((data) => {
        setRatingSummary(data);
        setReviewsError('');
      })
      .catch(() => setReviewsError('Không thể tải đánh giá.'))
      .finally(() => setReviewsLoading(false));

    if (api.getToken()) {
      api
        .getCurrentUser()
        .then((u) => {
          if (u && u.full_name) setAuthorName(u.full_name);
        })
        .catch(() => {});
    }
  }, [product.id]);

  const handleSubmitReview = async () => {
    if (!api.getToken()) {
      setReviewError('Vui lòng đăng nhập để viết đánh giá cho sản phẩm.');
      return;
    }
    if (!authorName.trim()) {
      setReviewError('Vui lòng nhập tên của bạn.');
      return;
    }
    if (!reviewContent.trim() || reviewContent.trim().length < 10) {
      setReviewError('Nội dung đánh giá cần ít nhất 10 ký tự.');
      return;
    }
    setReviewError('');
    setReviewSubmitting(true);
    try {
      const saved = await api.submitReview(product.id, {
        author_name: authorName.trim(),
        rating: myRating,
        title: reviewTitle.trim() || undefined,
        content: reviewContent.trim(),
      });
      setRatingSummary((prev) => ({
        ...prev,
        review_count: prev.review_count + 1,
        avg_rating: parseFloat(
          ((prev.avg_rating * prev.review_count + myRating) / (prev.review_count + 1)).toFixed(2)
        ),
        reviews: [saved, ...prev.reviews],
      }));
      setReviewTitle('');
      setReviewContent('');
      setMyRating(5);
      setReviewSubmitted(true);
      setTimeout(() => setReviewSubmitted(false), 4000);
    } catch (e: any) {
      setReviewError(e.message || 'Gửi đánh giá thất bại. Vui lòng thử lại.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const { avg_rating: avgRating, review_count: totalReviews, reviews } = ratingSummary;

  useEffect(() => {
    const imageList: string[] = [];
    if (product.images && product.images.length > 0) {
      product.images.forEach((img) => {
        if (img.image_url && !imageList.includes(img.image_url)) {
          imageList.push(img.image_url);
        }
      });
    }
    if (product.variants) {
      product.variants.forEach((v) => {
        if (v.image_url && !imageList.includes(v.image_url)) {
          imageList.push(v.image_url);
        }
      });
    }

    const primaryImg =
      product.images?.find((img) => img.is_primary)?.image_url ||
      imageList[0] ||
      '/images/neptre/cat_ban_an.jpg';

    if (!imageList.includes(primaryImg)) {
      imageList.unshift(primaryImg);
    }

    setGalleryImages(imageList);
    setSelectedImage(primaryImg);

    const activeVariants = (product.variants || []).filter((v: any) => v.is_active !== false);
    const varsToUse = activeVariants.length > 0 ? activeVariants : (product.variants || []);

    if (varsToUse.length > 0) {
      const firstVar = varsToUse[0];
      setSelectedVariant(firstVar);
      if (firstVar.attributes) {
        const normalizedAttrs: Record<string, string> = {};
        Object.entries(firstVar.attributes).forEach(([k, v]) => {
          const strVal = String(v);
          const firstItem = strVal.split(/[,;/]+/)[0]?.trim() || strVal;
          normalizedAttrs[k.toLowerCase()] = firstItem;
        });
        setSelectedAttributes(normalizedAttrs);
      }
    }

    api
      .getProductVariantOptions(product.id)
      .then((options) => {
        const normalizedOpts: Record<string, string[]> = {};
        Object.entries(options).forEach(([k, v]) => {
          const splitSet = new Set<string>();
          (v || []).forEach((item) => {
            const parts = String(item)
              .split(/[,;/]+/)
              .map((s) => s.trim())
              .filter(Boolean);
            parts.forEach((p) => splitSet.add(p));
          });
          normalizedOpts[k.toLowerCase()] = Array.from(splitSet);
        });
        setVariantOptions(normalizedOpts);
      })
      .catch(console.error);
  }, [product]);

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = galleryImages.indexOf(selectedImage);
    const newIndex = currentIndex <= 0 ? galleryImages.length - 1 : currentIndex - 1;
    setSelectedImage(galleryImages[newIndex]);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = galleryImages.indexOf(selectedImage);
    const newIndex = currentIndex >= galleryImages.length - 1 ? 0 : currentIndex + 1;
    setSelectedImage(galleryImages[newIndex]);
  };

  const handleSelectAttribute = (key: string, value: string) => {
    const targetKey = key.toLowerCase();
    const updated = { ...selectedAttributes, [targetKey]: value };
    setSelectedAttributes(updated);

    const activeVariants = (product.variants || []).filter((v: any) => v.is_active !== false);
    const varsToUse = activeVariants.length > 0 ? activeVariants : (product.variants || []);

    if (varsToUse.length > 0) {
      if (varsToUse.length === 1) {
        setSelectedVariant(varsToUse[0]);
        if (varsToUse[0].image_url) setSelectedImage(varsToUse[0].image_url);
        return;
      }

      const getTokens = (v: any) => {
        const vTokens: Record<string, string[]> = {};
        Object.entries(v.attributes || {}).forEach(([vk, vv]) => {
          vTokens[vk.toLowerCase()] = String(vv)
            .split(/[,;/]+/)
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean);
        });
        return vTokens;
      };

      const matched =
        varsToUse.find((v) => {
          if (!v.attributes) return false;
          const vTokens = getTokens(v);
          return Object.entries(updated).every(([k, val]) => {
            const expectedVal = val.trim().toLowerCase();
            const tokens = vTokens[k];
            return !tokens || tokens.includes(expectedVal);
          });
        }) ||
        varsToUse.find((v) => {
          if (!v.attributes) return false;
          const vTokens = getTokens(v);
          const tokens = vTokens[targetKey];
          return tokens && tokens.includes(value.trim().toLowerCase());
        });

      const finalVariant = matched || varsToUse[0];
      setSelectedVariant(finalVariant);
      if (finalVariant?.image_url) setSelectedImage(finalVariant.image_url);
      setQuantity(1);
    }
  };

  const activeVariantsList = (product.variants || []).filter((v: any) => v.is_active !== false);
  const maxStock = selectedVariant?.stock_quantity;
  const isOutOfStock = maxStock !== undefined && maxStock <= 0;

  const handleAddToCartSubmit = (openCheckout = false) => {
    if (isOutOfStock) return;
    const targetVariant = selectedVariant || activeVariantsList[0] || product.variants?.[0];
    const skuToUse =
      targetVariant?.sku || (product.slug ? product.slug.toUpperCase() : `PROD-${product.id}`);
    onAddToCart(
      skuToUse,
      quantity,
      {
        product_name: product.name,
        price: targetVariant ? targetVariant.price : product.base_price,
        image_url: targetVariant?.image_url || galleryImages[0],
        max_stock: maxStock,
      },
      openCheckout
    );
    if (!openCheckout) {
      setAddedSuccess(true);
      setTimeout(() => setAddedSuccess(false), 3000);
    }
  };

  const currentPrice = selectedVariant ? selectedVariant.price : product.base_price;
  const formattedPrice = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(currentPrice);

  const activeImageIndex = galleryImages.indexOf(selectedImage);
  const vAttrs = selectedVariant?.attributes || {};

  const normAttrKey = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .replace(/[^a-z0-9]/g, '');

  const getAttrValue = (candidates: string[]): string => {
    const targets = candidates.map(normAttrKey);
    for (const [k, v] of Object.entries(vAttrs)) {
      if (targets.includes(normAttrKey(k)) && v !== undefined && String(v).trim()) {
        return String(v).trim();
      }
    }
    return '';
  };

  const formatAttrLabel = (rawKey: string): string => {
    const nk = normAttrKey(rawKey);
    const labelMap: Record<string, string> = {
      kichthuoc: 'Kích thước',
      chatlieu: 'Chất liệu',
      trongluong: 'Trọng lượng',
      langnghe: 'Làng nghề',
      soluong: 'Số lượng',
      mausac: 'Màu sắc',
      kieudan: 'Kiểu đan',
      quycach: 'Quy cách',
      phanloai: 'Phân loại',
      xuatxu: 'Xuất xứ',
      thuonghieu: 'Thương hiệu',
    };
    return labelMap[nk] || rawKey.replace(/[-_]+/g, ' ').trim();
  };

  const dimensions = getAttrValue(['kichthuoc', 'kich_thuoc', 'kich-thuoc', 'size']);
  const material = getAttrValue(['chatlieu', 'chat_lieu', 'chat-lieu', 'material']);
  const weight = getAttrValue(['trongluong', 'trong_luong', 'trong-luong', 'weight']);
  const village = getAttrValue(['langnghe', 'lang_nghe', 'lang-nghe', 'xuatxu', 'brand_name']);
  const cleanDescription =
    product.description && product.description.trim() !== 'Mô tả sản phẩm'
      ? product.description.trim()
      : '';
  const hasRealSpecs = Boolean(dimensions || material || weight);

  return (
    <div className="bg-[#FAF8F4] text-[#2A1D13] min-h-screen pb-36 md:pb-12">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-10">
        {/* Breadcrumb & Back button */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E2D7C5] text-xs font-semibold text-[#5A4A3E] hover:text-[#2C5E2E] hover:border-[#2C5E2E]/40 transition-all cursor-pointer shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại bộ sưu tập</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#7A6A5C] truncate max-w-md">
            <span>Bộ sưu tập</span>
            {product.category?.name && (
              <>
                <span>/</span>
                <span className="text-[#5A4A3E] font-medium">{product.category.name}</span>
              </>
            )}
            <span>/</span>
            <span className="text-[#2A1D13] font-semibold truncate">{product.name}</span>
          </div>
        </div>

        {/* Main 2-column PDP */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* CỘT TRÁI: Thư viện hình ảnh + Quy cách đóng gói 3 lớp */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-col-reverse sm:flex-row gap-3">
              {/* Thumbnails */}
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:w-20 shrink-0">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 bg-[#F2ECE1] ${
                      selectedImage === img
                        ? 'border-[#2C5E2E] shadow-sm'
                        : 'border-[#E2D7C5] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>

              {/* Main Image */}
              <div className="flex-1 relative aspect-square rounded-3xl overflow-hidden border border-[#E2D7C5] bg-[#F2ECE1] group">
                <img
                  src={selectedImage}
                  alt={product.name}
                  onClick={() => setZoomModalOpen(true)}
                  className="w-full h-full object-cover cursor-zoom-in"
                />
                {galleryImages.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-[#2A1D13] shadow-md hover:bg-white cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-[#2A1D13] shadow-md hover:bg-white cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  onClick={() => setZoomModalOpen(true)}
                  className="absolute bottom-3 right-3 p-2 rounded-full bg-white/90 text-[#2A1D13] shadow-md hover:bg-white cursor-pointer"
                  title="Phóng to ảnh"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#2A1D13]/80 text-white text-xs font-medium">
                  {activeImageIndex + 1} / {galleryImages.length}
                </div>
              </div>
            </div>

            {/* Minh họa quy cách đóng gói 3 lớp */}
            <div className="rounded-2xl bg-white border border-[#E2D7C5] p-4 sm:p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2C5E2E]">
                  <PackageCheck className="w-4 h-4" />
                  <span>Quy cách đóng gói 3 lớp chống móp méo</span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7A4E2A] bg-[#F2ECE1] px-2.5 py-0.5 rounded-full">
                  Đổi mới 100%
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E2D7C5] pt-3 border-t border-[#E2D7C5]/80 text-xs">
                {[
                  { step: '1', title: 'Giấy chống ẩm', desc: 'Bảo vệ sợi đan & vân tre tự nhiên' },
                  { step: '2', title: 'Giấy tổ ong', desc: 'Giảm chấn va đập khi vận chuyển' },
                  { step: '3', title: 'Carton 5 lớp', desc: 'Thùng chịu lực, chống móp góc' },
                ].map((layer, idx) => (
                  <div
                    key={layer.step}
                    className={`flex items-start gap-2.5 py-2.5 sm:py-0 ${idx > 0 ? 'sm:pl-3.5' : ''} ${idx < 2 ? 'sm:pr-3.5' : ''}`}
                  >
                    <span className="w-5 h-5 rounded-full bg-[#2C5E2E] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {layer.step}
                    </span>
                    <div>
                      <span className="font-bold text-[#2A1D13] block">{layer.title}</span>
                      <span className="text-[11px] text-[#524236] leading-snug block mt-0.5">{layer.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* THẺ XUẤT XỨ & AN TOÀN */}
            <div className="rounded-2xl bg-[#2C5E2E]/5 border border-[#2C5E2E]/20 p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#2C5E2E] shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-[#2C5E2E]">Xuất xứ làng nghề &amp; Quy trình an toàn</p>
                <p className="text-[#5A4A3E] leading-relaxed">
                  {village ? (
                    <>Sản xuất tại <strong>{village}</strong>. </>
                  ) : null}
                  Tre nứa được phơi sấy &amp; xử lý nhiệt tự nhiên,
                  cam kết <strong>không sử dụng hóa chất tẩy trắng</strong> hay lưu huỳnh.
                </p>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: Thông tin, Thông số & Dung sai thủ công, Mua hàng */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-2">
              {village && (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A1D13]">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{village}</span>
                </div>
              )}
              <h1 className="font-serif-heading text-2xl sm:text-3xl font-semibold text-[#2A1D13] leading-tight">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <span className="text-2xl font-bold text-[#2C5E2E]">{formattedPrice}</span>
                {isOutOfStock ? (
                  <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
                    Tạm hết hàng
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-[#2C5E2E]/10 text-[#2C5E2E] text-xs font-semibold">
                    Còn hàng{maxStock !== undefined ? ` (${maxStock} sản phẩm)` : ''}
                  </span>
                )}
                {totalReviews > 0 && (
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400E] bg-[#FEF3C7] border border-[#FCD34D] px-2.5 py-0.5 rounded-full cursor-pointer hover:bg-[#FDE68A] transition-colors"
                  >
                    <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                    <span>{avgRating} ({totalReviews} đánh giá)</span>
                  </button>
                )}
              </div>
            </div>

            {cleanDescription && (
              <p className="text-xs sm:text-sm text-[#5A4A3E] leading-relaxed whitespace-pre-line">
                {cleanDescription}
              </p>
            )}

            {/* Variant Selector */}
            {Object.keys(variantOptions).length > 0 && (
              <div className="space-y-3 pt-1">
                {Object.entries(variantOptions).map(([key, options]) => (
                  <div key={key} className="space-y-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5A4A3E]">
                      {formatAttrLabel(key)}: <strong className="text-[#2A1D13]">{selectedAttributes[key]}</strong>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {options.map((opt) => {
                        const active = selectedAttributes[key]?.toLowerCase() === opt.toLowerCase();
                        return (
                          <button
                            key={opt}
                            onClick={() => handleSelectAttribute(key, opt)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#2C5E2E] text-white border-[#2C5E2E]'
                                : 'bg-white text-[#2A1D13] border-[#E2D7C5] hover:border-[#2C5E2E]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* BẢNG THÔNG SỐ & DUNG SAI THỦ CÔNG */}
            {hasRealSpecs && (
              <div className="rounded-2xl bg-white border border-[#E2D7C5] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#2A1D13]">
                  <Ruler className="w-4 h-4 text-[#2A1D13]" />
                  <span>Thông số kỹ thuật &amp; Dung sai thủ công</span>
                </div>
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                  {dimensions && (
                    <>
                      <div className="text-[#5A4A3E]">Kích thước:</div>
                      <div className="font-semibold text-[#2A1D13]">{dimensions}</div>
                    </>
                  )}
                  {material && (
                    <>
                      <div className="text-[#5A4A3E]">Chất liệu:</div>
                      <div className="font-semibold text-[#2A1D13]">{material}</div>
                    </>
                  )}
                  {weight && (
                    <>
                      <div className="text-[#5A4A3E]">Trọng lượng:</div>
                      <div className="font-semibold text-[#2A1D13]">{weight}</div>
                    </>
                  )}
                </div>
                <div className="rounded-xl bg-[#FAF8F4] px-3.5 py-2.5 text-xs text-[#2A1D13] leading-relaxed">
                  <strong>Lưu ý minh bạch:</strong> Vì sản phẩm được đan tay 100% từ tre nứa tự nhiên,
                  màu sắc vân tre và kích thước có thể có dung sai nhẹ <strong>±0.5–1cm</strong>.
                </div>
              </div>
            )}

            {/* Số lượng + CTA Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#E2D7C5] bg-white rounded-full px-2 py-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-full hover:bg-[#F2ECE1] font-bold text-sm cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-bold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(maxStock ? Math.min(maxStock, quantity + 1) : quantity + 1)}
                    className="w-8 h-8 rounded-full hover:bg-[#F2ECE1] font-bold text-sm cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => handleAddToCartSubmit(false)}
                  disabled={isOutOfStock}
                  className={`flex-1 py-3.5 px-6 rounded-full font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
                    isOutOfStock
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-[#2C5E2E] hover:bg-[#224924] text-white cursor-pointer shadow-sm'
                  }`}
                >
                  {addedSuccess ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                  <span>{addedSuccess ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ'}</span>
                </button>

                <button
                  onClick={() => handleAddToCartSubmit(true)}
                  disabled={isOutOfStock}
                  className={`py-3.5 px-6 rounded-full font-semibold text-sm border transition-all ${
                    isOutOfStock
                      ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                      : 'border-[#2C5E2E] text-[#2C5E2E] bg-white hover:bg-[#F2ECE1] cursor-pointer'
                  }`}
                >
                  Mua ngay
                </button>
              </div>

              {/* Nút Đặt số lượng lớn / Xuất hóa đơn VAT */}
              <button
                onClick={onOpenChat}
                className="w-full py-2.5 px-4 rounded-full border border-[#2A1D13]/40 bg-[#F2ECE1] hover:bg-[#E2D7C5]/70 text-[#2A1D13] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <FileText className="w-4 h-4" />
                <span>Đặt số lượng lớn (Quán cà phê / Homestay) · Hỗ trợ xuất hóa đơn VAT</span>
              </button>
            </div>
          </div>
        </div>

        {/* KHU VỰC TAB BÊN DƯỚI */}
        <div className="bg-white rounded-2xl border border-[#E2D7C5] overflow-hidden">
          <div className="flex border-b border-[#E2D7C5] overflow-x-auto">
            {[
              { id: 'reviews', label: `Đánh giá thực tế (${totalReviews})` },
              { id: 'care', label: 'Hướng dẫn sử dụng & Chống ẩm mốc' },
              { id: 'policy', label: 'Chính sách đóng gói & Đổi trả 100%' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`px-6 py-4 text-xs sm:text-sm font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'border-[#2C5E2E] text-[#2C5E2E] bg-[#FAF8F4]'
                    : 'border-transparent text-[#5A4A3E] hover:text-[#2A1D13]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === 'care' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs sm:text-sm text-[#5A4A3E] leading-relaxed">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-[#2C5E2E]">
                    <Sparkles className="w-4 h-4" />
                    <span>1. Vệ sinh đúng cách</span>
                  </div>
                  <p>Lau nhẹ bằng khăn ẩm hoặc bàn chải mềm. Với đồ bàn ăn, rửa nhanh qua nước sạch và không ngâm lâu trong nước.</p>
                </div>
                <div className="md:border-l md:border-[#E2D7C5] md:pl-6 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-[#2C5E2E]">
                    <Sparkles className="w-4 h-4" />
                    <span>2. Phơi ráo tự nhiên</span>
                  </div>
                  <p>Phơi ở nơi thoáng gió hoặc nắng nhẹ buổi sáng cho khô hoàn toàn trước khi cất giữ, tránh phơi nắng gắt liên tục.</p>
                </div>
                <div className="md:border-l md:border-[#E2D7C5] md:pl-6 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-[#2C5E2E]">
                    <Sparkles className="w-4 h-4" />
                    <span>3. Xử lý khi thời tiết nồm ẩm</span>
                  </div>
                  <p>Nếu xuất hiện mốc nhẹ do độ ẩm cao, lau sạch bằng khăn thấm nước muối loãng hoặc giấm táo rồi phơi khô là hết hoàn toàn.</p>
                </div>
              </div>
            )}

            {activeTab === 'policy' && (
              <div className="space-y-4 text-xs sm:text-sm text-[#5A4A3E] leading-relaxed max-w-3xl">
                <div className="flex items-start gap-3">
                  <RotateCcw className="w-5 h-5 text-[#2C5E2E] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-[#2A1D13]">Đổi mới 100% miễn phí nếu móp méo hoặc gãy nan</h4>
                    <p className="mt-1">
                      Nếp Tre đóng gói 3 lớp chống va đập. Khi nhận hàng, quý khách vui lòng <strong>quay video quá trình mở hộp (đồng kiểm)</strong>.
                      Nếu sản phẩm bị móp méo, gãy nan hoặc sai mẫu do vận chuyển, Nếp Tre gửi đổi sản phẩm mới 100% và chịu toàn bộ cước phí phát sinh.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-6">
                {/* Rating Distribution Summary */}
                {totalReviews > 0 && (
                  <div className="rounded-2xl bg-[#FAF8F4] border border-[#E2D7C5] p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                    <div className="sm:col-span-4 text-center sm:border-r sm:border-[#E2D7C5] sm:pr-5 space-y-1">
                      <div className="font-serif-heading text-4xl font-bold text-[#2C5E2E]">
                        {Number(avgRating).toFixed(1)}
                      </div>
                      <div className="flex items-center justify-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              s <= Math.round(avgRating) ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-[#D6CBB8]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-xs text-[#5A4A3E] font-medium">{totalReviews} đánh giá thực tế</p>
                    </div>
                    <div className="sm:col-span-8 space-y-1.5">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const count = ratingSummary.distribution?.[star as 1 | 2 | 3 | 4 | 5] || 0;
                        const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
                        return (
                          <div key={star} className="flex items-center gap-2.5 text-xs">
                            <span className="w-8 font-semibold text-[#2A1D13] shrink-0">{star} ★</span>
                            <div className="flex-1 h-2 rounded-full bg-[#E2D7C5]/60 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#F59E0B] transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="w-8 text-right text-[#5A4A3E] shrink-0">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Real reviews list */}
                {reviewsLoading ? (
                  <div className="w-full py-8 flex items-center justify-center">
                    <BambooLoader size="sm" label="Đang tải đánh giá..." />
                  </div>
                ) : reviewsError ? (
                  <p className="text-xs text-red-600">{reviewsError}</p>
                ) : reviews.length === 0 ? (
                  <p className="text-xs text-[#5A4A3E]">
                    Chưa có đánh giá nào từ khách hàng đã mua sản phẩm này.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E2D7C5]">
                    {reviews.map((rev) => (
                      <div key={rev.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#2A1D13]">{rev.author_name}</span>
                            {((rev as any).is_verified || (rev as any).is_verified_purchase) && (
                              <span className="inline-flex items-center gap-1 text-xs text-[#2C5E2E] font-semibold">
                                <BadgeCheck className="w-3.5 h-3.5" /> Đã mua hàng
                              </span>
                            )}
                          </div>
                          <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-4 h-4 ${
                                  s <= rev.rating ? 'text-[#F59E0B] fill-[#F59E0B]' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        {rev.title && <p className="text-xs font-semibold text-[#2A1D13]">{rev.title}</p>}
                        <p className="text-xs text-[#5A4A3E]">{rev.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Submit real review */}
                <div className="border-t border-[#E2D7C5] pt-5 space-y-3 max-w-xl">
                  <h4 className="font-serif-heading text-base font-semibold text-[#2A1D13]">
                    Gửi đánh giá của bạn
                  </h4>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseEnter={() => setHoverRating(s)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setMyRating(s)}
                        className="cursor-pointer p-0.5"
                      >
                        <Star
                          className={`w-6 h-6 transition-transform hover:scale-110 ${
                            s <= (hoverRating || myRating)
                              ? 'text-[#F59E0B] fill-[#F59E0B]'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    placeholder="Tên của bạn"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Tiêu đề ngắn (tùy chọn)"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs"
                  />
                  <textarea
                    rows={3}
                    placeholder="Chia sẻ trải nghiệm thực tế của bạn (ít nhất 10 ký tự)..."
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs"
                  />
                  {reviewError && <p className="text-xs text-red-600">{reviewError}</p>}
                  {reviewSubmitted && (
                    <p className="text-xs text-[#2C5E2E] font-semibold">Cảm ơn bạn đã gửi đánh giá!</p>
                  )}
                  <button
                    onClick={handleSubmitReview}
                    disabled={reviewSubmitting}
                    className="px-5 py-2.5 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    {reviewSubmitting ? 'Đang gửi...' : 'Gửi đánh giá'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MOBILE STICKY ADD-TO-CART & BUY NOW (flush above bottom nav) */}
      <div className="md:hidden fixed bottom-[52px] left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E2D7C5] px-3 py-2 flex items-center justify-between gap-2 shadow-lg">
        <div className="min-w-0">
          <p className="text-[11px] text-[#5A4A3E] truncate">{product.name}</p>
          <p className="text-sm font-bold text-[#2C5E2E]">{formattedPrice}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => handleAddToCartSubmit(false)}
            disabled={isOutOfStock}
            className={`px-3 py-2 rounded-full text-xs font-semibold flex items-center gap-1 border ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 border-gray-200'
                : 'bg-[#F2ECE1] text-[#2C5E2E] border-[#E2D7C5] active:scale-95'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isOutOfStock ? 'Hết hàng' : '+ Giỏ'}</span>
          </button>
          {!isOutOfStock && (
            <button
              onClick={() => handleAddToCartSubmit(true)}
              className="px-3.5 py-2 rounded-full bg-[#2C5E2E] text-white text-xs font-semibold active:scale-95"
            >
              Mua ngay
            </button>
          )}
        </div>
      </div>

      {/* Zoom Modal */}
      {zoomModalOpen && (
        <div
          onClick={() => setZoomModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <button
            onClick={() => setZoomModalOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white text-[#2A1D13] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={selectedImage}
            alt={product.name}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
