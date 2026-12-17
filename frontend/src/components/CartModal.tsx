import React from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Truck, Sprout } from 'lucide-react';
import { CartItem } from '../services/api';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (sku: string) => void;
  onUpdateQuantity?: (sku: string, newQty: number) => void;
  onProceedToCheckout: () => void;
}

const FREE_SHIP_THRESHOLD = 250000;
const COMPANION_FUND_RATE = 0.02;

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  items,
  onRemoveItem,
  onUpdateQuantity,
  onProceedToCheckout,
}) => {
  if (!isOpen) return null;

  const totalAmount = items.reduce((sum, item) => {
    const price = item.price ?? item.product?.base_price ?? item.variant?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const remainingForFreeShip = Math.max(0, FREE_SHIP_THRESHOLD - totalAmount);
  const shipProgress = Math.min(100, Math.round((totalAmount / FREE_SHIP_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl flex flex-col justify-between animate-slide-left border-l border-[#E6DFD3]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E6DFD3] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#2D5A27]" />
            <h3 className="font-serif-heading text-lg font-semibold text-[#2B2B2B]">
              Giỏ Hàng Của Bạn ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#5C5852] hover:text-[#2B2B2B] hover:bg-[#F3EFE8] rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shipping Subsidy Progress Bar */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F3EFE8] border-b border-[#E6DFD3] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#2B2B2B]">
              <Truck className="w-4 h-4 text-[#2D5A27] shrink-0" />
              {remainingForFreeShip > 0 ? (
                <span>
                  Mua thêm{' '}
                  <strong className="text-[#2D5A27]">
                    {remainingForFreeShip.toLocaleString('vi-VN')}đ
                  </strong>{' '}
                  để được hỗ trợ phí ship cho đơn từ 250.000đ
                </span>
              ) : (
                <span className="text-[#2D5A27] font-semibold">
                  Đơn hàng đã đạt mức hỗ trợ phí ship từ Nếp Tre!
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-white border border-[#E6DFD3] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2D5A27] transition-all duration-500"
                style={{ width: `${shipProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <div className="w-20 h-20 bg-[#F3EFE8] rounded-full flex items-center justify-center text-[#8C6239]">
                <ShoppingBag className="w-9 h-9" />
              </div>
              <div>
                <h4 className="font-serif-heading text-lg font-semibold text-[#2B2B2B]">
                  Giỏ hàng đang trống
                </h4>
                <p className="text-xs text-[#5C5852] mt-1 max-w-xs mx-auto">
                  Sẵn sàng mang nét mộc mạc làng nghề Việt vào không gian của bạn cùng Nếp Tre!
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-[#2D5A27] text-white rounded-full text-xs font-semibold hover:bg-[#23471E] transition-all cursor-pointer shadow-sm"
              >
                Khám phá sản phẩm
              </button>
            </div>
          ) : (
            items.map((item) => {
              const productName = item.product_name || item.product?.name || 'Sản Phẩm';
              const price = item.price ?? item.product?.base_price ?? item.variant?.price ?? 0;
              const imgUrl =
                item.image_url ||
                item.product?.images?.[0]?.image_url ||
                '/images/neptre/cat_ban_an.jpg';

              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3.5 p-3 bg-white rounded-2xl border border-[#E6DFD3] hover:border-[#2D5A27]/40 transition-all"
                >
                  <div className="w-16 h-16 bg-[#F3EFE8] rounded-xl overflow-hidden shrink-0 border border-[#E6DFD3]">
                    <img src={imgUrl} alt={productName} className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif-heading text-xs font-semibold text-[#2B2B2B] truncate">
                      {productName}
                    </h4>
                    <p className="text-[10px] text-[#8C6239] mt-0.5">SKU: {item.sku}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-bold text-[#2D5A27]">
                        {price.toLocaleString('vi-VN')}đ
                      </span>

                      <div className="flex items-center border border-[#E6DFD3] rounded-full bg-[#FAF8F5] px-1.5 py-0.5">
                        <button
                          onClick={() =>
                            onUpdateQuantity
                              ? onUpdateQuantity(item.sku, item.quantity - 1)
                              : onRemoveItem(item.sku)
                          }
                          className="w-5 h-5 font-bold text-xs text-[#5C5852] hover:text-[#2B2B2B] flex items-center justify-center cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#2B2B2B]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            onUpdateQuantity && onUpdateQuantity(item.sku, item.quantity + 1)
                          }
                          className="w-5 h-5 font-bold text-xs text-[#5C5852] hover:text-[#2B2B2B] flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.sku)}
                    className="p-2 text-[#8C847B] hover:text-red-600 rounded-full hover:bg-[#FAF8F5] transition-colors cursor-pointer shrink-0"
                    title="Xóa sản phẩm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#E6DFD3] bg-white space-y-3.5">
            <div className="rounded-xl bg-[#2D5A27]/5 border border-[#2D5A27]/20 px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-[#2D5A27] font-medium">
                <Sprout className="w-4 h-4 shrink-0" />
                Dự kiến trích Quỹ Đồng Hành (2%):
              </span>
              <span className="font-bold text-[#2D5A27]">
                {Math.round(totalAmount * COMPANION_FUND_RATE).toLocaleString('vi-VN')}đ
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[#5C5852]">Tạm tính:</span>
              <span className="font-bold text-xl text-[#2D5A27]">
                {totalAmount.toLocaleString('vi-VN')}đ
              </span>
            </div>

            <button
              onClick={onProceedToCheckout}
              className="w-full bg-[#2D5A27] text-white py-3.5 rounded-full text-xs font-semibold hover:bg-[#23471E] transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-2"
            >
              <span>Tiến hành thanh toán</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
