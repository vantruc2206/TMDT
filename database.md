# TỔNG QUAN CƠ SỞ DỮ LIỆU NẾP TRE (`database.md`)

> [!IMPORTANT]
> **File SQL DDL đầy đủ và có thể thực thi** cho toàn bộ hệ thống đã được đồng bộ tại: [Doc/schema_v2_multischema.sql](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/schema_v2_multischema.sql)
> Tài liệu phân tích & thiết kế CSDL chi tiết (ERD, 1NF → 2NF → 3NF, bảng ràng buộc và từ điển dữ liệu) nằm tại: [Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

## 1. Tóm tắt kiến trúc Multi-Schema (10 Schemas · 15 ENUMs · 53 Bảng)

| STT | Schema | Số bảng | Vai trò nghiệp vụ | Danh sách bảng |
|---:|---|---:|---|---|
| 1 | `iam` | 5 | Định danh, xác thực JWT, phân quyền RBAC | `users`, `addresses`, `refresh_tokens`, `permissions`, `role_permissions` |
| 2 | `catalog` | 9 | Danh mục, thuộc tính động, sản phẩm, ảnh & đánh giá | `categories`, `attributes`, `category_attributes`, `products`, `product_images`, `product_variants`, `product_reviews`, `warehouses`, `inventory` |
| 3 | `inventory` | 6 | Kho hàng & nhập kho đang vận hành chính (`inventory/router.py`) | `warehouses`, `suppliers`, `inventories`, `stock_imports`, `stock_import_items`, `stock_movements` |
| 4 | `inventory_mgmt` | 6 | Nhập/xuất kho mở rộng (tương thích v2) | `suppliers`, `stock_imports`, `stock_import_items`, `stock_exports`, `stock_export_items`, `stock_movements` |
| 5 | `sales` | 6 | Giỏ hàng, đơn hàng, lịch sử trạng thái & Outbox | `carts`, `cart_items`, `orders`, `order_items`, `order_status_history`, `outbox_events` |
| 6 | `logistics` | 2 | Thanh toán (COD/VietQR/SePay/VNPay) & Vận chuyển | `payments`, `shipments` |
| 7 | `omnichannel` | 5 | Tích hợp đa kênh sàn & Live Chat CSKH | `channels`, `channel_products`, `sync_logs`, `webhook_logs`, `chat_messages` |
| 8 | `marketing` | 8 | Voucher, thông báo khuyến mãi, đánh giá & bài viết làng nghề | `vouchers`, `order_vouchers`, `user_vouchers`, `notifications`, `reviews`, `review_images`, `review_replies`, `articles` |
| 9 | `hr` | 3 | Nhân sự, chấm công & hiệu suất đóng gói | `employees`, `attendance_logs`, `employee_performance` |
| 10 | `system` | 3 | Nhật ký kiểm toán, thông báo & cấu hình hệ thống | `audit_logs`, `notifications`, `settings` |

---

## 2. Chi tiết tham chiếu nhanh nhóm `catalog.*` và `marketing.articles`

*(Đoạn trích xuất DDL tham chiếu giữ lại từ Supabase — bản chuẩn đầy đủ thứ tự phụ thuộc FK nằm trong [Doc/schema_v2_multischema.sql](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/schema_v2_multischema.sql))*

```sql
CREATE TABLE catalog.categories (
  id bigint NOT NULL DEFAULT nextval('catalog.categories_id_seq'::regclass),
  name character varying(255) NOT NULL,
  slug character varying(255) NOT NULL UNIQUE,
  parent_id bigint,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true,
  CONSTRAINT categories_pkey PRIMARY KEY (id),
  CONSTRAINT categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES catalog.categories(id) ON DELETE SET NULL
);

CREATE TABLE catalog.attributes (
  id bigint NOT NULL DEFAULT nextval('catalog.attributes_id_seq'::regclass),
  name character varying(100) NOT NULL,
  code character varying(100) NOT NULL,
  data_type character varying(50) NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT attributes_pkey PRIMARY KEY (id)
);

CREATE TABLE catalog.category_attributes (
  category_id bigint NOT NULL,
  attribute_id bigint NOT NULL,
  is_required boolean NOT NULL,
  sort_order integer NOT NULL,
  CONSTRAINT category_attributes_pkey PRIMARY KEY (category_id, attribute_id),
  CONSTRAINT category_attributes_category_id_fkey FOREIGN KEY (category_id) REFERENCES catalog.categories(id) ON DELETE CASCADE,
  CONSTRAINT category_attributes_attribute_id_fkey FOREIGN KEY (attribute_id) REFERENCES catalog.attributes(id) ON DELETE CASCADE
);

CREATE TABLE catalog.products (
  id bigint NOT NULL DEFAULT nextval('catalog.products_id_seq'::regclass),
  name character varying(500) NOT NULL,
  slug character varying(500) NOT NULL UNIQUE,
  description text,
  category_id bigint,
  base_price numeric(14,2) NOT NULL CHECK (base_price >= 0::numeric),
  status catalog.product_status NOT NULL DEFAULT 'draft'::catalog.product_status,
  avg_rating numeric(3,2) NOT NULL DEFAULT 0,
  review_count integer NOT NULL DEFAULT 0,
  search_vector tsvector,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  is_active boolean NOT NULL DEFAULT true,
  attribute_options jsonb NOT NULL DEFAULT '{}'::jsonb,
  CONSTRAINT products_pkey PRIMARY KEY (id),
  CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES catalog.categories(id) ON DELETE SET NULL
);

CREATE TABLE catalog.product_images (
  id bigint NOT NULL DEFAULT nextval('catalog.product_images_id_seq'::regclass),
  product_id bigint NOT NULL,
  image_url character varying(500) NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean DEFAULT false,
  CONSTRAINT product_images_pkey PRIMARY KEY (id),
  CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE
);

CREATE TABLE catalog.product_variants (
  id bigint NOT NULL DEFAULT nextval('catalog.product_variants_id_seq'::regclass),
  product_id bigint NOT NULL,
  sku character varying(100) NOT NULL UNIQUE,
  attributes jsonb NOT NULL DEFAULT '{}'::jsonb,
  price numeric(14,2) NOT NULL CHECK (price >= 0::numeric),
  image_url character varying(500),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT product_variants_pkey PRIMARY KEY (id),
  CONSTRAINT product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE
);

CREATE TABLE catalog.product_reviews (
  id bigint NOT NULL DEFAULT nextval('catalog.product_reviews_id_seq'::regclass),
  product_id bigint NOT NULL,
  user_id bigint,
  author_name character varying(255) NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title character varying(255),
  content text NOT NULL,
  is_verified_purchase boolean NOT NULL DEFAULT false,
  helpful_count integer NOT NULL DEFAULT 0,
  is_approved boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT product_reviews_pkey PRIMARY KEY (id),
  CONSTRAINT product_reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE,
  CONSTRAINT product_reviews_user_id_fkey FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE SET NULL
);

CREATE TABLE catalog.warehouses (
  id bigint NOT NULL DEFAULT nextval('catalog.warehouses_id_seq'::regclass),
  name character varying(255) NOT NULL,
  address character varying(500),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT warehouses_pkey PRIMARY KEY (id)
);

CREATE TABLE catalog.inventory (
  id bigint NOT NULL DEFAULT nextval('catalog.inventory_id_seq'::regclass),
  sku character varying(100) NOT NULL,
  warehouse_id bigint NOT NULL,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  reserved_quantity integer NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  version integer NOT NULL DEFAULT 0,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT inventory_pkey PRIMARY KEY (id),
  CONSTRAINT inventory_sku_fkey FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku) ON DELETE CASCADE,
  CONSTRAINT inventory_warehouse_id_fkey FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id),
  CONSTRAINT inventory_sku_warehouse_id_key UNIQUE (sku, warehouse_id)
);

CREATE TABLE marketing.articles (
  id bigint NOT NULL DEFAULT nextval('marketing.articles_id_seq'::regclass),
  title character varying(255) NOT NULL,
  slug character varying(280) NOT NULL UNIQUE,
  village character varying(120) NOT NULL DEFAULT 'Thái Mỹ · Củ Chi',
  summary text NOT NULL,
  content text NOT NULL,
  image_url character varying(500),
  author_name character varying(120) NOT NULL DEFAULT 'Ban biên tập Nếp Tre',
  views integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  status character varying(20) NOT NULL DEFAULT 'published',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT articles_pkey PRIMARY KEY (id)
);
```
