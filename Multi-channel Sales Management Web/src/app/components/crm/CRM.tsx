import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Users, MessageSquare, Star, Send, Search, Filter, Gift,
  AlertTriangle, Phone, Mail, ShoppingBag, Clock, Plus,
  ChevronRight, Award, BarChart2, Megaphone, CheckSquare, Bell,
  MapPin, Package, XCircle, Camera, FileText, ChevronDown, CheckCircle, Truck, Globe, Lock, X, Edit3, Trash2
} from "lucide-react";
import { formatVND } from "../../data/mockData";
import { useTheme } from "../Layout";
import { getCustomers } from "../../../lib/services/customerService";
import { API_BASE } from "../../../lib/services/apiClient";
import { CreateOrderModal } from "../orders/CreateOrderModal";

const segmentColors: Record<string, string> = {
  "VIP": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Thân thiết": "bg-purple-100 text-purple-700 border-purple-200",
  "Khách mới": "bg-green-100 text-green-700 border-green-200",
  "Quản trị": "bg-blue-100 text-blue-700 border-blue-200",
  "Loyal": "bg-purple-100 text-purple-700 border-purple-200",
  "Regular": "bg-blue-100 text-blue-700 border-blue-200",
  "New": "bg-green-100 text-green-700 border-green-200",
  "At-Risk": "bg-red-100 text-red-700 border-red-200",
};

const quickReplies = [
  "Dạ shop còn hàng ạ! Bạn để lại địa chỉ để shop báo phí ship nhé 😊",
  "Đơn từ HCM thường 1-3 ngày nhận ạ! Shop đóng gói 3 lớp chống móp cẩn thận nha bạn",
  "Sản phẩm làm từ 100% tre nứa xử lý nhiệt, chống ẩm mốc và đạt chuẩn an toàn thực phẩm ạ!",
  "Nếp Tre nhận đơn số lượng lớn cho quán cà phê/homestay và có xuất hóa đơn VAT đầy đủ ạ 🌿",
  "Nếu sản phẩm bị gãy nan hoặc móp méo khi nhận, bạn quay video đồng kiểm để shop đổi mới 100% miễn phí ạ!",
];

const channelColor: Record<string, string> = {
  shopee: "text-orange-500",
  tiktok: "text-gray-700",
  lazada: "text-indigo-500",
  website: "text-blue-500",
};

// Remove type Customer = typeof customers[0];

