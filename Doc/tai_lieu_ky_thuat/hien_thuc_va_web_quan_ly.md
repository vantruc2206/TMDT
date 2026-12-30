[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# HIỆN THỰC HỆ THỐNG (STOREFRONT & WEB QUẢN LÝ)

## Sơ đồ cấu trúc giao diện (UI Sitemap)

### A. Storefront — Khách hàng (`frontend/`)

```mermaid
flowchart TD
    Home["Trang chủ (/)"] --> Cat["Danh mục sản phẩm (/catalog)"]
    Cat --> PDP["Chi tiết sản phẩm (/product/:id)"]
    Home --> Art["Câu chuyện làng nghề (/cau-chuyen/:slug)"]
    Home --> Pol["Chính sách & Pháp lý (/chinh-sach)"]
    Home --> About["Giới thiệu (/gioi-thieu)"]
    Home --> OV["Modals & Drawers"]
    OV --> Cart["CartModal (Giỏ hàng)"]
    OV --> Checkout["CheckoutModal (4 bước)"]
    Checkout --> PaySim["PaymentSimModal (VietQR)"]
    OV --> Auth["AuthModal (JWT / OTP / OAuth)"]
    OV --> Orders["MyOrdersModal (Lịch sử đơn)"]
    OV --> Profile["UserProfileModal (Hồ sơ & Địa chỉ)"]
    OV --> Chat["ChatWidget (Live Chat CSKH)"]
```

### B. Web Quản lý — Admin Panel (`Multi-channel Sales Management Web/`)

```mermaid
flowchart TD
    Login["Đăng nhập (/login)"] --> Guard["ProtectedRoute (JWT + Role)"]
    Guard --> Dash["Tổng quan (/) — admin"]
    Guard --> Prod["Sản phẩm đa ảnh (/products) — admin, sales, warehouse"]
    Guard --> CatM["Danh mục & Thuộc tính (/categories) — admin, sales"]
    Guard --> Vou["Mã giảm giá (/vouchers) — admin, sales"]
    Guard --> Arts["Bài viết (/articles) — admin, sales"]
    Arts --> ArtNew["Viết bài mới (/articles/new)"]
    Arts --> ArtEdit["Sửa bài viết (/articles/:id/edit)"]
    Guard --> Inv["Kho & PO (/inventory) — admin, warehouse"]
    Guard --> Ord["Đơn hàng (/orders) — admin, sales"]
    Guard --> CRM["CRM & Live Chat (/crm) — admin, sales"]
    Guard --> Ana["Báo cáo & KQKD (/analytics) — admin"]
    Guard --> Set["Cài đặt (/settings) — admin"]
```

## Hệ thống thiết kế & Tối ưu Mobile-First (Storefront)

| Thành phần | Token / Quy chuẩn thực tế (`DESIGN.md`) |
|---|---|
| **Canvas Ivory / Warm Parchment** | `#FAF8F4` (nền chính) / `#F2ECE1` (nền phân vùng phụ) |
| **Primary Ink / Deep Bamboo** | `#2A1D13` (chữ chính, `≥ 14:1`) / `#2C5E2E` (CTA chính, hover `#224924`, `≥ 7.2:1`) |
| **Toasted Rattan / Espresso Footer** | `#7A4E2A` (nhãn làng nghề) / `#2B1A10` (chân trang) |
| **Typography** | `Playfair Display` (tiêu đề) + `Be Vietnam Pro` (nội dung, `tabular-nums` cho giá & Quỹ 2%) |
| **Mobile-First UX** | Bottom Navigation Bar, swipe-back `history.pushState`/`popstate`, `BambooLoader.tsx` SVG native 3 thân tre `<clipPath>` + `<animateTransform>` |

## Chi tiết phân hệ Web Quản lý (Admin Panel — `Multi-channel Sales Management Web/`)

### Kiến trúc khung giao diện & Xác thực (`Layout.tsx`, `AuthContext.tsx`, `ProtectedRoute.tsx`)

- **Ánh xạ phân quyền đăng nhập (`AuthContext.tsx`):** Khi đăng nhập thành công qua `POST /api/v1/auth/login` và lấy hồ sơ `/api/v1/auth/me`, role từ DB được quy đổi thành 3 nhóm quyền UI:
  - `admin` → **`admin`** (toàn quyền)
  - `warehouse_staff` → **`warehouse`** (quản lý kho & xem sản phẩm)
  - Các role nội bộ khác (`order_manager`, `product_manager`, `channel_manager`, `accountant`) → **`sales`**
- **Khung điều hướng chung (`Layout.tsx`):**
  - Sidebar thu gọn/mở rộng (`64px` ↔ `220px`) + drawer responsive trên di động.
  - Dải biểu tượng 4 kênh bán (`Shopee`, `TikTok`, `Lazada`, `Web`) có chấm trạng thái trực tuyến.
  - **Cảnh báo thông minh tự động (badge đỏ):** Tự động gọi `getLowStockItems()`, `getOrders()` và `/chat/sessions` để đếm và hiển thị ngay số **đơn chờ xác nhận**, **SKU sắp hết hàng**, và **tin nhắn khách hàng chưa đọc** trên chuông thông báo lẫn menu trái.
  - Chế độ **Dark / Light Mode** (`ThemeContext`), chỉ báo `PostgreSQL Multi-Schema Connected`, menu tài khoản & nút đăng xuất.
- **Tối ưu giao tiếp API (`apiClient.ts`):**
  - Bộ nhớ đệm GET ngắn hạn **15 giây** (`GET_CACHE_TTL_MS = 15_000`) giúp chuyển qua lại giữa các trang Admin cực nhanh mà không gọi lại dữ liệu thừa.
  - Gộp request GET trùng đang bay (`inFlightGets`) chống gọi lặp khi nhiều widget cùng mount.
  - Tự động **xóa sạch cache** (`getCache.clear()`) ngay khi có thao tác ghi (`POST`/`PUT`/`PATCH`/`DELETE`) để đảm bảo dữ liệu luôn mới nhất.
  - Tự động đăng xuất và chuyển hướng `/login` nếu backend trả về `HTTP 401`.

### Ma trận Phân quyền Menu & Route trên Web Quản lý (`routes.tsx`)

| Đường dẫn (Route) | Màn hình | `admin` | `sales` | `warehouse` |
|---|---|:---:|:---:|:---:|
| `/` | Tổng quan (`Dashboard.tsx`) | ✅ | ❌ | ❌ |
| `/products` | Sản phẩm (`Products.tsx`) | ✅ | ✅ | ✅ |
| `/categories` | Danh mục & Thuộc tính (`CategoryManagement.tsx`) | ✅ | ✅ | ❌ |
| `/vouchers` | Mã giảm giá (`Vouchers.tsx`) | ✅ | ✅ | ❌ |
| `/articles`, `/articles/new`, `/articles/:id/edit` | Bài viết CMS (`Articles.tsx`, `ArticleEditorPage.tsx`) | ✅ | ✅ | ❌ |
| `/inventory` | Kho hàng (`Inventory.tsx`) | ✅ | ❌ | ✅ |
| `/orders` | Đơn hàng (`Orders.tsx`) | ✅ | ✅ | ❌ |
| `/crm` | Khách hàng & Live Chat (`CRM.tsx`) | ✅ | ✅ | ❌ |
| `/analytics` | Báo cáo & KQKD (`Analytics.tsx`) | ✅ | ❌ | ❌ |
| `/settings` | Cài đặt hệ thống (`Settings.tsx`) | ✅ | ❌ | ❌ |

*(Khi vai trò không được phép truy cập, `ProtectedRoute.tsx` chặn hiển thị và trả màn hình cảnh báo quyền `ShieldAlert` kèm nút quay lại.)*

### Đặc tả chi tiết 10 phân hệ quản lý bên trong Admin Panel

#### 1. Tổng quan điều hành (`Dashboard.tsx` — `/`)
- **5 thẻ KPI tính động từ DB:** Doanh thu thực tế (loại đơn hủy), Đơn hàng mới (+ số đơn chờ), Tỷ lệ hủy đơn, Tổng sản phẩm (+ cảnh báo sắp hết), Giá trị trung bình đơn (**AOV**).
- **Biểu đồ doanh thu đa kênh (Recharts):** Chuyển đổi nhanh giữa biểu đồ **Đường (`AreaChart`)** và **Cột (`BarChart`)** tách 4 kênh (`Shopee`, `TikTok`, `Lazada`, `Website`).
- **Việc cần làm (Todo widget):** 4 thẻ hành động dẫn thẳng tới `/orders` hoặc `/inventory` (Đơn chờ xác nhận, SP sắp hết, Đơn đang giao, Đơn đã hủy).
- **Top 5 sản phẩm bán chạy:** Xếp hạng theo `sold_this_month` tính từ đơn hàng thực tế.
- **Bản đồ nhiệt phân bố đơn (Heatmap):** Tự phân tích chuỗi địa chỉ đơn hàng theo 4 khu vực (`TP. Hồ Chí Minh`, `Hà Nội`, `Đà Nẵng`, `Tỉnh thành khác`).
- **Modal Tạo đơn nhanh:** Tạo nhanh đơn mới chọn trực tiếp từ danh sách SKU kèm tồn kho.

#### 2. Quản lý Sản phẩm đa ảnh & Biến thể (`Products.tsx` — `/products`, 1.589 dòng)
- **2 chế độ xem:** Danh sách (`list`) và Lưới (`grid`).
- **Tìm kiếm & Bộ lọc nâng cao:** Theo tên/SKU, danh mục, trạng thái kênh, thương hiệu, khoảng giá (`minPrice`–`maxPrice`), tình trạng kho (`in_stock`, `low_stock < 50`, `out_of_stock`).
- **Thao tác hàng loạt (Bulk Actions):** Chọn nhiều sản phẩm để **cập nhật giá đồng loạt** (`showBulkPriceModal`) hoặc **xóa mềm hàng loạt** (`status = 'deleted'`).
- **Nhân bản sản phẩm (`handleCopy`):** Sao chép nhanh sản phẩm thành `SKU-COPY` để tạo biến thể/mẫu mới nhanh chóng.
- **Thư viện đa hình ảnh (`productImages`):** Chọn tải nhiều tệp ảnh cùng lúc qua `/catalog/media/upload`, **đặt ảnh đại diện (`is_primary`)**, xóa/sắp xếp lại thứ tự (`sort_order`) và đồng bộ khi lưu `PUT /catalog/products/{id}`.
- **Hệ thống biến thể & thuộc tính động:** Tự động nạp bộ thuộc tính theo danh mục đang chọn, cho phép tạo thêm thuộc tính biến thể ngay tại form (`createAttribute`), quản lý bảng SKU con với giá riêng (tự lấy `min(price)` làm `base_price`).

#### 3. Quản lý Danh mục & Thuộc tính động (`CategoryManagement.tsx` — `/categories`)
- **Tab `Danh mục`:** Quản lý cây danh mục cha–con (`parent_id`), tự động sinh **slug tiếng Việt không dấu**, bật/tắt `is_active`, gán trực tiếp danh sách thuộc tính (`attribute_ids`) cho từng danh mục.
- **Tab `Thuộc tính động`:** Định nghĩa mới các thuộc tính (`name`, `code`, `data_type`: `string`/`number`/`boolean`/`select`) tái sử dụng cho nhiều danh mục khác nhau (ví dụ: Kích thước, Chất liệu, Làng nghề, Dung sai).

#### 4. Quản lý Mã giảm giá & Phát thông báo (`Vouchers.tsx` — `/vouchers`)
- Hỗ trợ 2 loại giảm: **Theo phần trăm (`percent`)** (kèm trần `max_discount_amount`) và **Số tiền cố định (`fixed`)**.
- Hỗ trợ 2 chế độ hiển thị: **`public`** (mọi khách thấy ngay ở màn Thanh toán) và **`private`** (chỉ khách nhận thông báo/mã mới lưu được vào ví voucher).
- Quản lý vòng đời theo thời gian (`starts_at`, `expires_at`, `usage_limit`) với 4 nhãn trạng thái: `Đang chạy`, `Đã lên lịch`, `Tạm dừng`, `Hết hạn / Hết lượt`.
- **Phát thông báo mục tiêu:** Gửi thông báo mã giảm giá tới **tất cả khách hàng** hoặc **chọn riêng từng tài khoản** (`POST /marketing/vouchers/{id}/send-notification`).

#### 5. Hệ thống Biên tập Bài viết — CMS (`Articles.tsx`, `ArticleEditorPage.tsx`, `RichTextEditor.tsx`)
- **Trang danh sách `/articles`:** 4 thẻ KPI (`Tổng bài viết`, `Đã xuất bản`, `Bản nháp`, `Tổng lượt đọc`), tìm kiếm theo tiêu đề/làng nghề/sapo, lọc trạng thái `all`/`published`/`draft`, xác nhận xóa.
- **Trang soạn thảo riêng `/articles/new` và `/articles/:id/edit`:** Bố cục rộng rãi toàn trang như trình soạn báo, thanh thao tác dính (`sticky`), nút chuyển đổi **Viết / Xem trước (Preview)**, chọn nhanh làng nghề (`Thái Mỹ · Củ Chi`, `Hòa Thành · Tây Ninh`, `Thủ Dầu Một · Bình Dương`), tải ảnh bìa, đánh dấu **Bài nổi bật (`is_featured`)**.
- **Trình soạn thảo `RichTextEditor.tsx` (Tiptap v3 WYSIWYG):** Thanh công cụ dạng Word gồm H2/H3, Đậm/Nghiêng/Gạch chân/Gạch ngang, Căn lề trái/giữa/phải, Danh sách chấm/số, Trích dẫn lời nghệ nhân (`blockquote`), Đường phân cách (`hr`), Chèn/sửa liên kết, **Chèn ảnh tải trực tiếp + kéo-thả + dán `Ctrl+V` từ clipboard**, Hoàn tác/Làm lại (Undo/Redo).

#### 6. Quản lý Kho thông minh (`Inventory.tsx` — `/inventory`)
- **4 thẻ thống kê:** Giá trị tổng kho, số SKU đang quản lý, số SKU cảnh báo (`critical ≤ 0`, `warning ≤ 10`), tổng số lượng tồn thực tế.
- **Tab `Tồn kho`:** Tự động **gom nhóm các biến thể SKU theo cùng một sản phẩm cha** (có thể bung/thu từng nhóm để xem tổng tồn + chi tiết từng biến thể), xuất file **CSV UTF-8 (BOM mở chuẩn Excel)**, nút **In tem SKU**.
- **Tab `Lịch sử nhập/xuất`:** Hiển thị sổ cái biến động tồn kho (`inventory.stock_movements`: thời gian, SKU, nhập/xuất, số lượng thay đổi, lý do/mã đơn).
- **Tab `Phiếu nhập kho (PO)`:** Danh sách phiếu nhập (`inventory.stock_imports`), theo dõi số mặt hàng/tổng tiền/trạng thái và nút xác nhận **Hoàn tất nhập** (`completeStockImport`).
- **2 Modal nghiệp vụ:** Điều chỉnh nhập/xuất thủ công (`POST /inventory/movements`) và **Kiểm kê kho (Stocktake)** (nhập số đếm thực tế, tự động sinh bản ghi điều chỉnh chênh lệch).

#### 7. Xử lý Đơn hàng tập trung (`Orders.tsx` — `/orders` & `CreateOrderModal.tsx`)
- **Lọc đa kênh & Trạng thái:** Tab kênh (`Tất cả`, `Website`, `Shopee`, `Lazada`, `TikTok`), tìm kiếm mã đơn/tên khách, dropdown trạng thái kèm số lượng, phân trang **10 đơn/trang**.
- **Thao tác hàng loạt (Bulk Actions):** Checkbox chọn nhiều đơn để **Xác nhận hàng loạt** (`pending → processing`), **Giao shipper** (`→ shipping`), **In vận đơn**.
- **Xuất báo cáo đơn CSV UTF-8:** Tải file `don-hang-YYYY-MM-DD.csv` gồm Mã đơn, Ngày, Kênh, Khách, SP, Trạng thái, Tổng tiền.
- **Modal chi tiết đơn:** Cho phép cập nhật 3 trường trạng thái (Trạng thái đơn, Thanh toán, Giao hàng), xem địa chỉ/ghi chú/đơn vị vận chuyển, in vận đơn và nút **Xác nhận đóng gói**.
- **`CreateOrderModal.tsx`:** Tạo đơn thủ công (hỗ trợ auto-fill từ hội thoại Live Chat ở CRM), tự động lấy phí ship mặc định từ `/sales/shipping-config` và kiểm tra số lượng không vượt tồn khả dụng.

#### 8. CRM, Live Chat & Đánh giá (`CRM.tsx` — `/crm`)
- **Tab `Live Chat`:** Tự động **polling mỗi 3 giây** danh sách hội thoại (`/chat/sessions`) và tin nhắn (`/chat/messages/{session_id}`), đánh dấu đã đọc, tích hợp **5 mẫu trả lời nhanh đặc thù Nếp Tre** (tư vấn đóng gói 3 lớp, xử lý nhiệt an toàn thực phẩm, đơn sỉ VAT cho quán cà phê/homestay, quay video đồng kiểm đổi mới 100%).
- **Tab `Khách hàng`:** Tự động phân khúc khách trong `customerService.ts`: `VIP` (chi tiêu `≥ 5.000.000đ`), `Thân thiết` (`≥ 2` đơn), `Khách mới`, `Quản trị`; tự tính điểm tích lũy (`spent / 10.000`), lọc theo phân khúc và ghi chú.
- **Tab `Đánh giá`:** Gom toàn bộ đánh giá thực tế từ `/catalog/products/{id}/reviews` kèm huy hiệu xác thực đã mua hàng.
- **Tab `Phát sóng / Voucher`:** Quản lý nhanh và phát thông báo mã ưu đãi trực tiếp trong màn hình CRM.

#### 9. Báo cáo & Phân tích kinh doanh (`Analytics.tsx` — `/analytics`)
- **Tab `Báo cáo KQKD (P&L)`:** Doanh thu, giá vốn ước tính, lợi nhuận gộp, phí sàn, phí vận chuyển, chi phí marketing ước tính, lợi nhuận ròng và biên lợi nhuận (%).
- **Tab `Phí sàn TMĐT`:** Bảng so sánh tỷ lệ hoa hồng/phí thanh toán và tổng phí từng kênh (`Shopee 10.5%`, `TikTok Shop 6.5%`, `Lazada 10.5%`, `Website 2.5%`).
- **Tab `Tăng trưởng`:** Biểu đồ doanh thu theo tháng (`BarChart`/`AreaChart`), tỷ trọng phân khúc khách hàng (`PieChart`) và thống kê đơn hủy.

#### 10. Cài đặt & Quản trị hệ thống (`Settings.tsx` — `/settings`)
- **6 tab chuyên biệt:**
  1. **Phân quyền RBAC:** Xem/thêm nhóm quyền.
  2. **Nhật ký Audit:** Giao diện tra cứu lịch sử thao tác.
  3. **Vận chuyển & Phí ship *(Live API)*:** Chỉnh `default_shipping_fee` & `free_ship_threshold` đồng bộ ngay ra Storefront (`PUT /sales/shipping-config`) + khung kết nối GHN/GHTK/VTP/J&T.
  4. **Sàn TMĐT:** Khung cấu hình Shop ID / API Key cho Shopee, TikTok Shop, Lazada, Website.
  5. **Kho hàng *(Live API)*:** Xem và thêm kho mới trực tiếp vào bảng `inventory.warehouses`.
  6. **Hệ thống:** Bật/tắt Dark Mode, tự động sao lưu, tùy chọn thông báo và ngôn ngữ.

### Minh bạch trạng thái dữ liệu của Web Quản lý (Live DB vs Ước tính / LocalStorage)

> Bảng này đảm bảo tính **trung thực học thuật** khi bảo vệ đồ án — chỉ rõ phần nào đã nối CSDL thật, phần nào đang ở mức mô phỏng/lưu cục bộ:

| Chức năng Admin | Nguồn dữ liệu hiện tại | Ghi chú kỹ thuật |
|---|---|---|
| Sản phẩm, Đa ảnh, Biến thể, Danh mục, Thuộc tính | **PostgreSQL Live** | Đồng bộ hoàn toàn qua `/api/v1/catalog/*` |
| Đơn hàng, Hủy/Duyệt/Chuyển trạng thái, Xuất CSV | **PostgreSQL Live** | Đồng bộ hoàn toàn qua `/api/v1/sales/*` |
| Tồn kho, Kiểm kê, Phiếu nhập PO, Biến động kho | **PostgreSQL Live** | Đồng bộ hoàn toàn qua `/api/v1/inventory/*` |
| Voucher, Thông báo khuyến mãi, Bài viết Tiptap v3 | **PostgreSQL Live** | Đồng bộ hoàn toàn qua `/api/v1/marketing/*`, `/api/v1/articles/*` |
| Khách hàng, Đánh giá, Live Chat (polling 3s) | **PostgreSQL Live** | `/api/v1/auth/users`, `/catalog/.../reviews`, `/chat/*` |
| Phí vận chuyển mặc định & ngưỡng Freeship | **Backend File JSON Live** | `GET/PUT /sales/shipping-config` (nên chuyển sang `system.settings` khi deploy production lâu dài) |
| Báo cáo KQKD (COGS 40%, Marketing 4%, ship 25k/đơn) | **Doanh thu Live + Hệ số ước tính** | Doanh thu/đơn hủy/khách là thật; giá vốn & chi phí marketing đang dùng hệ số giả định |
| Cấu hình API ĐVVC/Sàn, Vai trò tùy biến (`Settings.tsx`) | **`localStorage` (mô phỏng)** | Đợi hoàn thiện xác thực OAuth thật với GHN/Shopee/TikTok |
| Tab `returns`/`logistics` COD & danh sách `auditLogs` UI | **Khung UI tĩnh / mảng trống** | Backend `system.audit_logs` đã ghi sự kiện `CREATE_ORDER`, cần nối API `GET /hr-system/audit-logs` vào tab Audit UI |

---

## Tầng dịch vụ giao tiếp API (Frontend Services Map)

| Phân hệ | File Service | Chức năng chính |
|---|---|---|
| **Storefront** | `frontend/src/services/api.ts` | Toàn bộ hàm gọi REST API (Auth, Catalog, Cart, Orders, Payments, Vouchers, Notifications, Articles, Companion Fund, Shipping Config, Chat) |
| **Admin** | `src/lib/services/apiClient.ts` | Wrapper `fetchApi`, JWT header, **cache GET 15s**, gộp request trùng, auto-invalidate khi mutation, auto-logout `401` |
| **Admin** | `src/lib/services/productService.ts` | CRUD sản phẩm, biến thể, upload ảnh đa file, tính `sold_this_month` từ đơn hàng |
| **Admin** | `src/lib/services/categoryService.ts` | CRUD danh mục cha–con và thuộc tính động |
| **Admin** | `src/lib/services/inventoryService.ts` | Tồn kho khả dụng, lọc SKU active, điều chỉnh tồn, kiểm kê `saveStocktake`, PO `completeStockImport` |
| **Admin** | `src/lib/services/orderService.ts` | Parse thông tin khách từ `note`, map trạng thái backend ↔ UI, cập nhật trạng thái & tạo đơn |
| **Admin** | `src/lib/services/marketingService.ts` | CRUD voucher, bật/tắt, gửi thông báo đẩy |
| **Admin** | `src/lib/services/articleService.ts` | CRUD bài viết làng nghề & upload ảnh bìa/nội dung |
| **Admin** | `src/lib/services/customerService.ts` | Gom thống kê đơn hàng theo `user_id`, phân khúc `VIP`/`Thân thiết`/`Khách mới` & điểm thưởng |
| **Admin** | `src/lib/services/settingsService.ts` | Kho hàng (live API), cấu hình phí ship (live API), vai trò RBAC (`localStorage`) |

---

## Danh mục màn hình chụp ảnh báo cáo

| STT | Màn hình | Tệp React nguồn | Vị trí chèn ảnh |
|---:|---|---|---|
| 1 | Storefront — Trang chủ | `frontend/src/pages/HomePage.tsx` | `[Chèn hình: Trang chủ Nếp Tre]` |
| 2 | Storefront — Danh mục & Bộ lọc | `frontend/src/pages/CatalogPage.tsx` | `[Chèn hình: Trang danh mục]` |
| 3 | Storefront — Chi tiết SP đa ảnh | `frontend/src/pages/ProductDetailPage.tsx` | `[Chèn hình: Chi tiết sản phẩm]` |
| 4 | Storefront — Câu chuyện làng nghề | `frontend/src/pages/ArticleDetailPage.tsx` | `[Chèn hình: Bài viết làng nghề]` |
| 5 | Storefront — Thanh toán 4 bước | `frontend/src/components/CheckoutModal.tsx` | `[Chèn hình: Checkout 4 bước & 3 checkbox]` |
| 6 | Storefront — Mã VietQR động | `frontend/src/components/PaymentSimModal.tsx` | `[Chèn hình: Thanh toán VietQR]` |
| 7 | Storefront — Chính sách & PDF Pháp lý | `frontend/src/pages/PolicyPage.tsx` | `[Chèn hình: Chính sách PDPL]` |
| 8 | Admin — Tổng quan Dashboard | `dashboard/Dashboard.tsx` | `[Chèn hình: Dashboard Admin]` |
| 9 | Admin — Sản phẩm đa ảnh & Biến thể | `products/Products.tsx` | `[Chèn hình: Quản lý sản phẩm]` |
| 10 | Admin — Danh mục & Thuộc tính động | `categories/CategoryManagement.tsx` | `[Chèn hình: Cây danh mục & thuộc tính]` |
| 11 | Admin — Mã giảm giá & Phát thông báo | `marketing/Vouchers.tsx` | `[Chèn hình: Quản lý Voucher]` |
| 12 | Admin — Trình soạn thảo Tiptap v3 | `articles/ArticleEditorPage.tsx` | `[Chèn hình: CMS soạn thảo bài viết]` |
| 13 | Admin — Tồn kho, Kiểm kê & PO | `inventory/Inventory.tsx` | `[Chèn hình: Quản lý kho]` |
| 14 | Admin — Đơn hàng & Thao tác hàng loạt | `orders/Orders.tsx` | `[Chèn hình: Quản lý đơn hàng]` |
| 15 | Admin — CRM & Live Chat | `crm/CRM.tsx` | `[Chèn hình: CRM & Live Chat]` |
| 16 | Admin — Báo cáo KQKD & Phí sàn | `analytics/Analytics.tsx` | `[Chèn hình: Analytics P&L]` |
| 17 | Admin — Cài đặt hệ thống | `settings/Settings.tsx` | `[Chèn hình: Settings 6 tab]` |

---

## Đặc tả đầy đủ API Endpoints & Ví dụ Request/Response

### Bảng tổng hợp toàn bộ FastAPI Routers (`/api/v1`)

| Prefix | Các Endpoint thực tế |
|---|---|
| `/auth` | `POST /register`, `POST /login`, `POST /refresh`, `POST /social-login`, `GET/PUT /me`, `GET/POST /addresses`, `PUT /addresses/{id}/default`, `DELETE /addresses/{id}`, `GET /users`, `POST /recovery-key`, `POST /forgot-password`, `POST /verify-otp`, `POST /reset-password` |
| `/catalog` | `GET/POST /attributes`, `DELETE /attributes/{id}`, `GET/POST /categories`, `GET/PUT/DELETE /categories/{id}`, `GET/POST /products`, `GET /products/{slug}`, `GET /products/{id}/variant-options`, `PUT/DELETE /products/{id}`, `PATCH /products/{id}/status`, `POST /products/{id}/variants`, `PATCH /variants/{id}/toggle`, `POST /media/upload`, `POST /products/{id}/images/upload`, `PATCH /products/{id}/images/{img_id}/primary`, `PATCH /products/{id}/images/reorder`, `DELETE /products/{id}/images/{img_id}`, `GET/POST /products/{id}/reviews` |
| `/inventory` | `GET/POST /warehouses`, `GET/POST /suppliers`, `GET /stock`, `GET/POST /stock-imports`, `PATCH /stock-imports/{id}/complete`, `GET/POST /movements` |
| `/sales` | `GET /cart`, `POST /cart/items`, `PUT/DELETE /cart/items/{sku}`, `GET/POST /orders`, `GET /orders/{id}`, `POST /orders/{id}/cancel`, `PATCH /orders/{id}/status`, `GET/POST /orders/{id}/payments`, `POST /payments/ipn-callback`, `POST /payments/sepay-webhook`, `GET /payments/vnpay-ipn` *(dự phòng, chưa dùng)*, `GET /payments/{id}`, `POST /payments/{id}/refund`, `POST /orders/{id}/shipments`, `GET /companion-fund`, `GET /companion-fund/my`, `GET/PUT /shipping-config` |
| `/articles` | `GET ""`, `GET /{slug_or_id}`, `POST ""`, `PUT /{id}`, `DELETE /{id}` |
| `/marketing` | `GET/POST /vouchers`, `POST /vouchers/{id}/send-notification`, `GET /vouchers/saved`, `POST /vouchers/{id}/save`, `GET /notifications`, `PATCH /notifications/{id}/read`, `PATCH /notifications/read-all`, `PATCH /vouchers/{id}/toggle`, `PUT/DELETE /vouchers/{id}`, `POST /vouchers/apply`, `POST /reviews`, `GET /products/{id}/reviews`, `POST /reviews/{id}/reply` |
| `/chat` | `POST /messages`, `GET /messages/{session_id}`, `GET /sessions`, `PUT /sessions/{session_id}/read`, `DELETE /cleanup` |
| `/omnichannel` | `GET/POST /channels`, `GET/POST /channels/{id}/products`, `POST /channels/{id}/sync-stock`, `GET /sync-logs`, `POST /webhooks/{source}` |
| `/hr-system` | `GET/POST /employees`, `POST /employees/{id}/check-in`, `POST /employees/{id}/check-out`, `GET /notifications`, `PATCH /notifications/{id}/read`, `GET /audit-logs`, `GET/POST /settings` |

### Ví dụ JSON Request/Response các Endpoint trọng tâm

#### 1. Tạo đơn hàng (`POST /api/v1/sales/orders`)
```json
// Request Headers: Authorization: Bearer <jwt>, Idempotency-Key: "ord-20261230-001"
{
  "items": [{ "sku": "NT-KHAY-01", "quantity": 2 }],
  "shipping_fee": 0,
  "voucher_code": "NEPTRE10",
  "note": "[Nguyễn Văn A - 0901234567 - a@gmail.com] 12 Nguyễn Trãi, TP.HCM. Ghi chú: Giao giờ hành chính"
}

// Response 201 Created
{
  "id": 42,
  "source": "web",
  "status": "pending_confirm",
  "total_amount": 324000,
  "items": [{ "sku": "NT-KHAY-01", "product_name": "Khay trà tre Thái Mỹ", "quantity": 2, "price_at_order": 180000 }]
}
```

#### 2. Webhook đối soát SePay (`POST /api/v1/sales/payments/sepay-webhook`)
```json
// Request Header: Authorization: Apikey <SEPAY_API_KEY>
{
  "id": 981234,
  "transferType": "in",
  "transferAmount": 324000,
  "content": "SEVQR DH42",
  "referenceCode": "FT26364123456"
}

// Response 200 OK
{ "status": "success", "message": "Đã tự động cập nhật đơn hàng #42 thành PAID!" }
```

#### 3. Tạo bài viết Câu chuyện làng nghề (`POST /api/v1/articles`)
```json
{
  "title": "Nghề đan lát Thái Mỹ qua góc nhìn người trẻ",
  "village": "Thái Mỹ · Củ Chi",
  "summary": "Hành trình gìn giữ từng sợi nan tre giữa nhịp sống hiện đại.",
  "content": "<p>Nội dung HTML được sinh từ trình soạn thảo <strong>Tiptap v3</strong>...</p>",
  "image_url": "/images/neptre/hero_lang_nghe.jpg",
  "author_name": "Ban biên tập Nếp Tre",
  "is_featured": true,
  "status": "published"
}
```

#### 4. Thống kê minh bạch Quỹ Đồng Hành 2% (`GET /api/v1/sales/companion-fund`)
```json
{
  "total_extracted_vnd": 148000,
  "total_transferred_vnd": 100000,
  "delivered_orders_count": 19,
  "updated_at": "2026-12-30T03:30:00.000000"
}
```

---

---

Tiếp theo: [Vận hành, Bảo mật, Kiểm thử & Phụ lục](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/van_hanh_bao_mat_kiem_thu_phu_luc.md)
