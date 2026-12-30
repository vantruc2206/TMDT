[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# SƠ ĐỒ ERD VẬT LÝ — ĐƠN HÀNG, MARKETING, ĐA KÊNH, HR & HỆ THỐNG

> Gồm **3 sơ đồ ERD chi tiết** còn lại bao phủ toàn bộ `sales`, `logistics`, `marketing`, `omnichannel`, `hr` và `system`.

---

## ERD Nhóm Bán hàng, Đơn hàng & Logistics (`sales` & `logistics`)

```mermaid
erDiagram
    IAM_USERS {
        bigint id PK
        varchar email UK
    }
    IAM_ADDRESSES {
        bigint id PK
        bigint user_id FK
    }
    SALES_CARTS {
        bigint id PK
        bigint user_id UK,FK
        timestamptz updated_at
    }
    SALES_CART_ITEMS {
        bigint id PK
        bigint cart_id FK
        varchar sku FK
        int quantity
    }
    SALES_ORDERS {
        bigint id PK
        bigint user_id FK
        varchar source
        varchar external_order_id
        order_status status
        numeric total_amount
        varchar idempotency_key UK
        bigint shipping_address_id FK
        text note
        timestamptz created_at
    }
    SALES_ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        varchar sku
        varchar product_name
        int quantity
        numeric price_at_order
    }
    SALES_ORDER_STATUS_HISTORY {
        bigint id PK
        bigint order_id FK
        order_status status
        bigint changed_by FK
        varchar note
        timestamptz changed_at
    }
    SALES_OUTBOX_EVENTS {
        bigint id PK
        varchar event_type
        json payload
        outbox_event_status status
        text error_message
        timestamptz processed_at
    }
    LOGISTICS_PAYMENTS {
        bigint id PK
        bigint order_id FK
        varchar provider
        varchar transaction_id UK
        numeric amount
        payment_status status
        varchar idempotency_key UK
        timestamptz paid_at
    }
    LOGISTICS_SHIPMENTS {
        bigint id PK
        bigint order_id FK
        varchar provider
        varchar tracking_code
        shipment_status status
        numeric shipping_fee
        timestamptz shipped_at
        timestamptz delivered_at
    }

    IAM_USERS ||--o| SALES_CARTS : "so huu gio"
    SALES_CARTS ||--o{ SALES_CART_ITEMS : "chua SP"
    IAM_USERS ||--o{ SALES_ORDERS : "dat hang"
    IAM_ADDRESSES ||--o{ SALES_ORDERS : "giao toi"
    SALES_ORDERS ||--|{ SALES_ORDER_ITEMS : "gom cac dong"
    SALES_ORDERS ||--o{ SALES_ORDER_STATUS_HISTORY : "lich su trang thai"
    SALES_ORDERS ||--o{ LOGISTICS_PAYMENTS : "thanh toan"
    SALES_ORDERS ||--o{ LOGISTICS_SHIPMENTS : "van chuyen"
```

---

## ERD Nhóm Khuyến mãi, Đánh giá & Bài viết làng nghề (`marketing`)

```mermaid
erDiagram
    MKT_VOUCHERS {
        bigint id PK
        varchar code UK
        varchar name
        discount_type discount_type
        numeric discount_value
        numeric max_discount_amount
        numeric min_order_amount
        int usage_limit
        int used_count
        varchar visibility
        boolean is_active
        timestamptz starts_at
        timestamptz expires_at
    }
    MKT_ORDER_VOUCHERS {
        bigint order_id PK,FK
        bigint voucher_id PK,FK
        numeric discount_applied
    }
    MKT_USER_VOUCHERS {
        bigint id PK
        bigint user_id FK
        bigint voucher_id FK
        boolean is_used
        timestamptz saved_at
        timestamptz used_at
    }
    MKT_NOTIFICATIONS {
        bigint id PK
        bigint user_id FK
        varchar title
        text message
        varchar notif_type
        bigint voucher_id FK
        boolean is_read
    }
    MKT_REVIEWS {
        bigint id PK
        bigint product_id FK
        bigint user_id FK
        bigint order_id FK
        smallint rating
        text comment
        review_status status
    }
    MKT_REVIEW_IMAGES {
        bigint id PK
        bigint review_id FK
        varchar image_url
    }
    MKT_REVIEW_REPLIES {
        bigint id PK
        bigint review_id FK
        bigint replied_by FK
        text content
    }
    MKT_ARTICLES {
        bigint id PK
        varchar title
        varchar slug UK
        varchar village
        text summary
        text content
        varchar image_url
        varchar author_name
        int views
        boolean is_featured
        varchar status
    }

    MKT_VOUCHERS ||--o{ MKT_ORDER_VOUCHERS : "ap cho don"
    MKT_VOUCHERS ||--o{ MKT_USER_VOUCHERS : "luu trong vi"
    MKT_VOUCHERS ||--o{ MKT_NOTIFICATIONS : "dinh kem TB"
    MKT_REVIEWS ||--o{ MKT_REVIEW_IMAGES : "anh kem"
    MKT_REVIEWS ||--o{ MKT_REVIEW_REPLIES : "phan hoi shop"
```

---

## ERD Nhóm Đa kênh, Live Chat, Nhân sự & Hệ thống (`omnichannel`, `hr`, `system`)

```mermaid
erDiagram
    OMNI_CHANNELS {
        bigint id PK
        varchar name
        text api_credentials_encrypted
        boolean is_active
    }
    OMNI_CHANNEL_PRODUCTS {
        bigint id PK
        bigint channel_id FK
        varchar sku FK
        varchar channel_sku
        sync_status_type sync_status
        timestamptz last_synced_at
    }
    OMNI_SYNC_LOGS {
        bigint id PK
        bigint channel_id FK
        varchar sku
        varchar action
        varchar status
        text error_message
    }
    OMNI_WEBHOOK_LOGS {
        bigint id PK
        varchar source
        varchar external_id
        varchar payload_hash
        timestamptz processed_at
    }
    OMNI_CHAT_MESSAGES {
        bigint id PK
        varchar session_id
        bigint user_id FK
        varchar sender_type
        varchar sender_name
        text message
        boolean is_read
    }
    HR_EMPLOYEES {
        bigint id PK
        bigint user_id UK,FK
        varchar employee_code UK
        varchar department
        varchar position
        bigint warehouse_id FK
        date hire_date
        employment_status status
    }
    HR_ATTENDANCE_LOGS {
        bigint id PK
        bigint employee_id FK
        timestamptz check_in
        timestamptz check_out
        date work_date
    }
    HR_EMPLOYEE_PERFORMANCE {
        bigint id PK
        bigint employee_id FK
        date metric_date
        int orders_packed
        text notes
    }
    SYS_AUDIT_LOGS {
        bigint id PK
        bigint user_id FK
        varchar action
        varchar entity_type
        bigint entity_id
        jsonb details
    }
    SYS_NOTIFICATIONS {
        bigint id PK
        bigint user_id FK
        varchar type
        varchar title
        text content
        boolean is_read
    }
    SYS_SETTINGS {
        varchar key PK
        jsonb value
        timestamptz updated_at
    }

    OMNI_CHANNELS ||--o{ OMNI_CHANNEL_PRODUCTS : "anh xa SKU"
    OMNI_CHANNELS ||--o{ OMNI_SYNC_LOGS : "lich su dong bo"
    HR_EMPLOYEES ||--o{ HR_ATTENDANCE_LOGS : "cham cong"
    HR_EMPLOYEES ||--o{ HR_EMPLOYEE_PERFORMANCE : "nang suat"
```

---

Tiếp theo: [Từ điển dữ liệu đầy đủ 53/53 bảng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/tu_dien_du_lieu_53_bang.md)
