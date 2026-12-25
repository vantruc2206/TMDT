import React from 'react';
import { Star, ShoppingCart, Eye, MapPin, ShieldCheck } from 'lucide-react';
import { Product } from '../services/api';

interface ProductCardProps {
  product: Product;
  rank?: number;
  onSelect: (product: Product) => void;
  onQuickAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onQuickAddToCart,
}) => {
  const primaryImage =
    product.images && product.images.length > 0
      ? product.images[0].image_url
      : '/images/neptre/cat_ban_an.jpg';

  const hasStockInfo = product.variants && product.variants.some((v) => v.stock_quantity !== undefined);
  const totalStock = hasStockInfo
    ? product.variants!.reduce((sum, v) => sum + (v.stock_quantity ?? 0), 0)
    : null;
  const isOutOfStock = totalStock !== null && totalStock <= 0;

  const firstAttrs = product.variants?.[0]?.attributes || {};
  const villageName =
    firstAttrs.LangNghe ||
    firstAttrs.lang_nghe ||
    firstAttrs.XuatXu ||
    'Làng nghề Thái Mỹ';

  const catName = (product.category?.name || '').toLowerCase();
  const prodName = product.name.toLowerCase();
  const isFoodContact =
    catName.includes('bàn ăn') ||
    catName.includes('bếp') ||
    prodName.includes('khay') ||
    prodName.includes('rổ') ||
    prodName.includes('đũa') ||
    prodName.includes('lồng bàn');

  return (
    <div className="bg-white rounded-2xl border border-[#E2D7C5] overflow-hidden hover-lift group flex flex-col justify-between relative">
      {/* Top Badges */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col items-start gap-1.5 max-w-[calc(100%-20px)]">
        {isOutOfStock && (
          <div className="bg-[#2A1D13]/90 backdrop-blur-xs text-white font-semibold text-[10px] sm:text-xs uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs">
            Hết hàng
          </div>
        )}
        {isFoodContact && (
          <div className="inline-flex items-center gap-1 bg-[#FAF8F4]/95 backdrop-blur-sm text-[#2C5E2E] border border-[#2C5E2E]/25 text-[10px] sm:text-[11px] font-semibold px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full shadow-xs">
            <ShieldCheck className="w-3 h-3 shrink-0" />
            <span className="sm:hidden">Chuẩn thực phẩm</span>
            <span className="hidden sm:inline">Đạt chuẩn tiếp xúc thực phẩm</span>
          </div>
        )}
      </div>

      {/* Product Image */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-square w-full bg-[#F2ECE1] overflow-hidden cursor-pointer"
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-[#1C140D]/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            className="p-2.5 bg-[#FAF8F4]/95 text-[#2A1D13] rounded-full shadow-lg hover:bg-[#2C5E2E] hover:text-white transition-all translate-y-2 group-hover:translate-y-0 duration-300 cursor-pointer"
            title="Xem chi tiết"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!isOutOfStock) onQuickAddToCart(product);
            }}
            disabled={isOutOfStock}
            className={`p-2.5 rounded-full shadow-lg transition-all translate-y-2 group-hover:translate-y-0 duration-300 ${
              isOutOfStock
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-[#2C5E2E] text-white hover:bg-[#224924] cursor-pointer'
            }`}
            title={isOutOfStock ? 'Sản phẩm đã hết hàng' : 'Thêm nhanh vào giỏ'}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-3 sm:p-4 space-y-2.5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
            <span className="inline-flex items-center gap-1 text-[#5C4634] font-medium truncate">
              <MapPin className="w-3 h-3 text-[#7A4E2A] shrink-0" />
              <span className="truncate">{villageName}</span>
            </span>
            {(product.review_count || 0) > 0 && (
              <div className="flex items-center gap-1 text-[#2A1D13] font-semibold shrink-0 bg-[#FEF3C7] px-1.5 py-0.5 rounded-full tabular-nums">
                <Star className="w-3 h-3 fill-[#D97706] text-[#D97706]" />
                <span className="text-[11px]">{Number(product.avg_rating || 0).toFixed(1)}</span>
              </div>
            )}
          </div>

          <h3
            onClick={() => onSelect(product)}
            className="font-serif-heading text-sm sm:text-[15px] font-semibold text-[#2A1D13] group-hover:text-[#2C5E2E] transition-colors cursor-pointer line-clamp-2 leading-snug [text-wrap:balance]"
          >
            {product.name}
          </h3>
        </div>

        <div className="pt-2.5 border-t border-[#E2D7C5]/70 flex items-center justify-between gap-1.5 sm:gap-2">
          <span className="text-sm sm:text-base font-bold text-[#2C5E2E] truncate tabular-nums">
            {Number(product.base_price).toLocaleString('vi-VN')}đ
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!isOutOfStock) onQuickAddToCart(product);
            }}
            disabled={isOutOfStock}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all shrink-0 border ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-[#FAF8F4] border-[#E2D7C5] hover:bg-[#2C5E2E] hover:border-[#2C5E2E] text-[#2C5E2E] hover:text-white cursor-pointer shadow-2xs'
            }`}
          >
            {isOutOfStock ? 'Hết' : (
              <>
                <span className="sm:hidden">+ Giỏ</span>
                <span className="hidden sm:inline">+ Giỏ hàng</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
