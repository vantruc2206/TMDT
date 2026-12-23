import React, { useState, useEffect } from 'react';
import {
  X,
  CreditCard,
  ShieldCheck,
  MapPin,
  Tag,
  Truck,
  Lock,
  ArrowRight,
  Sprout,
  Clock,
  Plus,
} from 'lucide-react';
import { CartItem, Order, Payment, api } from '../services/api';
import { PolicySection } from '../pages/PolicyPage';
import {
  FALLBACK_PROVINCES,
  VietnamProvince,
  getVietnamLocations,
  cleanDetailAddress,
  formatFullAddress,
} from '../data/vietnamLocations';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity?: (sku: string, newQty: number) => void;
  onOrderCreated: (order: Order, payment: Payment | null) => void;
  onOpenPolicy?: (section: PolicySection, fromCheckout?: boolean) => void;
}

const FREE_SHIP_THRESHOLD = 250000;

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onOrderCreated,
  onOpenPolicy,
}) => {
  // Bước 1 – Thông tin nhận hàng & Sổ địa chỉ đã lưu
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | 'new'>('new');
  const [saveNewAddress, setSaveNewAddress] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('TP. Hồ Chí Minh');
  const [ward, setWard] = useState('');
  const [provincesList, setProvincesList] = useState<VietnamProvince[]>(FALLBACK_PROVINCES);
  const [deliveryNote, setDeliveryNote] = useState('');

  useEffect(() => {
    getVietnamLocations().then((list) => {
      setProvincesList(list);
      const prov = list.find((p) => p.name === city) || list[0];
      if (prov && !ward) {
        setWard(prov.wards[0] || '');
      }
    });
  }, []);

  const currentProvinceObj = provincesList.find((p) => p.name === city) || provincesList[0];
  const wardsList = currentProvinceObj?.wards || [];

  const applyAddressObj = (addr: any, fallbackEmail?: string) => {
    setSelectedAddressId(addr.id);
    setFullName(addr.receiver_name || '');
    setPhone(addr.phone || '');
    if (fallbackEmail) setEmail(fallbackEmail);
    setAddress(addr.detail || '');
    setCity(addr.province || 'TP. Hồ Chí Minh');
    setWard(addr.ward || addr.district || '');
  };

  useEffect(() => {
    if (!isOpen || !api.getToken()) return;
    Promise.all([
      api.getCurrentUser().catch(() => null),
      api.getAddresses().catch(() => []),
    ]).then(([user, addrs]) => {
      const userEmail = user?.email || '';
      if (userEmail) setEmail(userEmail);
      if (addrs && addrs.length > 0) {
        setSavedAddresses(addrs);
        const def = addrs.find((a: any) => a.is_default) || addrs[0];
        applyAddressObj(def, userEmail);
      } else {
        setSavedAddresses([]);
        setSelectedAddressId('new');
        if (user) {
          setFullName((prev) => prev || user.full_name || '');
          setPhone((prev) => prev || user.phone || '');
        }
      }
    });
  }, [isOpen]);

  // Bước 3 – Phương thức thanh toán
  const [provider, setProvider] = useState<'cod' | 'vietqr'>('vietqr');

  // Bước 4 – Cơ chế đồng ý chủ động 3 ô (MẶC ĐỊNH KHÔNG ĐÁNH DẤU SẴN theo Mục 7.10)
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [agreedMarketing, setAgreedMarketing] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);

  // Voucher
  const [voucherCode, setVoucherCode] = useState('');
  const [appliedVoucherCode, setAppliedVoucherCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [publicVouchers, setPublicVouchers] = useState<any[]>([]);
  const [savedVouchers, setSavedVouchers] = useState<any[]>([]);
  const [showVoucherList, setShowVoucherList] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [defaultShippingFee, setDefaultShippingFee] = useState(25000);
  const [freeShipThreshold, setFreeShipThreshold] = useState(FREE_SHIP_THRESHOLD);

  useEffect(() => {
    if (!isOpen) return;
    api.getShippingConfig().then((cfg) => {
      if (typeof cfg.default_shipping_fee === 'number') setDefaultShippingFee(cfg.default_shipping_fee);
      if (typeof cfg.free_ship_threshold === 'number') setFreeShipThreshold(cfg.free_ship_threshold);
    });
    api.getPublicVouchers().then(setPublicVouchers);
    api.getSavedVouchers().then(setSavedVouchers);
  }, [isOpen]);

  if (!isOpen) return null;

  const rawSubtotal = items.reduce((sum, item) => {
    const price = item.price ?? item.variant?.price ?? item.product?.base_price ?? 0;
    return sum + price * item.quantity;
  }, 0);

  const isFreeShip = rawSubtotal === 0 || (freeShipThreshold > 0 && rawSubtotal >= freeShipThreshold);
  const shippingFee = isFreeShip ? 0 : defaultShippingFee;
  const finalTotal = Math.max(0, rawSubtotal - discountAmount + shippingFee);

  const handleApplyVoucher = async (overrideCode?: string) => {
    const code = (overrideCode ?? voucherCode).trim();
    if (!code) return;
    if (overrideCode) setVoucherCode(overrideCode);
    try {
      const res = await api.applyVoucher(code, rawSubtotal);
      setDiscountAmount(res.discount_applied);
      setAppliedVoucherCode(res.code);
      setErrorMessage('');
      setShowVoucherList(false);
    } catch (err: any) {
      setDiscountAmount(0);
      setAppliedVoucherCode('');
      setErrorMessage(err?.message || 'Mã ưu đãi không hợp lệ hoặc đã hết hạn.');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setErrorMessage('Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng.');
      return;
    }
    if (!agreedPrivacy || !agreedTerms) {
      setErrorMessage(
        'Vui lòng tích chọn cả 2 ô bắt buộc (Đồng ý xử lý dữ liệu cá nhân và Điều kiện giao dịch chung) để đặt hàng.'
      );
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const cleanedDetail = cleanDetailAddress(address, ward, city);
      const formattedAddr = formatFullAddress(cleanedDetail, ward, city);
      const fullDeliveryInfo = `[${fullName} - ${phone} - ${email}] ${formattedAddr}. Ghi chú: ${deliveryNote || 'Không'
        }${agreedMarketing ? ' [Đồng ý nhận tin làng nghề]' : ''}`;
      const orderItems = items.map((i) => ({ sku: i.sku, quantity: i.quantity }));

      // Tự động lưu thông tin người nhận vào Hồ sơ & Sổ địa chỉ
      if (api.getToken()) {
        api
          .updateProfile({
            full_name: fullName.trim(),
            phone: phone.trim(),
          })
          .catch(() => { });

        if ((selectedAddressId === 'new' && saveNewAddress) || savedAddresses.length === 0) {
          await api
            .saveAddress({
              receiver_name: fullName.trim(),
              phone: phone.trim(),
              province: city.trim() || 'TP. Hồ Chí Minh',
              district: '',
              ward: ward.trim(),
              detail: cleanedDetail || address.trim(),
              is_default: savedAddresses.length === 0,
            })
            .catch(() => { });
        }
      }

      const order = await api.createOrder(orderItems, fullDeliveryInfo, undefined, {
        shipping_fee: shippingFee,
        voucher_code: appliedVoucherCode || undefined,
      });

      if (provider === 'cod') {
        try {
          await api.createPayment(order.id, 'cod', finalTotal);
        } catch {
          // Non-fatal
        }
        onOrderCreated(order, null);
        return;
      }

      const payment = await api.createPayment(order.id, 'vietqr', finalTotal);
      onOrderCreated(order, payment);
    } catch (err: any) {
      console.error('Lỗi khởi tạo đơn hàng:', err);
      setErrorMessage(err.message || 'Không thể khởi tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-[#FAF8F4] w-full max-w-3xl rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden border border-[#E2D7C5] max-h-[92dvh] sm:max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-[#2C5E2E] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="bg-[#E2D7C5] text-[#2A1D13] text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
              Nếp Tre
            </span>
            <h2 className="font-serif-heading text-lg font-semibold">
              Thanh toán
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable 1-Page Checkout Form */}
        <form onSubmit={handleCheckoutSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-5">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMessage}
            </div>
          )}

          {/* BƯỚC 1: THÔNG TIN NHẬN HÀNG */}
          <div className="border-b border-[#E2D7C5] pb-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2C5E2E]">
                <MapPin className="w-4 h-4" />
                <span>Bước 1 · Thông tin nhận hàng</span>
              </div>
              {savedAddresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAddressId('new');
                    setAddress('');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2C5E2E] hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Giao tới địa chỉ khác</span>
                </button>
              )}
            </div>

            {/* Sổ địa chỉ đã lưu (chọn nhanh 1 chạm) */}
            {savedAddresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {savedAddresses.map((addr) => {
                  const active = selectedAddressId === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applyAddressObj(addr)}
                      className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer text-xs ${active
                        ? 'border-[#2C5E2E] bg-[#2C5E2E]/5'
                        : 'border-[#E2D7C5] bg-[#FAF8F4] hover:border-[#2C5E2E]/40'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#2A1D13] truncate">
                          {addr.receiver_name} · {addr.phone}
                        </span>
                        {addr.is_default && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#2C5E2E] text-white font-semibold shrink-0">
                            Mặc định
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5A4A3E] mt-1 line-clamp-1">
                        {[addr.detail, addr.ward, addr.district, addr.province].filter(Boolean).join(', ')}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Họ và tên người nhận *"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs focus:border-[#2C5E2E] outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Số điện thoại *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs focus:border-[#2C5E2E] outline-none"
              />
              <input
                type="email"
                placeholder="Email nhận hóa đơn / thông báo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs focus:border-[#2C5E2E] outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={city}
                onChange={(e) => {
                  const nextCity = e.target.value;
                  setCity(nextCity);
                  const prov = provincesList.find((p) => p.name === nextCity);
                  setWard(prov?.wards[0] || '');
                }}
                className="px-3.5 py-2.5 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs focus:border-[#2C5E2E] outline-none"
              >
                {provincesList.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={ward}
                onChange={(e) => setWard(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-[#E2D7C5] bg-[#FAF8F4] text-xs focus:border-[#2C5E2E] outline-none"
              >
                {wardsList.length === 0 && <option value="">Chọn Phường / Xã</option>}
                {wardsList.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <input
                type="text"
                required
                placeholder="Số nhà, tên đường (không cần ghi lại Phường/Xã, Tỉnh/TP) *"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onBlur={() => setAddress((prev) => cleanDetailAddress(prev, ward, city))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D7C5] bg-white text-xs placeholder:text-[#6B655E] focus:border-[#2C5E2E] outline-none"
              />
              {address.trim() && (
                <p className="text-xs text-[#2C5E2E] px-1">
                  Địa chỉ giao đầy đủ: <strong>{formatFullAddress(address, ward, city)}</strong>
                </p>
              )}
            </div>
            <input
              type="text"
              placeholder="Ghi chú giao hàng hoặc yêu cầu xuất hóa đơn VAT (tùy chọn)"
              value={deliveryNote}
              onChange={(e) => setDeliveryNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2D7C5] bg-white text-xs placeholder:text-[#6B655E] focus:border-[#2C5E2E] outline-none"
            />
            {selectedAddressId === 'new' && api.getToken() && (
              <label className="flex items-center gap-2 text-xs text-[#5A4A3E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveNewAddress}
                  onChange={(e) => setSaveNewAddress(e.target.checked)}
                  className="accent-[#2C5E2E]"
                />
                <span>Lưu địa chỉ này vào sổ địa chỉ để tự động điền cho lần mua sau</span>
              </label>
            )}
          </div>

          {/* BƯỚC 2: RÀ SOÁT & SỬA ĐƠN (Luật TMĐT 2025) */}
          <div className="border-b border-[#E2D7C5] pb-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2C5E2E]">
                <Truck className="w-4 h-4" />
                <span>Bước 2 · Rà soát và chỉnh sửa đơn hàng</span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-[#2A1D13] font-medium">
                <Clock className="w-3.5 h-3.5" />
                Giao dự kiến: 2–4 ngày
              </span>
            </div>

            <div className="divide-y divide-[#E2D7C5]">
              {items.map((item) => {
                const name = item.product_name || item.product?.name || item.sku;
                const price = item.price ?? item.variant?.price ?? item.product?.base_price ?? 0;
                return (
                  <div key={item.sku} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#2A1D13] truncate">{name}</p>
                      <p className="text-xs text-[#2A1D13]">
                        {price.toLocaleString('vi-VN')}đ × {item.quantity}
                      </p>
                    </div>
                    {onUpdateQuantity && (
                      <div className="flex items-center border border-[#E2D7C5] rounded-full bg-[#FAF8F4] px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.sku, item.quantity - 1)}
                          className="w-5 h-5 font-bold cursor-pointer"
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.sku, item.quantity + 1)}
                          className="w-5 h-5 font-bold cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    )}
                    <span className="font-bold text-[#2A1D13] w-24 text-right">
                      {(price * item.quantity).toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Voucher */}
            {(() => {
              const publicIds = new Set(publicVouchers.map((v) => String(v.id)));
              const publicCodes = new Set(publicVouchers.map((v) => String(v.code || '').trim().toUpperCase()));
              const activeSavedVouchers = savedVouchers.filter(
                (s) =>
                  !s.is_used &&
                  s.voucher?.schedule_status === 'active' &&
                  s.voucher?.visibility !== 'public' &&
                  !publicIds.has(String(s.voucher.id)) &&
                  !publicCodes.has(String(s.voucher.code || '').trim().toUpperCase())
              );
              const totalSelectable = publicVouchers.length + activeSavedVouchers.length;

              return (
                <div className="space-y-2 pt-1">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#2A1D13] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Nhập mã giảm giá (nếu có)"
                        value={voucherCode}
                        onChange={(e) => setVoucherCode(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#E2D7C5] bg-white text-xs placeholder:text-[#6B655E] uppercase outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyVoucher()}
                      className="px-4 py-2 rounded-xl bg-[#F2ECE1] hover:bg-[#E2D7C5] text-[#2A1D13] text-xs font-semibold cursor-pointer"
                    >
                      Áp dụng
                    </button>
                    {totalSelectable > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowVoucherList((v) => !v)}
                        className="px-3 py-2 rounded-xl border border-[#2C5E2E]/30 bg-[#2C5E2E]/5 hover:bg-[#2C5E2E]/10 text-[#2C5E2E] text-xs font-semibold cursor-pointer shrink-0"
                      >
                        {showVoucherList ? 'Ẩn mã' : `Chọn mã (${totalSelectable})`}
                      </button>
                    )}
                  </div>

                  {showVoucherList && totalSelectable > 0 && (
                    <div className="rounded-xl border border-[#E2D7C5] bg-white p-3 space-y-3 max-h-52 overflow-y-auto">
                      {activeSavedVouchers.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#8C6239]">
                            Mã riêng đã lưu của bạn
                          </div>
                          {activeSavedVouchers.map((sv) => {
                            const v = sv.voucher;
                            return (
                              <div key={sv.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#FAF8F4] border border-[#E2D7C5]/70 text-xs">
                                <div className="min-w-0">
                                  <div className="font-mono font-bold text-[#2C5E2E]">{v.code}</div>
                                  <div className="text-[11px] text-[#5A4A3E] truncate">
                                    {v.name ? `${v.name} · ` : ''}
                                    Giảm {v.discount_type === 'percent' ? `${v.discount_value}%` : `${Number(v.discount_value).toLocaleString('vi-VN')}đ`}
                                    {v.min_order_amount > 0 ? ` · Đơn từ ${Number(v.min_order_amount).toLocaleString('vi-VN')}đ` : ''}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleApplyVoucher(v.code)}
                                  className="px-2.5 py-1 rounded-lg bg-[#2C5E2E] text-white text-[11px] font-semibold hover:bg-[#234B25] cursor-pointer shrink-0"
                                >
                                  Dùng ngay
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {publicVouchers.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-[#2C5E2E]">
                            Mã ưu đãi công khai
                          </div>
                          {publicVouchers.map((v) => (
                            <div key={v.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#FAF8F4] border border-[#E2D7C5]/70 text-xs">
                              <div className="min-w-0">
                                <div className="font-mono font-bold text-[#2C5E2E]">{v.code}</div>
                                <div className="text-[11px] text-[#5A4A3E] truncate">
                                  {v.name ? `${v.name} · ` : ''}
                                  Giảm {v.discount_type === 'percent' ? `${v.discount_value}%` : `${Number(v.discount_value).toLocaleString('vi-VN')}đ`}
                                  {v.min_order_amount > 0 ? ` · Đơn từ ${Number(v.min_order_amount).toLocaleString('vi-VN')}đ` : ''}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleApplyVoucher(v.code)}
                                className="px-2.5 py-1 rounded-lg bg-[#2C5E2E] text-white text-[11px] font-semibold hover:bg-[#234B25] cursor-pointer shrink-0"
                              >
                                Dùng ngay
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Price Summary */}
            <div className="border-t border-[#E2D7C5] pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-[#5A4A3E]">
                <span>Tạm tính hàng hóa:</span>
                <span className="font-semibold text-[#2A1D13]">{rawSubtotal.toLocaleString('vi-VN')}đ</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#2C5E2E] font-semibold">
                  <span>Giảm giá ({appliedVoucherCode}):</span>
                  <span>-{discountAmount.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A4A3E]">
                <span>Phí vận chuyển (đóng gói 3 lớp):</span>
                <span className="font-semibold text-[#2C5E2E]">
                  {shippingFee === 0 ? 'Miễn phí / Hỗ trợ 100%' : `${shippingFee.toLocaleString('vi-VN')}đ`}
                </span>
              </div>
              <div className="flex justify-between text-[#2C5E2E] text-xs">
                <span className="flex items-center gap-1">
                  <Sprout className="w-3.5 h-3.5" /> Trích Quỹ Đồng Hành Nếp Tre (2% giá trị SP, đã nằm trong giá bán):
                </span>
                <span className="font-semibold">{Math.round(rawSubtotal * 0.02).toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#E2D7C5] text-sm font-bold">
                <span>Tổng thanh toán:</span>
                <span className="text-lg text-[#2C5E2E]">{finalTotal.toLocaleString('vi-VN')}đ</span>
              </div>
            </div>
          </div>

          {/* BƯỚC 3: PHƯƠNG THỨC THANH TOÁN */}
          <div className="border-b border-[#E2D7C5] pb-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2C5E2E]">
              <CreditCard className="w-4 h-4" />
              <span>Bước 3 · Phương thức thanh toán</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-2.5 ${provider === 'vietqr'
                  ? 'border-[#2C5E2E] bg-[#2C5E2E]/5'
                  : 'border-[#E2D7C5] bg-[#FAF8F4]'
                  }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={provider === 'vietqr'}
                  onChange={() => setProvider('vietqr')}
                  className="mt-0.5 accent-[#2C5E2E]"
                />
                <div className="text-xs">
                  <p className="font-bold text-[#2A1D13]">Chuyển khoản VietQR</p>
                  <p className="text-xs text-[#5A4A3E] mt-0.5">
                    Tài khoản đứng tên Hộ kinh doanh Thủ công mỹ nghệ Nếp Tre
                  </p>
                </div>
              </label>

              <label
                className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-2.5 ${provider === 'cod'
                  ? 'border-[#2C5E2E] bg-[#2C5E2E]/5'
                  : 'border-[#E2D7C5] bg-[#FAF8F4]'
                  }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={provider === 'cod'}
                  onChange={() => setProvider('cod')}
                  className="mt-0.5 accent-[#2C5E2E]"
                />
                <div className="text-xs">
                  <p className="font-bold text-[#2A1D13]">Thanh toán khi nhận hàng (COD)</p>
                  <p className="text-xs text-[#5A4A3E] mt-0.5">
                    Kiểm tra và quay video đồng kiểm trước khi nhận
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* BƯỚC 4: CƠ CHẾ ĐỒNG Ý CHỦ ĐỘNG (Luật BVDLCN 2025 & NĐ 356/2025/NĐ-CP) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2C5E2E]">
              <ShieldCheck className="w-4 h-4" />
              <span>Bước 4 · Xác nhận đồng ý chủ động</span>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#2A1D13] cursor-pointer">
              <input
                type="checkbox"
                checked={agreedPrivacy}
                onChange={(e) => setAgreedPrivacy(e.target.checked)}
                className="mt-0.5 accent-[#2C5E2E]"
              />
              <span>
                Tôi đồng ý để Nếp Tre thu thập và xử lý họ tên, số điện thoại, địa chỉ, email của tôi nhằm xử lý đơn hàng, giao hàng, đổi trả và hỗ trợ sau bán, theo{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPolicy?.('privacy', true);
                  }}
                  className="font-bold text-[#2C5E2E] underline cursor-pointer"
                >
                  Chính sách bảo vệ dữ liệu cá nhân
                </button>
                . <span className="text-red-600 font-semibold">(bắt buộc để đặt hàng)</span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#5A4A3E] cursor-pointer">
              <input
                type="checkbox"
                checked={agreedMarketing}
                onChange={(e) => setAgreedMarketing(e.target.checked)}
                className="mt-0.5 accent-[#2C5E2E]"
              />
              <span>
                Tôi đồng ý nhận thông tin ưu đãi, bản tin của Nếp Tre qua email/tin nhắn. Tôi có thể rút lại đồng ý bất cứ lúc nào. (không bắt buộc)
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#2A1D13] cursor-pointer">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-0.5 accent-[#2C5E2E]"
              />
              <span>
                Tôi đã đọc và đồng ý với{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPolicy?.('terms', true);
                  }}
                  className="font-bold text-[#2C5E2E] underline cursor-pointer"
                >
                  Điều kiện giao dịch chung
                </button>
                ,{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPolicy?.('shipping', true);
                  }}
                  className="font-bold text-[#2C5E2E] underline cursor-pointer"
                >
                  Chính sách vận chuyển
                </button>
                ,{' '}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPolicy?.('returns', true);
                  }}
                  className="font-bold text-[#2C5E2E] underline cursor-pointer"
                >
                  Chính sách đổi trả
                </button>
                . <span className="text-red-600 font-semibold">(bắt buộc để đặt hàng)</span>
              </span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="w-full py-4 rounded-full bg-[#2C5E2E] hover:bg-[#224924] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? 'Đang xử lý đơn hàng...' : `Xác nhận đặt hàng · ${finalTotal.toLocaleString('vi-VN')}đ`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
