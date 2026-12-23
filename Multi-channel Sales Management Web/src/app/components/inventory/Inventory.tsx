import { Fragment, useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Warehouse, AlertTriangle, TrendingDown, ArrowUpDown, Plus, Search,
  Download, Printer, QrCode, Package, RefreshCw, CheckCircle, XCircle,
  ChevronUp, ChevronDown, Truck, RotateCcw, Activity, Image, Calendar, ChevronRight
} from "lucide-react";
import { formatVND } from "../../data/mockData";
import { useTheme } from "../Layout";
import {
  getInventory,
  adjustStock,
  saveStocktake,
  getStockMovements,
  getStockImports,
  completeStockImport,
} from "../../../lib/services/inventoryService";

export function Inventory() {
  const { dark } = useTheme();
  const [activeTab, setActiveTab] = useState<"stock" | "movements" | "po">("stock");
  const [search, setSearch] = useState("");
  const [showStocktake, setShowStocktake] = useState(false);
  const [inventoryItemsData, setInventoryItemsData] = useState<any[]>([]);
  const [stockMovements, setStockMovements] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [stockModal, setStockModal] = useState<{ item: any; type: "in" | "out" } | null>(null);
  const [stockQty, setStockQty] = useState(0);
  const [stockReason, setStockReason] = useState("");
  const [stocktakeValues, setStocktakeValues] = useState<Record<string, number>>({});

  const [isUpdating, setIsUpdating] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());

  const toggleGroup = (groupKey: string) => {
    const next = new Set(collapsedGroups);
    if (next.has(groupKey)) next.delete(groupKey);
    else next.add(groupKey);
    setCollapsedGroups(next);
  };

  async function loadInventory() {
    const [items, moves, imports] = await Promise.all([
      getInventory(),
      getStockMovements(),
      getStockImports(),
    ]);
    setInventoryItemsData(items);
    const nameBySku = new Map(items.map((i) => [i.sku, i.name]));
    const availBySku = new Map(items.map((i) => [i.sku, i.available]));

    setStockMovements(
      moves.map((m: any) => ({
        time: m.created_at ? new Date(m.created_at).toLocaleString("vi-VN") : "—",
        sku: m.sku,
        name: nameBySku.get(m.sku) || m.sku,
        type: m.quantity_change >= 0 ? "in" : "out",
        qty: m.quantity_change,
        reason: m.reference_id || m.movement_type || "Điều chỉnh",
        remaining: availBySku.get(m.sku) ?? "—",
      }))
    );

    setPurchaseOrders(
      imports.map((imp: any) => ({
        rawId: imp.id,
        id: imp.code || `PO-${imp.id}`,
        supplier: imp.supplier_id ? `NCC #${imp.supplier_id}` : "Nhà cung cấp",
        items: (imp.items || []).length,
        qty: (imp.items || []).reduce((s: number, it: any) => s + (it.quantity || 0), 0),
        total: Number(imp.total_amount || 0),
        status: imp.status === "completed" ? "delivered" : imp.status === "draft" ? "pending" : imp.status,
        date: imp.created_at ? new Date(imp.created_at).toLocaleDateString("vi-VN") : "—",
        eta: "—",
      }))
    );

    const initValues: Record<string, number> = {};
    items.forEach(i => { initValues[i.sku] = i.available; });
    setStocktakeValues(initValues);
  }

  useEffect(() => {
    loadInventory();
  }, []);

  async function applyStockAdjust() {
    if (!stockModal || stockQty <= 0) {
      toast.error("Vui lòng nhập số lượng lớn hơn 0.");
      return;
    }
    const delta = stockModal.type === "in" ? stockQty : -stockQty;
    setIsUpdating(true);
    const success = await adjustStock(stockModal.item.sku, delta, stockReason);
    setIsUpdating(false);
    if (success) {
      toast.success(`Đã ${stockModal.type === "in" ? "nhập" : "xuất"} kho thành công!`);
      setStockModal(null);
      setStockQty(0);
      setStockReason("");
      loadInventory();
    } else {
      toast.error("Lỗi khi điều chỉnh tồn kho.");
    }
  }

  async function applyStocktake() {
    setIsUpdating(true);
    const success = await saveStocktake(stocktakeValues, inventoryItemsData);
    setIsUpdating(false);
    if (success) {
      toast.success("Đã lưu kết quả kiểm kê!");
      setShowStocktake(false);
      loadInventory();
    } else {
      toast.error("Lỗi khi lưu kết quả kiểm kê.");
    }
  }

  const textPrimary = dark ? "text-white" : "text-gray-900";
  const textSec = dark ? "text-gray-400" : "text-gray-500";
  const cardBg = dark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-200";
  const rowHover = dark ? "hover:bg-gray-800" : "hover:bg-gray-50";
  const inputBg = dark ? "bg-gray-800 border-gray-700 text-white placeholder-gray-500" : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400";
  const divider = dark ? "border-gray-800" : "border-gray-100";

  const filtered = inventoryItemsData.filter(item =>
    !search ||
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.sku.toLowerCase().includes(search.toLowerCase()) ||
    (item.variantLabel && item.variantLabel.toLowerCase().includes(search.toLowerCase()))
  );

  // Group filtered inventory items by product so variants appear together with product totals
  const groupedProducts = (() => {
    const groups = new Map<string, {
      groupKey: string;
      name: string;
      img?: string;
      location: string;
      available: number;
      pending: number;
      total: number;
      value: number;
      variants: any[];
    }>();

    for (const item of filtered) {
      const groupKey = String(item.product_id || item.name);
      const existing = groups.get(groupKey);
      if (!existing) {
        groups.set(groupKey, {
          groupKey,
          name: item.name,
          img: item.img,
          location: item.location || "—",
          available: Number(item.available) || 0,
          pending: Number(item.pending) || 0,
          total: Number(item.total) || 0,
          value: Number(item.value) || 0,
          variants: [item],
        });
      } else {
        existing.available += Number(item.available) || 0;
        existing.pending += Number(item.pending) || 0;
        existing.total += Number(item.total) || 0;
        existing.value += Number(item.value) || 0;
        if (!existing.img && item.img) existing.img = item.img;
        existing.variants.push(item);
      }
    }

    return Array.from(groups.values()).map(g => {
      const hasCritical = g.variants.some(v => v.status === "critical");
      const hasWarning = g.variants.some(v => v.status === "warning");
      const status = g.available <= 0 ? "critical" : (hasCritical || hasWarning ? "warning" : "ok");
      return { ...g, status };
    });
  })();

  const totalValue = inventoryItemsData.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
  const criticalCount = inventoryItemsData.filter(i => i.status === "critical").length;
  const warningCount = inventoryItemsData.filter(i => i.status === "warning").length;

  const statusBadge = (s: string) => {
    if (s === "ok") return <span className="px-2 py-0.5 text-xs rounded-full bg-green-50 text-green-600">Bình thường</span>;
    if (s === "warning") return <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-50 text-yellow-600 font-medium">Sắp hết</span>;
    return <span className="px-2 py-0.5 text-xs rounded-full bg-red-50 text-red-600 font-medium animate-pulse">Nguy hiểm</span>;
  };

  const poStatusBadge = (s: string) => {
    const map: Record<string, string> = {
      delivered: "bg-green-100 text-green-700",
      shipping: "bg-blue-100 text-blue-700",
      pending: "bg-yellow-100 text-yellow-700",
      cancelled: "bg-red-100 text-red-700",
    };
    const labels: Record<string, string> = {
      delivered: "Đã nhận", shipping: "Đang giao", pending: "Chờ xử lý", cancelled: "Đã hủy"
    };
    return <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${map[s]}`}>{labels[s]}</span>;
  };

  function handleExportInventory() {
    if (filtered.length === 0) {
      toast.info("Không có dữ liệu kho để xuất.");
      return;
    }
    const headers = ["SKU", "Tên sản phẩm", "Kho", "Khả dụng", "Đang giữ chỗ", "Tổng kho", "Đơn giá", "Giá trị"];
    const rows = filtered.map(i => [
      i.sku,
      `"${(i.name || "").replace(/"/g, '""')}"`,
      `"${(i.location || "").replace(/"/g, '""')}"`,
      i.available,
      i.pending,
      i.total,
      i.unit_price || 0,
      i.value || 0,
    ].join(","));
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ton-kho-neptre-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất ${filtered.length} dòng tồn kho.`);
  }

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className={`font-bold text-xl ${textPrimary}`}>Quản lý kho thông minh</h1>
          <p className={`text-sm ${textSec}`}>Đồng bộ tồn kho tức thời</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${dark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
            <Printer className="w-4 h-4" />
            <span className="hidden sm:block">In tem SKU</span>
          </button>
          <button onClick={() => setShowStocktake(true)} className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${dark ? "border-gray-700 text-gray-300 hover:bg-gray-800" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
            <CheckCircle className="w-4 h-4" />
            <span className="hidden sm:block">Kiểm kê kho</span>
          </button>
          <button onClick={() => setActiveTab("po")} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-600 text-white text-sm font-medium hover:bg-pink-700">
            <Plus className="w-4 h-4" />
            <span>Phiếu nhập kho</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Giá trị tổng kho", value: formatVND(totalValue), icon: Warehouse, color: "text-blue-500", sub: "Vốn hàng tồn" },
          { label: "SKU đang quản lý", value: inventoryItemsData.length, icon: Package, color: "text-green-500", sub: "Master SKU" },
          { label: "Cảnh báo sắp hết", value: `${criticalCount + warningCount} SKU`, icon: AlertTriangle, color: "text-orange-500", sub: `${criticalCount} nguy hiểm, ${warningCount} sắp hết` },
          { label: "Tổng số lượng tồn", value: `${inventoryItemsData.reduce((s, i) => s + (i.total || 0), 0).toLocaleString()} SP`, icon: TrendingDown, color: "text-indigo-500", sub: "Tổng thực tế tại kho" },
        ].map((s, i) => (
          <div key={i} className={`p-4 rounded-2xl border ${cardBg}`}>
            <div className="flex items-center gap-2 mb-2">
              <s.icon className={`w-5 h-5 ${s.color}`} />
              <span className={`text-xs ${textSec}`}>{s.label}</span>
            </div>
            <div className={`font-bold text-lg ${textPrimary}`}>{s.value}</div>
            <div className={`text-xs mt-0.5 ${textSec}`}>{s.sub}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 p-1 rounded-xl border ${dark ? "bg-gray-900 border-gray-800" : "bg-gray-100 border-gray-200"}`}>
        {[
          { id: "stock", label: "Tồn kho", icon: Warehouse },
          { id: "movements", label: "Lịch sử nhập/xuất", icon: Activity },
          { id: "po", label: "Phiếu nhập kho (PO)", icon: Truck },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 flex-1 justify-center py-2 px-3 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? "bg-pink-600 text-white shadow-sm" : dark ? "text-gray-400 hover:text-white" : "text-gray-600 hover:text-gray-900"}`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:block">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Stock Tab */}
      {activeTab === "stock" && (
        <>
          <div className={`flex items-center gap-3 p-3 rounded-xl border ${inputBg}`}>
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm SKU, tên sản phẩm, vị trí kho..." className="flex-1 text-sm bg-transparent outline-none" />
            <button onClick={handleExportInventory} className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg ${dark ? "bg-gray-700 text-gray-300" : "bg-white border border-gray-200 text-gray-600"}`}>
              <Download className="w-3 h-3" />Xuất Excel
            </button>
          </div>

          <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className={`border-b ${dark ? "border-gray-800 bg-gray-800/50" : "border-gray-100 bg-gray-50"}`}>
                    {["", "SKU / Tên sản phẩm", "Vị trí kho", "Khả dụng", "Đang xử lý", "Tổng kho", "Giá trị", "Trạng thái"].map(h => (
                      <th key={h} className={`p-3 text-left text-xs font-semibold ${textSec} whitespace-nowrap`}>{h}</th>
                    ))}
                    <th className={`p-3 text-left text-xs font-semibold ${textSec}`}>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedProducts.map(group => {
                    const isMulti = group.variants.length > 1;
                    const isExpanded = !collapsedGroups.has(group.groupKey);
                    const singleItem = group.variants[0];

                    if (!isMulti && singleItem) {
                      const item = singleItem;
                      return (
                        <tr key={item.sku} className={`border-b last:border-0 ${dark ? "border-gray-800" : "border-gray-50"} ${rowHover} transition-colors ${item.status === "critical" ? dark ? "bg-red-950/20" : "bg-red-50/50" : ""}`}>
                          <td className="p-3" />
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={(item as any).img || ""}
                                alt={item.name}
                                className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                                style={{ border: dark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e5e7ef" }}
                                onError={e => { const t = e.currentTarget; t.style.display='none'; (t.nextElementSibling as HTMLElement).style.display='flex'; }}
                              />
                              <div className={`w-10 h-10 rounded-xl items-center justify-center flex-shrink-0 ${dark ? "bg-gray-800" : "bg-gray-100"}`} style={{display:'none'}}>
                                <Image className="w-5 h-5 text-gray-400" />
                              </div>
                              <div>
                                <div className={`text-sm font-medium ${textPrimary}`}>{item.name}</div>
                                <div className={`text-xs font-mono ${textSec}`}>
                                  {item.sku}
                                  {item.variantLabel && (
                                    <span className="ml-1.5 font-sans text-[11px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                                      {item.variantLabel}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className={`p-3 text-sm font-mono ${dark ? "text-blue-400" : "text-blue-600"}`}>{item.location}</td>
                          <td className="p-3">
                            <span className={`text-sm font-bold ${
                              item.status === "critical" ? "text-red-500" :
                              item.status === "warning" ? "text-yellow-500" : "text-green-500"
                            }`}>
                              {item.available}
                            </span>
                          </td>
                          <td className={`p-3 text-sm ${textSec}`}>{item.pending}</td>
                          <td className={`p-3 text-sm font-medium ${textPrimary}`}>{item.total}</td>
                          <td className={`p-3 text-sm ${textPrimary}`}>{formatVND(Number(item.value) || 0)}</td>
                          <td className="p-3">{statusBadge(item.status)}</td>
                          <td className="p-3">
                            <div className="flex gap-1">
                              <button
                                onClick={() => { setStockModal({ item, type: "in" }); setStockQty(0); setStockReason(""); }}
                                className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 text-xs" title="Nhập kho">
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => { setStockModal({ item, type: "out" }); setStockQty(0); setStockReason(""); }}
                                className="p-1.5 rounded-lg text-orange-500 hover:bg-orange-50 text-xs" title="Xuất kho">
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <Fragment key={group.groupKey}>
                        {/* Parent Product Summary Row */}
                        <tr
                          onClick={() => toggleGroup(group.groupKey)}
                          className={`cursor-pointer border-b ${dark ? "border-gray-800 bg-gray-800/20" : "border-gray-100 bg-gray-50/40"} ${rowHover} transition-colors`}
                        >
                          <td className="p-3">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); toggleGroup(group.groupKey); }}
                              className={`p-1 rounded-lg transition-transform ${isExpanded ? "rotate-90" : ""} ${dark ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}
                            >
                              <ChevronRight className="w-4 h-4 text-gray-400" />
                            </button>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={group.img || ""}
                                alt={group.name}
                                className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                                style={{ border: dark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e5e7ef" }}
                                onError={e => { const t = e.currentTarget; t.style.display='none'; (t.nextElementSibling as HTMLElement).style.display='flex'; }}
                              />
                              <div className={`w-10 h-10 rounded-xl items-center justify-center flex-shrink-0 ${dark ? "bg-gray-800" : "bg-gray-100"}`} style={{display:'none'}}>
                                <Image className="w-5 h-5 text-gray-400" />
                              </div>
                              <div>
                                <div className={`text-sm font-semibold ${textPrimary}`}>{group.name}</div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${dark ? "bg-indigo-950/60 text-indigo-300" : "bg-indigo-50 text-indigo-700"}`}>
                                    {group.variants.length} biến thể · Tổng cộng
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className={`p-3 text-sm font-mono ${dark ? "text-blue-400" : "text-blue-600"}`}>{group.location}</td>
                          <td className="p-3">
                            <span className={`text-sm font-bold ${
                              group.status === "critical" ? "text-red-500" :
                              group.status === "warning" ? "text-yellow-500" : "text-green-500"
                            }`}>
                              {group.available}
                            </span>
                          </td>
                          <td className={`p-3 text-sm font-medium ${textSec}`}>{group.pending}</td>
                          <td className={`p-3 text-sm font-bold ${textPrimary}`}>{group.total}</td>
                          <td className={`p-3 text-sm font-semibold ${textPrimary}`}>{formatVND(group.value)}</td>
                          <td className="p-3">{statusBadge(group.status)}</td>
                          <td className={`p-3 text-xs ${textSec}`}>
                            {isExpanded ? "Thu gọn" : "Xem chi tiết"}
                          </td>
                        </tr>

                        {/* Variant Detail Rows */}
                        {isExpanded && group.variants.map((item) => (
                          <tr
                            key={item.sku}
                            className={`border-b ${dark ? "border-gray-800/70 bg-gray-900/40" : "border-gray-100 bg-white"} ${rowHover} transition-colors ${item.status === "critical" ? dark ? "bg-red-950/15" : "bg-red-50/40" : ""}`}
                          >
                            <td className="p-2.5" />
                            <td className="p-2.5 pl-8">
                              <div className="flex items-center gap-2.5">
                                <span className={`text-xs ${textSec}`}>↳</span>
                                <div>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`text-xs font-medium ${textPrimary}`}>
                                      {item.variantLabel || "Mặc định"}
                                    </span>
                                    <span className={`text-[11px] font-mono px-1.5 py-0.5 rounded ${dark ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-600"}`}>
                                      {item.sku}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className={`p-2.5 text-xs font-mono ${textSec}`}>{item.location}</td>
                            <td className="p-2.5">
                              <span className={`text-xs font-bold ${
                                item.status === "critical" ? "text-red-500" :
                                item.status === "warning" ? "text-yellow-500" : "text-green-500"
                              }`}>
                                {item.available}
                              </span>
                            </td>
                            <td className={`p-2.5 text-xs ${textSec}`}>{item.pending}</td>
                            <td className={`p-2.5 text-xs font-medium ${textPrimary}`}>{item.total}</td>
                            <td className={`p-2.5 text-xs ${textPrimary}`}>{formatVND(Number(item.value) || 0)}</td>
                            <td className="p-2.5">{statusBadge(item.status)}</td>
                            <td className="p-2.5">
                              <div className="flex gap-1">
                                <button
                                  onClick={() => { setStockModal({ item, type: "in" }); setStockQty(0); setStockReason(""); }}
                                  className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 text-xs" title="Nhập kho">
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => { setStockModal({ item, type: "out" }); setStockQty(0); setStockReason(""); }}
                                  className="p-1.5 rounded-lg text-orange-500 hover:bg-orange-50 text-xs" title="Xuất kho">
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>


        </>
      )}

      {/* Movements Tab */}
      {activeTab === "movements" && (
        <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${dark ? "border-gray-800 bg-gray-800/50" : "border-gray-100 bg-gray-50"}`}>
                  {["Thời gian", "SKU", "Tên sản phẩm", "Loại", "Số lượng", "Lý do", "Tồn sau"].map(h => (
                    <th key={h} className={`p-3 text-left text-xs font-semibold ${textSec}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stockMovements.map((m, i) => (
                  <tr key={i} className={`border-b last:border-0 ${dark ? "border-gray-800" : "border-gray-50"} ${rowHover} transition-colors`}>
                    <td className={`p-3 text-xs ${textSec}`}>{m.time}</td>
                    <td className={`p-3 text-xs font-mono ${dark ? "text-blue-400" : "text-blue-600"}`}>{m.sku}</td>
                    <td className={`p-3 text-sm ${textPrimary}`}>{m.name}</td>
                    <td className="p-3">
                      <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full w-fit ${m.type === "in" ? "bg-green-100 text-green-700" :
                        m.type === "out" ? "bg-blue-100 text-blue-700" :
                          "bg-red-100 text-red-700"
                        }`}>
                        {m.type === "in" ? <ChevronUp className="w-3 h-3" /> : m.type === "out" ? <ChevronDown className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {m.type === "in" ? "Nhập kho" : m.type === "out" ? "Xuất kho" : "Hàng lỗi"}
                      </span>
                    </td>
                    <td className={`p-3 text-sm font-bold ${m.qty > 0 ? "text-green-500" : "text-red-500"}`}>
                      {m.qty > 0 ? "+" : ""}{m.qty}
                    </td>
                    <td className={`p-3 text-xs ${textSec}`}>{m.reason}</td>
                    <td className={`p-3 text-sm font-medium ${textPrimary}`}>{m.remaining}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PO Tab */}
      {activeTab === "po" && (
        <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={`border-b ${dark ? "border-gray-800 bg-gray-800/50" : "border-gray-100 bg-gray-50"}`}>
                  {["Mã PO", "Nhà cung cấp", "Số mặt hàng", "Tổng số lượng", "Tổng tiền", "Ngày đặt", "Dự kiến nhận", "Trạng thái"].map(h => (
                    <th key={h} className={`p-3 text-left text-xs font-semibold ${textSec} whitespace-nowrap`}>{h}</th>
                  ))}
                  <th className={`p-3 text-xs font-semibold ${textSec}`}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map(po => (
                  <tr key={po.id} className={`border-b last:border-0 ${dark ? "border-gray-800" : "border-gray-50"} ${rowHover} transition-colors`}>
                    <td className={`p-3 text-sm font-mono font-medium ${dark ? "text-blue-400" : "text-blue-600"}`}>{po.id}</td>
                    <td className={`p-3 text-sm ${textPrimary}`}>{po.supplier}</td>
                    <td className={`p-3 text-sm ${textSec}`}>{po.items} SKU</td>
                    <td className={`p-3 text-sm font-medium ${textPrimary}`}>{po.qty.toLocaleString()}</td>
                    <td className={`p-3 text-sm font-semibold ${textPrimary}`}>{formatVND(po.total)}</td>
                    <td className={`p-3 text-sm ${textSec}`}>{po.date}</td>
                    <td className={`p-3 text-sm ${textSec}`}>{po.eta}</td>
                    <td className="p-3">{poStatusBadge(po.status)}</td>
                    <td className="p-3">
                      <div className="flex gap-1">
                        <button className={`p-1.5 rounded-lg text-xs ${dark ? "text-gray-400 hover:bg-gray-700" : "text-gray-400 hover:bg-gray-100"}`}>
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        {(po.status === "shipping" || po.status === "pending") && po.rawId && (
                          <button
                            onClick={async () => {
                              if (await completeStockImport(po.rawId)) {
                                toast.success(`Đã hoàn tất nhập kho phiếu ${po.id}!`);
                                loadInventory();
                              }
                            }}
                            className="p-1.5 rounded-lg text-green-500 hover:bg-green-50 text-xs"
                            title="Xác nhận nhập kho"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stocktake Modal */}
      {showStocktake && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl border w-full max-w-md ${dark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
            <div className={`flex items-center justify-between p-5 border-b ${dark ? "border-gray-800" : "border-gray-100"}`}>
              <h2 className={`font-semibold ${textPrimary}`}>Kiểm kê kho</h2>
              <button onClick={() => setShowStocktake(false)} className={`p-1 rounded-lg ${dark ? "text-gray-400 hover:bg-gray-800" : "text-gray-400 hover:bg-gray-100"}`}>✕</button>
            </div>
            <div className="p-5">
              <p className={`text-sm mb-4 ${textSec}`}>Đối soát định kỳ để cập nhật số lượng thực tế. Sử dụng app điện thoại để quét mã khi kiểm.</p>
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {inventoryItemsData.map(item => (
                  <div key={item.sku} className={`flex items-center gap-3 p-3 rounded-xl ${dark ? "bg-gray-800" : "bg-gray-50"}`}>
                    <QrCode className="w-5 h-5 text-blue-500 flex-shrink-0" />
                    <div className="flex-1">
                      <div className={`text-sm font-medium ${textPrimary}`}>{item.name}</div>
                      <div className={`text-xs ${textSec}`}>Hệ thống: {item.available} khả dụng / {item.total} tổng</div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      value={stocktakeValues[item.sku] ?? item.available}
                      onChange={e => setStocktakeValues(prev => ({ ...prev, [item.sku]: Number(e.target.value) }))}
                      className={`w-20 px-2 py-1 rounded-lg border text-sm text-center outline-none ${dark ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"}`}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className={`flex gap-3 p-5 border-t ${dark ? "border-gray-800" : "border-gray-100"}`}>
              <button onClick={() => setShowStocktake(false)} className={`flex-1 py-2.5 rounded-xl border text-sm ${dark ? "border-gray-700 text-gray-300" : "border-gray-200 text-gray-600"}`}>Hủy</button>
              <button
                onClick={applyStocktake}
                className="flex-1 py-2.5 rounded-xl bg-green-600 text-white text-sm font-medium disabled:opacity-50"
                disabled={isUpdating}
              >
                {isUpdating ? "Đang lưu..." : "Lưu kiểm kê"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stock Adjust Modal */}
      {stockModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className={`rounded-2xl border w-full max-w-sm ${dark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
            <div className={`flex items-center justify-between p-5 border-b ${dark ? "border-gray-800" : "border-gray-100"}`}>
              <h2 className={`font-semibold ${textPrimary}`}>{stockModal.type === "in" ? "📥 Nhập kho" : "📤 Xuất kho"}</h2>
              <button onClick={() => setStockModal(null)} className={`p-1 rounded-lg ${dark ? "text-gray-400 hover:bg-gray-800" : "text-gray-400 hover:bg-gray-100"}`}>✕</button>
            </div>
            <div className="p-5 space-y-3">
              <div className={`p-3 rounded-xl ${dark ? "bg-gray-800" : "bg-gray-50"}`}>
                <div className={`text-sm font-medium ${textPrimary}`}>{stockModal.item.name}</div>
                <div className={`text-xs ${textSec}`}>SKU: {stockModal.item.sku} • Hiện tại: {stockModal.item.available} đơn vị</div>
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${textSec}`}>Số lượng {stockModal.type === "in" ? "nhập" : "xuất"}</label>
                <input
                  type="number"
                  min={1}
                  max={stockModal.type === "out" ? stockModal.item.available : undefined}
                  value={stockQty}
                  onChange={e => setStockQty(Math.max(0, Number(e.target.value)))}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${dark ? "bg-gray-800 border-gray-700 text-white" : "bg-gray-50 border-gray-200 text-gray-900"}`}
                />
              </div>
              <div>
                <label className={`block text-xs font-medium mb-1.5 ${textSec}`}>Lý do</label>
                <input
                  type="text"
                  value={stockReason}
                  onChange={e => setStockReason(e.target.value)}
                  placeholder={stockModal.type === "in" ? "VD: Nhập từ NCC Minh Hà" : "VD: Xuất cho đơn hàng #123"}
                  className={`w-full px-3 py-2 rounded-xl border text-sm outline-none ${dark ? "bg-gray-800 border-gray-700 text-white" : "bg-gray-50 border-gray-200 text-gray-900"}`}
                />
              </div>
            </div>
            <div className={`flex gap-3 p-5 border-t ${dark ? "border-gray-800" : "border-gray-100"}`}>
              <button onClick={() => setStockModal(null)} className={`flex-1 py-2.5 rounded-xl border text-sm ${dark ? "border-gray-700 text-gray-300" : "border-gray-200 text-gray-600"}`}>Hủy</button>
              <button
                onClick={applyStockAdjust}
                disabled={stockQty <= 0 || isUpdating}
                className={`flex-1 py-2.5 rounded-xl text-white text-sm font-medium ${stockModal.type === "in" ? "bg-blue-600 hover:bg-blue-700" : "bg-orange-500 hover:bg-orange-600"} disabled:opacity-50`}
              >
                {isUpdating ? "Đang xử lý..." : stockModal.type === "in" ? "Xác nhận nhập" : "Xác nhận xuất"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
