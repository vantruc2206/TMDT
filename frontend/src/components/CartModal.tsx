import React, { useState, useEffect } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, Truck, Sprout } from 'lucide-react';
import { CartItem, api } from '../services/api';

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
  const [freeShipThreshold, setFreeShipThreshold] = useState(FREE_SHIP_THRESHOLD);

  useEffect(() => {
    if (!isOpen) return;
    api.getShippingConfig().then((cfg) => {
      if (typeof cfg.free_ship_threshold === 'number') {
        setFreeShipThreshold(cfg.free_ship_threshold);
      }
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const totalAmount = items.reduce((sum, item) => {
    const price = item.price ?? item.product?.base_price ?? item.variant?.price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const remainingForFreeShip = freeShipThreshold > 0 ? Math.max(0, freeShipThreshold - totalAmount) : 0;
  const shipProgress =
    freeShipThreshold > 0 ? Math.min(100, Math.round((totalAmount / freeShipThreshold) * 100)) : 100;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-[#1C140D]/55 backdrop-blur-xs flex justify-end animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FAF8F4] h-full shadow-2xl flex flex-col justify-between animate-slide-left border-l border-[#E2D7C5] overscroll-contain"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2D7C5] bg-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#2C5E2E]" />
            <h3 className="font-serif-heading text-lg font-semibold text-[#2A1D13]">
              Giỏ Hàng Của Bạn ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#5A4A3E] hover:text-[#2A1D13] hover:bg-[#F2ECE1] rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shipping Subsidy Progress Bar */}
        {items.length > 0 && freeShipThreshold > 0 && (
          <div className="px-6 py-3 bg-[#F2ECE1] border-b border-[#E2D7C5] space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#2A1D13]">
              <Truck className="w-4 h-4 text-[#2C5E2E] shrink-0" />
              {remainingForFreeShip > 0 ? (
                <span>
                  Mua thêm{' '}
                  <strong className="text-[#2C5E2E]">
                    {remainingForFreeShip.toLocaleString('vi-VN')}đ
                  </strong>{' '}
                  để được hỗ trợ phí ship cho đơn từ {freeShipThreshold.toLocaleString('vi-VN')}đ
                </span>
              ) : (
                <span className="text-[#2C5E2E] font-semibold">
                  Đơn hàng đã đạt mức hỗ trợ phí ship từ Nếp Tre!
                </span>
              )}
            </div>
            <div className="h-2 rounded-full bg-white border border-[#E2D7C5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2C5E2E] transition-all duration-500"
                style={{ width: `${shipProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <div className="w-20 h-20 bg-[#F2ECE1] rounded-full flex items-center justify-center text-[#2A1D13]">
                <ShoppingBag className="w-9 h-9" />
              </div>
              <div>
                <h4 className="font-serif-heading text-lg font-semibold text-[#2A1D13]">
                  Giỏ hàng đang trống
                </h4>
                <p className="text-xs text-[#5A4A3E] mt-1 max-w-xs mx-auto">
                  Sẵn sàng mang nét mộc mạc làng nghề Việt vào không gian của bạn cùng Nếp Tre!
                </p>
              </div>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-[#2C5E2E] text-white rounded-full text-xs font-semibold hover:bg-[#224924] transition-all cursor-pointer shadow-sm"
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
                  className="flex items-center gap-3.5 p-3 bg-white rounded-2xl border border-[#E2D7C5] hover:border-[#2C5E2E]/40 transition-all"
                >
                  <div className="w-16 h-16 bg-[#F2ECE1] rounded-xl overflow-hidden shrink-0 border border-[#E2D7C5]">
                    <img src={imgUrl} alt={productName} className="w-full h-full object-cover" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif-heading text-xs font-semibold text-[#2A1D13] truncate">
                      {productName}
                    </h4>
                    <p className="text-[10px] text-[#2A1D13] mt-0.5">SKU: {item.sku}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs font-bold text-[#2C5E2E]">
                        {price.toLocaleString('vi-VN')}đ
                      </span>

                      <div className="flex items-center border border-[#E2D7C5] rounded-full bg-[#FAF8F4] px-1.5 py-0.5">
                        <button
                          onClick={() =>
                            onUpdateQuantity
                              ? onUpdateQuantity(item.sku, item.quantity - 1)
                              : onRemoveItem(item.sku)
                          }
                          className="w-5 h-5 font-bold text-xs text-[#5A4A3E] hover:text-[#2A1D13] flex items-center justify-center cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-[#2A1D13]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            onUpdateQuantity && onUpdateQuantity(item.sku, item.quantity + 1)
                          }
                          className="w-5 h-5 font-bold text-xs text-[#5A4A3E] hover:text-[#2A1D13] flex items-center justify-center cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.sku)}
                    className="p-2 text-[#8C847B] hover:text-red-600 rounded-full hover:bg-[#FAF8F4] transition-colors cursor-pointer shrink-0"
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
          <div className="p-6 border-t border-[#E2D7C5] bg-white space-y-3.5">
            <div className="rounded-xl bg-[#2C5E2E]/5 border border-[#2C5E2E]/20 px-3.5 py-2.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-[#2C5E2E] font-medium">
                <Sprout className="w-4 h-4 shrink-0" />
                Dự kiến trích Quỹ Đồng Hành (2%):
              </span>
              <span className="font-bold text-[#2C5E2E]">
                {Math.round(totalAmount * COMPANION_FUND_RATE).toLocaleString('vi-VN')}đ
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[#5A4A3E]">Tạm tính:</span>
              <span className="font-bold text-xl text-[#2C5E2E]">
                {totalAmount.toLocaleString('vi-VN')}đ
              </span>
            </div>

            <button
              onClick={onProceedToCheckout}
              className="w-full bg-[#2C5E2E] text-white py-3.5 rounded-full text-xs font-semibold hover:bg-[#224924] transition-colors cursor-pointer shadow-sm flex items-center justify-center gap-2"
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
