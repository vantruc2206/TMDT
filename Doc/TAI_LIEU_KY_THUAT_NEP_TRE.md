# TÀI LIỆU KỸ THUẬT NẾP TRE (MỤC LỤC TỔNG)
## *Giữ nếp Việt trong từng sợi đan*

> **Lưu ý hiệu năng:** Tài liệu đã được tách theo từng phần trong thư mục `Doc/tai_lieu_ky_thuat/` (bản CSDL chuẩn hóa **46 bảng / 9 schemas / 13 ENUMs**) để **trình xem Preview mở tức thì** và dễ dán từng phần vào file Word báo cáo.

| Thuộc tính | Thông tin thực tế |
|---|---|
| **Tên thương hiệu** | Hộ kinh doanh Thủ công mỹ nghệ **Nếp Tre** (TP. Hồ Chí Minh) |
| **Lĩnh vực** | TMĐT sản phẩm mây tre đan thủ công làng nghề (Thái Mỹ – Củ Chi, Hòa Thành – Tây Ninh, Thủ Dầu Một – Bình Dương) |
| **Liên hệ** | Hotline/Zalo: `0396938628` · Email: `trucxauzai2@gmail.com` |
| **Cam kết cộng đồng** | **Quỹ Đồng Hành Nếp Tre** — trích **2%** giá trị sản phẩm mỗi đơn giao thành công (không tính phí ship) gửi tới Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh |
| **File SQL chuẩn** | [schema_v2_multischema.sql](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/schema_v2_multischema.sql) (9 schemas · 13 ENUMs · 46 bảng) |
| **Tổng quan CSDL** | [database.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/database.md) |
| **Hệ thống thiết kế** | [DESIGN.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/DESIGN.md) |
| **Triển khai Production** | Storefront: `https://tmdt-steel.vercel.app/` · Backend API: `https://tmdt-zkv9.onrender.com` · Docs: `/docs` |

---

## Danh sách các phần tài liệu (mở từng file để xem mượt không bị lag)

| Phần | Tệp tài liệu | Nội dung chính |
|---|---|---|
| **Phân tích & Use Case** | [phan_tich_va_use_case.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/phan_tich_va_use_case.md) | Tác nhân, phân rã chức năng, MoSCoW, NFRs, kiến trúc tổng thể, Use Case & 6 kịch bản (3 sơ đồ) |
| **Sơ đồ Hoạt động (UML)** | [so_do_hoat_dong_uc.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_hoat_dong_uc.md) | **7 sơ đồ Swimlane SVG chuẩn UML** cho đủ **UC-01A, UC-01B, UC-02, UC-03, UC-04, UC-05, UC-06** (mở tức thì, kéo thả thẳng vào Word) |
| **Máy trạng thái & Lớp** | [so_do_hoat_dong_va_lop.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_hoat_dong_va_lop.md) | Máy trạng thái đơn hàng & Class Diagram (2 sơ đồ) |
| **Tuần tự (Storefront)** | [so_do_tuan_tu_storefront.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_tuan_tu_storefront.md) | 3 Sequence Diagrams Storefront: Đăng nhập/OTP, Đặt hàng `FOR UPDATE`, VietQR/SePay |
| **Tuần tự (Admin)** | [so_do_tuan_tu_admin.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_tuan_tu_admin.md) | 4 Sequence Diagrams Admin: Cập nhật đơn/kho, Live Chat → tạo đơn, Voucher broadcast, Phiếu nhập PO |
| **Cơ sở dữ liệu (Chính)** | [thiet_ke_co_so_du_lieu.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/thiet_ke_co_so_du_lieu.md) | Conceptual ERD, chuẩn hóa 1NF → 2NF → 3NF, bảng M:N, tổng hợp 9 schemas & 13 ENUMs |
| **ERD Vật lý (Nhóm 1)** | [so_do_erd_ban_hang_va_kho.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_erd_ban_hang_va_kho.md) | 3 sơ đồ ERD vật lý: `iam`, `catalog`, `inventory` |
| **ERD Vật lý (Nhóm 2)** | [so_do_erd_don_hang_marketing_he_thong.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_erd_don_hang_marketing_he_thong.md) | 3 sơ đồ ERD vật lý: `sales`/`logistics`, `marketing`, `omnichannel`/`hr`/`system` |
| **Từ điển dữ liệu** | [tu_dien_du_lieu_46_bang.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/tu_dien_du_lieu_46_bang.md) | Từ điển dữ liệu **đầy đủ 46/46 bảng** kèm mô tả bảng & từng cột (0 Mermaid → mở cực nhanh) |
| **Web Quản lý & API** | [hien_thuc_va_web_quan_ly.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/hien_thuc_va_web_quan_ly.md) | UI Sitemap, Design System, **chi tiết toàn bộ 10 phân hệ Web Quản lý (Admin Panel)**, ma trận RBAC, minh bạch Live DB vs ước tính/`localStorage`, tầng Services, 17 vị trí chèn ảnh, API Endpoints & JSON mẫu |
| **Vận hành, Bảo mật & Kiểm thử** | [van_hanh_bao_mat_kiem_thu_phu_luc.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/van_hanh_bao_mat_kiem_thu_phu_luc.md) | Quy trình vận hành thực tế (COD/VietQR/SePay, đóng gói 3 lớp, Quỹ 2%), 7 lớp bảo mật & tuân thủ pháp lý, **24 Test Cases**, tối ưu SEO/Hiệu năng, thông tin triển khai & biến môi trường |

---

## Quy ước thuật ngữ & viết tắt

| Thuật ngữ / Viết tắt | Ý nghĩa trong hệ thống Nếp Tre |
|---|---|
| **Storefront** | Giao diện website bán hàng dành cho khách hàng (`frontend/`), React 18.2 + Vite 5 + Tailwind CSS 3.4 |
| **Admin Panel / Web Quản lý** | Giao diện quản trị đa kênh dành cho nội bộ (`Multi-channel Sales Management Web/`), React 18.3 + Vite 6 + Tailwind CSS 4 + Radix UI + Recharts + Tiptap v3 |
| **Modular Monolith** | Backend FastAPI triển khai 1 service duy nhất nhưng tách rời thành 8 module domain độc lập |
| **Multi-Schema** | Tổ chức PostgreSQL thành 9 schemas riêng biệt (`iam`, `catalog`, `inventory`, `sales`, `logistics`, `omnichannel`, `marketing`, `hr`, `system`) |
| **SKU** | Mã định danh biến thể sản phẩm duy nhất (`Stock Keeping Unit`) |
| **Idempotency-Key** | Khóa chống tạo trùng khi client gửi lặp request thêm giỏ hoặc đặt hàng |
| **Pessimistic Lock** | Khóa bi quan dòng tồn kho (`SELECT ... FOR UPDATE`) ngăn bán âm kho |
| **Outbox Pattern** | Ghi nhận sự kiện vào `sales.outbox_events` cùng transaction với đơn hàng rồi xử lý bất đồng bộ |
| **VietQR / SePay** | Chuẩn mã QR chuyển khoản NAPAS 247 kết hợp webhook/polling đối soát biến động số dư |
| **PDPL / BVDLCN** | Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định hướng dẫn số 356/2025/NĐ-CP |
