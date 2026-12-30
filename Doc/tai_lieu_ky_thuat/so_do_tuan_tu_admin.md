[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# BIỂU ĐỒ TUẦN TỰ — PHÂN HỆ WEB QUẢN LÝ (ADMIN)

### Admin — Cập nhật trạng thái đơn & Tự động xử lý kho

```mermaid
sequenceDiagram
    actor A as "Admin / Sales"
    participant UI as "Orders.tsx"
    participant API as "Sales Router"
    participant DB as "PostgreSQL"

    A->>UI: Đổi trạng thái đơn (hoặc xác nhận hàng loạt)
    UI->>API: PATCH /api/v1/sales/orders/{id}/status
    API->>API: Chặn role customer (403) & kiểm tra trạng thái kết thúc
    alt pending_confirm -> confirmed/paid/delivered
        API->>DB: Trừ quantity & reserved_quantity, ghi export_order
    else Hủy từ pending_confirm
        API->>DB: Giải phóng reserved_quantity, ghi release
    else Hủy từ confirmed/paid/shipping hoặc returned
        API->>DB: Hoàn quantity, ghi import_stock
    end
    API->>DB: UPDATE sales.orders + INSERT order_status_history
    API-->>UI: 200 OrderDetailResponse
```

### Admin — Live Chat tư vấn & Chốt đơn nhanh từ hội thoại

```mermaid
sequenceDiagram
    actor C as "Khách hàng"
    actor CS as "NV CSKH (Admin)"
    participant ChatUI as "CRM.tsx (Polling 3s)"
    participant Modal as "CreateOrderModal.tsx"
    participant API as "FastAPI (chat / sales)"
    participant DB as "PostgreSQL"

    C->>API: POST /api/v1/chat/messages (session_id)
    API->>DB: INSERT omnichannel.chat_messages
    loop Mỗi 3 giây
        ChatUI->>API: GET /api/v1/chat/sessions & /messages/{session_id}
        API->>DB: Đọc tin nhắn mới
        ChatUI->>API: PUT /api/v1/chat/sessions/{id}/read
    end
    CS->>ChatUI: Bấm trả lời nhanh / nhập phản hồi
    CS->>Modal: Bấm "Tạo đơn" (auto-fill thông tin khách)
    Modal->>API: POST /api/v1/sales/orders
    API-->>Modal: 201 Tạo đơn thành công
```

### Admin — Phát hành Voucher riêng tư & Bắn thông báo tới khách hàng

```mermaid
sequenceDiagram
    actor M as "Admin / Sales"
    participant UI as "Vouchers.tsx"
    participant API as "Marketing Router"
    participant DB as "PostgreSQL (marketing)"

    M->>UI: Tạo Voucher (visibility = private) & chọn nhóm KH
    UI->>API: POST /api/v1/marketing/vouchers
    API->>DB: INSERT marketing.vouchers
    API-->>UI: 201 VoucherItem
    UI->>API: POST /api/v1/marketing/vouchers/{id}/send-notification
    API->>DB: INSERT marketing.notifications (user_id / broadcast)
    API-->>UI: 200 {notifications_created}
    Note over UI,DB: Khách bấm Lưu mã trên chuông thông báo -> INSERT marketing.user_vouchers
```

### Admin — Hoàn tất Phiếu nhập kho (PO)

```mermaid
sequenceDiagram
    actor WS as "NV Kho"
    participant UI as "Inventory.tsx"
    participant API as "Inventory Router"
    participant DB as "PostgreSQL (inventory)"

    WS->>UI: Tạo phiếu nhập mới (draft)
    UI->>API: POST /api/v1/inventory/stock-imports
    API->>DB: INSERT stock_imports & stock_import_items
    WS->>UI: Bấm Hoàn tất nhập kho
    UI->>API: PATCH /api/v1/inventory/stock-imports/{id}/complete
    loop Từng dòng SKU
        API->>DB: UPDATE inventory.inventories SET quantity += qty
        API->>DB: INSERT inventory.stock_movements (import_stock)
    end
    API->>DB: UPDATE stock_imports SET status='completed'
    API-->>UI: 200 StockImportResponse
```

---

---

Tiếp theo: [Thiết kế Cơ sở dữ liệu](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/tai_lieu_ky_thuat/thiet_ke_co_so_du_lieu.md)
