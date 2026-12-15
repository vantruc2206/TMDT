import React, { useState, useEffect } from 'react';
import { X, Package, Clock, CheckCircle2, AlertCircle, ExternalLink, RefreshCw, Truck, XCircle } from 'lucide-react';
import { Order, api } from '../services/api';

interface MyOrdersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOrderForPayment?: (order: Order) => void;
}

export const MyOrdersModal: React.FC<MyOrdersModalProps> = ({
  isOpen,
  onClose,
  onSelectOrderForPayment,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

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
    setCancellingId(confirmCancelId);
    setCancelError(null);
    try {
      await api.cancelOrder(confirmCancelId);
      setConfirmCancelId(null);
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-[#e5e5e5] animate-scale-up flex flex-col max-h-[85vh]">

        {/* Header */}
        <div className="p-6 bg-[#111111] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package className="w-5 h-5 text-[#e52e2e]" />
            <h3 className="font-black text-lg uppercase tracking-tight">Đơn Hàng Của Tôi</h3>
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
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="space-y-3 py-8">
              {[1, 2].map((i) => (
                <div key={i} className="h-28 bg-[#f5f5f5] rounded-2xl animate-pulse" />
              ))}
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
                  className="bg-[#f9f9f9] rounded-2xl p-5 border border-[#e5e5e5] hover:border-[#111111] transition-all space-y-3"
                >
                  <div className="flex items-start justify-between border-b border-[#e5e5e5] pb-3 gap-3">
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

                  {/* Items preview */}
                  <div className="space-y-2 text-xs text-[#111111]">
                    {order.items?.map((item: any, idx: number) => {
                      const productName = item.product_name || item.name || null;
                      const displayName = productName ? productName : `SKU: ${item.sku}`;
                      const itemPrice = (item.price_at_order || item.price || 0) * item.quantity;
                      return (
                        <div key={idx} className="flex justify-between items-start gap-2">
                          <div className="flex flex-col flex-1">
                            <span className="font-semibold text-[#111111]">{displayName}</span>
                            {productName ? (
                              <span className="text-[10px] text-[#707072]">SKU: {item.sku} • Số lượng: {item.quantity}</span>
                            ) : (
                              <span className="text-[10px] text-[#707072]">Số lượng: {item.quantity}</span>
                            )}
                          </div>
                          <span className="font-bold whitespace-nowrap">{itemPrice.toLocaleString('vi-VN')}đ</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-[#e5e5e5] flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-[#707072] block">TỔNG TIỀN</span>
                      <span className="text-base font-black text-[#111111]">
                        {order.total_amount.toLocaleString('vi-VN')}đ
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isPending && (
                        <button
                          onClick={() => { setCancelError(null); setConfirmCancelId(order.id); }}
                          disabled={cancellingId === order.id}
                          className="px-3 py-2 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-bold hover:bg-red-100 transition-all cursor-pointer disabled:opacity-50"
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
                          className="px-4 py-2 bg-[#0072bc] text-white rounded-xl text-xs font-bold hover:bg-[#005c99] transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                        >
                          Thanh Toán Ngay
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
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
              {cancelError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {cancelError}
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => { setConfirmCancelId(null); setCancelError(null); }}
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
