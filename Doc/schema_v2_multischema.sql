-- ============================================================================
-- DATABASE SCHEMA V3.0 (SYNCHRONIZED): HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ NẾP TRE
-- Architecture: Multi-Schema (PostgreSQL 14+ / Supabase PostgreSQL 17)
-- Synchronized from:
--   1. Live Supabase PostgreSQL dump (10 schemas, 15 ENUM types, 53 tables)
--   2. database.md (catalog.* & marketing.articles)
--   3. Backend SQLAlchemy models (backend/app/modules/*/models.py & app/main.py)
-- ============================================================================
-- NOTE: Chạy an toàn trên database PostgreSQL trống theo đúng thứ tự phụ thuộc FK.
--       Các bảng `inventory.*` là schema tồn kho đang hoạt động chính của API.
--       Các bảng `catalog.inventory`, `catalog.warehouses`, `inventory_mgmt.*`
--       được giữ lại để tương thích đầy đủ khóa ngoại với `hr.employees` và v2.
-- ============================================================================

-- 0. EXTENSIONS & SCHEMAS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "unaccent";

CREATE SCHEMA IF NOT EXISTS iam;             -- Định danh, Người dùng & Phân quyền (thay cho 'auth' để tránh xung đột Supabase)
CREATE SCHEMA IF NOT EXISTS catalog;         -- Danh mục, Thuộc tính động, Sản phẩm, Biến thể, Ảnh & Đánh giá nhanh
CREATE SCHEMA IF NOT EXISTS inventory;       -- Kho hàng, Nhà cung cấp, Nhập kho & Biến động tồn kho (Active API)
CREATE SCHEMA IF NOT EXISTS inventory_mgmt;  -- Mở rộng nhập/xuất kho & kiểm duyệt (v2 compatibility)
CREATE SCHEMA IF NOT EXISTS sales;           -- Giỏ hàng, Đơn hàng, Lịch sử trạng thái & Outbox Events
CREATE SCHEMA IF NOT EXISTS logistics;       -- Thanh toán (VietQR/SePay/VNPay/COD) & Vận chuyển
CREATE SCHEMA IF NOT EXISTS omnichannel;     -- Tích hợp đa kênh sàn (Shopee/Lazada/TikTok) & Live Chat
CREATE SCHEMA IF NOT EXISTS marketing;       -- Voucher, Thông báo khuyến mãi, Đánh giá xác thực & Bài viết làng nghề
CREATE SCHEMA IF NOT EXISTS hr;              -- Nhân sự, Chấm công & Hiệu suất đóng gói
CREATE SCHEMA IF NOT EXISTS system;          -- Nhật ký kiểm toán (Audit Logs), Thông báo hệ thống & Cấu hình

SET search_path TO iam, catalog, inventory, inventory_mgmt, sales, logistics, omnichannel, marketing, hr, system, public;


-- ============================================================================
-- 1. SCHEMA: iam (ĐỊNH DANH, NGƯỜI DÙNG & PHÂN QUYỀN RBAC)
--    (5 bảng | 1 ENUM)
-- ============================================================================
CREATE TYPE iam.user_role AS ENUM (
    'customer',
    'admin',
    'product_manager',
    'warehouse_staff',
    'order_manager',
    'channel_manager',
    'accountant'
);

CREATE TABLE iam.users (
    id                  BIGSERIAL PRIMARY KEY,
    email               VARCHAR(255) NOT NULL UNIQUE,
    phone               VARCHAR(20) UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    full_name           VARCHAR(255) NOT NULL,
    role                iam.user_role NOT NULL DEFAULT 'customer',
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    avatar_url          VARCHAR(500),
    recovery_code_hash  VARCHAR(255),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_email ON iam.users(email);
CREATE INDEX idx_users_role_status ON iam.users(role, is_active);

CREATE TABLE iam.addresses (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES iam.users(id) ON DELETE CASCADE,
    receiver_name   VARCHAR(255) NOT NULL,
    phone           VARCHAR(20) NOT NULL,
    province        VARCHAR(100) NOT NULL,
    district        VARCHAR(100) NOT NULL,
    ward            VARCHAR(100) NOT NULL,
    detail          VARCHAR(500) NOT NULL,
    is_default      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_addresses_user_default ON iam.addresses(user_id, is_default);

CREATE TABLE iam.refresh_tokens (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES iam.users(id) ON DELETE CASCADE,
    token           VARCHAR(500) NOT NULL UNIQUE,
    expires_at      TIMESTAMPTZ NOT NULL,
    revoked         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_tokens_user_expires ON iam.refresh_tokens(user_id, expires_at, revoked);

CREATE TABLE iam.permissions (
    id              BIGSERIAL PRIMARY KEY,
    code            VARCHAR(100) NOT NULL UNIQUE,
    description     VARCHAR(255)
);

CREATE TABLE iam.role_permissions (
    role            iam.user_role NOT NULL,
    permission_id   BIGINT NOT NULL REFERENCES iam.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role, permission_id)
);


-- ============================================================================
-- 2. SCHEMA: catalog (DANH MỤC, SẢN PHẨM, BIẾN THỂ, ẢNH & ĐÁNH GIÁ)
--    (9 bảng | 1 ENUM) — Hợp nhất đầy đủ từ database.md & Live DB
-- ============================================================================
CREATE TYPE catalog.product_status AS ENUM ('draft', 'active', 'inactive', 'deleted');

CREATE TABLE catalog.categories (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    slug            VARCHAR(255) NOT NULL UNIQUE,
    parent_id       BIGINT REFERENCES catalog.categories(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE INDEX idx_categories_parent ON catalog.categories(parent_id);

CREATE TABLE catalog.attributes (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    code            VARCHAR(100) NOT NULL,
    data_type       VARCHAR(50) NOT NULL DEFAULT 'string',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_attributes_code ON catalog.attributes(code);

CREATE TABLE catalog.category_attributes (
    category_id     BIGINT NOT NULL REFERENCES catalog.categories(id) ON DELETE CASCADE,
    attribute_id    BIGINT NOT NULL REFERENCES catalog.attributes(id) ON DELETE CASCADE,
    is_required     BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (category_id, attribute_id)
);
CREATE INDEX idx_cat_attrs_category ON catalog.category_attributes(category_id);

CREATE TABLE catalog.products (
    id                  BIGSERIAL PRIMARY KEY,
    name                VARCHAR(500) NOT NULL,
    slug                VARCHAR(500) NOT NULL UNIQUE,
    description         TEXT,
    category_id         BIGINT REFERENCES catalog.categories(id) ON DELETE SET NULL,
    base_price          NUMERIC(14,2) NOT NULL CHECK (base_price >= 0),
    status              catalog.product_status NOT NULL DEFAULT 'draft',
    avg_rating          NUMERIC(3,2) NOT NULL DEFAULT 0,
    review_count        INTEGER NOT NULL DEFAULT 0,
    search_vector       tsvector,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    attribute_options   JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX idx_products_cat_status ON catalog.products(category_id, status);
CREATE INDEX idx_products_status_created ON catalog.products(status, created_at);
CREATE INDEX idx_products_status_rating ON catalog.products(status, avg_rating);
CREATE INDEX idx_products_cat_status_price ON catalog.products(category_id, status, base_price);
CREATE INDEX idx_products_search ON catalog.products USING GIN(search_vector);

CREATE OR REPLACE FUNCTION catalog.products_search_vector_update() RETURNS trigger AS $$
BEGIN
    NEW.search_vector := to_tsvector('simple', unaccent(coalesce(NEW.name, '') || ' ' || coalesce(NEW.description, '')));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_search_vector
BEFORE INSERT OR UPDATE ON catalog.products
FOR EACH ROW EXECUTE FUNCTION catalog.products_search_vector_update();

CREATE TABLE catalog.product_images (
    id              BIGSERIAL PRIMARY KEY,
    product_id      BIGINT NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    image_url       VARCHAR(500) NOT NULL,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    is_primary      BOOLEAN DEFAULT FALSE
);
CREATE INDEX idx_product_images_product ON catalog.product_images(product_id);

CREATE TABLE catalog.product_variants (
    id              BIGSERIAL PRIMARY KEY,
    product_id      BIGINT NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    sku             VARCHAR(100) NOT NULL UNIQUE,
    attributes      JSONB NOT NULL DEFAULT '{}'::jsonb,
    price           NUMERIC(14,2) NOT NULL CHECK (price >= 0),
    image_url       VARCHAR(500),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_product_variants_prod_sku ON catalog.product_variants(product_id, sku);

CREATE TABLE catalog.product_reviews (
    id                      BIGSERIAL PRIMARY KEY,
    product_id              BIGINT NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    user_id                 BIGINT REFERENCES iam.users(id) ON DELETE SET NULL,
    author_name             VARCHAR(255) NOT NULL,
    rating                  INTEGER NOT NULL CONSTRAINT chk_review_rating CHECK (rating >= 1 AND rating <= 5),
    title                   VARCHAR(255),
    content                 TEXT NOT NULL,
    is_verified_purchase    BOOLEAN NOT NULL DEFAULT FALSE,
    helpful_count           INTEGER NOT NULL DEFAULT 0,
    is_approved             BOOLEAN NOT NULL DEFAULT TRUE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_reviews_product_id ON catalog.product_reviews(product_id);
CREATE INDEX idx_reviews_user_product ON catalog.product_reviews(user_id, product_id);
CREATE INDEX idx_reviews_prod_approved ON catalog.product_reviews(product_id, is_approved, created_at);

-- Bảng kho legacy trong schema catalog (giữ để tương thích FK với hr.employees & inventory_mgmt.*)
CREATE TABLE catalog.warehouses (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    address         VARCHAR(500),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE catalog.inventory (
    id                  BIGSERIAL PRIMARY KEY,
    sku                 VARCHAR(100) NOT NULL REFERENCES catalog.product_variants(sku) ON DELETE CASCADE,
    warehouse_id        BIGINT NOT NULL REFERENCES catalog.warehouses(id),
    quantity            INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0),
    reserved_quantity   INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    version             INTEGER NOT NULL DEFAULT 0,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (sku, warehouse_id)
);
CREATE INDEX idx_catalog_inventory_sku ON catalog.inventory(sku);
CREATE INDEX idx_catalog_inventory_warehouse ON catalog.inventory(warehouse_id);


-- ============================================================================
-- 3. SCHEMA: inventory (KHO HÀNG, NHÀ CUNG CẤP & NHẬP KHO — ACTIVE API)
--    (6 bảng | 2 ENUM) — Khớp backend/app/modules/inventory/models.py
-- ============================================================================
CREATE TYPE inventory.import_status AS ENUM (
    'draft', 'pending_approval', 'approved', 'completed', 'cancelled'
);
CREATE TYPE inventory.movement_type AS ENUM (
    'import_stock', 'export_order', 'adjust', 'reserve', 'release'
);

CREATE TABLE inventory.warehouses (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    code            VARCHAR(50) NOT NULL UNIQUE,
    address         TEXT,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE inventory.suppliers (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    code            VARCHAR(50) NOT NULL UNIQUE,
    contact_name    VARCHAR(100),
    phone           VARCHAR(20),
    email           VARCHAR(100),
    address         TEXT,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMPTZ DEFAULT now(),
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE inventory.inventories (
    id                  BIGSERIAL PRIMARY KEY,
    warehouse_id        BIGINT REFERENCES inventory.warehouses(id) ON DELETE CASCADE,
    sku                 VARCHAR(100) NOT NULL,
    quantity            INTEGER DEFAULT 0,
    reserved_quantity   INTEGER DEFAULT 0,
    version             INTEGER DEFAULT 1,
    updated_at          TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_inventory_wh_sku ON inventory.inventories(warehouse_id, sku);

CREATE TABLE inventory.stock_imports (
    id              BIGSERIAL PRIMARY KEY,
    code            VARCHAR(50) NOT NULL UNIQUE,
    supplier_id     BIGINT REFERENCES inventory.suppliers(id) ON DELETE SET NULL,
    warehouse_id    BIGINT REFERENCES inventory.warehouses(id) ON DELETE CASCADE,
    status          VARCHAR(50) DEFAULT 'draft',
    total_amount    NUMERIC(15,2) DEFAULT 0.00,
    created_at      TIMESTAMPTZ DEFAULT now(),
    completed_at    TIMESTAMPTZ,
    updated_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE inventory.stock_import_items (
    id              BIGSERIAL PRIMARY KEY,
    import_id       BIGINT NOT NULL REFERENCES inventory.stock_imports(id) ON DELETE CASCADE,
    sku             VARCHAR(100) NOT NULL,
    quantity        INTEGER NOT NULL,
    unit_cost       NUMERIC(15,2) NOT NULL
);
CREATE INDEX idx_inv_import_items_import ON inventory.stock_import_items(import_id);

CREATE TABLE inventory.stock_movements (
    id              BIGSERIAL PRIMARY KEY,
    warehouse_id    BIGINT REFERENCES inventory.warehouses(id) ON DELETE CASCADE,
    sku             VARCHAR(100) NOT NULL,
    movement_type   VARCHAR(50) NOT NULL,
    quantity_change INTEGER NOT NULL,
    reference_id    VARCHAR(100),
    created_at      TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX idx_stock_movements_sku_created ON inventory.stock_movements(sku, created_at);


-- ============================================================================
-- 4. SCHEMA: inventory_mgmt (NHẬP/XUẤT KHO MỞ RỘNG — V2 COMPATIBILITY)
--    (6 bảng | 3 ENUM)
-- ============================================================================
CREATE TYPE inventory_mgmt.export_reason AS ENUM (
    'damaged', 'transfer', 'return_to_supplier', 'other'
);
CREATE TYPE inventory_mgmt.import_status AS ENUM (
    'draft', 'pending_approval', 'approved', 'completed', 'cancelled'
);
CREATE TYPE inventory_mgmt.stock_movement_type AS ENUM (
    'import', 'export', 'order_reserved', 'order_confirmed', 'order_cancelled', 'adjustment'
);

CREATE TABLE inventory_mgmt.suppliers (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    contact_name    VARCHAR(255),
    phone           VARCHAR(20),
    email           VARCHAR(255),
    address         VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE inventory_mgmt.stock_imports (
    id              BIGSERIAL PRIMARY KEY,
    supplier_id     BIGINT REFERENCES inventory_mgmt.suppliers(id),
    warehouse_id    BIGINT NOT NULL REFERENCES catalog.warehouses(id),
    code            VARCHAR(50) NOT NULL UNIQUE,
    status          inventory_mgmt.import_status NOT NULL DEFAULT 'draft',
    total_amount    NUMERIC(14,2) NOT NULL DEFAULT 0,
    created_by      BIGINT NOT NULL REFERENCES iam.users(id),
    approved_by     BIGINT REFERENCES iam.users(id),
    note            TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at    TIMESTAMPTZ
);
CREATE INDEX idx_mgmt_stock_imports_status ON inventory_mgmt.stock_imports(status);
CREATE INDEX idx_mgmt_stock_imports_warehouse ON inventory_mgmt.stock_imports(warehouse_id);

CREATE TABLE inventory_mgmt.stock_import_items (
    id                  BIGSERIAL PRIMARY KEY,
    stock_import_id     BIGINT NOT NULL REFERENCES inventory_mgmt.stock_imports(id) ON DELETE CASCADE,
    sku                 VARCHAR(100) NOT NULL REFERENCES catalog.product_variants(sku),
    quantity            INTEGER NOT NULL CHECK (quantity > 0),
    unit_cost           NUMERIC(14,2) NOT NULL CHECK (unit_cost >= 0),
    subtotal            NUMERIC(14,2) NOT NULL
);
CREATE INDEX idx_mgmt_import_items_import ON inventory_mgmt.stock_import_items(stock_import_id);

CREATE TABLE inventory_mgmt.stock_exports (
    id              BIGSERIAL PRIMARY KEY,
    warehouse_id    BIGINT NOT NULL REFERENCES catalog.warehouses(id),
    reason          inventory_mgmt.export_reason NOT NULL,
    created_by      BIGINT NOT NULL REFERENCES iam.users(id),
    note            TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE inventory_mgmt.stock_export_items (
    id              BIGSERIAL PRIMARY KEY,
    stock_export_id BIGINT NOT NULL REFERENCES inventory_mgmt.stock_exports(id) ON DELETE CASCADE,
    sku             VARCHAR(100) NOT NULL REFERENCES catalog.product_variants(sku),
    quantity        INTEGER NOT NULL CHECK (quantity > 0)
);
CREATE INDEX idx_mgmt_export_items_export ON inventory_mgmt.stock_export_items(stock_export_id);

CREATE TABLE inventory_mgmt.stock_movements (
    id              BIGSERIAL PRIMARY KEY,
    sku             VARCHAR(100) NOT NULL,
    warehouse_id    BIGINT NOT NULL REFERENCES catalog.warehouses(id),
    movement_type   inventory_mgmt.stock_movement_type NOT NULL,
    quantity_change INTEGER NOT NULL,
    reference_id    BIGINT,
    reference_type  VARCHAR(50),
    created_by      BIGINT REFERENCES iam.users(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_mgmt_stock_movements_sku ON inventory_mgmt.stock_movements(sku, created_at);


-- ============================================================================
-- 5. SCHEMA: sales (GIỎ HÀNG, ĐƠN HÀNG & TRANSACTIONAL OUTBOX)
--    (6 bảng | 2 ENUM)
-- ============================================================================
CREATE TYPE sales.order_status AS ENUM (
    'pending_confirm',
    'confirmed',
    'paid',
    'packed',
    'shipping',
    'delivered',
    'cancelled_timeout',
    'failed_out_of_stock',
    'payment_failed',
    'returned',
    'cancelled_by_user'
);
CREATE TYPE sales.outbox_event_status AS ENUM ('pending', 'processed', 'failed');

CREATE TABLE sales.carts (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL UNIQUE REFERENCES iam.users(id) ON DELETE CASCADE,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sales.cart_items (
    id              BIGSERIAL PRIMARY KEY,
    cart_id         BIGINT NOT NULL REFERENCES sales.carts(id) ON DELETE CASCADE,
    sku             VARCHAR(100) NOT NULL REFERENCES catalog.product_variants(sku),
    quantity        INTEGER NOT NULL CHECK (quantity > 0),
    UNIQUE (cart_id, sku)
);

CREATE TABLE sales.orders (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             BIGINT REFERENCES iam.users(id),
    source              VARCHAR(50) NOT NULL DEFAULT 'web',
    external_order_id   VARCHAR(100),
    status              sales.order_status NOT NULL DEFAULT 'pending_confirm',
    total_amount        NUMERIC(14,2) NOT NULL,
    idempotency_key     VARCHAR(100) UNIQUE,
    shipping_address_id BIGINT REFERENCES iam.addresses(id),
    note                TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (source, external_order_id)
);
CREATE INDEX idx_orders_user_status ON sales.orders(user_id, status);
CREATE INDEX idx_orders_status_created ON sales.orders(status, created_at);
CREATE INDEX idx_orders_user_created ON sales.orders(user_id, created_at);
CREATE INDEX idx_orders_created_at ON sales.orders(created_at);

CREATE TABLE sales.order_items (
    id              BIGSERIAL PRIMARY KEY,
    order_id        BIGINT NOT NULL REFERENCES sales.orders(id) ON DELETE CASCADE,
    sku             VARCHAR(100) NOT NULL,
    product_name    VARCHAR(500) NOT NULL,
    quantity        INTEGER NOT NULL CHECK (quantity > 0),
    price_at_order  NUMERIC(14,2) NOT NULL
);
CREATE INDEX idx_order_items_order ON sales.order_items(order_id);
CREATE INDEX idx_order_items_sku ON sales.order_items(sku);

CREATE TABLE sales.order_status_history (
    id              BIGSERIAL PRIMARY KEY,
    order_id        BIGINT NOT NULL REFERENCES sales.orders(id) ON DELETE CASCADE,
    status          sales.order_status NOT NULL,
    changed_by      BIGINT REFERENCES iam.users(id),
    note            VARCHAR(500),
    changed_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_order_status_history_order ON sales.order_status_history(order_id);

CREATE TABLE sales.outbox_events (
    id              BIGSERIAL PRIMARY KEY,
    event_type      VARCHAR(100) NOT NULL,
    payload         JSON NOT NULL,
    status          sales.outbox_event_status NOT NULL DEFAULT 'pending',
    error_message   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    processed_at    TIMESTAMPTZ
);
CREATE INDEX idx_outbox_status_created ON sales.outbox_events(status, created_at);


-- ============================================================================
-- 6. SCHEMA: logistics (THANH TOÁN & VẬN CHUYỂN)
--    (2 bảng | 2 ENUM)
-- ============================================================================
CREATE TYPE logistics.payment_status AS ENUM ('pending', 'success', 'failed', 'refunded');
CREATE TYPE logistics.shipment_status AS ENUM ('pending', 'picked_up', 'in_transit', 'delivered', 'failed', 'returned');

CREATE TABLE logistics.payments (
    id                  BIGSERIAL PRIMARY KEY,
    order_id            BIGINT NOT NULL REFERENCES sales.orders(id),
    provider            VARCHAR(50) NOT NULL,
    transaction_id      VARCHAR(100) UNIQUE,
    amount              NUMERIC(14,2) NOT NULL,
    status              logistics.payment_status NOT NULL DEFAULT 'pending',
    paid_at             TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    idempotency_key     VARCHAR(100) UNIQUE
);
CREATE INDEX idx_payments_order ON logistics.payments(order_id);

CREATE TABLE logistics.shipments (
    id              BIGSERIAL PRIMARY KEY,
    order_id        BIGINT NOT NULL REFERENCES sales.orders(id),
    provider        VARCHAR(50),
    tracking_code   VARCHAR(100),
    status          logistics.shipment_status NOT NULL DEFAULT 'pending',
    shipping_fee    NUMERIC(14,2) DEFAULT 0,
    shipped_at      TIMESTAMPTZ,
    delivered_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_shipments_order ON logistics.shipments(order_id);


-- ============================================================================
-- 7. SCHEMA: omnichannel (ĐA KÊNH SÀN & LIVE CHAT CSKH)
--    (5 bảng | 1 ENUM)
-- ============================================================================
CREATE TYPE omnichannel.sync_status_type AS ENUM ('synced', 'pending', 'failed', 'out_of_sync');

CREATE TABLE omnichannel.channels (
    id                          BIGSERIAL PRIMARY KEY,
    name                        VARCHAR(50) NOT NULL,
    api_credentials_encrypted   TEXT,
    is_active                   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE omnichannel.channel_products (
    id              BIGSERIAL PRIMARY KEY,
    channel_id      BIGINT NOT NULL REFERENCES omnichannel.channels(id) ON DELETE CASCADE,
    sku             VARCHAR(100) NOT NULL REFERENCES catalog.product_variants(sku) ON DELETE CASCADE,
    channel_sku     VARCHAR(100),
    sync_status     omnichannel.sync_status_type NOT NULL DEFAULT 'pending',
    last_synced_at  TIMESTAMPTZ,
    UNIQUE (channel_id, sku)
);
CREATE INDEX idx_channel_products_sku ON omnichannel.channel_products(sku);
CREATE INDEX idx_channel_products_sync_status ON omnichannel.channel_products(sync_status);

CREATE TABLE omnichannel.sync_logs (
    id              BIGSERIAL PRIMARY KEY,
    channel_id      BIGINT REFERENCES omnichannel.channels(id),
    sku             VARCHAR(100),
    action          VARCHAR(50),
    status          VARCHAR(20),
    error_message   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_sync_logs_channel ON omnichannel.sync_logs(channel_id, created_at);

CREATE TABLE omnichannel.webhook_logs (
    id              BIGSERIAL PRIMARY KEY,
    source          VARCHAR(50) NOT NULL,
    external_id     VARCHAR(100) NOT NULL,
    payload_hash    VARCHAR(255),
    processed_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (source, external_id)
);

CREATE TABLE omnichannel.chat_messages (
    id              BIGSERIAL PRIMARY KEY,
    session_id      VARCHAR(100) NOT NULL,
    user_id         BIGINT REFERENCES iam.users(id) ON DELETE SET NULL,
    sender_type     VARCHAR(20) NOT NULL DEFAULT 'customer',
    sender_name     VARCHAR(255) NOT NULL DEFAULT 'Khách hàng',
    message         TEXT NOT NULL,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_chat_session_created ON omnichannel.chat_messages(session_id, created_at);
CREATE INDEX idx_chat_session_unread ON omnichannel.chat_messages(session_id, is_read, sender_type);
CREATE INDEX idx_chat_user ON omnichannel.chat_messages(user_id);


-- ============================================================================
-- 8. SCHEMA: marketing (VOUCHER, THÔNG BÁO, ĐÁNH GIÁ & CÂU CHUYỆN LÀNG NGHỀ)
--    (8 bảng | 2 ENUM)
-- ============================================================================
CREATE TYPE marketing.discount_type AS ENUM ('percent', 'fixed');
CREATE TYPE marketing.review_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE marketing.vouchers (
    id                  BIGSERIAL PRIMARY KEY,
    code                VARCHAR(50) NOT NULL UNIQUE,
    discount_type       marketing.discount_type NOT NULL,
    discount_value      NUMERIC(14,2) NOT NULL,
    min_order_amount    NUMERIC(14,2) NOT NULL DEFAULT 0,
    usage_limit         INTEGER,
    used_count          INTEGER NOT NULL DEFAULT 0,
    expires_at          TIMESTAMPTZ,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    name                VARCHAR(255),
    starts_at           TIMESTAMPTZ,
    max_discount_amount NUMERIC(14,2),
    visibility          VARCHAR(20) NOT NULL DEFAULT 'public'
);

CREATE TABLE marketing.order_vouchers (
    order_id            BIGINT NOT NULL REFERENCES sales.orders(id) ON DELETE CASCADE,
    voucher_id          BIGINT NOT NULL REFERENCES marketing.vouchers(id),
    discount_applied    NUMERIC(14,2) NOT NULL,
    PRIMARY KEY (order_id, voucher_id)
);

CREATE TABLE marketing.user_vouchers (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES iam.users(id) ON DELETE CASCADE,
    voucher_id      BIGINT NOT NULL REFERENCES marketing.vouchers(id) ON DELETE CASCADE,
    is_used         BOOLEAN NOT NULL DEFAULT FALSE,
    used_at         TIMESTAMPTZ,
    saved_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_user_voucher UNIQUE (user_id, voucher_id)
);
CREATE INDEX idx_user_vouchers_user ON marketing.user_vouchers(user_id);

CREATE TABLE marketing.notifications (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT REFERENCES iam.users(id) ON DELETE CASCADE,
    title           VARCHAR(255) NOT NULL,
    message         TEXT NOT NULL,
    notif_type      VARCHAR(50) NOT NULL DEFAULT 'voucher',
    voucher_id      BIGINT REFERENCES marketing.vouchers(id) ON DELETE SET NULL,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_mkt_notifications_user ON marketing.notifications(user_id, is_read);

CREATE TABLE marketing.reviews (
    id              BIGSERIAL PRIMARY KEY,
    product_id      BIGINT NOT NULL REFERENCES catalog.products(id) ON DELETE CASCADE,
    user_id         BIGINT NOT NULL REFERENCES iam.users(id),
    order_id        BIGINT NOT NULL REFERENCES sales.orders(id),
    rating          SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment         TEXT,
    status          marketing.review_status NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (order_id, product_id)
);
CREATE INDEX idx_reviews_product ON marketing.reviews(product_id, status);

CREATE TABLE marketing.review_images (
    id              BIGSERIAL PRIMARY KEY,
    review_id       BIGINT NOT NULL REFERENCES marketing.reviews(id) ON DELETE CASCADE,
    image_url       VARCHAR(500) NOT NULL
);

CREATE TABLE marketing.review_replies (
    id              BIGSERIAL PRIMARY KEY,
    review_id       BIGINT NOT NULL REFERENCES marketing.reviews(id) ON DELETE CASCADE,
    replied_by      BIGINT NOT NULL REFERENCES iam.users(id),
    content         TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE marketing.articles (
    id              BIGSERIAL PRIMARY KEY,
    title           VARCHAR(255) NOT NULL,
    slug            VARCHAR(280) NOT NULL UNIQUE,
    village         VARCHAR(120) NOT NULL DEFAULT 'Thái Mỹ · Củ Chi',
    summary         TEXT NOT NULL,
    content         TEXT NOT NULL,
    image_url       VARCHAR(500),
    author_name     VARCHAR(120) NOT NULL DEFAULT 'Ban biên tập Nếp Tre',
    views           INTEGER NOT NULL DEFAULT 0,
    is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(20) NOT NULL DEFAULT 'published',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_articles_status_created ON marketing.articles(status, created_at DESC);


-- ============================================================================
-- 9. SCHEMA: hr (NHÂN SỰ, CHẤM CÔNG & HIỆU SUẤT)
--    (3 bảng | 1 ENUM)
-- ============================================================================
CREATE TYPE hr.employment_status AS ENUM ('active', 'on_leave', 'terminated');

CREATE TABLE hr.employees (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             BIGINT NOT NULL UNIQUE REFERENCES iam.users(id),
    employee_code       VARCHAR(50) NOT NULL UNIQUE,
    department          VARCHAR(100),
    position            VARCHAR(100),
    warehouse_id        BIGINT REFERENCES catalog.warehouses(id),
    id_card_number      VARCHAR(50),
    hire_date           DATE NOT NULL,
    termination_date    DATE,
    salary_base         NUMERIC(14,2),
    status              hr.employment_status NOT NULL DEFAULT 'active',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_employees_warehouse ON hr.employees(warehouse_id);

CREATE TABLE hr.attendance_logs (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,
    check_in        TIMESTAMPTZ,
    check_out       TIMESTAMPTZ,
    work_date       DATE NOT NULL,
    UNIQUE (employee_id, work_date)
);

CREATE TABLE hr.employee_performance (
    id              BIGSERIAL PRIMARY KEY,
    employee_id     BIGINT NOT NULL REFERENCES hr.employees(id) ON DELETE CASCADE,
    metric_date     DATE NOT NULL,
    orders_packed   INTEGER NOT NULL DEFAULT 0,
    notes           TEXT,
    UNIQUE (employee_id, metric_date)
);


-- ============================================================================
-- 10. SCHEMA: system (NHẬT KÝ KIỂM TOÁN, THÔNG BÁO & CẤU HÌNH HỆ THỐNG)
--     (3 bảng)
-- ============================================================================
CREATE TABLE system.notifications (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES iam.users(id) ON DELETE CASCADE,
    type            VARCHAR(50),
    title           VARCHAR(255),
    content         TEXT,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON system.notifications(user_id, is_read);

CREATE TABLE system.audit_logs (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT REFERENCES iam.users(id),
    action          VARCHAR(100) NOT NULL,
    entity_type     VARCHAR(50),
    entity_id       BIGINT,
    details         JSONB,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_logs_entity ON system.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON system.audit_logs(user_id, created_at);

CREATE TABLE system.settings (
    key             VARCHAR(100) PRIMARY KEY,
    value           JSONB NOT NULL,
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- ============================================================================
-- 11. SEED DATA MẪU (IDEMPOTENT — AN TOÀN KHI CHẠY LẠI NHIỀU LẦN)
-- ============================================================================
INSERT INTO iam.permissions (code, description) VALUES
    ('product.view', 'Xem sản phẩm'),
    ('product.edit', 'Sửa/thêm sản phẩm'),
    ('product.delete', 'Xoá sản phẩm'),
    ('inventory.view', 'Xem tồn kho'),
    ('inventory.import', 'Tạo phiếu nhập kho'),
    ('inventory.approve', 'Duyệt phiếu nhập kho'),
    ('order.view', 'Xem đơn hàng'),
    ('order.process', 'Xử lý đóng gói/ship đơn'),
    ('order.cancel', 'Huỷ đơn hàng'),
    ('channel.config', 'Cấu hình kênh bán'),
    ('channel.view_logs', 'Xem log đồng bộ'),
    ('voucher.manage', 'Quản lý voucher'),
    ('article.manage', 'Quản lý bài viết Câu chuyện làng nghề'),
    ('employee.manage', 'Quản lý nhân sự'),
    ('analytics.view', 'Xem báo cáo'),
    ('settings.manage', 'Cấu hình hệ thống')
ON CONFLICT (code) DO NOTHING;

INSERT INTO iam.role_permissions (role, permission_id)
SELECT 'admin', id FROM iam.permissions
ON CONFLICT DO NOTHING;

INSERT INTO iam.role_permissions (role, permission_id)
SELECT 'warehouse_staff', id FROM iam.permissions
WHERE code IN ('inventory.view', 'inventory.import', 'order.view', 'order.process')
ON CONFLICT DO NOTHING;

INSERT INTO iam.role_permissions (role, permission_id)
SELECT 'product_manager', id FROM iam.permissions
WHERE code IN ('product.view', 'product.edit', 'product.delete', 'inventory.view', 'article.manage')
ON CONFLICT DO NOTHING;

INSERT INTO iam.role_permissions (role, permission_id)
SELECT 'order_manager', id FROM iam.permissions
WHERE code IN ('order.view', 'order.process', 'order.cancel', 'voucher.manage')
ON CONFLICT DO NOTHING;

INSERT INTO catalog.warehouses (name, address)
SELECT 'Kho chính Nếp Tre', 'TP. Hồ Chí Minh'
WHERE NOT EXISTS (SELECT 1 FROM catalog.warehouses LIMIT 1);

INSERT INTO inventory.warehouses (name, code, address, is_active) VALUES
    ('Kho chính Nếp Tre', 'KHO-HCM-01', 'TP. Hồ Chí Minh', TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO catalog.categories (name, slug, is_active) VALUES
    ('Đồ gia dụng bàn ăn & bếp', 'do-gia-dung-ban-an-bep', TRUE),
    ('Đồ trang trí nội thất gọn nhẹ', 'do-trang-tri-noi-that', TRUE),
    ('Quà tặng & Văn phòng phẩm xanh', 'qua-tang-van-phong-pham-xanh', TRUE),
    ('Phụ kiện thủ công', 'phu-kien-thu-cong', TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO marketing.articles (
    title, slug, village, summary, content, image_url, author_name, views, is_featured, status
) VALUES
(
    'Từ bụi tre làng Thái Mỹ đến chiếc khay trà an toàn trên bàn ăn Việt',
    'tu-bui-tre-lang-thai-my-den-chiec-khay-tra-an-toan',
    'Thái Mỹ · Củ Chi',
    'Hơn một thế kỷ giữ lửa nghề đan lát ở Củ Chi, những người thợ Thái Mỹ vẫn kiên trì chuốt từng sợi nan đều tay và xử lý nhiệt tự nhiên thay vì dùng hóa chất tẩy trắng.',
    '<p>Nằm ở vùng đất thép Củ Chi, làng nghề đan lát Thái Mỹ từ lâu đã nổi tiếng với những chiếc rổ, rá, khay trà và lồng bàn có sợi nan mịn, chắc và bền màu theo năm tháng.</p><h3>1. Chọn tre đủ tuổi, thu hoạch đúng mùa khô</h3><p>Nghệ nhân Thái Mỹ chỉ chọn những cây tre tầm vông và tre mỡ đạt từ 3 năm tuổi trở lên, chặt vào mùa nắng để thân tre ít đường và tinh bột — yếu tố giúp sản phẩm hạn chế tối đa mối mọt tự nhiên.</p><h3>2. Xử lý nhiệt thay cho hóa chất tẩy trắng</h3><p>Thay vì ngâm lưu huỳnh hay chất tẩy để tre trắng bóng tức thì, tre tại xưởng đối tác của Nếp Tre được luộc, phơi nắng tự nhiên và hun nhiệt nhẹ. Nhờ vậy mỗi chiếc khay giữ được sắc vàng rơm ấm áp và an toàn khi tiếp xúc trực tiếp với thực phẩm.</p><blockquote>Mỗi sợi nan chuốt đều tay không chỉ tạo nên độ bền cho sản phẩm mà còn giữ trọn nếp sống mộc mạc của người Việt.</blockquote><p>Khi chọn một sản phẩm từ Thái Mỹ, bạn đang trực tiếp góp phần duy trì thu nhập ổn định cho các hộ nghệ nhân lớn tuổi và truyền nghề cho thế hệ trẻ tại địa phương.</p>',
    '/images/neptre/hero_lang_nghe.jpg',
    'Ban biên tập Nếp Tre',
    128,
    TRUE,
    'published'
),
(
    'Ánh sáng mộc mạc từ những chiếc đèn mây tre Hòa Thành',
    'anh-sang-moc-mac-tu-den-may-tre-hoa-thanh',
    'Hòa Thành · Tây Ninh',
    'Không gian quán cà phê và homestay ngày càng ưa chuộng đèn mây tre thủ công nhờ khả năng tán sáng ấm áp và tạo hiệu ứng bóng nan đầy nghệ thuật.',
    '<p>Tại Hòa Thành (Tây Ninh), kỹ thuật uốn khung và đan tạo hình chao đèn đòi hỏi sự dẻo dai của đôi tay lẫn con mắt thẩm mỹ tinh tế. Mỗi chiếc đèn mất từ 1 đến 3 ngày hoàn thiện tùy độ phức tạp của họa tiết.</p><h3>Vì sao quán cà phê &amp; homestay chọn đèn mây tre?</h3><p>Khi bật đèn ánh sáng vàng 2700K–3000K, ánh sáng xuyên qua các kẽ nan đan tạo nên những mảng bóng mềm mại lên tường và trần nhà, mang lại cảm giác thư giãn mà chao đèn công nghiệp khó thay thế được.</p><p>Nếp Tre hỗ trợ đóng gói 3 lớp chống móp méo và xuất hóa đơn VAT đầy đủ cho các đơn đặt hàng số lượng lớn từ quán cà phê, nhà hàng và khu nghỉ dưỡng.</p>',
    '/images/neptre/cat_decor.jpg',
    'Minh Khôi · Nếp Tre',
    86,
    FALSE,
    'published'
),
(
    'Quà tặng xanh Thủ Dầu Một: Khi hộp quà tre thay lời tri ân bền vững',
    'qua-tang-xanh-thu-dau-mot-hop-qua-tre-tri-an',
    'Thủ Dầu Một · Bình Dương',
    'Xu hướng quà tặng doanh nghiệp thân thiện môi trường đang mở ra sức sống mới cho các xưởng gia công hộp quà và văn phòng phẩm từ tre tại Bình Dương.',
    '<p>Thay cho những hộp quà giấy bọc nylon dùng một lần, nhiều doanh nghiệp hiện nay ưu tiên các set hộp quà tre, khay bút và phụ kiện bàn làm việc thủ công từ các xưởng đối tác tại Thủ Dầu Một (Bình Dương).</p><h3>Cá nhân hóa tinh tế &amp; giá trị cộng đồng</h3><p>Mỗi sản phẩm đều có thể khắc laser tên thương hiệu gọn gàng, đi kèm chứng từ nguồn gốc làng nghề rõ ràng. Đặc biệt, 2% giá trị mỗi đơn hàng giao thành công được Nếp Tre trích trực tiếp vào Quỹ Đồng Hành gửi tới Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh.</p>',
    '/images/neptre/cat_qua_tang.jpg',
    'Ban biên tập Nếp Tre',
    64,
    FALSE,
    'published'
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO system.settings (key, value) VALUES
    ('shipping_config', '{"default_shipping_fee": 25000, "free_ship_threshold": 250000}'::jsonb),
    ('companion_fund_rate', '{"rate": 0.02, "beneficiary": "Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP.HCM"}'::jsonb)
ON CONFLICT (key) DO NOTHING;
