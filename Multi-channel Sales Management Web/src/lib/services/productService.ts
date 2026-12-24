import { fetchApi, API_BASE } from "./apiClient";

export interface ProductVariantItem {
  id?: number;
  sku: string;
  price: number;
  stock?: number;
  is_active?: boolean;
  attributes: Record<string, string>;
}

export interface ProductImageItem {
  id?: number;
  image_url: string;
  sort_order: number;
  is_primary: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category_id?: number;
  category?: string;
  cost_price: number;
  sell_price: number;
  weight?: number;
  barcode?: string;
  status?: string;
  img_url?: string;
  images?: ProductImageItem[];
  sync_status?: string;
  stock?: number;
  sold_this_month?: number;
  channels?: Record<string, boolean>;
  channelConfig?: Record<string, { status: string; reason?: string }>;
  variants?: string[];
  variantItems?: ProductVariantItem[];
  brand_name?: string;
  skin_type?: string;
  dynamicAttributes?: Record<string, string>;
}

// ─── GET ALL PRODUCTS ────────────────────────────────────────
export async function getProducts(): Promise<Product[]> {
  try {
    const [apiProducts, apiCats, apiOrders] = await Promise.all([
      fetchApi<any[]>("/catalog/products?limit=100"),
      fetchApi<any[]>("/catalog/categories"),
      fetchApi<any[]>("/sales/orders"),
    ]);

    const catMap = new Map<number, string>();
    if (Array.isArray(apiCats)) {
      for (const c of apiCats) catMap.set(c.id, c.name);
    }

    const soldBySku = new Map<string, number>();
    if (Array.isArray(apiOrders)) {
      for (const o of apiOrders) {
        const st = String(o.status || "").toLowerCase();
        if (st.includes("cancel") || st === "payment_failed" || st === "failed_out_of_stock") continue;
        for (const it of o.items || []) {
          soldBySku.set(it.sku, (soldBySku.get(it.sku) || 0) + (it.quantity || 0));
        }
      }
    }

    if (apiProducts && Array.isArray(apiProducts)) {
      return apiProducts.map(p => {
        const activeVars = (p.variants || []).filter((v: any) => v.is_active !== false);
        const varsToMap = activeVars.length > 0 ? activeVars : (p.variants || []);
        const primarySku = varsToMap.length > 0 ? varsToMap[0].sku : (p.slug ? p.slug.toUpperCase() : `SKU-${p.id}`);
        const totalStock = varsToMap.reduce((sum: number, v: any) => sum + (v.stock_quantity ?? v.stock ?? 0), 0);
        const totalSold = (p.variants || []).reduce((sum: number, v: any) => sum + (soldBySku.get(v.sku) || 0), 0);
        const variantItems: ProductVariantItem[] = varsToMap.map((v: any) => ({
          id: v.id,
          sku: v.sku,
          price: Number(v.price ?? p.base_price ?? 0),
          stock: v.stock_quantity ?? v.stock ?? 0,
          is_active: v.is_active !== false,
          attributes: v.attributes || {},
        }));
        const mappedImages: ProductImageItem[] = Array.isArray(p.images)
          ? [...p.images]
              .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
              .map((img: any, idx: number) => ({
                id: img.id,
                image_url: img.image_url,
                sort_order: img.sort_order ?? idx,
                is_primary: Boolean(img.is_primary),
              }))
          : [];
        return {
          id: String(p.id),
          sku: primarySku,
          name: p.name,
          description: p.description,
          cost_price: Math.round((p.base_price || 0) * 0.6),
          sell_price: p.base_price || 0,
          status: p.status || "active",
          img_url: mappedImages.length > 0
            ? (mappedImages.find((i) => i.is_primary)?.image_url || mappedImages[0].image_url)
            : "/images/neptre/logo.jpg",
          images: mappedImages,
          stock: totalStock,
          channels: { shopee: true, tiktok: true, lazada: true, website: true },
          channelConfig: {
            shopee: { status: p.status === "active" ? "active" : "inactive" },
            tiktok: { status: p.status === "active" ? "active" : "inactive" },
            lazada: { status: p.status === "active" ? "active" : "inactive" },
            website: { status: p.status === "active" ? "active" : "inactive" },
          },
          category_id: p.category_id,
          category: (p.category_id && catMap.get(p.category_id)) || p.category?.name || "Chưa phân loại",
          sync_status: "synced",
          sold_this_month: totalSold,
          barcode: `8938516${p.id}4567`,
          variantItems,
          dynamicAttributes:
            p.attribute_options && Object.keys(p.attribute_options).length > 0
              ? p.attribute_options
              : (varsToMap.length > 0 && varsToMap[0].attributes ? varsToMap[0].attributes : {}),
        };
      });
    }
  } catch (err) {
    console.warn("Backend API error fetching products", err);
  }
  return [];
}

