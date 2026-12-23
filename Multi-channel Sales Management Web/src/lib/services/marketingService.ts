import { fetchApi } from "./apiClient";

export interface VoucherItem {
  id: number;
  name?: string;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  max_discount_amount?: number | null;
  min_order_amount: number;
  usage_limit?: number | null;
  used_count: number;
  starts_at?: string | null;
  expires_at?: string | null;
  visibility: "public" | "private";
  is_active: boolean;
  schedule_status: "active" | "scheduled" | "expired" | "paused";
  created_at: string;
}

export async function getVouchers(): Promise<VoucherItem[]> {
  const data = await fetchApi<VoucherItem[]>("/marketing/vouchers?include_all=true");
  return Array.isArray(data) ? data : [];
}

export async function createVoucher(payload: {
  name?: string;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  max_discount_amount?: number | null;
  min_order_amount: number;
  usage_limit?: number | null;
  starts_at?: string | null;
  expires_at?: string | null;
  visibility: "public" | "private";
  is_active?: boolean;
}): Promise<VoucherItem | null> {
  return await fetchApi<VoucherItem>("/marketing/vouchers", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function toggleVoucher(id: number): Promise<VoucherItem | null> {
  return await fetchApi<VoucherItem>(`/marketing/vouchers/${id}/toggle`, {
    method: "PATCH",
  });
}

export async function updateVoucher(
  id: number,
  payload: Partial<{
    name?: string | null;
    code: string;
    discount_type: "percent" | "fixed";
    discount_value: number;
    max_discount_amount?: number | null;
    min_order_amount: number;
    usage_limit?: number | null;
    starts_at?: string | null;
    expires_at?: string | null;
    visibility: "public" | "private";
    is_active?: boolean;
  }>
): Promise<VoucherItem | null> {
  return await fetchApi<VoucherItem>(`/marketing/vouchers/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteVoucher(id: number): Promise<boolean> {
  const res = await fetchApi<{ status: string }>(`/marketing/vouchers/${id}`, {
    method: "DELETE",
  });
  return res?.status === "success";
}

export async function sendVoucherNotification(
  voucherId: number,
  payload: {
    user_ids?: number[];
    send_to_all: boolean;
    title?: string;
    message?: string;
  }
): Promise<{ status: string; notifications_created: number } | null> {
  return await fetchApi<{ status: string; notifications_created: number }>(
    `/marketing/vouchers/${voucherId}/send-notification`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}
