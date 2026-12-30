[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# THIẾT KẾ CƠ SỞ DỮ LIỆU

> File DDL PostgreSQL chuẩn có thể chạy sạch trên database trống: [Doc/schema_v2_multischema.sql](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/schema_v2_multischema.sql) (**10 Schemas · 15 ENUMs · 53 Bảng**).

## Mô hình thực thể kết hợp mức khái niệm (Conceptual ERD)

```mermaid
erDiagram
    USER ||--o{ ADDRESS : "co nhieu"
    USER ||--o{ ORDER : "dat"
    USER ||--|| CART : "so huu"
    USER ||--o{ USER_VOUCHER : "luu"
    USER ||--o{ PRODUCT_REVIEW : "danh gia"
    CATEGORY ||--o{ PRODUCT : "chua"
    CATEGORY }o--o{ ATTRIBUTE : "co thuoc tinh"
    PRODUCT ||--|{ PRODUCT_VARIANT : "bien the"
    PRODUCT ||--o{ PRODUCT_IMAGE : "da anh"
    PRODUCT_VARIANT ||--o{ INVENTORY : "ton kho"
    WAREHOUSE ||--o{ INVENTORY : "luu tru"
    SUPPLIER ||--o{ STOCK_IMPORT : "cung cap"
    STOCK_IMPORT ||--|{ STOCK_IMPORT_ITEM : "chi tiet"
    ORDER ||--|{ ORDER_ITEM : "bao gom"
    ORDER ||--o{ PAYMENT : "thanh toan"
    ORDER ||--o{ SHIPMENT : "van chuyen"
    ORDER }o--o{ VOUCHER : "ap dung"
    ARTICLE {
        bigint id
        string slug
        string village
        string status
    }
```

## Quá trình chuẩn hóa dữ liệu (1NF → 2NF → 3NF)

1. **Dạng chuẩn 1 (1NF) — Nguyên tử hóa & tách nhóm lặp:**
   - Tách danh sách ảnh sản phẩm sang `catalog.product_images` (`sort_order`, `is_primary`).
   - Tách nhiều SKU/giá sang `catalog.product_variants`.
   - Tách nhiều mặt hàng trong đơn sang `sales.order_items`, nhiều địa chỉ giao hàng sang `iam.addresses`.
2. **Dạng chuẩn 2 (2NF) — Loại bỏ phụ thuộc từng phần vào khóa chính kép:**
   - `catalog.category_attributes (category_id, attribute_id)`: chỉ giữ `is_required`, `sort_order`.
   - `marketing.order_vouchers (order_id, voucher_id)`: chỉ giữ `discount_applied`.
   - `iam.role_permissions (role, permission_id)`: mô tả quyền tách hoàn toàn sang `iam.permissions`.
3. **Dạng chuẩn 3 (3NF) — Loại bỏ phụ thuộc bắc cầu:**
   - `sales.orders` chỉ lưu `user_id` và `shipping_address_id` (không lặp thông tin user/địa chỉ).
   - `inventory.stock_imports` chỉ lưu `supplier_id`, `warehouse_id`.
   - **Phi chuẩn hóa có kiểm soát:** `sales.order_items` lưu snapshot `product_name` và `price_at_order` (bảo toàn hóa đơn khi giá thay đổi); `catalog.products` duy trì `avg_rating` và `review_count` (tăng tốc truy vấn).

### Bảng trung gian giải quyết quan hệ Nhiều–Nhiều (M:N)

| Quan hệ M:N | Bảng trung gian | Ràng buộc khóa |
|---|---|---|
| `categories` ↔ `attributes` | `catalog.category_attributes` | `PK (category_id, attribute_id)` |
| `user_role` ↔ `permissions` | `iam.role_permissions` | `PK (role, permission_id)` |
| `orders` ↔ `vouchers` | `marketing.order_vouchers` | `PK (order_id, voucher_id)` |
| `users` ↔ `vouchers` | `marketing.user_vouchers` | `UNIQUE (user_id, voucher_id)` |
| `channels` ↔ `product_variants` | `omnichannel.channel_products` | `UNIQUE (channel_id, sku)` |

## Mô hình dữ liệu mức Logic (10 Schemas · 53 Bảng)

| Schema | Số bảng | Trạng thái vận hành | Danh sách bảng |
|---|---:|---|---|
| `iam` | 5 | **Active** | `addresses`, `permissions`, `refresh_tokens`, `role_permissions`, `users` |
| `catalog` | 9 | **Active** (`warehouses`/`inventory` legacy) | `attributes`, `categories`, `category_attributes`, `inventory`, `product_images`, `product_reviews`, `product_variants`, `products`, `warehouses` |
| `inventory` | 6 | **Active** (API `/inventory`) | `inventories`, `stock_import_items`, `stock_imports`, `stock_movements`, `suppliers`, `warehouses` |
| `inventory_mgmt` | 6 | *Mở rộng v2* | `stock_export_items`, `stock_exports`, `stock_import_items`, `stock_imports`, `stock_movements`, `suppliers` |
| `sales` | 6 | **Active** | `cart_items`, `carts`, `order_items`, `order_status_history`, `orders`, `outbox_events` |
| `logistics` | 2 | **Active** | `payments`, `shipments` |
| `omnichannel` | 5 | **Active một phần** (`chat_messages`) | `channel_products`, `channels`, `chat_messages`, `sync_logs`, `webhook_logs` |
| `marketing` | 8 | **Active** | `articles`, `notifications`, `order_vouchers`, `review_images`, `review_replies`, `reviews`, `user_vouchers`, `vouchers` |
| `hr` | 3 | *Nội bộ mở rộng* | `attendance_logs`, `employee_performance`, `employees` |
| `system` | 3 | **Active** | `audit_logs`, `notifications`, `settings` |

## Mô hình dữ liệu mức Vật lý (ENUMs, Ràng buộc, Indexes & Từ điển đầy đủ 53 bảng)

### Danh sách 15 kiểu ENUM

| Schema.ENUM | Giá trị hợp lệ |
|---|---|
| `iam.user_role` | `customer`, `admin`, `product_manager`, `warehouse_staff`, `order_manager`, `channel_manager`, `accountant` |
| `catalog.product_status` | `draft`, `active`, `inactive`, `deleted` |
| `inventory.import_status` | `draft`, `pending_approval`, `approved`, `completed`, `cancelled` |
| `inventory.movement_type` | `import_stock`, `export_order`, `adjust`, `reserve`, `release` |
| `inventory_mgmt.export_reason` | `damaged`, `transfer`, `return_to_supplier`, `other` |
| `inventory_mgmt.import_status` | `draft`, `pending_approval`, `approved`, `completed`, `cancelled` |
| `inventory_mgmt.stock_movement_type` | `import`, `export`, `order_reserved`, `order_confirmed`, `order_cancelled`, `adjustment` |
| `sales.order_status` | `pending_confirm`, `confirmed`, `paid`, `packed`, `shipping`, `delivered`, `cancelled_timeout`, `failed_out_of_stock`, `payment_failed`, `returned`, `cancelled_by_user` |
| `sales.outbox_event_status` | `pending`, `processed`, `failed` |
| `logistics.payment_status` | `pending`, `success`, `failed`, `refunded` |
| `logistics.shipment_status` | `pending`, `picked_up`, `in_transit`, `delivered`, `failed`, `returned` |
| `omnichannel.sync_status_type` | `synced`, `pending`, `failed`, `out_of_sync` |
| `marketing.discount_type` | `percent`, `fixed` |
| `marketing.review_status` | `pending`, `approved`, `rejected` |
| `hr.employment_status` | `active`, `on_leave`, `terminated` |

### Sơ đồ ERD vật lý đầy đủ (10 schemas · 53 bảng)

- [so_do_erd_ban_hang_va_kho.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_erd_ban_hang_va_kho.md) — `iam`, `catalog`, `inventory`, `inventory_mgmt`
- [so_do_erd_don_hang_marketing_he_thong.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_erd_don_hang_marketing_he_thong.md) — `sales`, `logistics`, `marketing`, `omnichannel`, `hr`, `system`

### Từ điển dữ liệu đầy đủ 53/53 bảng

> Để tránh lag trình xem Preview, toàn bộ bảng từ điển của 53 bảng đã được tách riêng tại: [tu_dien_du_lieu_53_bang.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/tu_dien_du_lieu_53_bang.md)

---

Tiếp theo: [Hiện thực hệ thống & Web Quản lý](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/hien_thuc_va_web_quan_ly.md)
