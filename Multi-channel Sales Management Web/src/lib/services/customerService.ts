import { fetchApi } from "./apiClient";

export interface Customer {
  id: string;
  full_name: string;
  phone?: string;
  email?: string;
  address?: string;
  segment: string;
  loyalty_points: number;
  total_orders: number;
  total_spent: number;
  is_blacklisted: boolean;
  note?: string;
  channel?: string;
  created_at?: string;
}

// ─── GET CUSTOMERS ────────────────────────────────────────────
export async function getCustomers(): Promise<Customer[]> {
  try {
    const [apiUsers, apiOrders] = await Promise.all([
      fetchApi<any[]>("/auth/users"),
      fetchApi<any[]>("/sales/orders"),
    ]);
    if (apiUsers && Array.isArray(apiUsers)) {
      const orderStats = new Map<number, { count: number; spent: number }>();
      if (apiOrders && Array.isArray(apiOrders)) {
        for (const o of apiOrders) {
          if (!o.user_id) continue;
          const cur = orderStats.get(o.user_id) || { count: 0, spent: 0 };
          cur.count += 1;
          const st = String(o.status || "").toLowerCase();
          if (!st.includes("cancel") && st !== "payment_failed" && st !== "failed_out_of_stock") {
            cur.spent += Number(o.total_amount || 0);
          }
          orderStats.set(o.user_id, cur);
        }
      }

      return apiUsers.map((u) => {
        const st = orderStats.get(u.id) || { count: 0, spent: 0 };
        const segment =
          u.role === "admin"
            ? "Quản trị"
            : st.spent >= 5_000_000
              ? "VIP"
              : st.count >= 2
                ? "Thân thiết"
                : "Khách mới";
        return {
          id: String(u.id),
          full_name: u.full_name || u.email,
          email: u.email,
          phone: u.phone || "",
          segment,
          loyalty_points: Math.floor(st.spent / 10_000),
          total_orders: st.count,
          total_spent: st.spent,
          is_blacklisted: !u.is_active,
          created_at: u.created_at || new Date().toISOString(),
        };
      });
    }
  } catch (err) {
    console.warn("Backend users API error", err);
  }
  return [];
}

// ─── UPDATE CUSTOMER ──────────────────────────────────────────
export async function updateCustomer(
  _id: string,
  _data: Partial<Customer>
): Promise<boolean> {
  return true;
}

// ─── CREATE CUSTOMER ──────────────────────────────────────────
export async function createCustomer(
  data: Omit<Customer, "id">
): Promise<Customer | null> {
  return {
    ...data,
    id: `CUS-${Date.now()}`,
    created_at: new Date().toISOString()
  };
}
