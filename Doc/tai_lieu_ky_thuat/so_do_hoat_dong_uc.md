[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# SƠ ĐỒ HOẠT ĐỘNG (UML ACTIVITY DIAGRAMS) — ĐỦ UC-01 ĐẾN UC-06

> Toàn bộ sơ đồ được vẽ theo **chuẩn UML có Swimlanes** (làn phân trách nhiệm), nút Bắt đầu (`●`), nút Kết thúc (`◉`), hộp Action đánh số thứ tự, hình thoi Gộp nhánh (`◇`), hình lục giác Quyết định kèm điều kiện (`Có` / `Không`), và đường vòng lặp quay lại bước nhập.  
> Tất cả là tệp **vector SVG** trong `Doc/tai_lieu_ky_thuat/diagrams/` — **mở Preview tức thì** và **kéo thả trực tiếp vào Microsoft Word** sắc nét không bị vỡ hình.

### Quy ước ký hiệu trong sơ đồ
- **Nút đen đặc (`●`)**: Điểm bắt đầu quy trình (Initial Node).
- **Nút tròn viền kép (`◉`)**: Điểm kết thúc quy trình (Activity Final Node).
- **Hình chữ nhật bo góc xanh dương**: Hành động chính (Action) đánh số theo trình tự.
- **Hình chữ nhật bo góc đỏ nhạt**: Xử lý lỗi / chặn quyền / từ chối xung đột (`400` / `401` / `403` / `409` / `429`).
- **Hình lục giác xanh nhạt**: Điểm rẽ nhánh điều kiện (Decision Node).
- **Hình thoi xanh dương**: Điểm gộp nhánh (Merge Node).

---

## Activity Diagram (UC-01A) — Đăng ký tài khoản

![Activity Diagram UC-01A — Đăng ký tài khoản Nếp Tre](diagrams/activity_uc01a_dang_ky.svg)

---

## Activity Diagram (UC-01B) — Đăng nhập JWT & Khôi phục mật khẩu OTP (`dev_fallback`)

> Ở bản demo chưa cấu hình SMTP/SMS thương mại nên bước gửi OTP đang chạy nhánh `dev_fallback` (trả `dev_otp` kiểm thử). Luồng Bcrypt, hạn 3 phút, dùng 1 lần, rate limit và thu hồi Refresh Token cũ đều hoạt động thật.

![Activity Diagram UC-01B — Đăng nhập JWT & Khôi phục mật khẩu OTP](diagrams/activity_uc01b_dang_nhap_otp.svg)

---

## Activity Diagram (UC-02) — Đặt hàng 4 bước, Giữ kho & Thanh toán VietQR / SePay

> Phản ánh đúng luồng code hiện tại: **COD** & **VietQR động (NAPAS 247 + SePay)**, 2 checkbox bắt buộc theo PDPL, `Idempotency-Key`, sắp xếp SKU trước `FOR UPDATE` tránh deadlock, snapshot `subtotal`/`discount_amount`/`shipping_fee` và khóa dòng `Order` khi SePay xác nhận.

![Activity Diagram UC-02 — Đặt hàng 4 bước, Giữ kho & Thanh toán VietQR / SePay](diagrams/activity_uc02_dat_hang_vietqr.svg)

---

## Activity Diagram (UC-03) — Quản lý Kho, Kiểm kê & Hoàn tất Phiếu nhập (PO)

![Activity Diagram UC-03 — Quản lý Kho, Kiểm kê & Hoàn tất Phiếu nhập PO](diagrams/activity_uc03_quan_ly_kho.svg)

---

## Activity Diagram (UC-04) — Quản lý Sản phẩm đa ảnh & Biến thể động

![Activity Diagram UC-04 — Quản lý Sản phẩm đa ảnh & Biến thể động](diagrams/activity_uc04_quan_ly_san_pham.svg)

---

## Activity Diagram (UC-05) — Xử lý Đơn hàng & Tạo đơn từ Live Chat

![Activity Diagram UC-05 — Xử lý Đơn hàng & Tạo đơn từ Live Chat](diagrams/activity_uc05_xu_ly_don_va_chat.svg)

---

## Activity Diagram (UC-06) — Biên tập Bài viết Tiptap v3 & Phát sóng Voucher

![Activity Diagram UC-06 — Biên tập Bài viết Tiptap v3 & Phát sóng Voucher](diagrams/activity_uc06_cms_va_voucher.svg)

---

Tiếp theo: [Máy trạng thái đơn hàng & Class Diagram](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_hoat_dong_va_lop.md)
