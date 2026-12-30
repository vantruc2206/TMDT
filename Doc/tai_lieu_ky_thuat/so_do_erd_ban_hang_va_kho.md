[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# SƠ ĐỒ ERD VẬT LÝ — IAM, CATALOG & INVENTORY

> Gồm **3 sơ đồ ERD chi tiết** (PK, FK, UK và cột chính) khớp trực tiếp với [schema_v2_multischema.sql](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/schema_v2_multischema.sql). Tách theo nhóm để mở Preview nhanh, dễ xuất ảnh chèn báo cáo Word.

---

## ERD Nhóm Định danh & Phân quyền (`iam`)

```mermaid
erDiagram
    IAM_USERS {
        bigint id PK
        varchar email UK
        varchar phone UK
        varchar password_hash
        varchar full_name
        user_role role
        boolean is_active
        varchar avatar_url
        varchar recovery_code_hash
        timestamptz created_at
    }
    IAM_ADDRESSES {
        bigint id PK
        bigint user_id FK
        varchar receiver_name
        varchar phone
        varchar province
        varchar district
        varchar ward
        varchar detail
        boolean is_default
    }
    IAM_REFRESH_TOKENS {
        bigint id PK
        bigint user_id FK
        varchar token UK
        timestamptz expires_at
        boolean revoked
    }
    IAM_PERMISSIONS {
        bigint id PK
        varchar code UK
        varchar description
    }
    IAM_ROLE_PERMISSIONS {
        user_role role PK
        bigint permission_id PK,FK
    }

    IAM_USERS ||--o{ IAM_ADDRESSES : "co nhieu"
    IAM_USERS ||--o{ IAM_REFRESH_TOKENS : "quan ly phien"
    IAM_PERMISSIONS ||--o{ IAM_ROLE_PERMISSIONS : "gan cho role"
```

---

## ERD Nhóm Danh mục, Sản phẩm & Đánh giá (`catalog`)

```mermaid
erDiagram
    CATALOG_CATEGORIES {
        bigint id PK
        varchar name
        varchar slug UK
        bigint parent_id FK
        boolean is_active
    }
    CATALOG_ATTRIBUTES {
        bigint id PK
        varchar name
        varchar code
        varchar data_type
    }
    CATALOG_CATEGORY_ATTRIBUTES {
        bigint category_id PK,FK
        bigint attribute_id PK,FK
        boolean is_required
        int sort_order
    }
    CATALOG_PRODUCTS {
        bigint id PK
        varchar name
        varchar slug UK
        bigint category_id FK
        numeric base_price
        product_status status
        numeric avg_rating
        int review_count
        jsonb attribute_options
        tsvector search_vector
        boolean is_active
    }
    CATALOG_PRODUCT_IMAGES {
        bigint id PK
        bigint product_id FK
        varchar image_url
        int sort_order
        boolean is_primary
    }
    CATALOG_PRODUCT_VARIANTS {
        bigint id PK
        bigint product_id FK
        varchar sku UK
        jsonb attributes
        numeric price
        varchar image_url
        boolean is_active
    }
    CATALOG_PRODUCT_REVIEWS {
        bigint id PK
        bigint product_id FK
        bigint user_id FK
        varchar author_name
        int rating
        varchar title
        text content
        boolean is_verified_purchase
        boolean is_approved
    }
    CATALOG_WAREHOUSES {
        bigint id PK
        varchar name
        varchar address
        boolean is_active
    }
    CATALOG_INVENTORY {
        bigint id PK
        varchar sku FK
        bigint warehouse_id FK
        int quantity
        int reserved_quantity
        int version
    }

    CATALOG_CATEGORIES ||--o{ CATALOG_CATEGORIES : "cha - con"
    CATALOG_CATEGORIES ||--o{ CATALOG_PRODUCTS : "phan loai"
    CATALOG_CATEGORIES ||--o{ CATALOG_CATEGORY_ATTRIBUTES : "gan thuoc tinh"
    CATALOG_ATTRIBUTES ||--o{ CATALOG_CATEGORY_ATTRIBUTES : "su dung"
    CATALOG_PRODUCTS ||--o{ CATALOG_PRODUCT_IMAGES : "da hinh anh"
    CATALOG_PRODUCTS ||--|{ CATALOG_PRODUCT_VARIANTS : "co bien the SKU"
    CATALOG_PRODUCTS ||--o{ CATALOG_PRODUCT_REVIEWS : "nhan danh gia"
    CATALOG_PRODUCT_VARIANTS ||--o{ CATALOG_INVENTORY : "ton legacy"
    CATALOG_WAREHOUSES ||--o{ CATALOG_INVENTORY : "chua legacy"
```

---

## ERD Nhóm Kho hàng & Nhập/Xuất (`inventory` & `inventory_mgmt`)

> Nhóm `inventory.*` là schema **đang hoạt động chính** trên API `/api/v1/inventory`. Nhóm `inventory_mgmt.*` là schema mở rộng v2 có quy trình duyệt & xuất kho nội bộ.

```mermaid
erDiagram
    INV_WAREHOUSES {
        bigint id PK
        varchar name
        varchar code UK
        text address
        boolean is_active
    }
    INV_SUPPLIERS {
        bigint id PK
        varchar name
        varchar code UK
        varchar contact_name
        varchar phone
        varchar email
        boolean is_active
    }
    INV_INVENTORIES {
        bigint id PK
        bigint warehouse_id FK
        varchar sku
        int quantity
        int reserved_quantity
        int version
    }
    INV_STOCK_IMPORTS {
        bigint id PK
        varchar code UK
        bigint supplier_id FK
        bigint warehouse_id FK
        varchar status
        numeric total_amount
        timestamptz completed_at
    }
    INV_STOCK_IMPORT_ITEMS {
        bigint id PK
        bigint import_id FK
        varchar sku
        int quantity
        numeric unit_cost
    }
    INV_STOCK_MOVEMENTS {
        bigint id PK
        bigint warehouse_id FK
        varchar sku
        varchar movement_type
        int quantity_change
        varchar reference_id
        timestamptz created_at
    }

    MGMT_SUPPLIERS {
        bigint id PK
        varchar name
        varchar phone
    }
    MGMT_STOCK_IMPORTS {
        bigint id PK
        bigint supplier_id FK
        bigint warehouse_id FK
        varchar code UK
        import_status status
        bigint created_by FK
        bigint approved_by FK
    }
    MGMT_STOCK_IMPORT_ITEMS {
        bigint id PK
        bigint stock_import_id FK
        varchar sku FK
        int quantity
        numeric unit_cost
        numeric subtotal
    }
    MGMT_STOCK_EXPORTS {
        bigint id PK
        bigint warehouse_id FK
        export_reason reason
        bigint created_by FK
    }
    MGMT_STOCK_EXPORT_ITEMS {
        bigint id PK
        bigint stock_export_id FK
        varchar sku FK
        int quantity
    }
    MGMT_STOCK_MOVEMENTS {
        bigint id PK
        varchar sku
        bigint warehouse_id FK
        stock_movement_type movement_type
        int quantity_change
        bigint reference_id
    }

    INV_WAREHOUSES ||--o{ INV_INVENTORIES : "luu ton"
    INV_WAREHOUSES ||--o{ INV_STOCK_IMPORTS : "nhap ve"
    INV_WAREHOUSES ||--o{ INV_STOCK_MOVEMENTS : "ghi nhat ky"
    INV_SUPPLIERS ||--o{ INV_STOCK_IMPORTS : "cung cap"
    INV_STOCK_IMPORTS ||--|{ INV_STOCK_IMPORT_ITEMS : "chi tiet"

    MGMT_SUPPLIERS ||--o{ MGMT_STOCK_IMPORTS : "cung cap v2"
    MGMT_STOCK_IMPORTS ||--|{ MGMT_STOCK_IMPORT_ITEMS : "chi tiet nhap v2"
    MGMT_STOCK_EXPORTS ||--|{ MGMT_STOCK_EXPORT_ITEMS : "chi tiet xuat v2"
```

---

Tiếp theo: [Sơ đồ ERD vật lý — Đơn hàng, Marketing, Đa kênh, HR & Hệ thống](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_erd_don_hang_marketing_he_thong.md)
