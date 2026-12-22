import React, { useState, useEffect } from 'react';
import { X, Check, XCircle, QrCode, Banknote, Copy, Clock } from 'lucide-react';
import { Order, Payment, api } from '../services/api';

interface PaymentSimModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  payment: Payment;
  onPaymentComplete: () => void;
  onCancelPayment?: () => void;
}

const PAYMENT_TIMEOUT_SECONDS = 5 * 60; // 5 phút

export const PaymentSimModal: React.FC<PaymentSimModalProps> = ({
  isOpen,
  onClose,
  order,
  payment,
  onPaymentComplete,
  onCancelPayment,
}) => {
  const [paymentStatusResult, setPaymentStatusResult] = useState<'success' | 'failed' | 'expired' | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(PAYMENT_TIMEOUT_SECONDS);
  const [myFundStats, setMyFundStats] = useState<{ total_contributed_vnd: number; orders_count: number } | null>(null);

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 1500);
  };

  // Reset state when opening a new payment
  useEffect(() => {
    if (isOpen) {
      setPaymentStatusResult(null);
      setSecondsLeft(PAYMENT_TIMEOUT_SECONDS);
      setMyFundStats(null);
    }
  }, [isOpen, payment.id]);

  // Real Polling (2 giây/lần) lắng nghe SePay / Ngân hàng
  useEffect(() => {
    if (!isOpen || payment.provider === 'cod' || paymentStatusResult) return;

    const pollInterval = setInterval(async () => {
      try {
        const currentPay = await api.getPaymentStatus(payment.id);
        if (currentPay.status === 'success' || currentPay.status === 'paid') {
          setPaymentStatusResult('success');
          api.getMyCompanionFund().then(setMyFundStats);
        } else if (currentPay.status === 'failed') {
          setPaymentStatusResult('failed');
        }
      } catch (err) {
        console.error('Lỗi auto-polling payment:', err);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [isOpen, payment.id, payment.provider, paymentStatusResult]);

  // 5-minute countdown & auto-cancel on timeout
  useEffect(() => {
    if (!isOpen || payment.provider === 'cod' || paymentStatusResult) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setPaymentStatusResult('expired');
          api.cancelOrder(order.id, 'Tự động hủy do quá 5 phút chưa thanh toán').catch(() => { });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, payment.id, payment.provider, paymentStatusResult, order.id]);

  if (!isOpen) return null;

  const formatVND = (val: number) => `${Math.round(val).toLocaleString('vi-VN')}đ`;
  const formattedAmount = formatVND(payment.amount);

  const productSubtotal =
    order.items && order.items.length > 0
      ? order.items.reduce((sum, it) => sum + Number(it.price_at_order || 0) * Number(it.quantity || 1), 0)
      : Number(order.total_amount || payment.amount);
  const shippingFee = Math.max(0, Number(order.total_amount || payment.amount) - productSubtotal);
  const orderFundContribution = Math.round(productSubtotal * 0.02);

  const displayTotalFund =
    myFundStats && myFundStats.total_contributed_vnd > 0
      ? myFundStats.total_contributed_vnd
      : orderFundContribution;
  const displayOrdersCount =
    myFundStats && myFundStats.orders_count > 0 ? myFundStats.orders_count : 1;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const providerName =
    payment.provider === 'vietqr'
      ? 'Chuyển Khoản VietQR'
      : payment.provider === 'momo'
        ? 'Ví Điện Tử MoMo'
        : payment.provider === 'vnpay'
          ? 'Cổng Thanh Toán VNPay'
          : 'Thanh Toán Khi Nhận Hàng';

  const handleCancelPaymentOnly = () => {
    if (onCancelPayment) {
      onCancelPayment();
    } else {
      onClose();
    }
  };

  // ── SCREEN: PAYMENT SUCCESS ───────────────────────────────────────────────
  if (paymentStatusResult === 'success') {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="w-full max-w-[380px] rounded-3xl overflow-hidden border border-[#DFD3C3] bg-white shadow-2xl animate-scale-up">
          {/* Header */}
          <div className="bg-[#1F4A20] px-6 py-7 text-center relative">
            <button
              onClick={onClose}
              aria-label="Đóng"
              className="absolute right-4 top-4 p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-14 h-14 mx-auto rounded-full bg-white flex items-center justify-center shadow-sm">
              <Check className="w-8 h-8 text-[#1F4A20]" strokeWidth={3} />
            </div>
            <h2 className="mt-3 text-lg font-bold text-white">Thanh toán thành công</h2>
            <p className="mt-1 text-xs text-[#DFD3C3]">
              Đơn hàng #{order.id} · {formattedAmount}
            </p>
          </div>

          <div className="p-5 space-y-4">
            {/* Fund contribution */}
            <div className="rounded-2xl bg-[#F6F1E7] border border-[#DFD3C3] p-4 text-center">
              <p className="text-xs font-semibold text-[#5A4A3E]">Bạn đã góp vào Quỹ Đồng Hành</p>
              <p className="mt-1 text-3xl font-bold text-[#1F4A20]">{formatVND(orderFundContribution)}</p>
              <p className="mt-1 text-xs text-[#5A4A3E]">
                2% × {formatVND(productSubtotal)} giá trị sản phẩm
              </p>
              <div className="mt-3 pt-3 border-t border-[#DFD3C3] flex justify-between text-xs">
                <span className="text-[#5A4A3E]">Tổng bạn đã góp</span>
                <span className="font-bold text-[#2A1D13]">
                  {formatVND(displayTotalFund)} · {displayOrdersCount} đơn
                </span>
              </div>
            </div>

            {/* Receipt */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5A4A3E]">Sản phẩm</span>
                <span className="text-[#2A1D13]">{formatVND(productSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3E]">Phí vận chuyển</span>
                <span className="text-[#1F4A20] font-semibold">
                  {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A4A3E]">Phương thức</span>
                <span className="text-[#2A1D13]">{providerName}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DFD3C3] text-sm">
                <span className="font-semibold text-[#2A1D13]">Tổng thanh toán</span>
                <span className="font-bold text-[#2A1D13]">{formattedAmount}</span>
              </div>
            </div>

            <p className="text-xs text-[#5A4A3E] text-center">
              Khoản góp quỹ được ghi nhận khi đơn giao thành công.
            </p>

            {/* Actions */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={onPaymentComplete}
                className="w-full py-3 rounded-full bg-[#1F4A20] hover:bg-[#163617] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Xem đơn hàng của tôi
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-full border border-[#DFD3C3] text-sm font-semibold text-[#2A1D13] hover:bg-[#F6F1E7] cursor-pointer transition-colors"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── SCREEN: WAITING / EXPIRED / FAILED / COD ──────────────────────────────
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#F6F1E7] w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-[#DFD3C3] animate-scale-up">
        {/* Header */}
        <div className="p-5 bg-[#1F4A20] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {payment.provider === 'cod' ? (
              <Banknote className="w-5 h-5 text-[#DFD3C3] shrink-0" />
            ) : (
              <QrCode className="w-5 h-5 text-[#DFD3C3] shrink-0" />
            )}
            <h3 className="font-serif-heading font-semibold text-base tracking-tight truncate">
              {providerName}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {payment.provider !== 'cod' && !paymentStatusResult && (
              <span className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#163617] text-[#F3D58D] border border-[#2F6A31]">
                <Clock className="w-3 h-3" />
                {mins}:{secs}
              </span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-center">
          {paymentStatusResult === 'expired' ? (
            <div className="py-6 space-y-3">
              <XCircle className="w-16 h-16 text-amber-600 mx-auto" />
              <h2 className="text-xl font-bold text-[#2A1D13]">Giao dịch đã tự hủy</h2>
              <p className="text-xs text-[#5A4A3E] leading-relaxed">
                Đã quá 5 phút mà hệ thống chưa ghi nhận thanh toán cho đơn hàng <strong>#{order.id}</strong>. Đơn hàng đã được tự động hủy để hoàn lại tồn kho.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-full bg-[#1F4A20] hover:bg-[#163617] text-white text-xs font-semibold cursor-pointer mt-2"
              >
                Đóng
              </button>
            </div>
          ) : paymentStatusResult === 'failed' ? (
            <div className="py-6 space-y-3">
              <XCircle className="w-16 h-16 text-red-500 mx-auto" />
              <h2 className="text-xl font-bold text-[#2A1D13]">Thanh Toán Thất Bại</h2>
              <p className="text-xs text-[#5A4A3E]">
                Giao dịch hủy hoặc gặp sự cố. Đơn hàng #{order.id} chuyển sang trạng thái thất bại.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-full bg-[#1F4A20] text-white text-xs font-semibold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          ) : (
            <>
              {/* Total Amount Header */}
              <div className="bg-white p-4 rounded-2xl border border-[#DFD3C3]">
                <span className="text-[11px] text-[#5A4A3E] font-semibold block uppercase tracking-wider">
                  Tổng Số Tiền Cần Thanh Toán
                </span>
                <span className="text-2xl font-bold text-[#1F4A20] tracking-tight">{formattedAmount}</span>
                <span className="text-[11px] text-[#2A1D13] block mt-0.5 font-medium">
                  Mã đơn hàng: #{order.id} · Hộ kinh doanh Thủ công mỹ nghệ Nếp Tre
                </span>
              </div>

              {/* QR Code Display */}
              {payment.provider !== 'cod' ? (
                <div className="space-y-4">
                  <div className="p-4 bg-white border border-[#DFD3C3] rounded-2xl shadow-sm inline-block relative">
                    <img
                      src={payment.qr_code_url || `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=DH${order.id}`}
                      alt="VietQR Payment Code"
                      className="w-56 h-56 mx-auto rounded-xl object-contain"
                    />
                    <span className="inline-flex items-center gap-1.5 mt-3 text-[11px] text-[#1F4A20] font-semibold bg-[#1F4A20]/10 px-3 py-1 rounded-full border border-[#1F4A20]/20">
                      <span className="w-2 h-2 rounded-full bg-[#1F4A20] animate-ping" />
                      Đang chờ xác nhận chuyển khoản...
                    </span>
                  </div>

                  {/* Bank Transfer Info + Copy */}
                  {payment.provider === 'vietqr' && (payment.account_no || payment.memo) && (
                    <div className="bg-white rounded-2xl border border-[#DFD3C3] p-3.5 text-left space-y-2 text-xs">
                      {payment.bank_id && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#5A4A3E]">Ngân hàng</span>
                          <span className="font-bold text-[#2A1D13]">{payment.bank_id}</span>
                        </div>
                      )}
                      {payment.account_name && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#5A4A3E]">Chủ tài khoản</span>
                          <span className="font-bold text-[#2A1D13]">{payment.account_name}</span>
                        </div>
                      )}
                      {payment.account_no && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[#5A4A3E]">Số tài khoản</span>
                          <button
                            type="button"
                            onClick={() => handleCopy('stk', payment.account_no!)}
                            className="inline-flex items-center gap-1.5 font-mono font-bold text-[#1F4A20] hover:underline cursor-pointer"
                          >
                            <span>{payment.account_no}</span>
                            {copiedField === 'stk' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#DFD3C3]/60">
                        <span className="text-[#5A4A3E]">Nội dung CK</span>
                        <button
                          type="button"
                          onClick={() => handleCopy('memo', payment.memo || `DH${order.id}`)}
                          className="inline-flex items-center gap-1.5 font-mono font-bold text-[#1F4A20] bg-[#1F4A20]/10 px-2 py-0.5 rounded-md cursor-pointer"
                        >
                          <span>{payment.memo || `DH${order.id}`}</span>
                          {copiedField === 'memo' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-6 space-y-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200 text-center">
                  <Banknote className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-sm text-[#2A1D13]">Thanh Toán Khi Nhận Hàng (COD)</h4>
                  <p className="text-xs text-[#5A4A3E] leading-relaxed">
                    Đơn hàng của bạn đã được ghi nhận ở trạng thái <strong>Chờ Xác Nhận</strong>. Bạn sẽ thanh toán số tiền{' '}
                    <strong className="text-[#1F4A20]">{formattedAmount}</strong> cho nhân viên giao hàng khi nhận sản phẩm.
                  </p>
                </div>
              )}

              {/* Footer Actions */}
              <div className="space-y-2 pt-2 border-t border-[#DFD3C3]">
                {payment.provider === 'cod' ? (
                  <button
                    type="button"
                    onClick={onPaymentComplete}
                    className="w-full p-3.5 bg-[#1F4A20] hover:bg-[#163617] text-white rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <Check className="w-4 h-4" />
                    Xem Đơn Hàng Của Tôi
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCancelPaymentOnly}
                      className="w-full py-3 rounded-full border border-[#DFD3C3] bg-white hover:bg-red-50 hover:border-red-200 text-xs font-semibold text-[#5A4A3E] hover:text-red-600 transition-colors cursor-pointer"
                    >
                      Hủy thanh toán
                    </button>
                    <p className="text-[11px] text-[#5A4A3E]">
                      Giao dịch sẽ tự động hủy nếu quá 5 phút chưa thanh toán.
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
