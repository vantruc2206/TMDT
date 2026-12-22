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
    <div className="bg-white rounded-2xl border border-[#DFD3C3] overflow-hidden hover-lift group flex flex-col justify-between relative transition-all duration-300">
      {/* Top Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col items-start gap-1.5">
        {isOutOfStock && (
          <div className="bg-[#2A1D13] text-white font-semibold text-xs uppercase tracking-wider px-2.5 py-1 rounded-full">
            Hết hàng
          </div>
        )}
        {isFoodContact && (
          <div className="inline-flex items-center gap-1 bg-[#F6F1E7]/95 text-[#1F4A20] border border-[#1F4A20]/25 text-xs font-semibold px-2.5 py-1 rounded-full shadow-xs">
            <ShieldCheck className="w-3 h-3" />
            <span>Đạt chuẩn tiếp xúc thực phẩm</span>
          </div>
        )}
      </div>

      {/* Product Image */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-square w-full bg-[#EDE5D8] overflow-hidden cursor-pointer"
      >
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            className="p-2.5 bg-[#F6F1E7] text-[#2A1D13] rounded-full shadow-lg hover:bg-[#1F4A20] hover:text-white transition-all cursor-pointer"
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
            className={`p-2.5 rounded-full shadow-lg transition-all ${
              isOutOfStock
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-[#1F4A20] text-white hover:bg-[#163617] cursor-pointer'
            }`}
            title={isOutOfStock ? 'Sản phẩm đã hết hàng' : 'Thêm nhanh vào giỏ'}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-[#2A1D13] font-medium truncate">
              <MapPin className="w-3 h-3 shrink-0" />
              {villageName}
            </span>
            {(product.review_count || 0) > 0 && (
              <div className="flex items-center gap-1 text-[#2A1D13] font-semibold shrink-0">
                <Star className="w-3 h-3 fill-[#DFD3C3] text-[#DFD3C3]" />
                <span>{Number(product.avg_rating || 0).toFixed(1)}</span>
              </div>
            )}
          </div>

          <h3
            onClick={() => onSelect(product)}
            className="font-serif-heading text-sm font-semibold text-[#2A1D13] hover:text-[#1F4A20] transition-colors cursor-pointer line-clamp-2 leading-snug [text-wrap:balance]"
          >
            {product.name}
          </h3>
        </div>

        <div className="pt-2 border-t border-[#DFD3C3]/70 flex items-center justify-between gap-2">
          <span className="text-base font-bold text-[#1F4A20]">
            {Number(product.base_price).toLocaleString('vi-VN')}đ
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              if (!isOutOfStock) onQuickAddToCart(product);
            }}
            disabled={isOutOfStock}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              isOutOfStock
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-[#EDE5D8] hover:bg-[#1F4A20] text-[#1F4A20] hover:text-white cursor-pointer'
            }`}
          >
            {isOutOfStock ? 'Hết hàng' : '+ Giỏ hàng'}
          </button>
        </div>
      </div>
    </div>
  );
};
