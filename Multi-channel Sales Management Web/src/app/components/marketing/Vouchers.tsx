import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Ticket, Plus, Send, Globe, Lock, Pause, Play, Loader2, X, Users, Calendar, Edit3, Trash2
} from "lucide-react";
import { formatVND } from "../../data/mockData";
import { useTheme } from "../Layout";
import {
  getVouchers, createVoucher, updateVoucher, deleteVoucher, toggleVoucher, sendVoucherNotification,
  type VoucherItem
} from "../../../lib/services/marketingService";
import { getCustomers } from "../../../lib/services/customerService";

export function Vouchers() {
  const { dark } = useTheme();
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<VoucherItem | null>(null);
  const [notifyModalVoucher, setNotifyModalVoucher] = useState<VoucherItem | null>(null);

  const [form, setForm] = useState({
    name: "",
    code: "",
    visibility: "public" as "public" | "private",
    discount_type: "percent" as "percent" | "fixed",
    discount_value: 10,
    max_discount_amount: "",
    min_order_amount: 0,
    usage_limit: "",
    starts_at: "",
    expires_at: "",
    notifyMode: "none" as "none" | "all" | "selected",
    notifyUserIds: [] as number[],
  });

  const [notifyForm, setNotifyForm] = useState({
    send_to_all: true,
    selectedUserIds: [] as number[],
    title: "",
    message: "",
  });

  async function loadData() {
    setLoading(true);
    const [vList, cList] = await Promise.all([getVouchers(), getCustomers()]);
    setVouchers(vList);
    setCustomers(cList);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreate() {
    if (!form.code.trim() || form.discount_value <= 0) {
      toast.error("Vui lòng nhập mã giảm giá và giá trị giảm hợp lệ.");
      return;
    }
    if (form.visibility === "private" && form.notifyMode === "selected" && form.notifyUserIds.length === 0) {
      toast.error("Vui lòng chọn ít nhất 1 khách hàng để gửi thông báo.");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim() || undefined,
      code: form.code.trim().toUpperCase(),
      visibility: form.visibility,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value),
      max_discount_amount: form.max_discount_amount ? Number(form.max_discount_amount) : null,
      min_order_amount: Number(form.min_order_amount) || 0,
      usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      is_active: true,
    };

    const saved = editingVoucher
      ? await updateVoucher(editingVoucher.id, payload)
      : await createVoucher(payload);
    setSaving(false);

    if (!saved) {
      toast.error(editingVoucher ? "Không cập nhật được mã giảm giá." : "Không tạo được mã giảm giá (có thể mã đã tồn tại).");
      return;
    }

    if (form.visibility === "private" && form.notifyMode !== "none") {
      await sendVoucherNotification(saved.id, {
        send_to_all: form.notifyMode === "all",
        user_ids: form.notifyMode === "selected" ? form.notifyUserIds : undefined,
      });
      toast.success(editingVoucher ? `Đã cập nhật mã ${saved.code} & gửi thông báo!` : `Đã tạo mã riêng ${saved.code} và gửi thông báo trên web!`);
    } else {
      toast.success(editingVoucher ? `Đã cập nhật mã ${saved.code}!` : `Đã tạo mã giảm giá ${saved.code}!`);
    }

    setShowCreateModal(false);
    setEditingVoucher(null);
    setForm({
      name: "",
      code: "",
      visibility: "public",
      discount_type: "percent",
      discount_value: 10,
      max_discount_amount: "",
      min_order_amount: 0,
      usage_limit: "",
      starts_at: "",
      expires_at: "",
      notifyMode: "none",
      notifyUserIds: [],
    });
    loadData();
  }

  async function handleToggle(v: VoucherItem) {
    const res = await toggleVoucher(v.id);
    if (res) {
      toast.success(res.is_active ? `Đã kích hoạt mã ${res.code}` : `Đã tạm dừng mã ${res.code}`);
      loadData();
    } else {
      toast.error("Không đổi được trạng thái mã.");
    }
  }

  async function handleSendNotification() {
    if (!notifyModalVoucher) return;
    if (!notifyForm.send_to_all && notifyForm.selectedUserIds.length === 0) {
      toast.error("Hãy chọn ít nhất 1 khách hàng hoặc chọn Gửi tất cả.");
      return;
    }
    setSaving(true);
    const res = await sendVoucherNotification(notifyModalVoucher.id, {
      send_to_all: notifyForm.send_to_all,
      user_ids: notifyForm.send_to_all ? undefined : notifyForm.selectedUserIds,
      title: notifyForm.title.trim() || undefined,
      message: notifyForm.message.trim() || undefined,
    });
    setSaving(false);

    if (res) {
      toast.success(`Đã gửi thông báo mã ${notifyModalVoucher.code} tới khách hàng!`);
      setNotifyModalVoucher(null);
    } else {
      toast.error("Lỗi khi gửi thông báo.");
    }
  }

  const textPrimary = dark ? "text-white" : "text-gray-900";
  const textSec = dark ? "text-gray-400" : "text-gray-500";
  const cardBg = dark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200";
  const inputBg = dark ? "bg-gray-800 border-gray-700 text-white" : "bg-gray-50 border-gray-200 text-gray-900";

  const statusBadge = (s: string) => {
    if (s === "active") return <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700 font-medium">Đang chạy</span>;
    if (s === "scheduled") return <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-700 font-medium">Đã lên lịch</span>;
    if (s === "paused") return <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600 font-medium">Tạm dừng</span>;
    return <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-700 font-medium">Hết hạn / Hết lượt</span>;
  };

  return (
    <div className="p-4 lg:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className={`font-bold text-xl ${textPrimary}`}>Mã giảm giá &amp; Ưu đãi</h1>
          <p className={`text-sm ${textSec}`}>
            Quản lý mã công khai (ai cũng thấy khi thanh toán) và mã giới hạn (gửi qua thông báo web để khách lưu)
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-600 text-white text-sm font-medium hover:bg-pink-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo mã giảm giá</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Tổng mã giảm giá", value: vouchers.length, sub: "Đang quản lý" },
          { label: "Mã công khai", value: vouchers.filter(v => v.visibility !== "private").length, sub: "Khách tự chọn ở thanh toán" },
          { label: "Mã giới hạn / riêng", value: vouchers.filter(v => v.visibility === "private").length, sub: "Gửi qua thông báo & lưu ví" },
          { label: "Tổng lượt đã dùng", value: vouchers.reduce((s, v) => s + (v.used_count || 0), 0), sub: "Lượt áp dụng thành công" },
        ].map((s, i) => (
          <div key={i} className={`p-4 rounded-2xl border ${cardBg}`}>
            <div className={`text-xs ${textSec}`}>{s.label}</div>
            <div className={`font-bold text-xl mt-1 ${textPrimary}`}>{s.value}</div>
            <div className={`text-xs mt-0.5 ${textSec}`}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-pink-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${dark ? "border-gray-800 bg-gray-800/50" : "border-gray-100 bg-gray-50"}`}>
                  {["Mã / Tên chiến dịch", "Loại mã", "Mức giảm", "Đơn tối thiểu", "Lượt dùng", "Trạng thái", "Thao tác"].map(h => (
                    <th key={h} className={`p-3 text-left text-xs font-semibold ${textSec} whitespace-nowrap`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {vouchers.map(v => (
                  <tr key={v.id} className={`border-b last:border-0 ${dark ? "border-gray-800 hover:bg-gray-800/40" : "border-gray-50 hover:bg-gray-50"}`}>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-pink-600 bg-pink-50 dark:bg-pink-950/40 px-2 py-0.5 rounded-lg">
                          {v.code}
                        </span>
                      </div>
                      <div className={`text-xs mt-1 ${textSec}`}>{v.name || "—"}</div>
                    </td>
                    <td className="p-3">
                      {v.visibility === "private" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                          <Lock className="w-3 h-3" /> Giới hạn / Riêng
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          <Globe className="w-3 h-3" /> Công khai (Ai cũng có)
                        </span>
                      )}
                    </td>
                    <td className={`p-3 text-sm font-semibold ${textPrimary}`}>
                      {v.discount_type === "percent"
                        ? `${v.discount_value}%${v.max_discount_amount ? ` (tối đa ${formatVND(v.max_discount_amount)})` : ""}`
                        : formatVND(v.discount_value)}
                    </td>
                    <td className={`p-3 text-sm ${textSec}`}>
                      {v.min_order_amount > 0 ? formatVND(v.min_order_amount) : "0 đ"}
                    </td>
                    <td className={`p-3 text-sm ${textPrimary}`}>
                      {v.used_count} / {v.usage_limit ?? "∞"}
                    </td>
                    <td className="p-3">{statusBadge(v.schedule_status)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            const pad = (n: number) => String(n).padStart(2, "0");
                            const toLocal = (iso?: string | null) => {
                              if (!iso) return "";
                              const d = new Date(iso);
                              if (isNaN(d.getTime())) return "";
                              return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                            };
                            setEditingVoucher(v);
                            setForm({
                              name: v.name || "",
                              code: v.code,
                              visibility: v.visibility === "private" ? "private" : "public",
                              discount_type: v.discount_type,
                              discount_value: v.discount_value,
                              max_discount_amount: v.max_discount_amount != null ? String(v.max_discount_amount) : "",
                              min_order_amount: v.min_order_amount || 0,
                              usage_limit: v.usage_limit != null ? String(v.usage_limit) : "",
                              starts_at: toLocal(v.starts_at),
                              expires_at: toLocal(v.expires_at),
                              notifyMode: "none",
                              notifyUserIds: [],
                            });
                            setShowCreateModal(true);
                          }}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
                          title="Chỉnh sửa"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setNotifyModalVoucher(v);
                            setNotifyForm({
                              send_to_all: true,
                              selectedUserIds: [],
                              title: `Tặng bạn mã ưu đãi ${v.code}`,
                              message: "",
                            });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 text-xs font-medium cursor-pointer"
                          title="Gửi thông báo mã này lên web cho khách hàng"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Gửi thông báo</span>
                        </button>
                        <button
                          onClick={() => handleToggle(v)}
                          className={`p-1.5 rounded-lg text-xs cursor-pointer ${v.is_active ? "text-orange-500 hover:bg-orange-50" : "text-green-600 hover:bg-green-50"}`}
                          title={v.is_active ? "Tạm dừng" : "Kích hoạt"}
                        >
                          {v.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={async () => {
                            if (!window.confirm(`Xóa mã giảm giá ${v.code}?`)) return;
                            const ok = await deleteVoucher(v.id);
                            if (ok) {
                              toast.success(`Đã xóa mã ${v.code}`);
                              loadData();
                            } else {
                              toast.error("Không thể xóa (có thể mã đã phát sinh đơn hàng, hãy chọn Tạm dừng).");
                            }
                          }}
                          className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                          title="Xóa mã"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {vouchers.length === 0 && (
                  <tr>
                    <td colSpan={7} className={`p-8 text-center text-sm ${textSec}`}>
                      Chưa có mã giảm giá nào. Bấm "Tạo mã giảm giá" để bắt đầu.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Voucher Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-2xl border p-6 space-y-4 max-h-[90vh] overflow-y-auto ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className={`font-bold text-lg flex items-center gap-2 ${textPrimary}`}>
                <Ticket className="w-5 h-5 text-pink-600" />
                <span>{editingVoucher ? `Chỉnh sửa mã ${editingVoucher.code}` : "Tạo mã giảm giá mới"}</span>
              </h2>
              <button onClick={() => { setShowCreateModal(false); setEditingVoucher(null); }} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Mã giảm giá *</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                  placeholder="VD: NEPTRE20"
                  className={`w-full px-3 py-2 rounded-xl border text-sm font-mono uppercase outline-none ${inputBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Loại phát hành</label>
                <select
                  value={form.visibility}
                  onChange={e => setForm(f => ({ ...f, visibility: e.target.value as any }))}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                >
                  <option value="public">Công khai (ai cũng thấy)</option>
                  <option value="private">Giới hạn / Riêng (gửi thông báo)</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Tên chương trình</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="VD: Ưu đãi tri ân khách hàng thân thiết"
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Kiểu giảm</label>
                <select
                  value={form.discount_type}
                  onChange={e => setForm(f => ({ ...f, discount_type: e.target.value as any }))}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                >
                  <option value="percent">Phần trăm (%)</option>
                  <option value="fixed">Số tiền cố định (đ)</option>
                </select>
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>
                  Giá trị giảm ({form.discount_type === "percent" ? "%" : "đ"}) *
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.discount_value}
                  onChange={e => setForm(f => ({ ...f, discount_value: Number(e.target.value) }))}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Giảm tối đa (đ, nếu %)</label>
                <input
                  type="number"
                  min={0}
                  value={form.max_discount_amount}
                  onChange={e => setForm(f => ({ ...f, max_discount_amount: e.target.value }))}
                  placeholder="Không giới hạn"
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Đơn tối thiểu (đ)</label>
                <input
                  type="number"
                  min={0}
                  value={form.min_order_amount}
                  onChange={e => setForm(f => ({ ...f, min_order_amount: Number(e.target.value) }))}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Giới hạn số lượt dùng</label>
                <input
                  type="number"
                  min={1}
                  value={form.usage_limit}
                  onChange={e => setForm(f => ({ ...f, usage_limit: e.target.value }))}
                  placeholder="Không giới hạn"
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Hết hạn lúc</label>
                <input
                  type="datetime-local"
                  value={form.expires_at}
                  onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>
            </div>

            {form.visibility === "private" && (
              <div className={`p-3 rounded-xl border space-y-2 ${dark ? "border-amber-800 bg-amber-950/20" : "border-amber-200 bg-amber-50/70"}`}>
                <div className={`text-xs font-semibold ${dark ? "text-amber-200" : "text-amber-900"}`}>
                  Gửi thông báo mã này cho ai khi tạo?
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "none", label: "Chưa gửi ngay" },
                    { id: "all", label: "Tất cả khách hàng" },
                    { id: "selected", label: "Chọn khách cụ thể" },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, notifyMode: opt.id as any }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        form.notifyMode === opt.id
                          ? "bg-blue-600 text-white border-blue-600"
                          : dark ? "bg-gray-800 border-gray-700 text-gray-300" : "bg-white border-gray-200 text-gray-700"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {form.notifyMode === "selected" && (
                  <div className={`max-h-36 overflow-y-auto rounded-xl border p-2 space-y-1 ${inputBg}`}>
                    {customers.map(c => {
                      const uid = Number(c.id);
                      const checked = form.notifyUserIds.includes(uid);
                      return (
                        <label key={c.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-black/5 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setForm(f => ({
                                ...f,
                                notifyUserIds: checked
                                  ? f.notifyUserIds.filter(x => x !== uid)
                                  : [...f.notifyUserIds, uid],
                              }));
                            }}
                          />
                          <span className="font-medium">{c.name || c.full_name || c.email}</span>
                          <span className={textSec}>({c.phone || c.email})</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => { setShowCreateModal(false); setEditingVoucher(null); }} className="px-4 py-2 rounded-xl border text-sm">
                Hủy
              </button>
              <button
                onClick={handleCreate}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-pink-600 text-white text-sm font-medium hover:bg-pink-700 disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : editingVoucher ? "Lưu cập nhật" : "Tạo mã"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send Notification Modal */}
      {notifyModalVoucher && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className={`font-bold text-lg flex items-center gap-2 ${textPrimary}`}>
                <Send className="w-4 h-4 text-blue-500" />
                <span>Gửi thông báo mã {notifyModalVoucher.code}</span>
              </h2>
              <button onClick={() => setNotifyModalVoucher(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNotifyForm(f => ({ ...f, send_to_all: true }))}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 ${notifyForm.send_to_all ? "bg-blue-600 text-white border-blue-600" : inputBg}`}
                >
                  <Users className="w-3.5 h-3.5" /> Tất cả khách hàng
                </button>
                <button
                  type="button"
                  onClick={() => setNotifyForm(f => ({ ...f, send_to_all: false }))}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 ${!notifyForm.send_to_all ? "bg-blue-600 text-white border-blue-600" : inputBg}`}
                >
                  <Calendar className="w-3.5 h-3.5" /> Chọn khách cụ thể
                </button>
              </div>

              {!notifyForm.send_to_all && (
                <div className={`max-h-40 overflow-y-auto rounded-xl border p-2 space-y-1 ${inputBg}`}>
                  {customers.map(c => {
                    const uid = Number(c.id);
                    const checked = notifyForm.selectedUserIds.includes(uid);
                    return (
                      <label key={c.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-black/5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            setNotifyForm(f => ({
                              ...f,
                              selectedUserIds: checked
                                ? f.selectedUserIds.filter(x => x !== uid)
                                : [...f.selectedUserIds, uid],
                            }));
                          }}
                        />
                        <span className="font-medium">{c.name || c.full_name || c.email}</span>
                        <span className={textSec}>({c.phone || c.email})</span>
                      </label>
                    );
                  })}
                </div>
              )}

              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Tiêu đề thông báo</label>
                <input
                  type="text"
                  value={notifyForm.title}
                  onChange={e => setNotifyForm(f => ({ ...f, title: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>

              <div>
                <label className={`block text-xs font-medium mb-1 ${textSec}`}>Nội dung (để trống sẽ tự tạo theo mã)</label>
                <textarea
                  rows={3}
                  value={notifyForm.message}
                  onChange={e => setNotifyForm(f => ({ ...f, message: e.target.value }))}
                  placeholder="VD: Dành riêng cho khách hàng thân thiết..."
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setNotifyModalVoucher(null)} className="px-4 py-2 rounded-xl border text-sm">
                Hủy
              </button>
              <button
                onClick={handleSendNotification}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Đang gửi..." : "Gửi thông báo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
