import React, { useState, useEffect } from 'react';
import { X, Package, Clock, CheckCircle2, ExternalLink, RefreshCw, Truck, XCircle, ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { Order, api } from '../services/api';
import { BambooLoader } from './BambooLoader';

interface MyOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOrderForPayment?: (order: Order) => void;
  onSelectProduct?: (productId: number) => void;
}

export const MyOrdersModal: React.FC<MyOrdersModalProps> = ({
  isOpen,
  onClose,
  onSelectOrderForPayment,
  onSelectProduct,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Đổi ý / không muốn mua nữa');
  const [customCancelReason, setCustomCancelReason] = useState<string>('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  const CANCEL_REASONS = [
    'Đổi ý / không muốn mua nữa',
    'Muốn thay đổi sản phẩm hoặc số lượng',
    'Muốn thay đổi địa chỉ / SĐT nhận hàng',
    'Thay đổi phương thức thanh toán',
    'Khác',
  ];

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      console.error('Lỗi tải danh sách đơn hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCancelOrder = async () => {
    if (!confirmCancelId) return;
    const finalReason = cancelReason === 'Khác' ? customCancelReason.trim() : cancelReason;
    if (!finalReason) {
      setCancelError('Vui lòng nhập lý do hủy đơn.');
      return;
    }
    setCancellingId(confirmCancelId);
    setCancelError(null);
    try {
      await api.cancelOrder(confirmCancelId, finalReason);
      setConfirmCancelId(null);
      setCancelReason('Đổi ý / không muốn mua nữa');
      setCustomCancelReason('');
      await fetchOrders();
    } catch (err: any) {
      setCancelError(err?.message || 'Không thể hủy đơn hàng này.');
    } finally {
      setCancellingId(null);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchOrders();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const getStatusBadge = (status: string, paymentMethod?: string) => {
    const s = status.toLowerCase();
    if (s === 'paid' || s === 'delivered' || s === 'completed') {
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-[11px] font-black border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Đã Hoàn Thành
        </span>
      );
    }
    if (s === 'shipping') {
      return (
        <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full text-[11px] font-black border border-blue-200">
          <Truck className="w-3.5 h-3.5" />
          Đang Giao Hàng
        </span>
      );
    }
    if (s === 'processing' || s === 'confirmed' || s === 'packed') {
      return (
        <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full text-[11px] font-black border border-indigo-200">
          <Package className="w-3.5 h-3.5" />
          Đang Xử Lý
        </span>
      );
    }
    if (s === 'pending' || s === 'pending_confirm') {
      const isCod = paymentMethod === 'cod';
      return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black border ${isCod ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
          <Clock className="w-3.5 h-3.5" />
          {isCod ? 'Chờ Giao Hàng (COD)' : 'Chờ Thanh Toán'}
        </span>
      );
    }
    if (s === 'payment_failed' || s === 'cancelled' || s === 'cancelled_by_user' || s === 'cancelled_timeout' || s === 'failed_out_of_stock') {
      return (
        <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 px-2.5 py-1 rounded-full text-[11px] font-black border border-red-200">
          <XCircle className="w-3.5 h-3.5" />
          Đã Hủy
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 bg-gray-50 text-gray-700 px-2.5 py-1 rounded-full text-[11px] font-black border border-gray-200">
        {status.toUpperCase()}
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#1C140D]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FAF8F4] w-full max-w-2xl rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden border border-[#E2D7C5] animate-scale-in flex flex-col max-h-[92dvh] sm:max-h-[85vh] overscroll-contain"
      >

        {/* Header */}
        <div className="p-5 bg-[#2C5E2E] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package className="w-5 h-5 text-[#E2D7C5]" />
            <h3 className="font-serif-heading font-semibold text-lg tracking-tight">Đơn Hàng Của Tôi</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchOrders}
              className="p-2 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              title="Làm mới"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Orders List */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 overscroll-contain">
          {loading ? (
            <div className="w-full min-h-[240px] py-14 flex items-center justify-center">
              <BambooLoader size="lg" label="Đang tải đơn hàng của bạn..." />
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Package className="w-12 h-12 text-[#707072] mx-auto" />
              <h4 className="font-black text-base text-[#111111]">Chưa có đơn hàng nào</h4>
              <p className="text-xs text-[#707072]">
                Bạn chưa đặt mua đơn hàng nào. Hãy chọn sản phẩm và tiến hành thanh toán nhé!
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const paymentMethod = (order as any).payment_method;
              const isCod = paymentMethod === 'cod';
              const isPending = order.status === 'pending' || order.status === 'pending_confirm';
              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-5 border border-[#E2D7C5] hover:border-[#2C5E2E]/50 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between border-b border-[#E2D7C5] pb-3 gap-3">
                    <div>
                      <span className="text-xs font-black text-[#111111]">Đơn Hàng #{order.id}</span>
                      <span className="text-[11px] text-[#707072] block">
                        Ngày đặt: {new Date(order.created_at || Date.now()).toLocaleDateString('vi-VN')}
                      </span>
                      {paymentMethod && (
                        <span className="text-[11px] text-[#707072] block">
                          Thanh toán: {isCod ? 'Tiền mặt khi nhận hàng (COD)' : paymentMethod.toUpperCase()}
                        </span>
                      )}
                    </div>
                    {getStatusBadge(order.status, paymentMethod)}
                  </div>

                  {/* Items preview (chỉ hiện SP đầu tiên; xem hết trong Chi tiết) */}
                  <div className="space-y-2 text-xs text-[#111111]">
                    {order.items && order.items.length > 0 && (() => {
                      const firstItem: any = order.items[0];
                      const productName = firstItem.product_name || firstItem.name || null;
                      const displayName = productName ? productName : `SKU: ${firstItem.sku}`;
                      const itemPrice = (firstItem.price_at_order || firstItem.price || 0) * firstItem.quantity;
                      const canOpen = Boolean(firstItem.product_id && onSelectProduct);
                      return (
                        <>
                          <div
                            onClick={() => canOpen && onSelectProduct?.(firstItem.product_id)}
                            className={`flex items-center gap-3 p-2 rounded-xl bg-[#FAF8F4]/70 border border-[#E2D7C5]/70 ${
                              canOpen ? 'cursor-pointer hover:border-[#2C5E2E] hover:bg-[#FAF8F4] transition-colors group' : ''
                            }`}
                          >
                            <img
                              src={firstItem.image_url || '/images/neptre/logo.jpg'}
                              alt={displayName}
                              className="w-12 h-12 rounded-lg object-cover border border-[#E2D7C5] shrink-0 bg-white"
                            />
                            <div className="flex flex-col flex-1 min-w-0">
                              <span className={`font-semibold text-[#2A1D13] truncate ${canOpen ? 'group-hover:text-[#2C5E2E] group-hover:underline' : ''}`}>
                                {displayName}
                              </span>
                              <span className="text-[11px] text-[#5A4A3E]">
                                {productName ? `SKU: ${firstItem.sku} • ` : ''}SL: {firstItem.quantity}
                              </span>
                            </div>
                            <span className="font-bold text-[#2A1D13] whitespace-nowrap">
                              {itemPrice.toLocaleString('vi-VN')}đ
                            </span>
                          </div>
                          {order.items.length > 1 && expandedOrderId !== order.id && (
                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(order.id)}
                              className="text-[11px] font-semibold text-[#2C5E2E] hover:underline cursor-pointer px-1"
                            >
                              + {order.items.length - 1} sản phẩm khác (bấm để xem tất cả)
                            </button>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <div className="pt-2 border-t border-[#e5e5e5] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#707072] block">TỔNG TIỀN</span>
                      <span className="text-base font-black text-[#111111]">
                        {order.total_amount.toLocaleString('vi-VN')}đ
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                        className="px-3 py-2 bg-[#F2ECE1] text-[#2A1D13] border border-[#E2D7C5] rounded-full text-xs font-semibold hover:bg-[#E2D7C5]/70 transition-all cursor-pointer flex items-center gap-1"
                      >
                        <span>{expandedOrderId === order.id ? 'Thu gọn' : 'Chi tiết'}</span>
                        {expandedOrderId === order.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                      {isPending && (
                        <button
                          onClick={() => { setCancelError(null); setConfirmCancelId(order.id); }}
                          disabled={cancellingId === order.id}
                          className="px-3 py-2 bg-red-50 text-red-600 border border-red-200 rounded-full text-xs font-semibold hover:bg-red-100 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {cancellingId === order.id ? 'Đang hủy...' : 'Hủy Đơn'}
                        </button>
                      )}
                      {isPending && !isCod && onSelectOrderForPayment && (
                        <button
                          onClick={() => {
                            onClose();
                            onSelectOrderForPayment(order);
                          }}
                          className="px-4 py-2 bg-[#2C5E2E] text-white rounded-full text-xs font-semibold hover:bg-[#224924] transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          Thanh Toán Ngay
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expanded Order Detail */}
                  {expandedOrderId === order.id && (
                    <div className="mt-3 pt-3 border-t border-[#E2D7C5] bg-[#FAF8F4] rounded-xl p-3.5 space-y-3 text-xs">
                      {order.items && order.items.length > 1 && (
                        <div className="space-y-2">
                          <span className="font-semibold text-[#2A1D13] block">
                            Tất cả sản phẩm ({order.items.length}):
                          </span>
                          {order.items.map((item: any, idx: number) => {
                            const productName = item.product_name || item.name || `SKU: ${item.sku}`;
                            const itemPrice = (item.price_at_order || item.price || 0) * item.quantity;
                            const canOpen = Boolean(item.product_id && onSelectProduct);
                            return (
                              <div
                                key={idx}
                                onClick={() => canOpen && onSelectProduct?.(item.product_id)}
                                className={`flex items-center gap-2.5 p-2 rounded-xl bg-white border border-[#E2D7C5] ${
                                  canOpen ? 'cursor-pointer hover:border-[#2C5E2E] transition-colors group' : ''
                                }`}
                              >
                                <img
                                  src={item.image_url || '/images/neptre/logo.jpg'}
                                  alt={productName}
                                  className="w-10 h-10 rounded-lg object-cover border border-[#E2D7C5] shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <span className={`font-semibold text-[#2A1D13] block truncate ${canOpen ? 'group-hover:text-[#2C5E2E] group-hover:underline' : ''}`}>
                                    {productName}
                                  </span>
                                  <span className="text-[11px] text-[#5A4A3E]">
                                    SKU: {item.sku} • SL: {item.quantity}
                                  </span>
                                </div>
                                <span className="font-bold text-[#2A1D13] whitespace-nowrap">
                                  {itemPrice.toLocaleString('vi-VN')}đ
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <div className="flex items-start gap-2 text-[#5A4A3E]">
                        <MapPin className="w-3.5 h-3.5 text-[#2A1D13] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-[#2A1D13] block">Thông tin giao nhận &amp; Ghi chú:</span>
                          <span>{(order as any).note || (order as any).shipping_address || 'Không có ghi chú'}</span>
                        </div>
                      </div>
                      <div className="flex justify-between text-[#5A4A3E]">
                        <span>Phí vận chuyển:</span>
                        <span className="font-semibold text-[#2C5E2E]">
                          {((order as any).shipping_fee || 0) === 0
                            ? 'Miễn phí'
                            : `${Number((order as any).shipping_fee).toLocaleString('vi-VN')}đ`}
                        </span>
                      </div>
                      {Number((order as any).discount_amount || 0) > 0 && (
                        <div className="flex justify-between text-[#2C5E2E]">
                          <span>Giảm giá:</span>
                          <span className="font-semibold">
                            -{Number((order as any).discount_amount).toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      )}
                      {(order as any).status_history && (order as any).status_history.length > 0 && (
                        <div className="pt-2 border-t border-[#E2D7C5] space-y-1">
                          <span className="font-semibold text-[#2A1D13] block">Lịch sử trạng thái:</span>
                          {(order as any).status_history.map((h: any, hIdx: number) => (
                            <div key={hIdx} className="flex justify-between text-[11px] text-[#5A4A3E]">
                              <span>• {h.new_status?.toUpperCase()}{h.note ? ` (${h.note})` : ''}</span>
                              <span>{new Date(h.changed_at).toLocaleString('vi-VN')}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Custom In-App Confirm Cancel Modal */}
        {confirmCancelId !== null && (
          <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl border border-[#e5e5e5] space-y-4 animate-scale-up">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-red-50 text-[#e52e2e] flex items-center justify-center shrink-0">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-[#111111]">Xác Nhận Hủy Đơn #{confirmCancelId}</h4>
                  <p className="text-xs text-[#707072] mt-0.5">Đơn hàng sẽ bị hủy và hoàn trả số lượng tồn kho giữ chỗ.</p>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#2A1D13]">Lý do hủy đơn *</p>
                <div className="space-y-1.5">
                  {CANCEL_REASONS.map((r) => (
                    <label
                      key={r}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                        cancelReason === r
                          ? 'border-[#2C5E2E] bg-[#2C5E2E]/5 text-[#2C5E2E] font-semibold'
                          : 'border-[#E2D7C5] bg-[#FAF8F4] text-[#5A4A3E] hover:border-[#2C5E2E]/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="cancel-reason"
                        checked={cancelReason === r}
                        onChange={() => {
                          setCancelReason(r);
                          setCancelError(null);
                        }}
                        className="accent-[#2C5E2E]"
                      />
                      <span>{r}</span>
                    </label>
                  ))}
                </div>
                {cancelReason === 'Khác' && (
                  <input
                    type="text"
                    value={customCancelReason}
                    onChange={(e) => {
                      setCustomCancelReason(e.target.value);
                      setCancelError(null);
                    }}
                    placeholder="Nhập lý do hủy đơn của bạn..."
                    maxLength={250}
                    className="w-full px-3 py-2 rounded-xl border border-[#E2D7C5] bg-white text-xs text-[#2A1D13] placeholder:text-[#6B655E] focus:border-[#2C5E2E] outline-none"
                  />
                )}
              </div>
              {cancelError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {cancelError}
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => {
                    setConfirmCancelId(null);
                    setCancelError(null);
                    setCancelReason('Đổi ý / không muốn mua nữa');
                    setCustomCancelReason('');
                  }}
                  disabled={cancellingId !== null}
                  className="px-4 py-2 rounded-xl border border-[#e5e5e5] text-xs font-bold text-[#111111] hover:bg-[#f5f5f5] cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  onClick={handleConfirmCancelOrder}
                  disabled={cancellingId !== null}
                  className="px-4 py-2 rounded-xl bg-[#e52e2e] text-white text-xs font-bold hover:bg-red-700 cursor-pointer disabled:opacity-50"
                >
                  {cancellingId !== null ? 'Đang hủy...' : 'Xác nhận hủy'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
