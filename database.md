# TỔNG QUAN CƠ SỞ DỮ LIỆU NẾP TRE (`database.md`)

> [!IMPORTANT]
> **File SQL DDL đầy đủ và có thể thực thi** cho toàn bộ hệ thống đã được đồng bộ tại: [Doc/schema_v2_multischema.sql](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/schema_v2_multischema.sql)
> Tài liệu phân tích & thiết kế CSDL chi tiết (ERD, 1NF → 2NF → 3NF, bảng ràng buộc và từ điển dữ liệu) nằm tại: [Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

## 1. Tóm tắt kiến trúc Multi-Schema (9 Schemas · 13 ENUMs · 46 Bảng)

| STT | Schema | Số bảng | Vai trò nghiệp vụ | Danh sách bảng |
|---:|---|---:|---|---|
| 1 | `iam` | 5 | Định danh, xác thực JWT, phân quyền RBAC | `users`, `addresses`, `refresh_tokens`, `permissions`, `role_permissions` |
| 2 | `catalog` | 7 | Danh mục, thuộc tính động, sản phẩm, ảnh & đánh giá *(đã bỏ `warehouses`/`inventory` legacy)* | `categories`, `attributes`, `category_attributes`, `products`, `product_images`, `product_variants`, `product_reviews` |
| 3 | `inventory` | 8 | Kho hàng, nhà cung cấp, nhập & xuất kho *(1 hệ kho duy nhất)* | `warehouses`, `suppliers`, `inventories`, `stock_imports`, `stock_import_items`, `stock_exports`, `stock_export_items`, `stock_movements` |
| 4 | `sales` | 6 | Giỏ hàng, đơn hàng, lịch sử trạng thái & Outbox | `carts`, `cart_items`, `orders`, `order_items`, `order_status_history`, `outbox_events` |
| 5 | `logistics` | 2 | Thanh toán (COD / VietQR / SePay) & Vận chuyển | `payments`, `shipments` |
| 6 | `omnichannel` | 5 | Tích hợp đa kênh sàn & Live Chat CSKH | `channels`, `channel_products`, `sync_logs`, `webhook_logs`, `chat_messages` |
| 7 | `marketing` | 8 | Voucher, thông báo khuyến mãi, đánh giá & bài viết làng nghề | `vouchers`, `order_vouchers`, `user_vouchers`, `notifications`, `reviews`, `review_images`, `review_replies`, `articles` |
| 8 | `hr` | 3 | Nhân sự, chấm công & hiệu suất đóng gói (`warehouse_id → inventory.warehouses`) | `employees`, `attendance_logs`, `employee_performance` |
| 9 | `system` | 2 | Nhật ký kiểm toán & cấu hình hệ thống *(gộp thông báo vào `marketing.notifications`)* | `audit_logs`, `settings` |

---

> **Ghi chú:** Trên CSDL phát triển Supabase hiện vẫn còn 7 bảng trùng/legacy do tiến hóa từ bản nháp v2 (tổng 53 bảng). Bảng tóm tắt và [Doc/schema_v2_multischema.sql](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/schema_v2_multischema.sql) phản ánh **46 bảng chuẩn**.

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
