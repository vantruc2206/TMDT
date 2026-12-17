import { fetchApi } from "./apiClient";

export interface Order {
  id: string;
  order_code: string;
  channel: string;
  customer_name: string;
  customer_phone?: string;
  product_summary: string;
  total: number;
  status: string;
  delivery_status?: string;
  payment_status?: string;
  carrier?: string;
  tracking_code?: string;
  shipping_addr?: string;
  note?: string;
  is_priority: boolean;
  cod_amount?: number;
  ordered_at: string;
}

// ─── GET ORDERS ───────────────────────────────────────────────
export async function getOrders(filters?: {
  channel?: string;
  status?: string;
}): Promise<Order[]> {
  try {
    const apiOrders = await fetchApi<any[]>("/sales/orders");
    if (apiOrders && Array.isArray(apiOrders)) {
      let mapped: Order[] = apiOrders.map(o => {
        // Parse customer name & address from note field
        // Note format: "[Tên - SĐT - Email] Địa chỉ, Thành phố. Ghi chú: ..."
        let customerName = `Khách hàng #${o.user_id}`;
        let shippingAddr = o.note || "Địa chỉ giao hàng";
        if (o.note) {
          const bracketMatch = o.note.match(/^\[(.+?)\]\s*(.*)/);
          if (bracketMatch) {
            const infoParts = bracketMatch[1].split(' - ');
            if (infoParts.length >= 1 && infoParts[0].trim()) {
              customerName = infoParts[0].trim();
            }
            shippingAddr = bracketMatch[2] || o.note;
          }
        }

        // Build product summary with name, not just SKU
        let productSummary = "Đơn hàng tổng hợp";
        if (o.items && o.items.length > 0) {
          const firstItem = o.items[0];
          const itemName = firstItem.product_name || firstItem.name || firstItem.sku;
          productSummary = o.items.length > 1
            ? `${itemName} x${firstItem.quantity} + ${o.items.length - 1} SP khác`
            : `${itemName} x${firstItem.quantity}`;
        }

        // Status mapping
        let mappedStatus = o.status;
        if (o.status === "pending_confirm") mappedStatus = "pending";
        else if (o.status === "confirmed" || o.status === "packed" || o.status === "paid") mappedStatus = "processing";
        else if (
          o.status === "cancelled_by_user" ||
          o.status === "cancelled_timeout" ||
          o.status === "failed_out_of_stock" ||
          o.status === "payment_failed"
        ) {
          mappedStatus = "cancelled";
        }

        // Payment status mapping
        let paymentStatus = "pending_payment";
        if (o.status === "paid") paymentStatus = "paid";
        else if (o.payment_method === "cod") paymentStatus = "pending_payment";

        const rawChannel = (o.source || "website").toLowerCase();
        const normalizedChannel = rawChannel === "web" ? "website" : rawChannel;

        return {
          id: String(o.id),
          order_code: `ORD-${o.id}`,
          channel: normalizedChannel,
          customer_name: customerName,
          product_summary: productSummary,
          total: o.total_amount || 0,
          status: mappedStatus,
          delivery_status: o.status,
          payment_status: paymentStatus,
          is_priority: false,
          ordered_at: o.created_at ? new Date(o.created_at).toLocaleDateString("vi-VN") : "Hôm nay",
          shipping_addr: shippingAddr,
        };
      });
      if (filters?.channel && filters.channel !== "all") {
        mapped = mapped.filter((o) => o.channel === filters.channel);
      }
      if (filters?.status) {
        mapped = mapped.filter((o) => o.status === filters.status);
      }
      return mapped;
    }
  } catch (err) {
    console.warn("Backend orders API error", err);
  }

  return [];
}

// ─── UPDATE ORDER STATUS ──────────────────────────────────────
const ADMIN_TO_BACKEND_STATUS: Record<string, string> = {
  pending: "pending_confirm",
  processing: "confirmed",
  shipping: "shipping",
  delivered: "delivered",
  cancelled: "cancelled_by_user",
};

export async function updateOrderStatus(
  id: string,
  status: string
): Promise<boolean> {
  try {
    const numericId = id.replace(/[^0-9]/g, "");
    if (numericId) {
      const backendStatus = ADMIN_TO_BACKEND_STATUS[status] || status;
      const res = await fetchApi(`/sales/orders/${numericId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: backendStatus }),
      });
      return res !== null;
    }
  } catch (err) {
    console.warn("Backend updateOrderStatus error", err);
  }
  return false;
}

// ─── CREATE ORDER ─────────────────────────────────────────────
export async function createOrder(
  data: Partial<Order> & { items?: { sku: string; quantity: number }[]; shipping_fee?: number }
): Promise<Order | null> {
  try {
    const payload = {
      items: data.items && data.items.length > 0 ? data.items : [],
      shipping_fee: data.shipping_fee ?? 0,
      source: data.channel === "website" ? "web" : (data.channel || "web"),
      note: data.note || `Đơn tạo từ Admin panel cho ${data.customer_name || "Khách lẻ"}`
    };
    if (payload.items.length === 0) return null;
    const res = await fetchApi<any>("/sales/orders", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    if (res && res.id) {
      return {
        id: String(res.id),
        order_code: `ORD-${res.id}`,
        channel: data.channel || "website",
        customer_name: data.customer_name || "Khách lẻ",
        product_summary: data.product_summary || "Sản phẩm chọn mua x1",
        total: res.total_amount || 0,
        status: "pending",
        delivery_status: "waiting_pickup",
        payment_status: "pending_payment",
        is_priority: false,
        ordered_at: new Date().toISOString(),
        shipping_addr: data.shipping_addr || "Việt Nam",
      };
    }
  } catch (err) {
    console.warn("Backend createOrder error", err);
  }
  return null;
}

// ─── ORDER COUNTS BY STATUS ───────────────────────────────────
export async function getOrderStatusCounts(): Promise<Record<string, number>> {
  const all = await getOrders();
  const counts: Record<string, number> = {};
  all.forEach((o) => {
    counts[o.status] = (counts[o.status] || 0) + 1;
  });
  return counts;
}
