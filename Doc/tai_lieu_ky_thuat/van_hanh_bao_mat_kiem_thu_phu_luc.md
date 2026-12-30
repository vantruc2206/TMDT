[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# CÁC QUY TRÌNH VẬN HÀNH THỰC TẾ CỦA NẾP TRE

1. **Đặt hàng & Thanh toán:** Hiện tại Storefront đang vận hành thực tế **2 phương thức**: **COD** (thanh toán khi nhận hàng) và **VietQR động (NAPAS 247 + SePay Webhook/Polling)** khớp tự động theo nội dung `DH{order_id}`. *(Trong backend có viết sẵn code khung dịch vụ `VNPayService` / `MoMoService` để dự phòng mở rộng, nhưng **chưa kích hoạt và chưa dùng thực tế** trên giao diện mua hàng.)*
2. **Đóng gói 3 lớp & Vận chuyển:** Lớp 1 (giấy chống ẩm) → Lớp 2 (giấy tổ ong/xốp khí chống móp) → Lớp 3 (thùng carton chịu lực). Phí ship mặc định `25.000đ`, miễn phí từ `250.000đ` (Admin thay đổi trực tiếp tại `/settings`).
3. **Đổi trả & Giải quyết khiếu nại:** Quay video đồng kiểm khi mở hàng; đổi mới 100% miễn phí nếu gãy nan/móp méo; hoàn tiền giao dịch trả trước qua `POST /sales/payments/{id}/refund` chuyển trạng thái `refunded` và ghi `order_status_history`.
4. **Cơ chế Quỹ Đồng Hành Nếp Tre (2%):** Với mỗi đơn `delivered`, trích tự động:
   $$\text{Tiền trích quỹ} = \text{round}\big((\text{total\_amount} - \text{shipping\_fee}) \times 0{,}02\big)$$
   Chuyển tới **Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh** (`http://nguoikhuyettathcm.org/`). Công khai số liệu toàn hệ thống (`/sales/companion-fund`) và cá nhân (`/sales/companion-fund/my`).
5. **Quy trình xuất bản Câu chuyện làng nghề:** Admin soạn bài toàn trang trên **Tiptap v3** (`/articles/new`) kèm ảnh bìa, ảnh kéo thả trong bài, chế độ Preview → xuất bản lên `marketing.articles` → hiển thị bố cục báo chí trên Trang chủ và `/cau-chuyen/:slug`.
6. **Quy trình quản lý đa kênh & xử lý đơn trên Admin:** Đồng bộ đơn mới qua tab `/orders`, gom nhóm biến thể khi kiểm kê kho `/inventory`, tư vấn & chốt đơn trực tiếp từ Live Chat `/crm`, theo dõi hiệu suất doanh thu & phí sàn tại `/analytics`.

---

# CÁC GIẢI PHÁP AN TOÀN, BẢO MẬT VÀ TUÂN THỦ PHÁP LÝ

| STT | Lớp bảo mật / Pháp lý | Cơ chế thực tế đã triển khai | Vị trí kiểm chứng |
|---:|---|---|---|
| 1 | **Mã hóa mật khẩu** | Băm **Bcrypt + salt ngẫu nhiên**, cắt giới hạn 72 bytes UTF-8 | `backend/app/core/security.py` |
| 2 | **Xác thực JWT & Phiên** | HS256 phân biệt `access`/`refresh`; Refresh Token lưu DB để thu hồi; OTP hạn 3 phút dùng 1 lần đổi `reset_token` 5 phút | `security.py`, `auth/router.py` |
| 3 | **Phân quyền RBAC Backend** | 7 role ở DB (`iam.user_role`). Helper `require_roles(...)` kiểm tra vai trò chặt trên từng nhóm API ghi (`sales` → `admin`/`order_manager`; `inventory` → `admin`/`warehouse_staff`; `marketing`/`articles` → `admin`/`order_manager`/`product_manager`; `shipping-config` → chỉ `admin`). Admin UI bọc `ProtectedRoute` + auto-logout `401` | `auth/router.py`, `sales/router.py`, `inventory/router.py`, `marketing/router.py`, `articles_router.py`, `routes.tsx` |
| 4 | **Chống SQL Injection & Validation** | SQLAlchemy ORM tham số hóa 100% + Pydantic v2 kiểm tra kiểu và miền giá trị | `backend/app/modules/*/router.py` |
| 5 | **Toàn vẹn đơn & Chống bán âm** | `Idempotency-Key` (`UNIQUE`), **sắp xếp SKU theo thứ tự cố định** trước `with_for_update()` (tránh deadlock), khóa dòng `Order` + whitelist `ALLOWED_ORDER_TRANSITIONS` (trả `409 Conflict`), ràng buộc DB `NOT NULL` + `UNIQUE (warehouse_id, sku)` + `CHECK >= 0` + `FK sku` trên `inventory.inventories`, snapshot `subtotal`/`discount_amount`/`shipping_fee` trên `sales.orders`, `OutboxEvent` & `AuditLog` | `sales/router.py`, `inventory/router.py`, `core/outbox.py`, `schema_v2_multischema.sql` |
| 6 | **Bảo mật Webhook Thanh toán** | SePay `hmac.compare_digest()` + lọc `transferType == 'in'` + kiểm tra `>= total_amount`. *(Riêng `VNPayService.verify_ipn_signature` HMAC-SHA512 đã viết sẵn trong code nhưng chưa kích hoạt sử dụng)* | `sales/router.py`, `sales/payment_service.py` |
| 7 | **Chống Brute-force, XSS & CORS** | **Rate limiting** sliding window (`backend/app/core/rate_limit.py`: `/auth/login` 10 req/60s, `/forgot-password` 5 req/60s, `/verify-otp` 5 req/300s → HTTP `429`). **Lọc HTML allowlist** (`sanitize_article_html`) chặn `<script>`, `<iframe>`, `on*`, `javascript:`. **CORS** giới hạn qua `ALLOWED_ORIGINS` thay cho `"*"` | `core/rate_limit.py`, `articles_router.py`, `core/config.py`, `main.py` |
| 8 | **Tuân thủ Pháp lý 2025–2026** | Công khai chủ quản Footer (NĐ 248/2026/NĐ-CP); **3 checkbox để trống mặc định** tại Checkout (Luật 91/2025/QH15 & NĐ 356/2025/NĐ-CP); tích hợp PDF gốc `91qh.signed.pdf` & `356-nd.signed.pdf` | `CheckoutModal.tsx`, `PolicyPage.tsx`, `frontend/public/legal/` |

### Lưu ý trung thực & Khuyến nghị nâng cấp tiếp khi mở rộng
- **OTP Khôi phục mật khẩu:** Luồng backend (sinh 6 số, Bcrypt, hạn 3 phút dùng 1 lần, thu hồi Refresh Token cũ, rate limit) đã hoàn tất; ở bản demo chưa cấu hình SMTP/SMS thương mại nên đang chạy nhánh `dev_fallback` trả mã kiểm thử.
- **Giữ chỗ đơn VietQR quá hạn:** Enum `cancelled_timeout` đã sẵn sàng, khuyến nghị bổ sung cron/worker tự hủy đơn chờ thanh toán quá 15–30 phút để nhả `reserved_quantity`.
- **Quét lại `outbox_events` & Rate limit phân tán:** Khi chạy nhiều instance, chuyển rate limit in-memory sang Redis và bổ sung worker quét `outbox_events` còn `pending`/`failed`.
- **Quỹ Đồng Hành 2% & `shipping_config.json`:** Nên đính kèm ảnh chứng từ giải ngân trên giao diện Quỹ 2% và chuyển cấu hình ship sang bảng `system.settings`.

---

# KIỂM THỬ HỆ THỐNG, TỐI ƯU HIỆU NĂNG/SEO VÀ ĐÁNH GIÁ

## Môi trường kiểm thử
- **Local:** Windows · Python 3.13 + FastAPI (`:8000`) · Storefront Vite (`:5173`) · Admin Vite (`:5174`) qua `run_dev.ps1`.
- **Cloud:** Storefront Vercel (`https://tmdt-steel.vercel.app/`) · Backend Render (`https://tmdt-zkv9.onrender.com`) · Supabase PostgreSQL 17.
- **Thiết bị:** Desktop (1920×1080, 1366×768) & Mobile responsive (iOS Safari / Android Chrome).

## Ma trận 24 Kịch bản Kiểm thử (Storefront + Web Quản lý)

| Mã TC | Phân hệ | Chức năng kiểm thử | Kết quả mong đợi | Trạng thái |
|---|---|---|---|---|
| **TC-01** | Storefront | Đăng ký & Đăng nhập JWT | Mật khẩu băm Bcrypt; cấp `access`/`refresh_token` hợp lệ | **Đạt** |
| **TC-02** | Storefront | Quên mật khẩu OTP 3 phút | Đổi MK thành công, thu hồi toàn bộ Refresh Token cũ | **Đạt** |
| **TC-03** | Storefront | Lọc & nút Xóa tất cả trên mobile | Reset sạch bộ lọc, không bị response cũ ghi đè (`fetchSeqRef`) | **Đạt** |
| **TC-04** | Storefront | Xem chi tiết sản phẩm đa ảnh & biến thể | Đổi ảnh mượt, chọn SKU tự cập nhật đúng giá | **Đạt** |
| **TC-05** | Storefront | Giỏ hàng & `Idempotency-Key` | Gửi lặp cùng key chỉ cộng 1 lần; chặn vượt tồn khả dụng | **Đạt** |
| **TC-06** | Storefront | Checkout 3 checkbox pháp lý | Thiếu 1 trong 2 ô bắt buộc → chặn đặt hàng | **Đạt** |
| **TC-07** | Backend | Đặt hàng đồng thời chống bán âm | `FOR UPDATE` khóa tuần tự; đơn vượt tồn rollback báo `400` | **Đạt** |
| **TC-08** | Backend | SePay Webhook `DH{id}` | Khớp API key, đổi đơn sang `paid`, trừ kho & ghi `stock_movements` | **Đạt** |
| **TC-09** | Storefront | Quỹ Đồng Hành 2% | Tính đúng `2%` doanh thu sản phẩm đơn `delivered` (trừ ship) | **Đạt** |
| **TC-10** | Storefront | Swipe-back mobile & `BambooLoader` | Quay lại đúng trang/đóng modal; loader 3 thân tre đủ lá giữa màn hình | **Đạt** |
| **TC-11** | Storefront | Đọc bài viết `/cau-chuyen/:slug` | Hiển thị giao diện báo chí, tự động tăng lượt xem `views` | **Đạt** |
| **TC-12** | Admin | Đăng nhập & RBAC `ProtectedRoute` | `warehouse` bị chặn vào `/analytics`, `/settings`, `/orders` | **Đạt** |
| **TC-13** | Admin | Dashboard KPI & Biểu đồ Recharts | Đổi qua lại Đường/Cột, KPI và Heatmap phản ánh đơn thật từ DB | **Đạt** |
| **TC-14** | Admin | Sản phẩm đa ảnh & đặt ảnh đại diện | Tải nhiều ảnh, chọn `is_primary`, lưu đồng bộ ra Storefront | **Đạt** |
| **TC-15** | Admin | Tạo danh mục & thuộc tính động | Tự sinh slug không dấu, gán thuộc tính hiển thị đúng ở form SP | **Đạt** |
| **TC-16** | Admin | Cập nhật giá / Xóa mềm hàng loạt | Chọn nhiều SP → cập nhật giá hoặc chuyển `status = deleted` | **Đạt** |
| **TC-17** | Admin | Voucher riêng tư & Bắn thông báo | Tạo mã `private`, gửi nhóm KH → khách thấy ở chuông thông báo | **Đạt** |
| **TC-18** | Admin | CMS Tiptap v3 (Full-page + dán ảnh) | Soạn thảo, chèn/kéo-thả ảnh, xem trước Preview, lưu `draft`/`published` | **Đạt** |
| **TC-19** | Admin | Kho hàng gom nhóm & Kiểm kê Stocktake | Bung/thu biến thể SKU; nhập số thực tế tự tạo `stock_movements` delta | **Đạt** |
| **TC-20** | Admin | Hoàn tất Phiếu nhập kho (PO) | Chuyển `completed`, cộng tồn kho & ghi `import_stock` | **Đạt** |
| **TC-21** | Admin | Đơn hàng — Thao tác hàng loạt & Xuất CSV | Xác nhận/giao nhiều đơn cùng lúc; xuất file CSV UTF-8 mở chuẩn Excel | **Đạt** |
| **TC-22** | Admin | Chặn chuyển trạng thái ngược trên đơn kết thúc | Đơn đã hủy/hoàn trả không thể đổi lại `confirmed`/`shipping` (`400`) | **Đạt** |
| **TC-23** | Admin | CRM Live Chat 3s & Auto-fill tạo đơn | Nhận tin mới sau 3s, dùng quick reply, mở `CreateOrderModal` điền sẵn KH | **Đạt** |
| **TC-24** | Admin | Settings — Đổi phí ship đồng bộ Storefront | Sửa `default_shipping_fee` & `free_ship_threshold`, Checkout cập nhật theo | **Đạt** |

## Kết quả tối ưu hiệu năng, SEO & Cache

| Hạng mục | Trước tối ưu | Sau tối ưu | Kết quả |
|---|---|---|---|
| **Ảnh làng nghề (`public/images/neptre/`)** | `~6.55 MB` | `~0.58 MB` | **Giảm ~91%** |
| **Bundle JS khởi đầu (`index-*.js`)** | `429.84 kB` | `106.46 kB` (`React.lazy`) | **Giảm ~75%** |
| **SEO trang chủ (`index.html`)** | Root trống | Meta, canonical, OG, Twitter, JSON-LD (`Store`+`WebSite`), fallback HTML, `robots.txt`, `sitemap.xml`, `vercel.json` | Crawler đọc đủ nội dung HTML thô |
| **Cache API phía Admin (`apiClient.ts`)** | Gọi lại API mỗi lần đổi tab | Cache GET `15s` + gộp in-flight + xóa cache khi mutation | Chuyển tab Admin tức thì, giảm tải server |

## Đánh giá tổng kết & Hướng phát triển
- **Ưu điểm:** Hoàn thiện trọn vẹn **3 thành phần** (Storefront eco-minimalist + Web Quản lý 10 phân hệ có Tiptap v3 CMS + FastAPI Modular Monolith), CSDL chuẩn hóa **9 schemas / 46 bảng**, cơ chế chống bán âm/chống trùng đơn, VietQR/SePay tự động, Quỹ Đồng Hành 2% và tuân thủ pháp lý Việt Nam 2025–2026.
- **Hạn chế:** SEO từng trang sản phẩm/bài viết còn bị giới hạn bởi mô hình Vite CSR; tab `Settings` một số cấu hình sàn/ĐVVC lưu `localStorage`; `Analytics` dùng hệ số ước tính cho COGS (40%) và marketing (4%); cấu hình ship lưu ở file JSON cục bộ.
- **Hướng phát triển:** Nâng cấp Storefront lên **Next.js (SSR/SSG)**; nối API vận chuyển **GHN/GHTK** & sàn **Shopee/TikTok/Lazada** thật; triển khai **Redis + Celery** xử lý hàng đợi `outbox_events`; chuyển `shipping_config.json` sang `system.settings` và nối tab Audit UI với `GET /hr-system/audit-logs`.

---

# PHỤ LỤC: THÔNG TIN TRIỂN KHAI, CẤU TRÚC DỰ ÁN & BIẾN MÔI TRƯỜNG

## A. Địa chỉ triển khai & Khởi chạy local

| Thành phần | Nền tảng | URL / Lệnh |
|---|---|---|
| Storefront | Vercel | `https://tmdt-steel.vercel.app/` |
| Backend API & Swagger | Render / FastAPI | `https://tmdt-zkv9.onrender.com` · `/docs` · `/redoc` |
| CSDL & Storage | Supabase | PostgreSQL `17` · Bucket `product-media` |
| Khởi chạy Local | PowerShell | `.\run_dev.ps1` (Backend `:8000`, Storefront `:5173`, Admin `:5174`) |

## B. Cấu trúc thư mục chính

```text
du_an_TMDT/
├── backend/                               # FastAPI Modular Monolith (8 modules, 9 routers)
│   ├── app/core/                          # config.py, database.py, security.py, outbox.py
│   ├── app/modules/                       # auth, catalog, chat, hr_system, inventory,
│   │                                      # marketing (+ articles_router), omnichannel, sales
│   └── app/main.py                        # Entrypoint, CORS, startup table/seed
├── frontend/                              # Storefront (React 18.2 + Vite 5 + Tailwind 3.4)
│   ├── public/                            # images/neptre/, legal/*.pdf, robots.txt, sitemap.xml
│   └── src/                               # components/, pages/, services/api.ts, App.tsx
├── Multi-channel Sales Management Web/    # Web Quản lý (React 18.3 + Vite 6 + Tailwind 4)
│   └── src/
│       ├── app/components/                # auth, dashboard, products, categories, vouchers,
│       │                                  # articles (Tiptap v3), inventory, orders, crm, analytics, settings
│       ├── app/routes.tsx                 # Bảo vệ & phân quyền 10 routes
│       └── lib/services/                  # apiClient + 8 service modules
├── Doc/
│   ├── schema_v2_multischema.sql          # DDL PostgreSQL chuẩn (9 schemas, 13 ENUMs, 46 bảng)
│   └── TAI_LIEU_KY_THUAT_NEP_TRE.md       # Tài liệu kỹ thuật đầy đủ (file này)
├── database.md · DESIGN.md · NêpTre.md · srs.md
└── run_dev.ps1
```

## C. Biến môi trường cấu hình (`backend/.env` — không commit giá trị bí mật)

`POSTGREE_DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_STORAGE_BUCKET`, `SECRET_KEY`, `VIETQR_BANK_ID`, `VIETQR_ACCOUNT_NO`, `VIETQR_ACCOUNT_NAME`, `SEPAY_API_KEY`, `SEPAY_API_TOKEN`, `PAYMENT_IPN_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`.

*(Biến dự phòng chưa kích hoạt: `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_URL`, `VNPAY_RETURN_URL`.)*