export function CRM() {
  const { dark } = useTheme();
  const [activeTab, setActiveTab] = useState<"chat" | "customers" | "reviews" | "broadcast">("chat");
  
  // Real API Chat states
  const [apiSessions, setApiSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>("");
  const [currentSessionMessages, setCurrentSessionMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [broadcastMsg, setBroadcastMsg] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoValue, setPromoValue] = useState("");
  const [customersData, setCustomersData] = useState<any[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("Tất cả phân khúc");
  const [customerNote, setCustomerNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [realReviews, setRealReviews] = useState<any[]>([]);
  const [vouchersList, setVouchersList] = useState<any[]>([]);
  const [voucherForm, setVoucherForm] = useState({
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
  const [creatingVoucher, setCreatingVoucher] = useState(false);
  const [editingVoucherId, setEditingVoucherId] = useState<number | null>(null);
  const [notifyVoucher, setNotifyVoucher] = useState<any | null>(null);
  const [notifyForm, setNotifyForm] = useState({
    send_to_all: true,
    selectedUserIds: [] as number[],
    title: "",
    message: "",
  });
  const [sendingNotify, setSendingNotify] = useState(false);

  // Fetch Chat Sessions
  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE}/chat/sessions`);
      if (res.ok) {
        const data = await res.json();
        setApiSessions(data);
        if (data.length > 0 && !selectedSessionId) {
          setSelectedSessionId(data[0].session_id);
        }
      }
    } catch (e) {
      console.warn("Could not fetch real chat sessions:", e);
    }
  };

  // Fetch Messages for selected session
  const fetchMessages = async (sessionId: string) => {
    if (!sessionId) return;
    try {
      const res = await fetch(`${API_BASE}/chat/messages/${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentSessionMessages(data);
      }
      // Mark as read
      fetch(`${API_BASE}/chat/sessions/${sessionId}/read`, { method: "PUT" });
    } catch (e) {
      console.warn("Could not fetch session messages:", e);
    }
  };

  useEffect(() => {
    if (activeTab === "chat") {
      fetchSessions();
      const interval = setInterval(() => {
        fetchSessions();
        if (selectedSessionId) {
          fetchMessages(selectedSessionId);
        }
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [activeTab, selectedSessionId]);

  useEffect(() => {
    if (selectedSessionId) {
      fetchMessages(selectedSessionId);
    }
  }, [selectedSessionId]);

  useEffect(() => {
    if (activeTab !== "reviews") return;
    async function loadReviews() {
      try {
        const prodRes = await fetch(`${API_BASE}/catalog/products?limit=100`);
        if (!prodRes.ok) return;
        const prods = await prodRes.json();
        const collected: any[] = [];
        const results = await Promise.all(
          prods.map(async (p: any) => {
            try {
              const rRes = await fetch(`${API_BASE}/catalog/products/${p.id}/reviews?page=1&page_size=50`);
              if (!rRes.ok) return [];
              const summary = await rRes.json();
              return (summary.reviews || []).map((rev: any) => ({
                id: `${p.id}-${rev.id}`,
                customer: rev.author_name || rev.user_name || `Khách #${rev.user_id}`,
                rating: rev.rating,
                product: p.name,
                channel: "website",
                title: rev.title || "",
                content: rev.content || rev.comment || "(Không có bình luận)",
                isVerified: !!rev.is_verified_purchase,
                date: rev.created_at ? new Date(rev.created_at).toLocaleDateString("vi-VN") : "Gần đây",
              }));
            } catch {
              return [];
            }
          })
        );
        for (const list of results) collected.push(...list);
        setRealReviews(collected);
      } catch (e) {
        console.warn("Could not fetch real reviews:", e);
      }
    }
    loadReviews();
  }, [activeTab]);

  const loadVouchers = async () => {
    try {
      const res = await fetch(`${API_BASE}/marketing/vouchers?include_all=true`);
      if (res.ok) setVouchersList(await res.json());
    } catch (e) {
      console.warn("Could not fetch vouchers:", e);
    }
  };

  useEffect(() => {
    if (activeTab === "broadcast") {
      loadVouchers();
    }
  }, [activeTab]);

  useEffect(() => {
    getCustomers().then(data => {
      setCustomersData(data.map(c => ({
        id: c.id,
        name: c.full_name,
        phone: c.phone || "—",
        email: c.email || "—",
        segment: c.segment || "New",
        loyaltyPoints: c.loyalty_points || 0,
        totalOrders: c.total_orders || 0,
        totalSpent: c.total_spent || 0,
        blacklist: c.is_blacklisted || false,
        note: c.note || "",
        channel: c.channel || "website",
        lastOrder: "Gần đây"
      })));
    });
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "F2") {
        e.preventDefault();
        setShowOrderModal(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredCustomers = customersData.filter(c => {
    const matchSearch = !customerSearch ||
      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      c.phone.includes(customerSearch) ||
      (c.email && c.email.toLowerCase().includes(customerSearch.toLowerCase()));
    const matchSegment = segmentFilter === "Tất cả phân khúc" || c.segment === segmentFilter;
    return matchSearch && matchSegment;
  });

  async function sendChat() {
    if (!chatInput.trim() || !selectedSessionId) return;
    const msgText = chatInput.trim();
    setChatInput("");
    try {
      const res = await fetch(`${API_BASE}/chat/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: selectedSessionId,
          sender_type: "admin",
          sender_name: "NV Tư Vấn",
          message: msgText
        })
      });
      if (res.ok) {
        fetchMessages(selectedSessionId);
        fetchSessions();
      }
    } catch (e) {
      console.error("Failed to send chat message:", e);
    }
  }

  async function saveCustomerNote() {
    if (!selectedCustomer) return;
    setCustomersData(prev => prev.map(c =>
      c.id === selectedCustomer.id ? { ...c, note: customerNote } : c
    ));
    await import('../../../lib/services/customerService').then(m =>
      m.updateCustomer(selectedCustomer.id, { note: customerNote })
    );
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  }

  const textPrimary = dark ? "text-white" : "text-gray-900";
  const textSec = dark ? "text-gray-400" : "text-gray-500";
  const cardBg = dark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200";
  const rowHover = dark ? "hover:bg-gray-800" : "hover:bg-gray-50";
  const inputBg = dark ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500" : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400";
  const divider = dark ? "border-gray-800" : "border-gray-100";

  const displaySessions = apiSessions;

  const activeSessionObj = displaySessions.find(s => s.session_id === selectedSessionId) || displaySessions[0];

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className={`font-bold text-xl ${textPrimary}`}>Chăm sóc khách hàng</h1>
          <p className={`text-sm ${textSec}`}>Chat đa kênh tập trung • {customersData.length} khách hàng</p>
        </div>
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 p-1 rounded-xl ${dark ? "bg-gray-900 border border-gray-800" : "bg-gray-100"}`}>
        {[
          { id: "chat", label: "Chat đa kênh", icon: MessageSquare },
          { id: "customers", label: "Hồ sơ khách hàng", icon: Users },
          { id: "reviews", label: "Đánh giá", icon: Star },
          { id: "broadcast", label: "Gửi hàng loạt", icon: Megaphone },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 flex-1 justify-center py-2 px-2 rounded-lg text-xs font-medium transition-all ${activeTab === tab.id ? "bg-pink-600 text-white shadow-sm" : dark ? "text-gray-400 hover:text-white" : "text-gray-600 hover:text-gray-900"}`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span className="hidden sm:block">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Chat Tab - 3 Column Layout */}
      {activeTab === "chat" && (
        <div className={`rounded-2xl border overflow-hidden ${cardBg}`} style={{ height: 600 }}>
          <div className="flex h-full">
            
            {/* COLUMN 1: Message list sidebar */}
            <div className={`w-80 flex-shrink-0 border-r ${divider} flex flex-col ${dark ? "bg-gray-900" : "bg-white"}`}>
              <div className={`p-3 border-b ${divider}`}>
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${textPrimary}`}>Danh sách cuộc trò chuyện</span>
                  </div>
                  <button className={`p-1.5 rounded-lg text-xs ${dark ? "text-gray-400 hover:bg-gray-800" : "text-gray-500 hover:bg-gray-100"}`}>
                    <Filter className="w-4 h-4" />
                  </button>
                </div>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border focus-within:ring-2 focus-within:ring-blue-500/20 transition-all ${inputBg}`}>
                  <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <input type="text" placeholder="Tìm kiếm phiên chat..." className="flex-1 text-xs bg-transparent outline-none" />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {displaySessions.map(sess => (
                  <div
                    key={sess.session_id}
                    onClick={() => setSelectedSessionId(sess.session_id)}
                    className={`flex gap-3 p-3 cursor-pointer border-b last:border-0 ${divider} transition-colors ${
                      selectedSessionId === sess.session_id ? dark ? "bg-blue-950/40" : "bg-blue-50" : rowHover
                    }`}
                  >
                    <div className="relative flex-shrink-0 mt-1">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm border border-gray-100 ${dark ? "bg-gray-800 text-gray-200" : "bg-blue-100 text-blue-700"}`}>
                        {sess.customer_name?.charAt(0) || "K"}
                      </div>
                      <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white flex items-center justify-center ${dark ? "border-gray-900 bg-blue-600" : "bg-blue-500"} text-white`}>
                        <MessageSquare className="w-2 h-2" />
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-semibold truncate ${textPrimary}`}>{sess.customer_name}</span>
                        {sess.unread_count > 0 ? (
                          <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            {sess.unread_count}
                          </span>
                        ) : sess.is_registered ? (
                          <span className="bg-emerald-100 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-200">
                            Thành viên
                          </span>
                        ) : (
                          <span className="bg-gray-100 text-gray-600 text-[9px] font-medium px-1.5 py-0.5 rounded-full border border-gray-200">
                            Khách vãng lai
                          </span>
                        )}
                      </div>
                      {sess.customer_email && (
                        <div className="text-[10px] text-gray-400 truncate mb-0.5">
                          {sess.customer_email} {sess.customer_phone ? `| ${sess.customer_phone}` : ""}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <span className={`text-xs truncate ${sess.unread_count ? `${textPrimary} font-medium` : textSec}`}>
                          {sess.last_message}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* COLUMN 2: Chat area */}
            <div className={`flex-1 flex flex-col ${dark ? "bg-gray-900" : "bg-gray-50/30"}`}>
              {/* Chat header */}
              <div className={`flex items-center justify-between p-3 border-b ${divider} bg-white dark:bg-gray-900`}>
                <div className="flex items-center gap-3">
                  <span className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm border border-gray-100 ${
                    activeSessionObj?.is_registered ? "bg-emerald-100 text-emerald-800" : (dark ? "bg-gray-800 text-gray-200" : "bg-blue-100 text-blue-700")
                  }`}>
                    {activeSessionObj?.customer_name?.charAt(0) || "K"}
                  </span>
                  <div>
                    <div className={`text-sm font-bold ${textPrimary} flex items-center gap-2`}>
                      {activeSessionObj?.customer_name || "Khách hàng"} 
                      {activeSessionObj?.is_registered ? (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ✓ Thành viên đã đăng ký
                        </span>
                      ) : (
                        <span className="text-[10px] font-normal px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                          Khách vãng lai (Web)
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs mt-0.5">
                      {activeSessionObj?.customer_email && (
                        <span className="text-gray-500">📧 {activeSessionObj.customer_email}</span>
                      )}
                      {activeSessionObj?.customer_phone && (
                        <span className="text-gray-500">📞 {activeSessionObj.customer_phone}</span>
                      )}
                      <span className="text-green-600 flex items-center gap-1 font-medium text-[11px]">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                        Mã phiên: #{activeSessionObj?.session_id?.slice(-8)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages History */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {currentSessionMessages.length === 0 ? (
                  <div className="text-center text-gray-400 text-sm py-10">
                    Chưa có tin nhắn trong phiên chat này.
                  </div>
                ) : (
                  currentSessionMessages.map((msg, i) => {
                    const isAdmin = msg.sender_type === "admin";
                    return (
                      <div key={msg.id || i} className={`flex ${isAdmin ? "justify-end" : "justify-start"} gap-2`}>
                        {!isAdmin && (
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm bg-gray-200 text-gray-700 flex-shrink-0`}>
                            {msg.sender_name?.charAt(0) || "K"}
                          </div>
                        )}
                        <div className="max-w-[70%] flex flex-col">
                          <div className={`p-3 rounded-2xl text-sm shadow-sm whitespace-pre-wrap break-words inline-block w-fit ${
                            isAdmin 
                              ? "bg-pink-600 text-white rounded-tr-sm self-end" 
                              : dark ? "bg-gray-800 text-gray-200 rounded-tl-sm self-start" : "bg-white text-gray-800 border border-gray-100 rounded-tl-sm self-start"
                          }`}>
                            {msg.message}
                          </div>
                          <div className={`text-[10px] text-gray-400 mt-1 ${isAdmin ? "text-right mr-1" : "ml-1"}`}>
                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        {isAdmin && (
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm bg-pink-600 flex-shrink-0`}>
                            NV
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Chat Input area */}
              <div className={`p-3 bg-white border-t ${divider} dark:bg-gray-900`}>
                <div className={`flex items-end gap-2 p-1 rounded-xl border focus-within:ring-2 focus-within:ring-pink-500/20 transition-all ${dark ? "bg-gray-800 border-gray-700 text-white" : "bg-gray-50 border-gray-200 text-gray-900"}`}>
                  <div className="flex-1">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && sendChat()}
                      placeholder="Nhập tin nhắn tư vấn... Nhấn Enter để gửi"
                      className="w-full px-3 py-2 text-sm bg-transparent outline-none h-10"
                    />
                  </div>
                  <button
                    onClick={sendChat}
                    className="p-2 mb-1 mr-1 rounded-lg bg-pink-600 text-white hover:bg-pink-700 transition-colors shadow-sm flex items-center gap-1 font-medium text-xs px-4"
                  >
                    Gửi <Send className="w-3 h-3 ml-1" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === "customers" && (
        <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
          <div className={`flex items-center gap-3 p-4 border-b ${divider}`}>
            <div className={`flex items-center gap-2 flex-1 px-3 py-2 rounded-xl border ${inputBg}`}>
              <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Tìm khách hàng..."
                value={customerSearch}
                onChange={e => setCustomerSearch(e.target.value)}
                className="flex-1 text-sm bg-transparent outline-none"
              />
            </div>
            <select
              value={segmentFilter}
              onChange={e => setSegmentFilter(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
            >
              <option>Tất cả phân khúc</option>
              <option>VIP</option>
              <option>Loyal</option>
              <option>Regular</option>
              <option>New</option>
              <option>At-Risk</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${dark ? "border-gray-800 bg-gray-800/50" : "border-gray-100 bg-gray-50"}`}>
                  {["Khách hàng", "SĐT / Email", "Kênh", "Tổng đơn", "Tổng chi tiêu", "Điểm thưởng", "Phân khúc", "Thao tác"].map(h => (
                    <th key={h} className={`p-3 text-left text-xs font-semibold ${textSec} whitespace-nowrap`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map(c => (
                  <tr key={c.id} className={`border-b last:border-0 ${dark ? "border-gray-800" : "border-gray-50"} ${rowHover} transition-colors ${c.blacklist ? dark ? "bg-red-950/20" : "bg-red-50/50" : ""}`}>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {c.blacklist && <span title="Blacklist"><AlertTriangle className="w-3.5 h-3.5 text-red-500 flex-shrink-0" /></span>}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${dark ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-600"}`}>
                          {c.name[0]}
                        </div>
                        <div>
                          <div className={`text-sm font-medium ${textPrimary}`}>{c.name}</div>
                          <div className={`text-xs ${textSec}`}>Lần cuối: {c.lastOrder}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className={`text-sm ${textPrimary}`}>{c.phone}</div>
                      <div className={`text-xs ${textSec}`}>{c.email}</div>
                    </td>
                    <td className={`p-3 text-sm capitalize ${channelColor[c.channel]}`}>{c.channel}</td>
                    <td className={`p-3 text-sm font-medium ${textPrimary}`}>{c.totalOrders}</td>
                    <td className={`p-3 text-sm font-semibold ${textPrimary}`}>{formatVND(c.totalSpent)}</td>
                    <td className="p-3">
                      <span className={`flex items-center gap-1 text-xs font-medium ${dark ? "text-yellow-400" : "text-yellow-600"}`}>
                        <Star className="w-3 h-3 fill-current" />{c.loyaltyPoints} điểm
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${segmentColors[c.segment]}`}>{c.segment}</span>
                    </td>
                    <td className="p-3">
                      <button onClick={() => setSelectedCustomer(c)} className={`p-1.5 rounded-lg ${dark ? "text-gray-400 hover:bg-gray-700" : "text-gray-400 hover:bg-gray-100"}`}>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reviews Tab */}
      {activeTab === "reviews" && (
        <div className="space-y-3">
          {realReviews.length === 0 ? (
            <div className={`p-8 rounded-2xl border text-center text-sm ${cardBg} ${textSec}`}>
              Chưa có đánh giá sản phẩm nào từ khách hàng.
            </div>
          ) : (
            realReviews.map(review => (
            <div key={review.id} className={`p-4 rounded-2xl border ${cardBg}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${dark ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-600"}`}>
                    {review.customer[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${textPrimary}`}>{review.customer}</span>
                      <span className={`text-xs capitalize ${channelColor[review.channel]}`}>[{review.channel}]</span>
                      <span className={`text-xs ${textSec}`}>{review.date}</span>
                    </div>
                    <div className="flex gap-0.5 my-1">
                      {[1, 2, 3, 4, 5].map(s => (
                        <Star key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
                      ))}
                    </div>
                    <div className={`text-xs ${textSec} mb-1`}>
                      Sản phẩm: {review.product}
                      {review.isVerified && (
                        <span className="ml-2 text-emerald-600 font-medium">• Đã mua hàng</span>
                      )}
                    </div>
                    {review.title && (
                      <div className={`text-sm font-semibold mb-0.5 ${textPrimary}`}>{review.title}</div>
                    )}
                    <p className={`text-sm ${textPrimary}`}>{review.content}</p>
                  </div>
                </div>
                {review.rating <= 2 && (
                  <span className="flex items-center gap-1 text-xs text-red-500 bg-red-50 px-2 py-1 rounded-full border border-red-200 flex-shrink-0">
                    <AlertTriangle className="w-3 h-3" />Cần phản hồi
                  </span>
                )}
              </div>
              {review.rating <= 2 && (
                <div className={`mt-3 pt-3 border-t ${divider} flex gap-2`}>
                  <input type="text" placeholder="Nhập phản hồi công khai..." className={`flex-1 px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`} />
                  <button className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">Gửi</button>
                </div>
              )}
            </div>
          ))
          )}
        </div>
      )}

      {/* Broadcast & Scheduled Promotions Tab */}
      {activeTab === "broadcast" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className={`p-5 rounded-2xl border ${cardBg}`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-semibold ${textPrimary}`}>
                {editingVoucherId ? "✏️ Chỉnh sửa Mã Voucher & Sự kiện" : "⏰ Đặt lịch Sự kiện Khuyến mãi & Voucher tự động"}
              </h3>
              {editingVoucherId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingVoucherId(null);
                    setVoucherForm({ name: "", code: "", visibility: "public", discount_type: "percent", discount_value: 10, max_discount_amount: "", min_order_amount: 0, usage_limit: "", starts_at: "", expires_at: "", notifyMode: "none", notifyUserIds: [] });
                  }}
                  className="text-xs font-medium text-gray-500 hover:text-gray-800 underline cursor-pointer"
                >
                  Hủy sửa
                </button>
              )}
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Tên sự kiện</label>
                  <input
                    type="text"
                    value={voucherForm.name}
                    onChange={e => setVoucherForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="VD: Flash Sale 12.12"
                    className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Mã Voucher *</label>
                  <input
                    type="text"
                    value={voucherForm.code}
                    onChange={e => setVoucherForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                    placeholder="VD: SALE1212"
                    className={`w-full px-3 py-2 rounded-xl border text-sm font-mono uppercase outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Loại giảm</label>
                  <select
                    value={voucherForm.discount_type}
                    onChange={e => setVoucherForm(f => ({ ...f, discount_type: e.target.value as any }))}
                    className={`w-full px-2.5 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                  >
                    <option value="percent">Phần trăm (%)</option>
                    <option value="fixed">Số tiền (đ)</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Giá trị giảm *</label>
                  <input
                    type="number"
                    min={1}
                    value={voucherForm.discount_value}
                    onChange={e => setVoucherForm(f => ({ ...f, discount_value: Number(e.target.value) }))}
                    className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Đơn tối thiểu</label>
                  <input
                    type="number"
                    min={0}
                    value={voucherForm.min_order_amount}
                    onChange={e => setVoucherForm(f => ({ ...f, min_order_amount: Number(e.target.value) }))}
                    className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Giảm tối đa (nếu %)</label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Không giới hạn"
                    value={voucherForm.max_discount_amount}
                    onChange={e => setVoucherForm(f => ({ ...f, max_discount_amount: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Giới hạn lượt dùng</label>
                  <input
                    type="number"
                    min={1}
                    placeholder="Không giới hạn"
                    value={voucherForm.usage_limit}
                    onChange={e => setVoucherForm(f => ({ ...f, usage_limit: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Loại phát hành</label>
                  <select
                    value={voucherForm.visibility}
                    onChange={e => setVoucherForm(f => ({ ...f, visibility: e.target.value as any }))}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${inputBg}`}
                  >
                    <option value="public">Công khai (ai cũng có trên web)</option>
                    <option value="private">Giới hạn / Riêng (gửi thông báo)</option>
                  </select>
                </div>

                {voucherForm.visibility === "private" && (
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
                          onClick={() => setVoucherForm(f => ({ ...f, notifyMode: opt.id as any }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                            voucherForm.notifyMode === opt.id
                              ? "bg-blue-600 text-white border-blue-600"
                              : dark ? "bg-gray-800 border-gray-700 text-gray-300" : "bg-white border-gray-200 text-gray-700"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {voucherForm.notifyMode === "selected" && (
                      <div className={`max-h-36 overflow-y-auto rounded-xl border p-2 space-y-1 ${inputBg}`}>
                        {customersData.length === 0 ? (
                          <p className={`text-xs p-2 ${textSec}`}>Chưa có khách hàng nào.</p>
                        ) : (
                          customersData.map(c => {
                            const uid = Number(c.id);
                            const checked = voucherForm.notifyUserIds.includes(uid);
                            return (
                              <label key={c.id} className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-black/5 text-xs cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => {
                                    setVoucherForm(f => ({
                                      ...f,
                                      notifyUserIds: checked
                                        ? f.notifyUserIds.filter(x => x !== uid)
                                        : [...f.notifyUserIds, uid],
                                    }));
                                  }}
                                />
                                <span className="font-medium">{c.name || c.email}</span>
                                <span className={textSec}>({c.phone || c.email})</span>
                              </label>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Thời gian tự mở (Bắt đầu)</label>
                  <input
                    type="datetime-local"
                    value={voucherForm.starts_at}
                    onChange={e => setVoucherForm(f => ({ ...f, starts_at: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${inputBg}`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-medium mb-1 ${textSec}`}>Thời gian tự tắt (Kết thúc)</label>
                  <input
                    type="datetime-local"
                    value={voucherForm.expires_at}
                    onChange={e => setVoucherForm(f => ({ ...f, expires_at: e.target.value }))}
                    className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${inputBg}`}
                  />
                </div>
              </div>

              <button
                disabled={creatingVoucher}
                onClick={async () => {
                  if (!voucherForm.code.trim()) return toast.error("Vui lòng nhập mã Voucher.");
                  if (voucherForm.visibility === "private" && voucherForm.notifyMode === "selected" && voucherForm.notifyUserIds.length === 0) {
                    return toast.error("Vui lòng chọn ít nhất 1 khách hàng để gửi thông báo.");
                  }
                  setCreatingVoucher(true);
                  try {
                    const payloadBody = {
                      name: voucherForm.name.trim() || undefined,
                      code: voucherForm.code.trim().toUpperCase(),
                      visibility: voucherForm.visibility,
                      discount_type: voucherForm.discount_type,
                      discount_value: voucherForm.discount_value,
                      max_discount_amount: voucherForm.max_discount_amount ? Number(voucherForm.max_discount_amount) : null,
                      min_order_amount: voucherForm.min_order_amount || 0,
                      usage_limit: voucherForm.usage_limit ? Number(voucherForm.usage_limit) : null,
                      starts_at: voucherForm.starts_at ? new Date(voucherForm.starts_at).toISOString() : null,
                      expires_at: voucherForm.expires_at ? new Date(voucherForm.expires_at).toISOString() : null,
                      is_active: true,
                    };
                    const res = await fetch(
                      editingVoucherId ? `${API_BASE}/marketing/vouchers/${editingVoucherId}` : `${API_BASE}/marketing/vouchers`,
                      {
                        method: editingVoucherId ? "PUT" : "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payloadBody),
                      }
                    );
                    if (res.ok) {
                      const savedV = await res.json();
                      if (voucherForm.visibility === "private" && voucherForm.notifyMode !== "none" && savedV?.id) {
                        await fetch(`${API_BASE}/marketing/vouchers/${savedV.id}/send-notification`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            send_to_all: voucherForm.notifyMode === "all",
                            user_ids: voucherForm.notifyMode === "selected" ? voucherForm.notifyUserIds : undefined,
                          }),
                        });
                        toast.success(
                          editingVoucherId
                            ? `Đã cập nhật mã ${savedV.code} & gửi thông báo!`
                            : `Đã tạo mã riêng ${savedV.code} & gửi thông báo lên web!`
                        );
                      } else {
                        toast.success(
                          editingVoucherId
                            ? `Đã cập nhật mã khuyến mãi ${savedV.code}!`
                            : `Đã đặt lịch mã khuyến mãi ${savedV.code}!`
                        );
                      }
                      setEditingVoucherId(null);
                      setVoucherForm({ name: "", code: "", visibility: "public", discount_type: "percent", discount_value: 10, max_discount_amount: "", min_order_amount: 0, usage_limit: "", starts_at: "", expires_at: "", notifyMode: "none", notifyUserIds: [] });
                      loadVouchers();
                    } else {
                      const err = await res.json();
                      toast.error(err.detail || "Không thể lưu mã khuyến mãi.");
                    }
                  } finally {
                    setCreatingVoucher(false);
                  }
                }}
                className="w-full py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <Megaphone className="w-4 h-4" />
                {creatingVoucher ? "Đang lưu..." : editingVoucherId ? "Lưu cập nhật Voucher" : "Tạo & Đặt Lịch Khuyến Mãi"}
              </button>
            </div>
          </div>

          <div className={`p-5 rounded-2xl border ${cardBg} flex flex-col gap-4`}>
            <div>
              <h3 className={`font-semibold mb-3 ${textPrimary}`}>📅 Lịch sự kiện khuyến mãi ({vouchersList.length})</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {vouchersList.length === 0 ? (
                  <p className={`text-xs ${textSec}`}>Chưa có sự kiện khuyến mãi nào.</p>
                ) : (
                  vouchersList.map((v: any) => {
                    const stBadge =
                      v.schedule_status === "active"
                        ? { text: "Đang diễn ra", cls: "bg-green-100 text-green-700" }
                        : v.schedule_status === "scheduled"
                          ? { text: "Đã đặt lịch", cls: "bg-blue-100 text-blue-700" }
                          : v.schedule_status === "paused"
                            ? { text: "Tạm dừng", cls: "bg-yellow-100 text-yellow-700" }
                            : { text: "Đã hết hạn", cls: "bg-gray-200 text-gray-600" };
                    return (
                      <div key={v.id} className={`p-3 rounded-xl border ${dark ? "border-gray-700 bg-gray-800/60" : "border-gray-200 bg-gray-50"} flex items-center justify-between gap-2`}>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-bold text-xs text-blue-600">{v.code}</span>
                            {v.visibility === "private" ? (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-800">
                                <Lock className="w-2.5 h-2.5" /> Giới hạn / Riêng
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800">
                                <Globe className="w-2.5 h-2.5" /> Công khai
                              </span>
                            )}
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${stBadge.cls}`}>{stBadge.text}</span>
                          </div>
                          <div className={`text-xs font-medium truncate ${textPrimary}`}>{v.name || v.code}</div>
                          <div className={`text-[11px] ${textSec}`}>
                            Giảm {v.discount_type === "percent" ? `${v.discount_value}%` : formatVND(v.discount_value)} • Đã dùng {v.used_count}{v.usage_limit ? `/${v.usage_limit}` : ""}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                          <button
                            onClick={() => {
                              const toLocalInput = (iso?: string | null) => {
                                if (!iso) return "";
                                const d = new Date(iso);
                                if (isNaN(d.getTime())) return "";
                                const pad = (n: number) => String(n).padStart(2, "0");
                                return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                              };
                              setEditingVoucherId(v.id);
                              setVoucherForm({
                                name: v.name || "",
                                code: v.code || "",
                                visibility: v.visibility === "private" ? "private" : "public",
                                discount_type: v.discount_type || "percent",
                                discount_value: Number(v.discount_value || 0),
                                max_discount_amount: v.max_discount_amount != null ? String(v.max_discount_amount) : "",
                                min_order_amount: Number(v.min_order_amount || 0),
                                usage_limit: v.usage_limit != null ? String(v.usage_limit) : "",
                                starts_at: toLocalInput(v.starts_at),
                                expires_at: toLocalInput(v.expires_at),
                                notifyMode: "none",
                                notifyUserIds: [],
                              });
                            }}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border cursor-pointer ${dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-300 text-gray-700 hover:bg-white"}`}
                            title="Chỉnh sửa mã này"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Sửa</span>
                          </button>
                          <button
                            onClick={() => {
                              setNotifyVoucher(v);
                              setNotifyForm({
                                send_to_all: true,
                                selectedUserIds: [],
                                title: `Tặng bạn mã ưu đãi ${v.code}`,
                                message: "",
                              });
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                            title="Gửi thông báo mã này lên web"
                          >
                            <Send className="w-3 h-3" />
                            <span>Gửi TB</span>
                          </button>
                          <button
                            onClick={async () => {
                              const wasInactive = !v.is_active;
                              const res = await fetch(`${API_BASE}/marketing/vouchers/${v.id}/toggle`, { method: "PATCH" });
                              if (res.ok) {
                                await loadVouchers();
                                if (wasInactive) {
                                  const toLocalInput = (iso?: string | null) => {
                                    if (!iso) return "";
                                    const d = new Date(iso);
                                    if (isNaN(d.getTime())) return "";
                                    const pad = (n: number) => String(n).padStart(2, "0");
                                    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
                                  };
                                  setEditingVoucherId(v.id);
                                  setVoucherForm({
                                    name: v.name || "",
                                    code: v.code || "",
                                    visibility: v.visibility === "private" ? "private" : "public",
                                    discount_type: v.discount_type || "percent",
                                    discount_value: Number(v.discount_value || 0),
                                    max_discount_amount: v.max_discount_amount != null ? String(v.max_discount_amount) : "",
                                    min_order_amount: Number(v.min_order_amount || 0),
                                    usage_limit: v.usage_limit != null ? String(v.usage_limit) : "",
                                    starts_at: toLocalInput(v.starts_at),
                                    expires_at: toLocalInput(v.expires_at),
                                    notifyMode: "none",
                                    notifyUserIds: [],
                                  });
                                  toast.success(`Đã mở lại mã ${v.code}. Bạn có thể điều chỉnh lại thông tin bên trái.`);
                                }
                              }
                            }}
                            className={`px-2 py-1 rounded-lg text-xs font-medium border cursor-pointer ${dark ? "border-gray-600 text-gray-300 hover:bg-gray-700" : "border-gray-300 text-gray-700 hover:bg-white"}`}
                          >
                            {v.is_active ? "Tạm dừng" : "Mở lại"}
                          </button>
                          <button
                            onClick={async () => {
                              if (!window.confirm(`Xóa mã khuyến mãi ${v.code}?`)) return;
                              const res = await fetch(`${API_BASE}/marketing/vouchers/${v.id}`, { method: "DELETE" });
                              if (res.ok) {
                                toast.success(`Đã xóa mã ${v.code}.`);
                                if (editingVoucherId === v.id) setEditingVoucherId(null);
                                loadVouchers();
                              } else {
                                const err = await res.json().catch(() => ({}));
                                toast.error(err.detail || "Không thể xóa mã này.");
                              }
                            }}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 cursor-pointer"
                            title="Xóa mã"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className={`pt-3 border-t ${dark ? "border-gray-700" : "border-gray-200"}`}>
              <h4 className={`text-sm font-semibold mb-2 ${textPrimary}`}>🏆 Top khách hàng tích điểm</h4>
              {customersData.filter(c => !c.blacklist).sort((a, b) => b.loyaltyPoints - a.loyaltyPoints).slice(0, 3).map((c, i) => (
                <div key={c.id || i} className={`flex items-center gap-3 py-1.5 border-b last:border-0 ${dark ? "border-gray-800" : "border-gray-100"}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600"}`}>{i + 1}</span>
                  <span className={`flex-1 text-xs ${textPrimary}`}>{c.name}</span>
                  <span className={`text-xs font-medium ${dark ? "text-yellow-400" : "text-yellow-600"}`}>{c.loyaltyPoints.toLocaleString()} điểm</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl border w-full max-w-md max-h-[90vh] overflow-y-auto ${dark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
            <div className={`flex items-center justify-between p-5 border-b ${dark ? "border-gray-800" : "border-gray-100"}`}>
              <h2 className={`font-semibold ${textPrimary}`}>Hồ sơ khách hàng</h2>
              <button onClick={() => setSelectedCustomer(null)} className={`p-1 rounded-lg ${dark ? "text-gray-400 hover:bg-gray-800" : "text-gray-400 hover:bg-gray-100"}`}>✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold ${dark ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-600"}`}>
                  {selectedCustomer.name[0]}
                </div>
                <div>
                  <div className={`font-bold text-lg ${textPrimary}`}>{selectedCustomer.name}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${segmentColors[selectedCustomer.segment]}`}>{selectedCustomer.segment}</span>
                  {selectedCustomer.blacklist && <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">⚠️ Blacklist</span>}
                </div>
              </div>
              <div className={`grid grid-cols-2 gap-3 p-3 rounded-xl ${dark ? "bg-gray-800" : "bg-gray-50"}`}>
                <div><div className={`text-xs ${textSec}`}>SĐT</div><div className={`text-sm font-medium ${textPrimary}`}>{selectedCustomer.phone}</div></div>
                <div><div className={`text-xs ${textSec}`}>Email</div><div className={`text-sm ${textPrimary}`}>{selectedCustomer.email}</div></div>
                <div><div className={`text-xs ${textSec}`}>Kênh</div><div className={`text-sm font-medium capitalize ${channelColor[selectedCustomer.channel]}`}>{selectedCustomer.channel}</div></div>
                <div><div className={`text-xs ${textSec}`}>Lần cuối mua</div><div className={`text-sm ${textPrimary}`}>{selectedCustomer.lastOrder}</div></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Đơn hàng", value: selectedCustomer.totalOrders },
                  { label: "Chi tiêu", value: formatVND(selectedCustomer.totalSpent) },
                  { label: "Điểm thưởng", value: `${selectedCustomer.loyaltyPoints}đ` },
                ].map((s, i) => (
                  <div key={i} className={`text-center p-3 rounded-xl ${dark ? "bg-gray-800" : "bg-gray-50"}`}>
                    <div className={`font-bold ${textPrimary}`}>{s.value}</div>
                    <div className={`text-xs ${textSec}`}>{s.label}</div>
                  </div>
                ))}
              </div>
              {selectedCustomer.note && (
                <div className={`p-3 rounded-xl ${dark ? "bg-yellow-950/30 border border-yellow-900" : "bg-yellow-50 border border-yellow-200"}`}>
                  <div className={`text-xs font-medium mb-1 ${dark ? "text-yellow-400" : "text-yellow-700"}`}>Ghi chú nội bộ</div>
                  <p className={`text-sm ${textSec}`}>{selectedCustomer.note}</p>
                </div>
              )}
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${textSec}`}>Thêm ghi chú</label>
                <textarea
                  rows={2}
                  value={customerNote}
                  onChange={e => setCustomerNote(e.target.value)}
                  placeholder="Ghi chú về khách hàng này..."
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none resize-none ${inputBg}`}
                />
                <button
                  onClick={saveCustomerNote}
                  className={`mt-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    noteSaved
                      ? "bg-green-600 text-white"
                      : "bg-pink-600 text-white hover:bg-pink-700"
                  }`}
                >
                  {noteSaved ? "✓ Đã lưu" : "Lưu ghi chú"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showOrderModal && (
        <CreateOrderModal 
          onClose={() => setShowOrderModal(false)}
          initialCustomer={{
            name: activeSessionObj?.customer_name || selectedCustomer?.name,
            phone: selectedCustomer?.phone !== "—" ? selectedCustomer?.phone : "",
            channel: selectedCustomer?.channel || "website"
          }}
        />
      )}

      {/* Modal Gửi thông báo mã ưu đãi lên web */}
      {notifyVoucher && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className={`font-bold text-base flex items-center gap-2 ${textPrimary}`}>
                <Send className="w-4 h-4 text-blue-500" />
                <span>Gửi thông báo mã {notifyVoucher.code}</span>
              </h3>
              <button onClick={() => setNotifyVoucher(null)} className="p-1 rounded-lg hover:bg-gray-100">
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNotifyForm(f => ({ ...f, send_to_all: true }))}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer ${notifyForm.send_to_all ? "bg-blue-600 text-white border-blue-600" : inputBg}`}
                >
                  <Users className="w-3.5 h-3.5" /> Tất cả khách hàng
                </button>
                <button
                  type="button"
                  onClick={() => setNotifyForm(f => ({ ...f, send_to_all: false }))}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer ${!notifyForm.send_to_all ? "bg-blue-600 text-white border-blue-600" : inputBg}`}
                >
                  <CheckSquare className="w-3.5 h-3.5" /> Chọn khách cụ thể
                </button>
              </div>

              {!notifyForm.send_to_all && (
                <div className={`max-h-40 overflow-y-auto rounded-xl border p-2 space-y-1 ${inputBg}`}>
                  {customersData.map(c => {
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
                        <span className="font-medium">{c.name || c.email}</span>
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
              <button onClick={() => setNotifyVoucher(null)} className="px-4 py-2 rounded-xl border text-sm cursor-pointer">
                Hủy
              </button>
              <button
                disabled={sendingNotify}
                onClick={async () => {
                  if (!notifyForm.send_to_all && notifyForm.selectedUserIds.length === 0) {
                    toast.error("Hãy chọn ít nhất 1 khách hàng hoặc chọn Tất cả khách hàng.");
                    return;
                  }
                  setSendingNotify(true);
                  try {
                    const res = await fetch(`${API_BASE}/marketing/vouchers/${notifyVoucher.id}/send-notification`, {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        send_to_all: notifyForm.send_to_all,
                        user_ids: notifyForm.send_to_all ? undefined : notifyForm.selectedUserIds,
                        title: notifyForm.title.trim() || undefined,
                        message: notifyForm.message.trim() || undefined,
                      }),
                    });
                    if (res.ok) {
                      toast.success(`Đã gửi thông báo mã ${notifyVoucher.code} tới khách hàng!`);
                      setNotifyVoucher(null);
                    } else {
                      toast.error("Lỗi khi gửi thông báo.");
                    }
                  } finally {
                    setSendingNotify(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {sendingNotify ? "Đang gửi..." : "Gửi thông báo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
