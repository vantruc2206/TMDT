[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## Phân tích yêu cầu hệ thống

### Các tác nhân tham gia hệ thống (Actors)

| Tác nhân | Loại | Vai trò trong DB (`iam.user_role`) | Ánh xạ trên Admin UI | Quyền hạn và trách nhiệm chính |
|---|---|---|---|---|
| **Khách vãng lai (Guest)** | Con người | Chưa đăng nhập | — | Xem trang chủ, duyệt/lọc danh mục, xem chi tiết sản phẩm đa ảnh, đọc bài viết Câu chuyện làng nghề, xem chính sách pháp lý, xem Quỹ Đồng Hành 2%, Live Chat tư vấn |
| **Khách hàng (Customer)** | Con người | `customer` | — | Kế thừa quyền Khách vãng lai; đăng ký/đăng nhập (Email hoặc Google OAuth), quản lý sổ địa chỉ, lưu & dùng Voucher, giỏ hàng, đặt hàng 4 bước, thanh toán VietQR/COD, theo dõi/hủy đơn, đánh giá sản phẩm |
| **Quản trị viên (Admin)** | Con người | `admin` | `admin` | Toàn quyền trên 10 menu Admin: Dashboard, Sản phẩm, Danh mục, Mã giảm giá, Bài viết, Kho hàng, Đơn hàng, Khách hàng/CRM, Báo cáo, Cài đặt |
| **NV Bán hàng / CSKH** | Con người | `order_manager`, `product_manager`, `channel_manager`, `accountant` | `sales` | Truy cập 6 menu: Sản phẩm, Danh mục, Mã giảm giá, Bài viết, Đơn hàng, Khách hàng/CRM (Live Chat & đánh giá) |
| **NV Kho** | Con người | `warehouse_staff` | `warehouse` | Truy cập 2 menu: Sản phẩm (xem/kiểm tra) và Kho hàng (tồn kho, điều chỉnh, kiểm kê, hoàn tất phiếu nhập PO) |
| **Dịch vụ ngoài** | Hệ thống ngoài | N/A | — | **VietQR.io** (sinh ảnh QR), **SePay** (webhook/API đối soát), **Gmail SMTP** (gửi OTP). *(VNPay mới có code khung backend, chưa kích hoạt)* |

### Sơ đồ phân rã chức năng (Functional Decomposition)

```mermaid
flowchart TD
    Root["Hệ thống TMĐT Nếp Tre"]

    Root --> CF["Phân hệ Khách hàng (Storefront)"]
    Root --> AD["Phân hệ Web Quản lý (Admin Panel)"]
    Root --> SYS["Tầng Dịch vụ & Tích hợp Ngoài"]

    CF --> CF1["Khám phá & Danh mục"]
    CF1 --> CF1a["Trang chủ kể chuyện & Quỹ 2%"]
    CF1 --> CF1b["Lọc danh mục, từ khóa & giá"]
    CF1 --> CF1c["Chi tiết SP đa ảnh & biến thể SKU"]

    CF --> CF2["Tài khoản & Cá nhân hóa"]
    CF2 --> CF2a["JWT / Google OAuth / OTP 3 phút"]
    CF2 --> CF2b["Sổ địa chỉ & Lịch sử đơn hàng"]

    CF --> CF3["Mua hàng & Thanh toán"]
    CF3 --> CF3a["Giỏ hàng & Tiến độ Freeship"]
    CF3 --> CF3b["Lưu / Áp dụng Voucher"]
    CF3 --> CF3c["Checkout 4 bước & 3 checkbox pháp lý"]
    CF3 --> CF3d["COD / VietQR động + SePay"]

    CF --> CF4["Nội dung & Hỗ trợ"]
    CF4 --> CF4a["Câu chuyện làng nghề (/cau-chuyen/:slug)"]
    CF4 --> CF4b["Live Chat CSKH & Chính sách PDPL"]

    AD --> AD1["Điều hành & Phân tích"]
    AD1 --> AD1a["Dashboard KPI & Heatmap"]
    AD1 --> AD1b["Analytics KQKD, Phí sàn, Tăng trưởng"]

    AD --> AD2["Danh mục, SP & Kho vận"]
    AD2 --> AD2a["Sản phẩm đa ảnh & Biến thể động"]
    AD2 --> AD2b["Cây Danh mục & Thuộc tính động"]
    AD2 --> AD2c["Tồn kho, Kiểm kê & Phiếu nhập PO"]

    AD --> AD3["Đơn hàng, Marketing & CRM"]
    AD3 --> AD3a["Xử lý đơn, Thao tác hàng loạt & CSV"]
    AD3 --> AD3b["Voucher công khai/riêng & Phát thông báo"]
    AD3 --> AD3c["Live Chat 3s, Phân khúc KH & Đánh giá"]

    AD --> AD4["Nội dung & Hệ thống"]
    AD4 --> AD4a["CMS Bài viết Tiptap v3 (Full-page)"]
    AD4 --> AD4b["Cài đặt Phí ship, Kho, RBAC, Giao diện"]

    SYS --> S1["VietQR.io / SePay (COD & QR)"]
    SYS --> S2["Supabase PostgreSQL 17 & Storage"]
    SYS --> S3["Outbox Events & Audit Logs"]
```

### Bảng danh sách chức năng chi tiết

#### A. Phân hệ Khách hàng (Storefront — `frontend/`)

| Mã CN | Nhóm chức năng | Mô tả chức năng thực tế |
|---|---|---|
| **KH-01** | Trang chủ & Thương hiệu | Hero làng nghề Thái Mỹ, thanh cam kết niềm tin, 4 nhóm sản phẩm cốt lõi, sản phẩm mới lên kệ, mục Câu chuyện làng nghề dạng báo chí, widget tiến độ Quỹ Đồng Hành 2% |
| **KH-02** | Danh mục & Bộ lọc | Tìm kiếm từ khóa, lọc danh mục/giá, sắp xếp; nút **Xóa tất cả** ổn định trên mobile (chống race condition bằng `fetchSeqRef`) |
| **KH-03** | Chi tiết sản phẩm (PDP) | Thư viện đa hình ảnh (ảnh chính + ảnh phụ), chọn biến thể SKU cập nhật giá tức thời, thông số & dung sai thủ công ±0.5–1cm, hướng dẫn bảo quản, đánh giá xác thực |
| **KH-04** | Tài khoản & Xác thực | Đăng ký, đăng nhập Email/MK (JWT), Google OAuth, quên mật khẩu OTP 3 phút dùng 1 lần, quản lý hồ sơ & sổ địa chỉ giao hàng |
| **KH-05** | Giỏ hàng & Ưu đãi | Thêm/sửa/xóa sản phẩm (có `Idempotency-Key` & kiểm tra tồn kho khả dụng), thanh tiến độ Freeship (mặc định 250.000đ), xem/lưu/áp dụng Voucher |
| **KH-06** | Thanh toán 4 bước | Nhập/chọn địa chỉ → Rà soát số lượng & tổng tiền → Chọn COD / VietQR → Tích **3 ô đồng ý chủ động** (mặc định không đánh dấu sẵn theo Luật 91/2025/QH15) |
| **KH-07** | Đối soát & Theo dõi đơn | Mã VietQR động nội dung `SEVQR DH{id}` / `DH{id}`, tự động kiểm tra trạng thái qua SePay, xem lịch sử đơn, hủy đơn chưa giao |
| **KH-08** | Câu chuyện làng nghề | Đọc bài viết tại `/cau-chuyen/:slug` với bố cục báo chí rộng rãi, tự động tăng lượt xem (`views`) và gợi ý bài viết khác |
| **KH-09** | Quỹ Đồng Hành & Pháp lý | Xem số tiền Quỹ 2% toàn hệ thống và đóng góp cá nhân; trang `/chinh-sach` tích hợp trình đọc PDF gốc `91qh.signed.pdf` và `356-nd.signed.pdf` |
| **KH-10** | Hỗ trợ & UX di động | Live Chat kết nối thẳng Admin CRM, Bottom Navigation bar 1 tay, swipe-back `history.pushState`/`popstate`, hoạt ảnh `BambooLoader` SVG 3 thân tre |

#### B. Phân hệ Web Quản lý (Admin Panel — `Multi-channel Sales Management Web/`)

| Mã CN | Màn hình / Route | Nhóm chức năng quản lý thực tế |
|---|---|---|
| **QT-01** | `/login` | Đăng nhập nội bộ qua JWT `/api/v1/auth/login`, tải hồ sơ `/auth/me`, ánh xạ vai trò `admin`/`sales`/`warehouse` |
| **QT-02** | `/` (Dashboard) | 5 thẻ KPI thời gian thực, biểu đồ doanh thu đa kênh (Đường/Cột Recharts), danh sách việc cần làm, Top 5 SP bán chạy, Heatmap phân bố đơn theo vùng, modal **Tạo đơn nhanh** |
| **QT-03** | `/products` | Chế độ Lưới/Danh sách, tìm kiếm & bộ lọc nâng cao (danh mục, trạng thái, giá min/max, tồn kho), nhân bản SP, sửa giá/xóa hàng loạt, **upload đa hình ảnh** + chọn ảnh đại diện, **ma trận biến thể SKU & thuộc tính động** |
| **QT-04** | `/categories` | 2 tab: cây danh mục cha–con (tự tạo slug tiếng Việt không dấu) & quản lý bộ thuộc tính động (`catalog.attributes`) gán vào từng danh mục (`catalog.category_attributes`) |
| **QT-05** | `/vouchers` | CRUD mã giảm giá công khai (`public`) & riêng tư (`private`), đặt hạn mức/thời gian chạy (`active`/`scheduled`/`expired`/`paused`), bật/tắt nhanh, **phát thông báo đẩy** tới toàn bộ hoặc từng khách hàng được chọn |
| **QT-06** | `/articles`, `/new`, `/:id/edit` | KPI bài viết, lọc `published`/`draft`, trình soạn thảo toàn màn hình **Tiptap v3 WYSIWYG** (chế độ Viết/Xem trước, thanh công cụ dính, tải/kéo-thả/Ctrl+V dán ảnh trực tiếp, chọn làng nghề gợi ý, gắn bài nổi bật) |
| **QT-07** | `/inventory` | 4 thẻ thống kê kho, 3 tab: **Tồn kho** (gom nhóm theo sản phẩm có bung/thu biến thể, xuất CSV UTF-8, in tem SKU), **Lịch sử nhập/xuất** (`stock_movements`), **Phiếu nhập kho PO** (`stock_imports` + hoàn tất cộng tồn); modal **Nhập/Xuất thủ công** và modal **Kiểm kê kho (Stocktake)** |
| **QT-08** | `/orders` | Tab lọc theo kênh (`all`, `website`, `shopee`, `lazada`, `tiktok`), tìm kiếm & lọc trạng thái, phân trang 10 đơn/trang, **thao tác hàng loạt** (Xác nhận / In vận đơn / Giao shipper), xuất CSV UTF-8, modal chi tiết đổi trạng thái đơn/thanh toán/giao hàng, `CreateOrderModal` |
| **QT-09** | `/crm` | 4 tab: **Live Chat** (tự động polling 3s, 5 mẫu trả lời nhanh của Nếp Tre, đánh dấu đã đọc, tạo đơn tự điền từ hội thoại), **Khách hàng** (phân khúc tự động `VIP`/`Thân thiết`/`Khách mới`/`Quản trị` + điểm tích lũy), **Đánh giá**, **Phát sóng Voucher** |
| **QT-10** | `/analytics` | 3 tab: **Báo cáo KQKD (P&L)**, **Phí sàn TMĐT**, **Tăng trưởng theo tháng** — biểu đồ Recharts tính trực tiếp từ đơn hàng & khách hàng thực tế |
| **QT-11** | `/settings` | 6 tab: **Phân quyền RBAC**, **Nhật ký Audit**, **Vận chuyển & Phí ship** (API live `/sales/shipping-config`), **Kênh sàn TMĐT**, **Kho hàng** (API live `/inventory/warehouses`), **Hệ thống** (Dark Mode, thông báo, ngôn ngữ) |

### Phân loại ưu tiên MoSCoW

| Mức ưu tiên | Hạng mục | Trạng thái |
|---|---|---|
| **Must Have** | Storefront (Catalog, PDP đa ảnh, Giỏ, Checkout 4 bước + 3 checkbox, COD/VietQR), Admin (Sản phẩm, Danh mục, Kho/PO, Đơn hàng, RBAC), JWT/Bcrypt/Lock `FOR UPDATE` | **Hoàn thành** |
| **Should Have** | SePay Webhook/Polling, Voucher công khai/riêng + thông báo, CMS Câu chuyện làng nghề Tiptap v3, CRM Live Chat 3s, Quỹ Đồng Hành 2%, OTP 3 phút, CSV Export & Kiểm kê kho | **Hoàn thành** |
| **Could Have** | Tích hợp thật API vận chuyển GHN/GHTK, đồng bộ tồn kho tự động Shopee/Lazada/TikTok Shop, hoàn thiện UI chấm công/KPI `hr.*` & đồng bộ `system.audit_logs` lên tab Audit | **Đã thiết kế sẵn Schema/Router** |
| **Won't Have** (giai đoạn hiện tại) | SSR hoàn chỉnh (Next.js) cho SEO từng URL động, cụm Kubernetes/Redis/Celery tách rời | **Lộ trình mở rộng** |

### Yêu cầu phi chức năng (Non-Functional Requirements)

| Nhóm | Yêu cầu cụ thể |
|---|---|
| **Hiệu năng** | Storefront code-splitting `React.lazy`, ảnh nén ~0.58 MB, preload hero LCP; Admin `apiClient.ts` cache GET 15s + gộp request trùng (`inFlightGets`) |
| **Toàn vẹn dữ liệu** | `SELECT ... FOR UPDATE` chống bán âm kho, `Idempotency-Key` chống tạo trùng đơn, tính giá & chiết khấu voucher phía server, Outbox Event ghi cùng transaction |
| **Bảo mật** | Bcrypt + salt, JWT HS256, thu hồi Refresh Token, kiểm tra RBAC cả Backend lẫn Frontend (`ProtectedRoute`), `hmac.compare_digest` cho SePay |
| **UX & Khả năng truy cập** | WCAG AA (`≥ 4.5:1`), Mobile-First Bottom Nav, vuốt quay lại `popstate`, Dark/Light mode trên Admin Panel |
| **Tuân thủ pháp lý** | NĐ 248/2026/NĐ-CP (thông tin chủ quản Footer), Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP (3 checkbox đồng ý chủ động + PDF pháp lý gốc) |

---

## Kiến trúc hệ thống tổng thể

```mermaid
flowchart TB
    subgraph Client["Tầng Giao diện (Dual SPA)"]
        SF["Storefront Web (Khách hàng)\nReact 18.2 + Vite 5 + Tailwind 3.4\nTriển khai: Vercel"]
        AP["Web Quản lý (Admin Panel)\nReact 18.3 + Vite 6 + Tailwind 4\nRadix UI · Recharts · Tiptap v3"]
    end

    subgraph Backend["Tầng Nghiệp vụ (Render)"]
        FA["FastAPI Modular Monolith (/api/v1)\nCORS · Static Uploads · BackgroundTasks"]
        M1["auth"]
        M2["catalog"]
        M3["inventory"]
        M4["sales"]
        M5["marketing & articles"]
        M6["omnichannel & chat"]
        M7["hr_system"]
        FA --> M1
        FA --> M2
        FA --> M3
        FA --> M4
        FA --> M5
        FA --> M6
        FA --> M7
    end

    subgraph Data["Tầng Dữ liệu (Supabase)"]
        PG[("PostgreSQL 17 (Multi-Schema)\n9 Schemas · 13 ENUMs · 46 Bảng")]
        ST[("Supabase Storage\nBucket: product-media")]
    end

    subgraph External["Dịch vụ Ngoài"]
        VQR["VietQR.io (NAPAS 247)"]
        SP["SePay.vn (Webhook & Polling API)"]
        SMTP["Gmail SMTP (OTP)"]
    end

    SF -->|"REST JSON / Bearer JWT"| FA
    AP -->|"REST JSON / Bearer JWT\n(15s GET Cache + In-flight Dedup)"| FA
    FA -->|"SQLAlchemy ORM"| PG
    FA -->|"Upload media"| ST
    FA --> VQR
    SP -->|"POST /payments/sepay-webhook"| FA
    FA --> SMTP
```

| Tầng | Công nghệ / Thư viện | Phiên bản & Ghi chú |
|---|---|---|
| **Storefront Frontend** | React, TypeScript, Vite, Tailwind CSS, Lucide | React `18.2`, Vite `5.4`, Tailwind `3.4`, Vercel |
| **Admin Panel Frontend** | React, TypeScript, Vite, Tailwind CSS, Radix UI, Recharts, Tiptap v3, Sonner | React `18.3`, Vite `6`, Tailwind `4`, `StarterKit` + `Image` + `TextAlign` |
| **Backend API** | Python FastAPI, SQLAlchemy ORM, Pydantic v2, Uvicorn | Modular Monolith (9 routers từ 8 module dưới `/api/v1`), Render |
| **Cơ sở dữ liệu & Storage** | Supabase PostgreSQL 17, Supabase Storage | Multi-Schema (9 schemas, 46 bảng), GIN `tsvector` + `unaccent`, bucket `product-media` |
| **Bảo mật & Tích hợp** | `bcrypt`, `python-jose`, `hmac`, VietQR.io, SePay, SMTP | Xác thực JWT HS256, đối soát thanh toán VietQR tự động *(VNPay mới có code khung backend, chưa kích hoạt)* |

---

## Biểu đồ Use Case và Đặc tả kịch bản

### Biểu đồ Use Case tổng quát

```mermaid
flowchart LR
    Guest(["Khách vãng lai"])
    Cust(["Khách hàng"])
    WH(["NV Kho (warehouse)"])
    Sales(["NV CSKH/Sales (sales)"])
    Admin(["Quản trị viên (admin)"])
    PayGW(["SePay (VietQR)"])

    subgraph UC["Hệ thống TMĐT Nếp Tre"]
        UC1(("Duyệt, lọc SP &\nXem chi tiết đa ảnh"))
        UC2(("Đọc Câu chuyện làng nghề\n& Chính sách PDPL"))
        UC3(("Live Chat tư vấn"))
        UC4(("Đăng ký / Đăng nhập\n& OTP 3 phút"))
        UC5(("Giỏ hàng, Voucher\n& Đặt hàng 4 bước"))
        UC6(("Theo dõi / Hủy đơn\n& Đánh giá SP"))
        UC7(("Quản lý Kho, Kiểm kê\n& Phiếu nhập PO"))
        UC8(("Quản lý SP đa ảnh &\nCây Danh mục"))
        UC9(("Xử lý đơn, Bulk Ops &\nXuất CSV"))
        UC10(("Soạn bài Tiptap v3 &\nPhát Voucher"))
        UC11(("CRM KH, Trả lời Chat\n& Tạo đơn từ Chat"))
        UC12(("Dashboard, Analytics &\nCấu hình hệ thống"))
        UC13(("Đối soát thanh toán\ntự động"))
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4

    Cust -.->|"kế thừa"| Guest
    Cust --> UC5
    Cust --> UC6

    WH --> UC7
    WH --> UC8

    Sales --> UC8
    Sales --> UC9
    Sales --> UC10
    Sales --> UC11

    Admin -.->|"kế thừa"| Sales
    Admin -.->|"kế thừa"| WH
    Admin --> UC12

    PayGW --> UC13
    UC5 --> UC13
```

### Đặc tả chi tiết 6 Use Case trọng tâm

#### UC-01: Đăng ký, Đăng nhập JWT và Khôi phục mật khẩu OTP

| Thuộc tính | Nội dung |
|---|---|
| **Tác nhân** | Khách vãng lai / Khách hàng / Nhân viên nội bộ |
| **Tiền điều kiện** | Backend và Supabase PostgreSQL đang kết nối |
| **Luồng chính** | 1. Gửi Email/Mật khẩu tới `POST /api/v1/auth/login`.<br>2. Backend xác minh mật khẩu bằng `bcrypt.checkpw()`.<br>3. Cấp `access_token` (JWT HS256) và `refresh_token` (7 ngày, lưu `iam.refresh_tokens`).<br>4. Admin/Storefront gọi `GET /api/v1/auth/me` lấy hồ sơ & vai trò (`admin` / `warehouse` / `sales` / `customer`). |
| **Luồng phụ (OTP 3 phút)** | `POST /auth/forgot-password` (sinh OTP 6 số, hạn `180s`, băm Bcrypt; **bản demo chưa cấu hình SMTP/SMS thật nên dùng nhánh `dev_fallback` trả `dev_otp` kiểm thử**) → `POST /auth/verify-otp` (dùng 1 lần, cấp `reset_token` 5 phút, có rate limit) → `POST /auth/reset-password` (cập nhật MK & `revoked = TRUE` toàn bộ Refresh Token cũ). |
| **Ngoại lệ** | Sai mật khẩu (`401`), trùng email/SĐT (`400`), OTP sai hoặc quá hạn 3 phút (`400`). |

#### UC-02: Đặt hàng 4 bước, Giữ chỗ tồn kho & Thanh toán VietQR / SePay

| Thuộc tính | Nội dung |
|---|---|
| **Tác nhân** | Khách hàng thành viên, SePay Webhook/API |
| **Luồng chính** | 1. Tại `CheckoutModal.tsx`: Nhập/chọn địa chỉ → Rà soát số lượng & tổng tiền → Chọn `vietqr`/`cod` → Chủ động tích **2 checkbox bắt buộc** (ô nhận tin làng nghề là tùy chọn).<br>2. `POST /api/v1/sales/orders` kèm `Idempotency-Key` → Backend khóa dòng tồn `with_for_update()`, kiểm tra tồn khả dụng, tăng `reserved_quantity`, tính giá/voucher phía server, ghi `sales.orders`, `order_items`, `order_status_history`, `outbox_events`.<br>3. `BackgroundTasks` xử lý `OutboxEvent` tạo thông báo (`marketing.notifications`) và `system.audit_logs`.<br>4. Nếu chọn `vietqr`, gọi `POST /sales/orders/{id}/payments` lấy ảnh QR NAPAS 247 → SePay webhook (`POST /payments/sepay-webhook`) hoặc polling (`GET /sales/payments/{id}`) xác nhận tiền vào, chuyển `paid` và khấu trừ kho thật. |

#### UC-03: Quản lý Kho, Kiểm kê & Hoàn tất Phiếu nhập (Admin)

| Thuộc tính | Nội dung |
|---|---|
| **Tác nhân** | NV Kho (`warehouse`), Quản trị viên (`admin`) |
| **Luồng chính** | 1. Xem tồn kho gom nhóm theo sản phẩm trên `/inventory` (bung/thu từng biến thể SKU, lọc từ khóa, cảnh báo đỏ `≤ 0` / vàng `≤ 10`).<br>2. **Điều chỉnh nhanh:** Nhập/xuất thủ công gọi `POST /api/v1/inventory/movements`.<br>3. **Kiểm kê kho (Stocktake):** Nhập số lượng thực tế từng SKU trong modal; `saveStocktake()` tự tính `delta = targetQty - currentQty` và gửi điều chỉnh chỉ cho các SKU có chênh lệch.<br>4. **Hoàn tất PO:** Bấm hoàn tất phiếu nhập `draft` → `PATCH /api/v1/inventory/stock-imports/{id}/complete` cộng tồn và ghi `stock_movements`. |

#### UC-04: Quản lý Sản phẩm đa ảnh & Biến thể động (Admin)

| Thuộc tính | Nội dung |
|---|---|
| **Tác nhân** | Admin, Sales, NV Kho (xem) |
| **Luồng chính** | 1. Chọn danh mục → hệ thống tự tải các thuộc tính động gắn với danh mục (`category_attributes`).<br>2. Tải nhiều ảnh cùng lúc (`POST /catalog/media/upload`), đánh dấu ảnh chính (`is_primary`), sắp xếp/xóa ảnh.<br>3. Khai báo danh sách biến thể SKU (`variantItems`) với giá riêng & thuộc tính JSON.<br>4. Lưu qua `POST /catalog/products` hoặc `PUT /catalog/products/{id}` (tự động đồng bộ ảnh và lấy giá thấp nhất trong các biến thể làm `base_price`).<br>5. Hỗ trợ nhân bản sản phẩm, sửa giá hàng loạt, xóa mềm (`status = 'deleted'`) hàng loạt. |

#### UC-05: Xử lý đơn hàng & Tạo đơn từ Live Chat (Admin)

| Thuộc tính | Nội dung |
|---|---|
| **Tác nhân** | Admin, NV Bán hàng / CSKH (`sales`) |
| **Luồng chính** | 1. Tại `/crm` tab **Live Chat** (polling mỗi 3s), nhân viên xem tin nhắn, chọn mẫu trả lời nhanh hoặc nhập tư vấn.<br>2. Khi khách chốt mua, mở `CreateOrderModal` được tự động điền thông tin khách (`initialCustomer`).<br>3. Tại `/orders`, lọc theo kênh/trạng thái, chọn nhiều đơn để **Xác nhận hàng loạt** / **Giao shipper** / **In vận đơn** hoặc **Xuất CSV UTF-8**.<br>4. Đổi trạng thái đơn qua `PATCH /api/v1/sales/orders/{id}/status` — Backend tự xử lý giữ/trừ/hoàn tồn kho theo đúng máy trạng thái. |

#### UC-06: Biên tập Bài viết Tiptap v3 & Phát sóng Voucher (Admin)

| Thuộc tính | Nội dung |
|---|---|
| **Tác nhân** | Admin, NV Bán hàng (`sales`) |
| **Luồng chính (CMS)** | Mở `/articles/new` → chọn làng nghề gợi ý → upload ảnh bìa → soạn nội dung HTML trên **Tiptap v3** (kéo thả/dán ảnh `Ctrl+V` tự upload) → bật toggle **Xem trước** kiểm tra bố cục → Lưu nháp (`draft`) hoặc Xuất bản (`published`) lên `/cau-chuyen/:slug`. |
| **Luồng phụ (Voucher)** | Tại `/vouchers`, tạo mã `public` (mọi khách thấy ở Checkout) hoặc `private` (ẩn, chỉ khách nhận thông báo mới lưu được) → nhấn **Gửi thông báo** gọi `POST /marketing/vouchers/{id}/send-notification` tới toàn bộ hoặc danh sách khách chọn lọc. |

---

---

Tiếp theo: [Activity, Máy trạng thái & Class Diagram](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_hoat_dong_va_lop.md)
