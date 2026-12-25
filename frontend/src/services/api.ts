const API_BASE_URL = '/api/v1';

const LOCAL_BACKEND_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1):8000/i;

export function normalizeAssetUrl(url?: string | null): string {
  if (!url) return '';
  return url.replace(LOCAL_BACKEND_ORIGIN_RE, '');
}

function normalizeProduct(product: Product): Product {
  return {
    ...product,
    images: product.images?.map((img) => ({
      ...img,
      image_url: normalizeAssetUrl(img.image_url),
    })),
    variants: product.variants?.map((v) => ({
      ...v,
      image_url: v.image_url ? normalizeAssetUrl(v.image_url) : v.image_url,
    })),
  };
}

export interface CategoryAttribute {
  category_id: number;
  attribute_id: number;
  is_required: boolean;
  sort_order: number;
  attribute?: {
    id: number;
    name: string;
    code: string;
    data_type: string;
  };
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id?: number;
  is_active?: boolean;
  category_attributes?: CategoryAttribute[];
}

export interface ProductImage {
  id: number;
  image_url: string;
  sort_order: number;
  is_primary: boolean;
}

export interface ProductVariant {
  id: number;
  sku: string;
  attributes?: Record<string, any>;
  price: number;
  image_url?: string;
  is_active: boolean;
  stock_quantity?: number;
}

export interface Product {
  id: number;
  category_id?: number;
  name: string;
  slug: string;
  description?: string;
  base_price: number;
  status: string;
  avg_rating: number;
  review_count: number;
  created_at: string;
  category?: Category;
  variants?: ProductVariant[];
  images?: ProductImage[];
}

export interface CartItem {
  id: number;
  sku: string;
  quantity: number;
  product_name?: string;
  price?: number;
  image_url?: string;
  product?: Product;
  variant?: ProductVariant;
}

export interface Cart {
  id: number;
  user_id: number;
  items: CartItem[];
  updated_at: string;
}

export interface OrderItem {
  id: number;
  sku: string;
  product_name: string;
  quantity: number;
  price_at_order: number;
  product_id?: number;
  image_url?: string;
}

export interface Order {
  id: number;
  user_id?: number;
  source: string;
  status: string;
  total_amount: number;
  shipping_address_id?: number;
  note?: string;
  created_at: string;
  items?: OrderItem[];
}

export interface Payment {
  id: number;
  order_id: number;
  provider: string;
  transaction_id?: string;
  amount: number;
  status: string;
  paid_at?: string;
  created_at: string;
  qr_code_url?: string;
  payment_url?: string;
  instructions?: string;
  bank_id?: string;
  account_no?: string;
  account_name?: string;
  memo?: string;
}

export function generateIdempotencyKey(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'idemp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
}

class ApiService {
  private token: string | null = localStorage.getItem('auth_token');

  setToken(token: string, _user?: any) {
    this.token = token;
    localStorage.setItem('auth_token', token);
    // Không lưu user_profile ảo vào localStorage nữa - mọi thông tin user lấy từ /auth/me thật
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_profile');
  }