// ─── CREATE PRODUCT ──────────────────────────────────────────
export async function createProduct(
  data: Partial<Product> & { channelIds?: number[] }
): Promise<Product | null> {
  try {
    const slug = (data.sku || data.name || `prod-${Date.now()}`).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const baseAttrs = data.dynamicAttributes || {
      ...(data.brand_name ? { brand_name: data.brand_name } : {}),
      ...(data.skin_type ? { skin_type: data.skin_type } : {})
    };
    const variantsPayload = data.variantItems && data.variantItems.length > 0
      ? data.variantItems.map((v, idx) => ({
          sku: v.sku.trim() || `${data.sku || `SKU-${Date.now()}`}-${idx + 1}`,
          price: Number(v.price) || data.sell_price || 100000,
          is_active: true,
          attributes: {
            ...baseAttrs,
            ...(v.attributes || {}),
          },
        }))
      : [
          {
            sku: data.sku || `SKU-${Date.now()}`,
            price: data.sell_price || 100000,
            is_active: true,
            attributes: baseAttrs,
          }
        ];
    const minVarPrice = variantsPayload.length > 0
      ? Math.min(...variantsPayload.map(v => Number(v.price) || 0))
      : (data.sell_price || 100000);
    const imagesPayload =
      data.images && data.images.length > 0
        ? data.images.map((img, idx) => ({
            image_url: img.image_url,
            sort_order: idx,
            is_primary: img.is_primary,
          }))
        : [
            {
              image_url:
                data.img_url ||
                "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80",
              sort_order: 0,
              is_primary: true,
            },
          ];
    if (imagesPayload.length > 0 && !imagesPayload.some((i) => i.is_primary)) {
      imagesPayload[0].is_primary = true;
    }
    const payload = {
      name: data.name || "Sản phẩm mới",
      slug,
      description: data.description?.trim() || "",
      base_price: minVarPrice > 0 ? minVarPrice : (data.sell_price || 100000),
      status: data.status || "active",
      category_id: data.category_id || 1,
      attribute_options: baseAttrs,
      variants: variantsPayload,
      images: imagesPayload,
    };
    const res = await fetchApi<any>("/catalog/products", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    if (res && res.id) {
      return {
        id: String(res.id),
        sku: data.sku || `SKU-${res.id}`,
        name: res.name,
        cost_price: data.cost_price || Math.round(res.base_price * 0.6),
        sell_price: res.base_price,
        status: res.status,
        img_url: data.img_url || "/images/neptre/logo.jpg",
        stock: 0,
        sync_status: "synced",
        category_id: res.category_id,
        dynamicAttributes: data.dynamicAttributes || {}
      };
    }
  } catch (err) {
    console.warn("Backend createProduct error", err);
  }
  return null;
}

// ─── UPDATE PRODUCT ──────────────────────────────────────────
export async function updateProduct(id: string, data: Partial<Product>): Promise<boolean> {
  try {
    if (data.status && Object.keys(data).length === 1) {
      await fetchApi(`/catalog/products/${id}/status?status=${data.status}`, {
        method: "PATCH"
      });
      return true;
    }

    const payload: any = {};
    if (data.name !== undefined) payload.name = data.name;
    if (data.category_id !== undefined) payload.category_id = data.category_id;
    if (data.sell_price !== undefined) payload.base_price = data.sell_price;
    if (data.description !== undefined) payload.description = data.description;
    if (data.status !== undefined) payload.status = data.status;
    if (data.dynamicAttributes !== undefined) payload.attribute_options = data.dynamicAttributes;
    if (data.images !== undefined) {
      const normalized = data.images
        .filter((img) => img.image_url && img.image_url.trim())
        .map((img, idx) => ({
          image_url: img.image_url.trim(),
          sort_order: idx,
          is_primary: Boolean(img.is_primary),
        }));
      if (normalized.length > 0 && !normalized.some((i) => i.is_primary)) {
        normalized[0].is_primary = true;
      }
      payload.images = normalized;
    }

    if (data.variantItems && data.variantItems.length > 0) {
      const baseAttrs = data.dynamicAttributes || {};
      payload.variants = data.variantItems.map((v, idx) => ({
        sku: v.sku.trim() || `${data.sku || `SKU-${id}`}-${idx + 1}`,
        price: Number(v.price) || data.sell_price || 0,
        is_active: true,
        attributes: {
          ...baseAttrs,
          ...(v.attributes || {}),
        },
      }));
      const minPrice = Math.min(...payload.variants.map((v: any) => Number(v.price) || 0));
      if (minPrice > 0) payload.base_price = minPrice;
    } else if (data.dynamicAttributes || data.sell_price !== undefined || data.sku !== undefined) {
      payload.variants = [
        {
          sku: data.sku || `SKU-${id}`,
          price: data.sell_price || 0,
          is_active: true,
          attributes: data.dynamicAttributes || {}
        }
      ];
    }

    const res = await fetchApi(`/catalog/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
    return !!res;
  } catch (err) {
    console.warn("Backend updateProduct error", err);
  }
  return false;
}

// ─── DELETE PRODUCT ──────────────────────────────────────────
export async function deleteProduct(id: string): Promise<boolean> {
  try {
    await fetchApi(`/catalog/products/${id}/status?status=deleted`, {
      method: "PATCH"
    });
    return true;
  } catch (err) {
    console.warn("Backend deleteProduct error", err);
  }
  return false;
}

// ─── UPLOAD IMAGE ────────────────────────────────────────────
export async function uploadProductImage(file: File, _productId?: string): Promise<string | null> {
  const endpoint = `${API_BASE}/catalog/media/upload`;
  try {
    const formData = new FormData();
    formData.append("file", file);
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (res.ok) {
      const data = await res.json();
      return data.image_url || null;
    }
  } catch (err) {
    console.warn("Backend image upload error", err);
  }
  return null;
}

// ─── GET TOP PRODUCTS ─────────────────────────────────────────
export async function getTopProducts() {
  const all = await getProducts();
  return all.slice(0, 5).map((p, i) => ({
    rank: i + 1,
    sku: p.sku,
    name: p.name,
    img: p.img_url || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80",
    sold: p.sold_this_month ?? 0,
    revenue: (p.sold_this_month ?? 0) * (p.sell_price || 0),
    trend: "+0%",
  }));
}
