-- ============================================================
-- FULL DATABASE SCHEMA (Extracted from live Supabase PostgreSQL)
-- Includes: Schemas, Extensions, Enums, Sequences, Tables, Constraints, Indexes, Functions, Triggers
-- ============================================================

-- 1. SCHEMAS
CREATE SCHEMA IF NOT EXISTS iam;
CREATE SCHEMA IF NOT EXISTS catalog;
CREATE SCHEMA IF NOT EXISTS inventory;
CREATE SCHEMA IF NOT EXISTS inventory_mgmt;
CREATE SCHEMA IF NOT EXISTS sales;
CREATE SCHEMA IF NOT EXISTS logistics;
CREATE SCHEMA IF NOT EXISTS omnichannel;
CREATE SCHEMA IF NOT EXISTS marketing;
CREATE SCHEMA IF NOT EXISTS hr;
CREATE SCHEMA IF NOT EXISTS system;

-- 2. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 3. ENUM TYPES
DO $$ BEGIN
    CREATE TYPE catalog.product_status AS ENUM ('draft', 'active', 'inactive', 'deleted');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE hr.employment_status AS ENUM ('active', 'on_leave', 'terminated');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE iam.user_role AS ENUM ('customer', 'admin', 'product_manager', 'warehouse_staff', 'order_manager', 'channel_manager', 'accountant');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE inventory.import_status AS ENUM ('draft', 'pending_approval', 'approved', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE inventory.movement_type AS ENUM ('import_stock', 'export_order', 'adjust', 'reserve', 'release');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE inventory_mgmt.export_reason AS ENUM ('damaged', 'transfer', 'return_to_supplier', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE inventory_mgmt.import_status AS ENUM ('draft', 'pending_approval', 'approved', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE inventory_mgmt.stock_movement_type AS ENUM ('import', 'export', 'order_reserved', 'order_confirmed', 'order_cancelled', 'adjustment');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE logistics.payment_status AS ENUM ('pending', 'success', 'failed', 'refunded');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE logistics.shipment_status AS ENUM ('pending', 'picked_up', 'in_transit', 'delivered', 'failed', 'returned');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE marketing.discount_type AS ENUM ('percent', 'fixed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE marketing.review_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE omnichannel.sync_status_type AS ENUM ('synced', 'pending', 'failed', 'out_of_sync');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE sales.order_status AS ENUM ('pending_confirm', 'confirmed', 'paid', 'packed', 'shipping', 'delivered', 'cancelled_timeout', 'failed_out_of_stock', 'payment_failed', 'returned', 'cancelled_by_user');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
    CREATE TYPE sales.outbox_event_status AS ENUM ('pending', 'processed', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 4. SEQUENCES
CREATE SEQUENCE IF NOT EXISTS catalog.attributes_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS catalog.categories_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS catalog.inventory_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS catalog.product_images_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS catalog.product_reviews_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS catalog.product_variants_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS catalog.products_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS catalog.warehouses_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS hr.attendance_logs_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS hr.employee_performance_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS hr.employees_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS iam.addresses_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS iam.permissions_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS iam.refresh_tokens_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS iam.users_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory.inventories_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory.stock_import_items_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory.stock_imports_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory.stock_movements_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory.suppliers_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory.warehouses_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory_mgmt.stock_export_items_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory_mgmt.stock_exports_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory_mgmt.stock_import_items_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory_mgmt.stock_imports_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory_mgmt.stock_movements_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS inventory_mgmt.suppliers_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS logistics.payments_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS logistics.shipments_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS marketing.review_images_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS marketing.review_replies_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS marketing.reviews_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS marketing.vouchers_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS omnichannel.channel_products_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS omnichannel.channels_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS omnichannel.chat_messages_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS omnichannel.sync_logs_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS omnichannel.webhook_logs_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS sales.cart_items_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS sales.carts_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS sales.order_items_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS sales.order_status_history_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS sales.orders_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS sales.outbox_events_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS system.audit_logs_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;
CREATE SEQUENCE IF NOT EXISTS system.notifications_id_seq INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1 NO CYCLE;

-- 5. TABLES
CREATE TABLE IF NOT EXISTS catalog.attributes (
    id bigint DEFAULT nextval('catalog.attributes_id_seq'::regclass) NOT NULL,
    name character varying(100) NOT NULL,
    code character varying(100) NOT NULL,
    data_type character varying(50) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT attributes_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS catalog.categories (
    id bigint DEFAULT nextval('catalog.categories_id_seq'::regclass) NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    parent_id bigint,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT categories_pkey PRIMARY KEY (id),
    CONSTRAINT categories_slug_key UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS catalog.category_attributes (
    category_id bigint NOT NULL,
    attribute_id bigint NOT NULL,
    is_required boolean NOT NULL,
    sort_order integer NOT NULL,
    CONSTRAINT category_attributes_pkey PRIMARY KEY (category_id, attribute_id)
);

CREATE TABLE IF NOT EXISTS catalog.inventory (
    id bigint DEFAULT nextval('catalog.inventory_id_seq'::regclass) NOT NULL,
    sku character varying(100) NOT NULL,
    warehouse_id bigint NOT NULL,
    quantity integer DEFAULT 0 NOT NULL,
    reserved_quantity integer DEFAULT 0 NOT NULL,
    version integer DEFAULT 0 NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT inventory_pkey PRIMARY KEY (id),
    CONSTRAINT inventory_sku_warehouse_id_key UNIQUE (sku, warehouse_id),
    CONSTRAINT inventory_quantity_check CHECK (quantity >= 0),
    CONSTRAINT inventory_reserved_quantity_check CHECK (reserved_quantity >= 0)
);

CREATE TABLE IF NOT EXISTS catalog.product_images (
    id bigint DEFAULT nextval('catalog.product_images_id_seq'::regclass) NOT NULL,
    product_id bigint NOT NULL,
    image_url character varying(500) NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    is_primary boolean DEFAULT false,
    CONSTRAINT product_images_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS catalog.product_reviews (
    id bigint DEFAULT nextval('catalog.product_reviews_id_seq'::regclass) NOT NULL,
    product_id bigint NOT NULL,
    user_id bigint,
    author_name character varying(255) NOT NULL,
    rating integer NOT NULL,
    title character varying(255),
    content text NOT NULL,
    is_verified_purchase boolean DEFAULT false NOT NULL,
    helpful_count integer DEFAULT 0 NOT NULL,
    is_approved boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT product_reviews_pkey PRIMARY KEY (id),
    CONSTRAINT chk_review_rating CHECK (rating >= 1 AND rating <= 5)
);

CREATE TABLE IF NOT EXISTS catalog.product_variants (
    id bigint DEFAULT nextval('catalog.product_variants_id_seq'::regclass) NOT NULL,
    product_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    attributes jsonb DEFAULT '{}'::jsonb NOT NULL,
    price numeric(14,2) NOT NULL,
    image_url character varying(500),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT product_variants_pkey PRIMARY KEY (id),
    CONSTRAINT product_variants_sku_key UNIQUE (sku),
    CONSTRAINT product_variants_price_check CHECK (price >= 0::numeric)
);

CREATE TABLE IF NOT EXISTS catalog.products (
    id bigint DEFAULT nextval('catalog.products_id_seq'::regclass) NOT NULL,
    name character varying(500) NOT NULL,
    slug character varying(500) NOT NULL,
    description text,
    category_id bigint,
    base_price numeric(14,2) NOT NULL,
    status catalog.product_status DEFAULT 'draft'::catalog.product_status NOT NULL,
    attribute_options jsonb DEFAULT '{}'::jsonb NOT NULL,
    avg_rating numeric(3,2) DEFAULT 0 NOT NULL,
    review_count integer DEFAULT 0 NOT NULL,
    search_vector tsvector,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT products_pkey PRIMARY KEY (id),
    CONSTRAINT products_slug_key UNIQUE (slug),
    CONSTRAINT products_base_price_check CHECK (base_price >= 0::numeric)
);

CREATE TABLE IF NOT EXISTS catalog.warehouses (
    id bigint DEFAULT nextval('catalog.warehouses_id_seq'::regclass) NOT NULL,
    name character varying(255) NOT NULL,
    address character varying(500),
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT warehouses_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS hr.attendance_logs (
    id bigint DEFAULT nextval('hr.attendance_logs_id_seq'::regclass) NOT NULL,
    employee_id bigint NOT NULL,
    check_in timestamp with time zone,
    check_out timestamp with time zone,
    work_date date NOT NULL,
    CONSTRAINT attendance_logs_pkey PRIMARY KEY (id),
    CONSTRAINT attendance_logs_employee_id_work_date_key UNIQUE (employee_id, work_date)
);

CREATE TABLE IF NOT EXISTS hr.employee_performance (
    id bigint DEFAULT nextval('hr.employee_performance_id_seq'::regclass) NOT NULL,
    employee_id bigint NOT NULL,
    metric_date date NOT NULL,
    orders_packed integer DEFAULT 0 NOT NULL,
    notes text,
    CONSTRAINT employee_performance_pkey PRIMARY KEY (id),
    CONSTRAINT employee_performance_employee_id_metric_date_key UNIQUE (employee_id, metric_date)
);

CREATE TABLE IF NOT EXISTS hr.employees (
    id bigint DEFAULT nextval('hr.employees_id_seq'::regclass) NOT NULL,
    user_id bigint NOT NULL,
    employee_code character varying(50) NOT NULL,
    department character varying(100),
    position character varying(100),
    warehouse_id bigint,
    id_card_number character varying(50),
    hire_date date NOT NULL,
    termination_date date,
    salary_base numeric(14,2),
    status hr.employment_status DEFAULT 'active'::hr.employment_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT employees_pkey PRIMARY KEY (id),
    CONSTRAINT employees_employee_code_key UNIQUE (employee_code),
    CONSTRAINT employees_user_id_key UNIQUE (user_id)
);

CREATE TABLE IF NOT EXISTS iam.addresses (
    id bigint DEFAULT nextval('iam.addresses_id_seq'::regclass) NOT NULL,
    user_id bigint NOT NULL,
    receiver_name character varying(255) NOT NULL,
    phone character varying(20) NOT NULL,
    province character varying(100) NOT NULL,
    district character varying(100) NOT NULL,
    ward character varying(100) NOT NULL,
    detail character varying(500) NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT addresses_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS iam.permissions (
    id bigint DEFAULT nextval('iam.permissions_id_seq'::regclass) NOT NULL,
    code character varying(100) NOT NULL,
    description character varying(255),
    CONSTRAINT permissions_pkey PRIMARY KEY (id),
    CONSTRAINT permissions_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS iam.refresh_tokens (
    id bigint DEFAULT nextval('iam.refresh_tokens_id_seq'::regclass) NOT NULL,
    user_id bigint NOT NULL,
    token character varying(500) NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    revoked boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id),
    CONSTRAINT refresh_tokens_token_key UNIQUE (token)
);

CREATE TABLE IF NOT EXISTS iam.role_permissions (
    role iam.user_role NOT NULL,
    permission_id bigint NOT NULL,
    CONSTRAINT role_permissions_pkey PRIMARY KEY (role, permission_id)
);

CREATE TABLE IF NOT EXISTS iam.users (
    id bigint DEFAULT nextval('iam.users_id_seq'::regclass) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(20),
    password_hash character varying(255) NOT NULL,
    full_name character varying(255) NOT NULL,
    role iam.user_role DEFAULT 'customer'::iam.user_role NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    avatar_url character varying(500),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    recovery_code_hash character varying(255),
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT users_email_key UNIQUE (email),
    CONSTRAINT users_phone_key UNIQUE (phone)
);

CREATE TABLE IF NOT EXISTS inventory.inventories (
    id bigint DEFAULT nextval('inventory.inventories_id_seq'::regclass) NOT NULL,
    warehouse_id bigint,
    sku character varying(100) NOT NULL,
    quantity integer DEFAULT 0,
    reserved_quantity integer DEFAULT 0,
    version integer DEFAULT 1,
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT inventories_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS inventory.stock_import_items (
    id bigint DEFAULT nextval('inventory.stock_import_items_id_seq'::regclass) NOT NULL,
    import_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    quantity integer NOT NULL,
    unit_cost numeric(15,2) NOT NULL,
    CONSTRAINT stock_import_items_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS inventory.stock_imports (
    id bigint DEFAULT nextval('inventory.stock_imports_id_seq'::regclass) NOT NULL,
    code character varying(50) NOT NULL,
    supplier_id bigint,
    warehouse_id bigint,
    status character varying(50) DEFAULT 'draft'::character varying,
    total_amount numeric(15,2) DEFAULT 0.00,
    created_at timestamp with time zone DEFAULT now(),
    completed_at timestamp with time zone,
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT stock_imports_pkey PRIMARY KEY (id),
    CONSTRAINT stock_imports_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS inventory.stock_movements (
    id bigint DEFAULT nextval('inventory.stock_movements_id_seq'::regclass) NOT NULL,
    warehouse_id bigint,
    sku character varying(100) NOT NULL,
    movement_type character varying(50) NOT NULL,
    quantity_change integer NOT NULL,
    reference_id character varying(100),
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT stock_movements_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS inventory.suppliers (
    id bigint DEFAULT nextval('inventory.suppliers_id_seq'::regclass) NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    contact_name character varying(100),
    phone character varying(20),
    email character varying(100),
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT suppliers_pkey PRIMARY KEY (id),
    CONSTRAINT suppliers_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS inventory.warehouses (
    id bigint DEFAULT nextval('inventory.warehouses_id_seq'::regclass) NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT warehouses_pkey PRIMARY KEY (id),
    CONSTRAINT warehouses_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS inventory_mgmt.stock_export_items (
    id bigint DEFAULT nextval('inventory_mgmt.stock_export_items_id_seq'::regclass) NOT NULL,
    stock_export_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    quantity integer NOT NULL,
    CONSTRAINT stock_export_items_pkey PRIMARY KEY (id),
    CONSTRAINT stock_export_items_quantity_check CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS inventory_mgmt.stock_exports (
    id bigint DEFAULT nextval('inventory_mgmt.stock_exports_id_seq'::regclass) NOT NULL,
    warehouse_id bigint NOT NULL,
    reason inventory_mgmt.export_reason NOT NULL,
    created_by bigint NOT NULL,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT stock_exports_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS inventory_mgmt.stock_import_items (
    id bigint DEFAULT nextval('inventory_mgmt.stock_import_items_id_seq'::regclass) NOT NULL,
    stock_import_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    quantity integer NOT NULL,
    unit_cost numeric(14,2) NOT NULL,
    subtotal numeric(14,2) NOT NULL,
    CONSTRAINT stock_import_items_pkey PRIMARY KEY (id),
    CONSTRAINT stock_import_items_quantity_check CHECK (quantity > 0),
    CONSTRAINT stock_import_items_unit_cost_check CHECK (unit_cost >= 0::numeric)
);

CREATE TABLE IF NOT EXISTS inventory_mgmt.stock_imports (
    id bigint DEFAULT nextval('inventory_mgmt.stock_imports_id_seq'::regclass) NOT NULL,
    supplier_id bigint,
    warehouse_id bigint NOT NULL,
    code character varying(50) NOT NULL,
    status inventory_mgmt.import_status DEFAULT 'draft'::inventory_mgmt.import_status NOT NULL,
    total_amount numeric(14,2) DEFAULT 0 NOT NULL,
    created_by bigint NOT NULL,
    approved_by bigint,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    completed_at timestamp with time zone,
    CONSTRAINT stock_imports_pkey PRIMARY KEY (id),
    CONSTRAINT stock_imports_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS inventory_mgmt.stock_movements (
    id bigint DEFAULT nextval('inventory_mgmt.stock_movements_id_seq'::regclass) NOT NULL,
    sku character varying(100) NOT NULL,
    warehouse_id bigint NOT NULL,
    movement_type inventory_mgmt.stock_movement_type NOT NULL,
    quantity_change integer NOT NULL,
    reference_id bigint,
    reference_type character varying(50),
    created_by bigint,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT stock_movements_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS inventory_mgmt.suppliers (
    id bigint DEFAULT nextval('inventory_mgmt.suppliers_id_seq'::regclass) NOT NULL,
    name character varying(255) NOT NULL,
    contact_name character varying(255),
    phone character varying(20),
    email character varying(255),
    address character varying(500),
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT suppliers_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS logistics.payments (
    id bigint DEFAULT nextval('logistics.payments_id_seq'::regclass) NOT NULL,
    order_id bigint NOT NULL,
    provider character varying(50) NOT NULL,
    transaction_id character varying(100),
    amount numeric(14,2) NOT NULL,
    status logistics.payment_status DEFAULT 'pending'::logistics.payment_status NOT NULL,
    paid_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    idempotency_key character varying(100),
    CONSTRAINT payments_pkey PRIMARY KEY (id),
    CONSTRAINT payments_idempotency_key_key UNIQUE (idempotency_key),
    CONSTRAINT payments_transaction_id_key UNIQUE (transaction_id)
);

CREATE TABLE IF NOT EXISTS logistics.shipments (
    id bigint DEFAULT nextval('logistics.shipments_id_seq'::regclass) NOT NULL,
    order_id bigint NOT NULL,
    provider character varying(50),
    tracking_code character varying(100),
    status logistics.shipment_status DEFAULT 'pending'::logistics.shipment_status NOT NULL,
    shipping_fee numeric(14,2) DEFAULT 0,
    shipped_at timestamp with time zone,
    delivered_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT shipments_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS marketing.order_vouchers (
    order_id bigint NOT NULL,
    voucher_id bigint NOT NULL,
    discount_applied numeric(14,2) NOT NULL,
    CONSTRAINT order_vouchers_pkey PRIMARY KEY (order_id, voucher_id)
);

CREATE TABLE IF NOT EXISTS marketing.review_images (
    id bigint DEFAULT nextval('marketing.review_images_id_seq'::regclass) NOT NULL,
    review_id bigint NOT NULL,
    image_url character varying(500) NOT NULL,
    CONSTRAINT review_images_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS marketing.review_replies (
    id bigint DEFAULT nextval('marketing.review_replies_id_seq'::regclass) NOT NULL,
    review_id bigint NOT NULL,
    replied_by bigint NOT NULL,
    content text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT review_replies_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS marketing.reviews (
    id bigint DEFAULT nextval('marketing.reviews_id_seq'::regclass) NOT NULL,
    product_id bigint NOT NULL,
    user_id bigint NOT NULL,
    order_id bigint NOT NULL,
    rating smallint NOT NULL,
    comment text,
    status marketing.review_status DEFAULT 'pending'::marketing.review_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT reviews_pkey PRIMARY KEY (id),
    CONSTRAINT reviews_order_id_product_id_key UNIQUE (order_id, product_id),
    CONSTRAINT reviews_rating_check CHECK (rating >= 1 AND rating <= 5)
);

CREATE TABLE IF NOT EXISTS marketing.vouchers (
    id bigint DEFAULT nextval('marketing.vouchers_id_seq'::regclass) NOT NULL,
    code character varying(50) NOT NULL,
    discount_type marketing.discount_type NOT NULL,
    discount_value numeric(14,2) NOT NULL,
    min_order_amount numeric(14,2) DEFAULT 0 NOT NULL,
    usage_limit integer,
    used_count integer DEFAULT 0 NOT NULL,
    expires_at timestamp with time zone,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    name character varying(255),
    starts_at timestamp with time zone,
    max_discount_amount numeric(14,2),
    visibility character varying(20) DEFAULT 'public'::character varying NOT NULL,
    CONSTRAINT vouchers_pkey PRIMARY KEY (id),
    CONSTRAINT vouchers_code_key UNIQUE (code)
);

CREATE TABLE IF NOT EXISTS marketing.user_vouchers (
    id bigserial PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES iam.users(id) ON DELETE CASCADE,
    voucher_id bigint NOT NULL REFERENCES marketing.vouchers(id) ON DELETE CASCADE,
    is_used boolean DEFAULT false NOT NULL,
    used_at timestamp with time zone,
    saved_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT uq_user_voucher UNIQUE (user_id, voucher_id)
);

CREATE TABLE IF NOT EXISTS marketing.notifications (
    id bigserial PRIMARY KEY,
    user_id bigint REFERENCES iam.users(id) ON DELETE CASCADE,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    notif_type character varying(50) DEFAULT 'voucher'::character varying NOT NULL,
    voucher_id bigint REFERENCES marketing.vouchers(id) ON DELETE SET NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS omnichannel.channel_products (
    id bigint DEFAULT nextval('omnichannel.channel_products_id_seq'::regclass) NOT NULL,
    channel_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    channel_sku character varying(100),
    sync_status omnichannel.sync_status_type DEFAULT 'pending'::omnichannel.sync_status_type NOT NULL,
    last_synced_at timestamp with time zone,
    CONSTRAINT channel_products_pkey PRIMARY KEY (id),
    CONSTRAINT channel_products_channel_id_sku_key UNIQUE (channel_id, sku)
);

CREATE TABLE IF NOT EXISTS omnichannel.channels (
    id bigint DEFAULT nextval('omnichannel.channels_id_seq'::regclass) NOT NULL,
    name character varying(50) NOT NULL,
    api_credentials_encrypted text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT channels_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS omnichannel.chat_messages (
    id bigint DEFAULT nextval('omnichannel.chat_messages_id_seq'::regclass) NOT NULL,
    session_id character varying(100) NOT NULL,
    user_id bigint,
    sender_type character varying(20) NOT NULL,
    sender_name character varying(255) NOT NULL,
    message text NOT NULL,
    is_read boolean NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT chat_messages_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS omnichannel.sync_logs (
    id bigint DEFAULT nextval('omnichannel.sync_logs_id_seq'::regclass) NOT NULL,
    channel_id bigint,
    sku character varying(100),
    action character varying(50),
    status character varying(20),
    error_message text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT sync_logs_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS omnichannel.webhook_logs (
    id bigint DEFAULT nextval('omnichannel.webhook_logs_id_seq'::regclass) NOT NULL,
    source character varying(50) NOT NULL,
    external_id character varying(100) NOT NULL,
    payload_hash character varying(255),
    processed_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT webhook_logs_pkey PRIMARY KEY (id),
    CONSTRAINT webhook_logs_source_external_id_key UNIQUE (source, external_id)
);

CREATE TABLE IF NOT EXISTS sales.cart_items (
    id bigint DEFAULT nextval('sales.cart_items_id_seq'::regclass) NOT NULL,
    cart_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    quantity integer NOT NULL,
    CONSTRAINT cart_items_pkey PRIMARY KEY (id),
    CONSTRAINT cart_items_cart_id_sku_key UNIQUE (cart_id, sku),
    CONSTRAINT cart_items_quantity_check CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS sales.carts (
    id bigint DEFAULT nextval('sales.carts_id_seq'::regclass) NOT NULL,
    user_id bigint NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT carts_pkey PRIMARY KEY (id),
    CONSTRAINT carts_user_id_key UNIQUE (user_id)
);

CREATE TABLE IF NOT EXISTS sales.order_items (
    id bigint DEFAULT nextval('sales.order_items_id_seq'::regclass) NOT NULL,
    order_id bigint NOT NULL,
    sku character varying(100) NOT NULL,
    product_name character varying(500) NOT NULL,
    quantity integer NOT NULL,
    price_at_order numeric(14,2) NOT NULL,
    CONSTRAINT order_items_pkey PRIMARY KEY (id),
    CONSTRAINT order_items_quantity_check CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS sales.order_status_history (
    id bigint DEFAULT nextval('sales.order_status_history_id_seq'::regclass) NOT NULL,
    order_id bigint NOT NULL,
    status sales.order_status NOT NULL,
    changed_by bigint,
    note character varying(500),
    changed_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT order_status_history_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS sales.orders (
    id bigint DEFAULT nextval('sales.orders_id_seq'::regclass) NOT NULL,
    user_id bigint,
    source character varying(50) DEFAULT 'web'::character varying NOT NULL,
    external_order_id character varying(100),
    status sales.order_status DEFAULT 'pending_confirm'::sales.order_status NOT NULL,
    total_amount numeric(14,2) NOT NULL,
    idempotency_key character varying(100),
    shipping_address_id bigint,
    note text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT orders_pkey PRIMARY KEY (id),
    CONSTRAINT orders_idempotency_key_key UNIQUE (idempotency_key),
    CONSTRAINT orders_source_external_order_id_key UNIQUE (source, external_order_id)
);

CREATE TABLE IF NOT EXISTS sales.outbox_events (
    id bigint DEFAULT nextval('sales.outbox_events_id_seq'::regclass) NOT NULL,
    event_type character varying(100) NOT NULL,
    payload json NOT NULL,
    status sales.outbox_event_status NOT NULL,
    error_message text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    processed_at timestamp with time zone,
    CONSTRAINT outbox_events_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS system.audit_logs (
    id bigint DEFAULT nextval('system.audit_logs_id_seq'::regclass) NOT NULL,
    user_id bigint,
    action character varying(100) NOT NULL,
    entity_type character varying(50),
    entity_id bigint,
    details jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT audit_logs_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS system.notifications (
    id bigint DEFAULT nextval('system.notifications_id_seq'::regclass) NOT NULL,
    user_id bigint NOT NULL,
    type character varying(50),
    title character varying(255),
    content text,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT notifications_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS system.settings (
    key character varying(100) NOT NULL,
    value jsonb NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT settings_pkey PRIMARY KEY (key)
);

-- 6. FOREIGN KEYS
ALTER TABLE catalog.categories ADD CONSTRAINT categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES catalog.categories(id) ON DELETE SET NULL;
ALTER TABLE catalog.category_attributes ADD CONSTRAINT category_attributes_attribute_id_fkey FOREIGN KEY (attribute_id) REFERENCES catalog.attributes(id) ON DELETE CASCADE;
ALTER TABLE catalog.category_attributes ADD CONSTRAINT category_attributes_category_id_fkey FOREIGN KEY (category_id) REFERENCES catalog.categories(id) ON DELETE CASCADE;
ALTER TABLE catalog.inventory ADD CONSTRAINT inventory_sku_fkey FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku) ON DELETE CASCADE;
ALTER TABLE catalog.inventory ADD CONSTRAINT inventory_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id);
ALTER TABLE catalog.product_images ADD CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE;
ALTER TABLE catalog.product_reviews ADD CONSTRAINT product_reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE;
ALTER TABLE catalog.product_reviews ADD CONSTRAINT product_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE SET NULL;
ALTER TABLE catalog.product_variants ADD CONSTRAINT product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE;
ALTER TABLE catalog.products ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES catalog.categories(id) ON DELETE SET NULL;
ALTER TABLE hr.attendance_logs ADD CONSTRAINT attendance_logs_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES hr.employees(id) ON DELETE CASCADE;
ALTER TABLE hr.employee_performance ADD CONSTRAINT employee_performance_employee_id_fkey FOREIGN KEY (employee_id) REFERENCES hr.employees(id) ON DELETE CASCADE;
ALTER TABLE hr.employees ADD CONSTRAINT employees_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id);
ALTER TABLE hr.employees ADD CONSTRAINT employees_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id);
ALTER TABLE iam.addresses ADD CONSTRAINT addresses_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE;
ALTER TABLE iam.refresh_tokens ADD CONSTRAINT refresh_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE;
ALTER TABLE iam.role_permissions ADD CONSTRAINT role_permissions_permission_id_fkey FOREIGN KEY (permission_id) REFERENCES iam.permissions(id) ON DELETE CASCADE;
ALTER TABLE inventory.inventories ADD CONSTRAINT inventories_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE CASCADE;
ALTER TABLE inventory.stock_import_items ADD CONSTRAINT stock_import_items_import_id_fkey FOREIGN KEY (import_id) REFERENCES inventory.stock_imports(id) ON DELETE CASCADE;
ALTER TABLE inventory.stock_imports ADD CONSTRAINT stock_imports_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES inventory.suppliers(id) ON DELETE SET NULL;
ALTER TABLE inventory.stock_imports ADD CONSTRAINT stock_imports_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE CASCADE;
ALTER TABLE inventory.stock_movements ADD CONSTRAINT stock_movements_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE CASCADE;
ALTER TABLE inventory_mgmt.stock_export_items ADD CONSTRAINT stock_export_items_sku_fkey FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku);
ALTER TABLE inventory_mgmt.stock_export_items ADD CONSTRAINT stock_export_items_stock_export_id_fkey FOREIGN KEY (stock_export_id) REFERENCES inventory_mgmt.stock_exports(id) ON DELETE CASCADE;
ALTER TABLE inventory_mgmt.stock_exports ADD CONSTRAINT stock_exports_created_by_fkey FOREIGN KEY (created_by) REFERENCES iam.users(id);
ALTER TABLE inventory_mgmt.stock_exports ADD CONSTRAINT stock_exports_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id);
ALTER TABLE inventory_mgmt.stock_import_items ADD CONSTRAINT stock_import_items_sku_fkey FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku);
ALTER TABLE inventory_mgmt.stock_import_items ADD CONSTRAINT stock_import_items_stock_import_id_fkey FOREIGN KEY (stock_import_id) REFERENCES inventory_mgmt.stock_imports(id) ON DELETE CASCADE;
ALTER TABLE inventory_mgmt.stock_imports ADD CONSTRAINT stock_imports_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES iam.users(id);
ALTER TABLE inventory_mgmt.stock_imports ADD CONSTRAINT stock_imports_created_by_fkey FOREIGN KEY (created_by) REFERENCES iam.users(id);
ALTER TABLE inventory_mgmt.stock_imports ADD CONSTRAINT stock_imports_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES inventory_mgmt.suppliers(id);
ALTER TABLE inventory_mgmt.stock_imports ADD CONSTRAINT stock_imports_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id);
ALTER TABLE inventory_mgmt.stock_movements ADD CONSTRAINT stock_movements_created_by_fkey FOREIGN KEY (created_by) REFERENCES iam.users(id);
ALTER TABLE inventory_mgmt.stock_movements ADD CONSTRAINT stock_movements_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id);
ALTER TABLE logistics.payments ADD CONSTRAINT payments_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id);
ALTER TABLE logistics.shipments ADD CONSTRAINT shipments_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id);
ALTER TABLE marketing.order_vouchers ADD CONSTRAINT order_vouchers_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id) ON DELETE CASCADE;
ALTER TABLE marketing.order_vouchers ADD CONSTRAINT order_vouchers_voucher_id_fkey FOREIGN KEY (voucher_id) REFERENCES marketing.vouchers(id);
ALTER TABLE marketing.review_images ADD CONSTRAINT review_images_review_id_fkey FOREIGN KEY (review_id) REFERENCES marketing.reviews(id) ON DELETE CASCADE;
ALTER TABLE marketing.review_replies ADD CONSTRAINT review_replies_replied_by_fkey FOREIGN KEY (replied_by) REFERENCES iam.users(id);
ALTER TABLE marketing.review_replies ADD CONSTRAINT review_replies_review_id_fkey FOREIGN KEY (review_id) REFERENCES marketing.reviews(id) ON DELETE CASCADE;
ALTER TABLE marketing.reviews ADD CONSTRAINT reviews_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id);
ALTER TABLE marketing.reviews ADD CONSTRAINT reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE;
ALTER TABLE marketing.reviews ADD CONSTRAINT reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id);
ALTER TABLE omnichannel.channel_products ADD CONSTRAINT channel_products_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES omnichannel.channels(id) ON DELETE CASCADE;
ALTER TABLE omnichannel.channel_products ADD CONSTRAINT channel_products_sku_fkey FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku) ON DELETE CASCADE;
ALTER TABLE omnichannel.chat_messages ADD CONSTRAINT chat_messages_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE SET NULL;
ALTER TABLE omnichannel.sync_logs ADD CONSTRAINT sync_logs_channel_id_fkey FOREIGN KEY (channel_id) REFERENCES omnichannel.channels(id);
ALTER TABLE sales.cart_items ADD CONSTRAINT cart_items_cart_id_fkey FOREIGN KEY (cart_id) REFERENCES sales.carts(id) ON DELETE CASCADE;
ALTER TABLE sales.cart_items ADD CONSTRAINT cart_items_sku_fkey FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku);
ALTER TABLE sales.carts ADD CONSTRAINT carts_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE;
ALTER TABLE sales.order_items ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id) ON DELETE CASCADE;
ALTER TABLE sales.order_status_history ADD CONSTRAINT order_status_history_changed_by_fkey FOREIGN KEY (changed_by) REFERENCES iam.users(id);
ALTER TABLE sales.order_status_history ADD CONSTRAINT order_status_history_order_id_fkey FOREIGN KEY (order_id) REFERENCES sales.orders(id) ON DELETE CASCADE;
ALTER TABLE sales.orders ADD CONSTRAINT orders_shipping_address_id_fkey FOREIGN KEY (shipping_address_id) REFERENCES iam.addresses(id);
ALTER TABLE sales.orders ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id);
ALTER TABLE system.audit_logs ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id);
ALTER TABLE system.notifications ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE;

-- 7. SEQUENCE OWNERSHIP
ALTER SEQUENCE catalog.attributes_id_seq OWNED BY catalog.attributes.id;
ALTER SEQUENCE catalog.categories_id_seq OWNED BY catalog.categories.id;
ALTER SEQUENCE catalog.inventory_id_seq OWNED BY catalog.inventory.id;
ALTER SEQUENCE catalog.product_images_id_seq OWNED BY catalog.product_images.id;
ALTER SEQUENCE catalog.product_reviews_id_seq OWNED BY catalog.product_reviews.id;
ALTER SEQUENCE catalog.product_variants_id_seq OWNED BY catalog.product_variants.id;
ALTER SEQUENCE catalog.products_id_seq OWNED BY catalog.products.id;
ALTER SEQUENCE catalog.warehouses_id_seq OWNED BY catalog.warehouses.id;
ALTER SEQUENCE hr.attendance_logs_id_seq OWNED BY hr.attendance_logs.id;
ALTER SEQUENCE hr.employee_performance_id_seq OWNED BY hr.employee_performance.id;
ALTER SEQUENCE hr.employees_id_seq OWNED BY hr.employees.id;
ALTER SEQUENCE iam.addresses_id_seq OWNED BY iam.addresses.id;
ALTER SEQUENCE iam.permissions_id_seq OWNED BY iam.permissions.id;
ALTER SEQUENCE iam.refresh_tokens_id_seq OWNED BY iam.refresh_tokens.id;
ALTER SEQUENCE iam.users_id_seq OWNED BY iam.users.id;
ALTER SEQUENCE inventory.inventories_id_seq OWNED BY inventory.inventories.id;
ALTER SEQUENCE inventory.stock_import_items_id_seq OWNED BY inventory.stock_import_items.id;
ALTER SEQUENCE inventory.stock_imports_id_seq OWNED BY inventory.stock_imports.id;
ALTER SEQUENCE inventory.stock_movements_id_seq OWNED BY inventory.stock_movements.id;
ALTER SEQUENCE inventory.suppliers_id_seq OWNED BY inventory.suppliers.id;
ALTER SEQUENCE inventory.warehouses_id_seq OWNED BY inventory.warehouses.id;
ALTER SEQUENCE inventory_mgmt.stock_export_items_id_seq OWNED BY inventory_mgmt.stock_export_items.id;
ALTER SEQUENCE inventory_mgmt.stock_exports_id_seq OWNED BY inventory_mgmt.stock_exports.id;
ALTER SEQUENCE inventory_mgmt.stock_import_items_id_seq OWNED BY inventory_mgmt.stock_import_items.id;
ALTER SEQUENCE inventory_mgmt.stock_imports_id_seq OWNED BY inventory_mgmt.stock_imports.id;
ALTER SEQUENCE inventory_mgmt.stock_movements_id_seq OWNED BY inventory_mgmt.stock_movements.id;
ALTER SEQUENCE inventory_mgmt.suppliers_id_seq OWNED BY inventory_mgmt.suppliers.id;
ALTER SEQUENCE logistics.payments_id_seq OWNED BY logistics.payments.id;
ALTER SEQUENCE logistics.shipments_id_seq OWNED BY logistics.shipments.id;
ALTER SEQUENCE marketing.review_images_id_seq OWNED BY marketing.review_images.id;
ALTER SEQUENCE marketing.review_replies_id_seq OWNED BY marketing.review_replies.id;
ALTER SEQUENCE marketing.reviews_id_seq OWNED BY marketing.reviews.id;
ALTER SEQUENCE marketing.vouchers_id_seq OWNED BY marketing.vouchers.id;
ALTER SEQUENCE omnichannel.channel_products_id_seq OWNED BY omnichannel.channel_products.id;
ALTER SEQUENCE omnichannel.channels_id_seq OWNED BY omnichannel.channels.id;
ALTER SEQUENCE omnichannel.chat_messages_id_seq OWNED BY omnichannel.chat_messages.id;
ALTER SEQUENCE omnichannel.sync_logs_id_seq OWNED BY omnichannel.sync_logs.id;
ALTER SEQUENCE omnichannel.webhook_logs_id_seq OWNED BY omnichannel.webhook_logs.id;
ALTER SEQUENCE sales.cart_items_id_seq OWNED BY sales.cart_items.id;
ALTER SEQUENCE sales.carts_id_seq OWNED BY sales.carts.id;
ALTER SEQUENCE sales.order_items_id_seq OWNED BY sales.order_items.id;
ALTER SEQUENCE sales.order_status_history_id_seq OWNED BY sales.order_status_history.id;
ALTER SEQUENCE sales.orders_id_seq OWNED BY sales.orders.id;
ALTER SEQUENCE sales.outbox_events_id_seq OWNED BY sales.outbox_events.id;
ALTER SEQUENCE system.audit_logs_id_seq OWNED BY system.audit_logs.id;
ALTER SEQUENCE system.notifications_id_seq OWNED BY system.notifications.id;

-- 8. INDEXES
CREATE UNIQUE INDEX IF NOT EXISTS ix_catalog_attributes_code ON catalog.attributes USING btree (code);
CREATE INDEX IF NOT EXISTS ix_catalog_attributes_id ON catalog.attributes USING btree (id);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON catalog.categories USING btree (parent_id);
CREATE INDEX IF NOT EXISTS idx_inventory_sku ON catalog.inventory USING btree (sku);
CREATE INDEX IF NOT EXISTS idx_inventory_warehouse ON catalog.inventory USING btree (warehouse_id);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON catalog.product_images USING btree (product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON catalog.product_reviews USING btree (product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user_product ON catalog.product_reviews USING btree (user_id, product_id);
CREATE INDEX IF NOT EXISTS idx_variants_product ON catalog.product_variants USING btree (product_id);
CREATE INDEX IF NOT EXISTS idx_variants_sku ON catalog.product_variants USING btree (sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON catalog.products USING btree (category_id);
CREATE INDEX IF NOT EXISTS idx_products_search ON catalog.products USING gin (search_vector);
CREATE INDEX IF NOT EXISTS idx_products_status ON catalog.products USING btree (status);
CREATE INDEX IF NOT EXISTS idx_employees_warehouse ON hr.employees USING btree (warehouse_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user ON iam.addresses USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON iam.refresh_tokens USING btree (token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON iam.refresh_tokens USING btree (user_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON iam.users USING btree (email);
CREATE INDEX IF NOT EXISTS idx_users_role ON iam.users USING btree (role);
CREATE INDEX IF NOT EXISTS ix_inventory_stock_import_items_id ON inventory.stock_import_items USING btree (id);
CREATE INDEX IF NOT EXISTS ix_inventory_stock_import_items_import_id ON inventory.stock_import_items USING btree (import_id);
CREATE INDEX IF NOT EXISTS idx_stock_export_items_export ON inventory_mgmt.stock_export_items USING btree (stock_export_id);
CREATE INDEX IF NOT EXISTS idx_stock_import_items_import ON inventory_mgmt.stock_import_items USING btree (stock_import_id);
CREATE INDEX IF NOT EXISTS idx_stock_imports_status ON inventory_mgmt.stock_imports USING btree (status);
CREATE INDEX IF NOT EXISTS idx_stock_imports_warehouse ON inventory_mgmt.stock_imports USING btree (warehouse_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_sku ON inventory_mgmt.stock_movements USING btree (sku, created_at);
CREATE INDEX IF NOT EXISTS idx_payments_order ON logistics.payments USING btree (order_id);
CREATE INDEX IF NOT EXISTS idx_shipments_order ON logistics.shipments USING btree (order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON marketing.reviews USING btree (product_id, status);
CREATE INDEX IF NOT EXISTS idx_channel_products_sku ON omnichannel.channel_products USING btree (sku);
CREATE INDEX IF NOT EXISTS idx_channel_products_sync_status ON omnichannel.channel_products USING btree (sync_status);
CREATE INDEX IF NOT EXISTS idx_chat_session_created ON omnichannel.chat_messages USING btree (session_id, created_at);
CREATE INDEX IF NOT EXISTS idx_chat_user ON omnichannel.chat_messages USING btree (user_id);
CREATE INDEX IF NOT EXISTS ix_omnichannel_chat_messages_id ON omnichannel.chat_messages USING btree (id);
CREATE INDEX IF NOT EXISTS ix_omnichannel_chat_messages_session_id ON omnichannel.chat_messages USING btree (session_id);
CREATE INDEX IF NOT EXISTS idx_sync_logs_channel ON omnichannel.sync_logs USING btree (channel_id, created_at);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON sales.order_items USING btree (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_sku ON sales.order_items USING btree (sku);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order ON sales.order_status_history USING btree (order_id);
CREATE INDEX IF NOT EXISTS idx_orders_created ON sales.orders USING btree (created_at);
CREATE INDEX IF NOT EXISTS idx_orders_source ON sales.orders USING btree (source);
CREATE INDEX IF NOT EXISTS idx_orders_status ON sales.orders USING btree (status);
CREATE INDEX IF NOT EXISTS idx_orders_user_status ON sales.orders USING btree (user_id, status);
CREATE INDEX IF NOT EXISTS idx_outbox_status_created ON sales.outbox_events USING btree (status, created_at);
CREATE INDEX IF NOT EXISTS ix_sales_outbox_events_event_type ON sales.outbox_events USING btree (event_type);
CREATE INDEX IF NOT EXISTS ix_sales_outbox_events_id ON sales.outbox_events USING btree (id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON system.audit_logs USING btree (entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON system.audit_logs USING btree (user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON system.notifications USING btree (user_id, is_read);

-- 9. FUNCTIONS
CREATE OR REPLACE FUNCTION catalog.products_search_vector_update()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.search_vector := to_tsvector('simple', coalesce(NEW.name,'') || ' ' || coalesce(NEW.description,''));
    RETURN NEW;
END
$function$;

-- 10. TRIGGERS
DROP TRIGGER IF EXISTS trg_products_search_vector ON catalog.products;
CREATE TRIGGER trg_products_search_vector BEFORE INSERT OR UPDATE ON catalog.products FOR EACH ROW EXECUTE FUNCTION catalog.products_search_vector_update();