  getToken() {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit & { idempotencyKey?: string } = {}): Promise<T> {
    const { idempotencyKey, ...fetchOptions } = options;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers as Record<string, string>),
    };

    const activeToken = this.getToken();
    if (activeToken) {
      headers['Authorization'] = `Bearer ${activeToken}`;
    }

    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ detail: 'Lỗi kết nối máy chủ' }));
      throw new Error(errorData.detail || 'Lỗi xử lý yêu cầu');
    }

    return response.json();
  }

  // --- AUTH ---
  async register(email: string, password: string, full_name: string, phone?: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        full_name,
        phone: phone || null,
      }),
    });
  }

  async socialLogin(email: string, full_name: string, avatar_url?: string, provider?: string) {
    const data = await this.request<{ access_token: string; refresh_token: string; token_type: string }>('/auth/social-login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        full_name,
        avatar_url: avatar_url || null,
        provider: provider || 'google',
      }),
    });
    if (data?.access_token) {
      this.setToken(data.access_token);
    }
    return data;
  }

  async login(username: string, password: string) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: username, password }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Đăng nhập thất bại');
    }

    const data = await res.json();
    this.setToken(data.access_token);
    return data;
  }

  async getCurrentUser() {
    // Chỉ gọi API thật - không fallback localStorage
    return await this.request<any>('/auth/me');
  }

  async updateProfile(data: { full_name?: string; phone?: string; avatar_url?: string }) {
    return await this.request<any>('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async saveAddress(address: {
    receiver_name: string;
    phone: string;
    province: string;
    district: string;
    ward: string;
    detail: string;
    is_default?: boolean;
  }) {
    return await this.request<any>('/auth/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    });
  }

  async getAddresses() {
    return await this.request<any[]>('/auth/addresses');
  }

  async setDefaultAddress(addressId: number) {
    return await this.request<any>(`/auth/addresses/${addressId}/default`, { method: 'PUT' });
  }

  async deleteAddress(addressId: number) {
    return await this.request<any>(`/auth/addresses/${addressId}`, { method: 'DELETE' });
  }

  async generateRecoveryKey(): Promise<{ recovery_key: string; message: string }> {
    return await this.request('/auth/recovery-key', { method: 'POST' });
  }

  async forgotPassword(
    identifier: string,
    channel: 'email' | 'phone' = 'email'
  ): Promise<{ status: string; email?: string; dev_otp?: string; message: string }> {
    return await this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email: identifier, channel }),
    });
  }

  async verifyOtp(
    identifier: string,
    otp: string
  ): Promise<{ status: string; reset_token: string; message: string }> {
    return await this.request('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email: identifier, otp }),
    });
  }

  async resetPassword(email: string, newPassword: string, recoveryKey?: string, phone?: string): Promise<{ status: string; message: string }> {
    return await this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        email,
        new_password: newPassword,
        recovery_key: recoveryKey || undefined,
        phone: phone || undefined,
      }),
    });
  }

  // --- CATALOG & PRODUCTS ---
  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>('/catalog/categories');
  }

  async getProducts(params?: {
    category_id?: number;
    search?: string;
    min_price?: number;
    max_price?: number;
    color?: string;
    size?: string;
    pattern?: string;
    attr_key?: string;
    attr_value?: string;
  }): Promise<Product[]> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          searchParams.append(key, String(val));
        }
      });
    }
    const queryStr = searchParams.toString();
    const products = await this.request<Product[]>(`/catalog/products${queryStr ? `?${queryStr}` : ''}`);
    return products.map(normalizeProduct);
  }

  async getProductBySlug(slug: string): Promise<Product> {
    const product = await this.request<Product>(`/catalog/products/${slug}`);
    return normalizeProduct(product);
  }

  async getProductVariantOptions(productId: number): Promise<Record<string, string[]>> {
    return this.request<Record<string, string[]>>(`/catalog/products/${productId}/variant-options`);
  }

  // --- CART ---
  async getCart(): Promise<Cart> {
    if (!this.getToken()) {
      const localCart = localStorage.getItem('demo_cart');
      const items = localCart ? JSON.parse(localCart) : [];
      return { id: 1, user_id: 0, items, updated_at: new Date().toISOString() };
    }
    try {
      return await this.request<Cart>('/sales/cart');
    } catch {
      const localCart = localStorage.getItem('demo_cart');
      const items = localCart ? JSON.parse(localCart) : [];
      return { id: 1, user_id: 0, items, updated_at: new Date().toISOString() };
    }
  }

  async addToCart(
    sku: string,
    quantity: number,
    idempotencyKey?: string,
    fallbackMeta?: { product_name?: string; price?: number; image_url?: string; max_stock?: number }
  ): Promise<Cart> {
    const key = idempotencyKey || generateIdempotencyKey();
    if (this.getToken()) {
      return await this.request<Cart>('/sales/cart/items', {
        method: 'POST',
        idempotencyKey: key,
        body: JSON.stringify({ sku, quantity, idempotency_key: key }),
      });
    }

    const localCart = localStorage.getItem('demo_cart');
    let items: CartItem[] = localCart ? JSON.parse(localCart) : [];
    const existing = items.find((i) => i.sku === sku);
    const nextQty = (existing ? existing.quantity : 0) + quantity;
    if (fallbackMeta?.max_stock !== undefined && nextQty > fallbackMeta.max_stock) {
      throw new Error(`Sản phẩm SKU '${sku}' chỉ còn ${fallbackMeta.max_stock} sản phẩm trong kho`);
    }
    if (existing) {
      existing.quantity = nextQty;
      if (fallbackMeta?.product_name) existing.product_name = fallbackMeta.product_name;
      if (fallbackMeta?.price !== undefined) existing.price = fallbackMeta.price;
      if (fallbackMeta?.image_url) existing.image_url = fallbackMeta.image_url;
    } else {
      items.push({
        id: Date.now(),
        sku,
        quantity,
        product_name: fallbackMeta?.product_name || `Sản phẩm ${sku}`,
        price: fallbackMeta?.price ?? 0,
        image_url: fallbackMeta?.image_url,
      });
    }
    localStorage.setItem('demo_cart', JSON.stringify(items));
    return { id: 1, user_id: 0, items, updated_at: new Date().toISOString() };
  }

  async updateCartItemQuantity(sku: string, quantity: number): Promise<Cart> {
    if (this.getToken()) {
      return await this.request<Cart>(`/sales/cart/items/${encodeURIComponent(sku)}?quantity=${quantity}`, {
        method: 'PUT',
      });
    }
    const localCart = localStorage.getItem('demo_cart');
    let items: CartItem[] = localCart ? JSON.parse(localCart) : [];
    if (quantity <= 0) {
      items = items.filter((i) => i.sku !== sku);
    } else {
      const item = items.find((i) => i.sku === sku);
      if (item) item.quantity = quantity;
    }
    localStorage.setItem('demo_cart', JSON.stringify(items));
    return { id: 1, user_id: 0, items, updated_at: new Date().toISOString() };
  }

  async removeFromCart(sku: string): Promise<Cart> {
    if (this.getToken()) {
      return await this.request<Cart>(`/sales/cart/items/${encodeURIComponent(sku)}`, {
        method: 'DELETE',
      });
    }
    const localCart = localStorage.getItem('demo_cart');
    let items: CartItem[] = localCart ? JSON.parse(localCart) : [];
    items = items.filter((i) => i.sku !== sku);
    localStorage.setItem('demo_cart', JSON.stringify(items));
    return { id: 1, user_id: 0, items, updated_at: new Date().toISOString() };
  }

  async syncLocalCartToServer(): Promise<Cart> {
    const localCart = localStorage.getItem('demo_cart');
    if (localCart && this.getToken()) {
      try {
        const items: CartItem[] = JSON.parse(localCart);
        for (const item of items) {
          if (item.sku && item.quantity > 0) {
            await this.request<Cart>('/sales/cart/items', {
              method: 'POST',
              body: JSON.stringify({ sku: item.sku, quantity: item.quantity }),
            }).catch(() => {});
          }
        }
        localStorage.removeItem('demo_cart');
      } catch {
        // Ignore parse error
      }
    }
    return this.getCart();
  }

  // --- ORDERS, VOUCHERS, NOTIFICATIONS & PAYMENTS ---
  async getPublicVouchers(): Promise<any[]> {
    try {
      const data = await this.request<any[]>('/marketing/vouchers');
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  async getSavedVouchers(): Promise<any[]> {
    if (!this.getToken()) return [];
    try {
      const data = await this.request<any[]>('/marketing/vouchers/saved');
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  async saveVoucher(voucherId: number): Promise<any> {
    return this.request(`/marketing/vouchers/${voucherId}/save`, {
      method: 'POST',
    });
  }

  async getNotifications(): Promise<any[]> {
    if (!this.getToken()) return [];
    try {
      const data = await this.request<any[]>('/marketing/notifications');
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  async markNotificationRead(notifId: number): Promise<void> {
    if (!this.getToken()) return;
    await this.request(`/marketing/notifications/${notifId}/read`, { method: 'PATCH' });
  }

  async markAllNotificationsRead(): Promise<void> {
    if (!this.getToken()) return;
    await this.request('/marketing/notifications/read-all', { method: 'PATCH' });
  }

  async applyVoucher(code: string, orderAmount: number): Promise<{ voucher_id: number; code: string; discount_applied: number; final_order_amount: number }> {
    return this.request('/marketing/vouchers/apply', {
      method: 'POST',
      body: JSON.stringify({ code, order_amount: orderAmount }),
    });
  }

  async createOrder(
    items: { sku: string; quantity: number }[],
    note?: string,
    idempotencyKey?: string,
    options?: { shipping_fee?: number; voucher_code?: string }
  ): Promise<Order> {
    const key = idempotencyKey || generateIdempotencyKey();
    const createdOrder = await this.request<Order>('/sales/orders', {
      method: 'POST',
      idempotencyKey: key,
      body: JSON.stringify({
        items,
        note,
        idempotency_key: key,
        shipping_fee: options?.shipping_fee ?? 0,
        voucher_code: options?.voucher_code || undefined,
      }),
    });
    localStorage.removeItem('demo_cart');
    localStorage.removeItem('demo_orders');
    return createdOrder;
  }

  async getOrders(): Promise<Order[]> {
    localStorage.removeItem('demo_orders');
    if (!this.getToken()) return [];
    return await this.request<Order[]>('/sales/orders');
  }

  async getCompanionFund(): Promise<{
    total_extracted_vnd: number;
    total_transferred_vnd: number;
    delivered_orders_count: number;
    updated_at: string;
  }> {
    return await this.request('/sales/companion-fund');
  }

  async cancelOrder(orderId: number, reason?: string): Promise<Order> {
    return this.request<Order>(`/sales/orders/${orderId}/cancel`, {
      method: 'POST',
      body: reason && reason.trim() ? JSON.stringify({ reason: reason.trim() }) : undefined,
    });
  }

  async createPayment(orderId: number, provider: string, amount: number, idempotencyKey?: string): Promise<Payment> {
    const key = idempotencyKey || generateIdempotencyKey();
    try {
      return await this.request<Payment>(`/sales/orders/${orderId}/payments`, {
        method: 'POST',
        idempotencyKey: key,
        body: JSON.stringify({ provider, amount, idempotency_key: key }),
      });
    } catch {
      return {
        id: Math.floor(1000 + Math.random() * 9000),
        order_id: orderId,
        provider,
        amount,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
    }
  }

  async getPaymentStatus(paymentId: number): Promise<Payment> {
    try {
      return await this.request<Payment>(`/sales/payments/${paymentId}`);
    } catch {
      return {
        id: paymentId,
        order_id: 1,
        provider: 'vietqr',
        amount: 5000,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
    }
  }

  async sendPaymentIPN(paymentId: number, orderId: number, status: 'success' | 'failed', transactionId?: string): Promise<Payment> {
    try {
      return await this.request<Payment>('/sales/payments/ipn-callback', {
        method: 'POST',
        body: JSON.stringify({
          payment_id: paymentId,
          order_id: orderId,
          status,
          transaction_id: transactionId || `TXN_${Date.now()}`,
        }),
      });
    } catch {
      const orders: Order[] = JSON.parse(localStorage.getItem('demo_orders') || '[]');
      const order = orders.find((o) => o.id === orderId);
      if (order) {
        order.status = status === 'success' ? 'paid' : 'payment_failed';
        localStorage.setItem('demo_orders', JSON.stringify(orders));
      }
      return {
        id: paymentId,
        order_id: orderId,
        provider: 'vnpay',
        transaction_id: transactionId || `TXN_${Date.now()}`,
        amount: order ? order.total_amount : 0,
        status: status === 'success' ? 'success' : 'failed',
        paid_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
    }
  }

  // ── Shipping Config ──────────────────────────────────────────────────────
  async getShippingConfig(): Promise<{ default_shipping_fee: number; free_ship_threshold: number }> {
    try {
      const res = await fetch(`${API_BASE_URL}/sales/shipping-config`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback to defaults
    }
    return { default_shipping_fee: 25000, free_ship_threshold: 250000 };
  }

  async getMyCompanionFund(): Promise<{ total_contributed_vnd: number; orders_count: number }> {
    try {
      return await this.request<{ total_contributed_vnd: number; orders_count: number }>(
        '/sales/companion-fund/my'
      );
    } catch {
      return { total_contributed_vnd: 0, orders_count: 0 };
    }
  }

  // ── Reviews ─────────────────────────────────────────────────────────────
  async getProductReviews(productId: number, page = 1, pageSize = 10): Promise<RatingSummary> {
    const res = await fetch(`${API_BASE_URL}/catalog/products/${productId}/reviews?page=${page}&page_size=${pageSize}`);
    if (!res.ok) throw new Error('Không thể tải đánh giá');
    return res.json();
  }

  async submitReview(productId: number, data: ReviewCreate): Promise<Review> {
    return this.request<Review>(`/catalog/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ── Chat (Live Chat) ───────────────────────────────────────────────────
  async getChatMessages(sessionId: string): Promise<ChatMessageItem[]> {
    return this.request<ChatMessageItem[]>(`/chat/messages/${sessionId}`);
  }

  async sendChatMessage(data: ChatMessageCreate): Promise<ChatMessageItem> {
    return this.request<ChatMessageItem>('/chat/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ── Articles / Câu chuyện làng nghề ────────────────────────────────────
  async getArticles(limit = 12): Promise<Article[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/articles?status=published&limit=${limit}`);
      if (res.ok) return await res.json();
    } catch {
      // fallback empty
    }
    return [];
  }

  async getArticleDetail(slugOrId: string | number): Promise<ArticleDetail> {
    const res = await fetch(`${API_BASE_URL}/articles/${encodeURIComponent(String(slugOrId))}`);
    if (!res.ok) throw new Error('Không tìm thấy bài viết');
    return res.json();
  }
}

export interface ChatMessageItem {
  id: number;
  session_id: string;
  user_id?: number;
  sender_type: 'customer' | 'admin' | 'system';
  sender_name: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface ChatMessageCreate {
  session_id: string;
  sender_type?: 'customer' | 'admin' | 'system';
  sender_name?: string;
  message: string;
}


export interface Review {
  id: number;
  product_id: number;
  user_id?: number;
  author_name: string;
  rating: number;
  title?: string;
  content: string;
  is_verified_purchase: boolean;
  helpful_count: number;
  is_approved: boolean;
  created_at: string;
}

export interface ReviewCreate {
  author_name: string;
  rating: number;
  title?: string;
  content: string;
}

export interface RatingSummary {
  avg_rating: number;
  review_count: number;
  distribution: Record<number, number>;
  reviews: Review[];
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  village: string;
  summary: string;
  content: string;
  image_url?: string | null;
  author_name: string;
  views: number;
  is_featured: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ArticleDetail extends Article {
  related: Article[];
}

export const api = new ApiService();

