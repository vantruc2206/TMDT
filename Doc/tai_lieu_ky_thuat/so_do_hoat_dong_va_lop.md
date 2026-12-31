[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# BIỂU ĐỒ HOẠT ĐỘNG, MÁY TRẠNG THÁI & LỚP

## Biểu đồ Hoạt động & Máy trạng thái đơn hàng

### Bộ 7 sơ đồ Activity Diagram chuẩn UML Swimlanes (đủ UC-01 đến UC-06)

> Đã vẽ lại toàn bộ theo đúng chuẩn UML có **Swimlanes**, nút bắt đầu/kết thúc, decision hexagon, merge diamond và vòng lặp lỗi — xem trọn bộ tại: [so_do_hoat_dong_uc.md](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_hoat_dong_uc.md)
> *(UC-01A Đăng ký · UC-01B Đăng nhập/OTP · UC-02 Đặt hàng & VietQR/SePay · UC-03 Kho & PO · UC-04 Sản phẩm đa ảnh · UC-05 Xử lý đơn & Live Chat · UC-06 CMS Tiptap v3 & Voucher)*

### Máy trạng thái Đơn hàng & Hệ quả tồn kho thực tế (`sales/router.py`)

```mermaid
stateDiagram-v2
    [*] --> pending_confirm : Khách đặt hàng (+reserved_quantity)
    pending_confirm --> confirmed : Admin duyệt (-quantity, -reserved)
    pending_confirm --> paid : SePay (VietQR) xác nhận (-quantity, -reserved)
    pending_confirm --> cancelled_by_user : Khách/Admin hủy (release reserved)
    pending_confirm --> payment_failed : Thanh toán lỗi (release reserved)
    confirmed --> packed : Đóng gói 3 lớp
    paid --> packed : Đóng gói 3 lớp
    packed --> shipping : Bàn giao ĐVVC
    shipping --> delivered : Giao thành công (tính Quỹ 2%)
    confirmed --> cancelled_by_user : Hủy sau duyệt (+quantity hoàn kho)
    paid --> cancelled_by_user : Hủy sau TT (+quantity hoàn kho)
    shipping --> returned : Chuyển hoàn (+quantity RETURN_{id})
    delivered --> returned : Đổi trả (+quantity RETURN_{id})
    cancelled_by_user --> [*]
    returned --> [*]
    payment_failed --> [*]
```

> **Quy tắc bảo vệ trạng thái trong code (`ALLOWED_ORDER_TRANSITIONS`):** Backend kiểm tra **whitelist bước chuyển hợp lệ** kèm khóa dòng `Order` (`with_for_update()`) và trả **`409 Conflict`** nếu vi phạm — chặn hoàn toàn việc chuyển ngược (ví dụ `confirmed → pending_confirm`) hoặc race condition giữa Admin duyệt và SePay webhook gây trừ kho hai lần. Hủy từ `packed`/`confirmed`/`paid`/`shipping` đều tự hoàn lại `quantity`.

---

## Biểu đồ Lớp & Phân tầng Module Backend

```mermaid
classDiagram
    class User {
        +BigInt id
        +String email
        +String phone
        -String password_hash
        +String full_name
        +UserRole role
        +Boolean is_active
        +String recovery_code_hash
    }
    class Address {
        +BigInt id
        +BigInt user_id
        +String receiver_name
        +String phone
        +String province
        +String ward
        +String detail
        +Boolean is_default
    }
    class RefreshToken {
        +BigInt id
        +BigInt user_id
        +String token
        +DateTime expires_at
        +Boolean revoked
    }
    class Category {
        +BigInt id
        +String name
        +String slug
        +BigInt parent_id
        +Boolean is_active
    }
    class Product {
        +BigInt id
        +BigInt category_id
        +String name
        +String slug
        +Numeric base_price
        +ProductStatus status
        +JSON attribute_options
        +Numeric avg_rating
        +Int review_count
    }
    class ProductVariant {
        +BigInt id
        +BigInt product_id
        +String sku
        +JSON attributes
        +Numeric price
        +Boolean is_active
    }
    class ProductImage {
        +BigInt id
        +BigInt product_id
        +String image_url
        +Int sort_order
        +Boolean is_primary
    }
    class Inventory {
        +BigInt id
        +BigInt warehouse_id
        +String sku
        +Int quantity
        +Int reserved_quantity
        +Int version
    }
    class Order {
        +BigInt id
        +BigInt user_id
        +String source
        +OrderStatus status
        +Numeric total_amount
        +String idempotency_key
        +String note
    }
    class OrderItem {
        +BigInt id
        +BigInt order_id
        +String sku
        +String product_name
        +Int quantity
        +Numeric price_at_order
    }
    class Payment {
        +BigInt id
        +BigInt order_id
        +String provider
        +String transaction_id
        +Numeric amount
        +PaymentStatus status
    }
    class Voucher {
        +BigInt id
        +String code
        +DiscountType discount_type
        +Numeric discount_value
        +Numeric max_discount_amount
        +String visibility
    }
    class Article {
        +BigInt id
        +String title
        +String slug
        +String village
        +String summary
        +Text content
        +Int views
        +Boolean is_featured
        +String status
    }
    class ChatMessage {
        +BigInt id
        +String session_id
        +BigInt user_id
        +String sender_type
        +Text message
        +Boolean is_read
    }

    User "1" --> "*" Address : sở hữu
    User "1" --> "*" RefreshToken : phiên
    User "1" --> "*" Order : đặt hàng
    User "1" --> "*" ChatMessage : nhắn tin
    Category "1" --> "*" Product : phân loại
    Product "1" --> "*" ProductVariant : biến thể
    Product "1" --> "*" ProductImage : đa ảnh
    ProductVariant "1" --> "*" Inventory : tồn kho
    Order "1" --> "*" OrderItem : gồm
    Order "1" --> "*" Payment : thanh toán
    Order "*" --> "*" Voucher : order_vouchers
```

---

---

Tiếp theo: [Biểu đồ Tuần tự (Storefront)](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_tuan_tu_storefront.md)
