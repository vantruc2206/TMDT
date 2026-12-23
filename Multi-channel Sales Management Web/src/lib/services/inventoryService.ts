import { fetchApi } from "./apiClient";

export interface Batch {
  batch_number: string;
  mfg_date: string;
  exp_date: string;
  quantity: number;
}

export interface InventoryItem {
  id: string | number;
  product_id?: string;
  sku: string;
  name: string;
  variantLabel?: string;
  img?: string;
  available: number;
  pending: number;
  total: number;
  location?: string;
  min_stock: number;
  status: string;
  last_in?: string;
  value?: number;
  unit_price?: number;
  batches?: Batch[];
}

// ─── GET INVENTORY ────────────────────────────────────────────
export async function getInventory(): Promise<InventoryItem[]> {
  try {
    const [apiStock, apiProducts, apiWarehouses] = await Promise.all([
      fetchApi<any[]>("/inventory/stock"),
      fetchApi<any[]>("/catalog/products?limit=100"),
      fetchApi<any[]>("/inventory/warehouses"),
    ]);

    const skuMeta = new Map<string, { name: string; variantLabel?: string; price: number; img?: string; productId: string; isActive: boolean }>();
    if (Array.isArray(apiProducts)) {
      for (const p of apiProducts) {
        if (p.status === "deleted") continue;
        const img = p.images && p.images.length > 0
          ? (p.images.find((i: any) => i.is_primary)?.image_url || p.images[0].image_url)
          : undefined;
        for (const v of p.variants || []) {
          const attrs = v.attributes || {};
          const attrValues = Object.entries(attrs)
            .filter(([k, val]) => val && k !== "brand_name" && k !== "skin_type")
            .map(([, val]) => String(val).trim())
            .filter(Boolean);
          skuMeta.set(v.sku, {
            name: p.name,
            variantLabel: attrValues.join(" · "),
            price: Number(v.price ?? p.base_price ?? 0),
            img: v.image_url || img,
            productId: String(p.id),
            isActive: v.is_active !== false,
          });
        }
      }
    }

    const whMap = new Map<number, string>();
    if (Array.isArray(apiWarehouses)) {
      for (const w of apiWarehouses) whMap.set(w.id, w.name);
    }

    if (apiStock && Array.isArray(apiStock)) {
      return apiStock
        .filter((inv) => {
          const meta = skuMeta.get(inv.sku);
          // Hide deactivated variant SKUs or deleted product SKUs
          return meta ? meta.isActive : true;
        })
        .map((inv, idx) => {
          const meta = skuMeta.get(inv.sku);
          const available = inv.available_quantity ?? Math.max(0, (inv.quantity || 0) - (inv.reserved_quantity || 0));
          return {
            id: inv.id || `INV-${idx}`,
            product_id: meta?.productId || inv.sku,
            sku: inv.sku,
            name: meta?.name || inv.sku,
            variantLabel: meta?.variantLabel,
            img: meta?.img,
            available,
            pending: inv.reserved_quantity || 0,
            total: inv.quantity || 0,
            min_stock: 10,
            status: available <= 0 ? "critical" : (available <= 10 ? "warning" : "ok"),
            location: whMap.get(inv.warehouse_id) || `Kho #${inv.warehouse_id || 1}`,
            value: available * (meta?.price || 0),
            unit_price: meta?.price || 0,
          };
        });
    }
  } catch (err) {
    console.warn("Backend inventory API error", err);
  }
  return [];
}

// ─── GET STOCK MOVEMENTS ──────────────────────────────────────
export async function getStockMovements(): Promise<any[]> {
  const data = await fetchApi<any[]>("/inventory/movements?limit=50");
  return Array.isArray(data) ? data : [];
}

// ─── GET & COMPLETE STOCK IMPORTS (PO) ────────────────────────
export async function getStockImports(): Promise<any[]> {
  const data = await fetchApi<any[]>("/inventory/stock-imports");
  return Array.isArray(data) ? data : [];
}

export async function completeStockImport(importId: number): Promise<boolean> {
  const res = await fetchApi<any>(`/inventory/stock-imports/${importId}/complete`, {
    method: "PATCH",
  });
  return res !== null;
}

// ─── ADJUST STOCK ─────────────────────────────────────────────
export async function adjustStock(
  productIdOrName: string,
  delta: number,
  reason?: string
): Promise<boolean> {
  try {
    const payload = {
      sku: productIdOrName,
      warehouse_id: 1,
      quantity_change: delta,
      movement_type: delta > 0 ? "import" : "export",
      reference_id: reason || "Manual Adjustment"
    };
    const res = await fetchApi("/inventory/movements", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    return res !== null;
  } catch (err) {
    console.warn("Backend adjustStock error", err);
  }
  return false;
}

// ─── GET LOW STOCK ────────────────────────────────────────────
export async function getLowStockItems(): Promise<InventoryItem[]> {
  return (await getInventory()).filter((i) => i.available <= i.min_stock);
}

// ─── SAVE STOCKTAKE ───────────────────────────────────────────
export async function saveStocktake(
  records: Record<string, number>,
  currentItems?: InventoryItem[]
): Promise<boolean> {
  try {
    const currentMap = new Map<string, number>();
    if (currentItems) {
      for (const item of currentItems) currentMap.set(item.sku, item.available);
    }
    for (const [sku, targetQty] of Object.entries(records)) {
      const currentQty = currentMap.get(sku);
      const delta = currentQty !== undefined ? targetQty - currentQty : targetQty;
      if (delta !== 0) {
        await adjustStock(sku, delta, "Kiểm kê kho");
      }
    }
    return true;
  } catch (err) {
    console.warn("Backend saveStocktake error", err);
  }
  return false;
}
