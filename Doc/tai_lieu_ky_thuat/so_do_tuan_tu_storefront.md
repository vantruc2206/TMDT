[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# BIỂU ĐỒ TUẦN TỰ — PHÂN HỆ STOREFRONT

## Biểu đồ Tuần tự (Sequence Diagrams — Storefront & Admin)

### Đăng nhập JWT & Quên mật khẩu OTP (hiệu lực 3 phút)

```mermaid
sequenceDiagram
    actor U as "Người dùng"
    participant FE as "Storefront / Admin"
    participant API as "Auth Router"
    participant DB as "PostgreSQL (iam)"
    participant SMTP as "Gmail SMTP"

    U->>FE: Nhập email & mật khẩu
    FE->>API: POST /api/v1/auth/login
    API->>DB: SELECT * FROM iam.users WHERE email=?
    API->>API: bcrypt.checkpw(password, hash)
    alt Hợp lệ
        API->>DB: INSERT iam.refresh_tokens (7 ngày)
        API-->>FE: 200 {access_token, refresh_token}
    else Sai thông tin
        API-->>FE: 401 Unauthorized
    end

    Note over U,SMTP: Luồng Quên mật khẩu OTP 3 phút
    U->>FE: Quên mật khẩu
    FE->>API: POST /auth/forgot-password
    API->>DB: Lưu recovery_code_hash = "exp|bcrypt(otp)"
    API->>SMTP: Gửi OTP 6 số
    FE->>API: POST /auth/verify-otp
    API->>DB: Xóa OTP (dùng 1 lần)
    API-->>FE: 200 {reset_token (5 phút)}
    FE->>API: POST /auth/reset-password
    API->>DB: Đổi password_hash & revoked=TRUE refresh_tokens cũ
```

### Tạo đơn hàng với `Idempotency-Key`, Pessimistic Lock & Outbox

```mermaid
sequenceDiagram
    actor C as "Khách hàng"
    participant FE as "CheckoutModal.tsx"
    participant API as "Sales Router"
    participant DB as "PostgreSQL"
    participant BG as "BackgroundTasks"

    C->>FE: Xác nhận đặt hàng
    FE->>API: POST /api/v1/sales/orders (Idempotency-Key)
    API->>DB: Kiểm tra idempotency_key đã tồn tại?
    alt Trùng key
        API-->>FE: Trả lại đơn cũ
    else Đơn mới
        loop Từng SKU trong đơn
            API->>DB: SELECT * FROM inventory.inventories WHERE sku=? FOR UPDATE
            API->>DB: UPDATE reserved_quantity += qty
        end
        API->>API: Tính giá gốc & voucher phía server
        API->>DB: INSERT orders, order_items, status_history, outbox_events
        API->>DB: COMMIT
        API->>BG: process_outbox_event_by_id(event_id)
        API-->>FE: 201 OrderDetailResponse
        BG->>DB: Ghi marketing.notifications & system.audit_logs
        BG->>DB: UPDATE outbox_events SET status='processed'
    end
```

### Thanh toán VietQR động & Đối soát SePay tự động

```mermaid
sequenceDiagram
    actor C as "Khách hàng"
    participant FE as "PaymentSimModal.tsx"
    participant API as "Sales Router"
    participant VQR as "VietQR.io"
    participant SP as "SePay.vn"
    participant DB as "PostgreSQL"

    FE->>API: POST /sales/orders/{id}/payments (vietqr)
    API->>VQR: Tạo QR URL (SEVQR DH{id})
    API->>DB: INSERT logistics.payments (pending)
    API-->>FE: 201 {qr_code_url}
    C->>SP: Quét QR & chuyển khoản
    SP->>API: POST /payments/sepay-webhook (ApiKey)
    API->>API: hmac.compare_digest() + khớp mã DH{id} & số tiền
    API->>DB: UPDATE payment=success, order=paid
    API->>DB: Trừ quantity & reserved_quantity, ghi stock_movements
    API-->>SP: 200 success
```

---

Tiếp theo: [Biểu đồ Tuần tự (Web Quản lý / Admin)](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/so_do_tuan_tu_admin.md)
