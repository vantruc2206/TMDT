[← Quay lại Mục lục tổng](file:///c:/bài%20tập/dự%20án%20cá%20nhân/du_an_TMDT/Doc/TAI_LIEU_KY_THUAT_NEP_TRE.md)

# TỪ ĐIỂN DỮ LIỆU ĐẦY ĐỦ 53/53 BẢNG

### Từ điển dữ liệu ĐẦY ĐỦ toàn bộ 53 bảng (trích xuất trực tiếp từ Live Supabase PostgreSQL 17)

#### Schema `iam` — Định danh, Người dùng & Phân quyền RBAC (5 bảng)

**Bảng `iam.addresses`** (10 cột)
> Sổ địa chỉ giao hàng của khách hàng (một người dùng có thể lưu nhiều địa chỉ và đặt một địa chỉ mặc định khi thanh toán).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NOT NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `receiver_name` | `VARCHAR(255)` | NOT NULL | — | Tên người nhận hàng |
| `phone` | `VARCHAR(20)` | NOT NULL | — | Số điện thoại liên hệ |
| `province` | `VARCHAR(100)` | NOT NULL | — | Tỉnh / Thành phố |
| `district` | `VARCHAR(100)` | NOT NULL | — | Quận / Huyện |
| `ward` | `VARCHAR(100)` | NOT NULL | — | Phường / Xã |
| `detail` | `VARCHAR(500)` | NOT NULL | — | Số nhà, tên đường chi tiết |
| `is_default` | `boolean` | NOT NULL | `false` | Đánh dấu bản ghi mặc định |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `iam.permissions`** (3 cột)
> Danh mục mã quyền chi tiết của hệ thống (ví dụ: `product.edit`, `order.process`, `article.manage`).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (code)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `code` | `VARCHAR(100)` | NOT NULL | — | Mã định danh nghiệp vụ |
| `description` | `VARCHAR(255)` | NULL | — | Mô tả chi tiết |

**Bảng `iam.refresh_tokens`** (6 cột)
> Quản lý Refresh Token (hạn 7 ngày) để làm mới phiên đăng nhập JWT và thu hồi phiên cũ khi người dùng đổi mật khẩu.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (token)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NOT NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `token` | `VARCHAR(500)` | NOT NULL | — | Chuỗi Refresh Token duy nhất |
| `expires_at` | `timestamp with time zone` | NOT NULL | — | Thời điểm hết hạn hiệu lực |
| `revoked` | `boolean` | NOT NULL | `false` | Trạng thái đã bị thu hồi hay chưa |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `iam.role_permissions`** (2 cột)
> Bảng trung gian M:N gán các mã quyền (`iam.permissions`) tương ứng cho từng vai trò (`iam.user_role`).
- *Ràng buộc:* `PRIMARY KEY (role, permission_id)`
- *Khóa ngoại:* `FOREIGN KEY (permission_id) REFERENCES iam.permissions(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `role` | `iam.user_role` | NOT NULL | — | Vai trò phân quyền (`iam.user_role`) |
| `permission_id` | `bigint` | NOT NULL | — | Mã quyền liên kết (`iam.permissions.id`) |

**Bảng `iam.users`** (11 cột)
> Lưu tài khoản người dùng toàn hệ thống (khách hàng và nhân viên nội bộ), thông tin đăng nhập Bcrypt, vai trò RBAC và khóa/OTP khôi phục mật khẩu.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (email) · UNIQUE (phone)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `email` | `VARCHAR(255)` | NOT NULL | — | Địa chỉ email |
| `phone` | `VARCHAR(20)` | NULL | — | Số điện thoại liên hệ |
| `password_hash` | `VARCHAR(255)` | NOT NULL | — | Chuỗi băm mật khẩu (Bcrypt + salt) |
| `full_name` | `VARCHAR(255)` | NOT NULL | — | Họ và tên đầy đủ |
| `role` | `iam.user_role` | NOT NULL | `'customer'::iam.user_role` | Vai trò phân quyền (`iam.user_role`) |
| `is_active` | `boolean` | NOT NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `avatar_url` | `VARCHAR(500)` | NULL | — | Đường dẫn URL ảnh đại diện |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `updated_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm cập nhật gần nhất |
| `recovery_code_hash` | `VARCHAR(255)` | NULL | — | Mã băm OTP / khóa khôi phục mật khẩu (dùng 1 lần) |

#### Schema `catalog` — Danh mục, Thuộc tính động, Sản phẩm & Đánh giá (9 bảng)

**Bảng `catalog.attributes`** (5 cột)
> Định nghĩa các thuộc tính động dùng chung (ví dụ: Kích thước, Chất liệu, Làng nghề xuất xứ, Màu sắc).
- *Ràng buộc:* `PRIMARY KEY (id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(100)` | NOT NULL | — | Tên hiển thị |
| `code` | `VARCHAR(100)` | NOT NULL | — | Mã định danh nghiệp vụ |
| `data_type` | `VARCHAR(50)` | NOT NULL | — | Kiểu dữ liệu của thuộc tính (`string`, `number`, `select`...) |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `catalog.categories`** (6 cột)
> Lưu danh mục sản phẩm dạng cây cha–con (Đồ gia dụng bàn ăn & bếp, Đèn & trang trí, Quà tặng xanh, Phụ kiện thủ công).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (slug)`
- *Khóa ngoại:* `FOREIGN KEY (parent_id) REFERENCES catalog.categories(id) ON DELETE SET NULL`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(255)` | NOT NULL | — | Tên hiển thị |
| `slug` | `VARCHAR(255)` | NOT NULL | — | Đường dẫn thân thiện SEO (duy nhất) |
| `parent_id` | `bigint` | NULL | — | Mã danh mục cha (NULL nếu là danh mục gốc) |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `is_active` | `boolean` | NOT NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |

**Bảng `catalog.category_attributes`** (4 cột)
> Bảng trung gian M:N xác định mỗi danh mục sẽ hiển thị những thuộc tính động nào trong form tạo/sửa sản phẩm.
- *Ràng buộc:* `PRIMARY KEY (category_id, attribute_id)`
- *Khóa ngoại:* `FOREIGN KEY (attribute_id) REFERENCES catalog.attributes(id) ON DELETE CASCADE ; FOREIGN KEY (category_id) REFERENCES catalog.categories(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `category_id` | `bigint` | NOT NULL | — | Mã danh mục liên kết (`catalog.categories.id`) |
| `attribute_id` | `bigint` | NOT NULL | — | Mã thuộc tính động liên kết (`catalog.attributes.id`) |
| `is_required` | `boolean` | NOT NULL | — | Thuộc tính bắt buộc nhập hay không |
| `sort_order` | `integer` | NOT NULL | — | Thứ tự sắp xếp hiển thị |

**Bảng `catalog.inventory`** (7 cột)
> Bảng tồn kho legacy trong schema `catalog` (API hiện hành sử dụng bảng `inventory.inventories`).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (sku, warehouse_id) | CHECK ((quantity >= 0)) · CHECK ((reserved_quantity >= 0))`
- *Khóa ngoại:* `FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku) ON DELETE CASCADE ; FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `warehouse_id` | `bigint` | NOT NULL | — | Mã kho hàng liên kết |
| `quantity` | `integer` | NOT NULL | `0` | Số lượng sản phẩm |
| `reserved_quantity` | `integer` | NOT NULL | `0` | Số lượng đang tạm giữ chỗ cho đơn chờ xác nhận |
| `version` | `integer` | NOT NULL | `0` | Số phiên bản kiểm soát đồng thời |
| `updated_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm cập nhật gần nhất |

**Bảng `catalog.product_images`** (5 cột)
> Lưu nhiều hình ảnh cho mỗi sản phẩm (thứ tự hiển thị và cờ đánh dấu ảnh đại diện `is_primary`).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `product_id` | `bigint` | NOT NULL | — | Mã sản phẩm liên kết (`catalog.products.id`) |
| `image_url` | `VARCHAR(500)` | NOT NULL | — | Đường dẫn URL hình ảnh |
| `sort_order` | `integer` | NOT NULL | `0` | Thứ tự sắp xếp hiển thị |
| `is_primary` | `boolean` | NULL | `false` | Đánh dấu ảnh đại diện chính của sản phẩm |

**Bảng `catalog.product_reviews`** (11 cột)
> Đánh giá nhanh sản phẩm hiển thị trực tiếp trên trang chi tiết sản phẩm (PDP), hỗ trợ xác thực mua hàng.
- *Ràng buộc:* `PRIMARY KEY (id) | CHECK (((rating >= 1) AND (rating <= 5)))`
- *Khóa ngoại:* `FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE ; FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE SET NULL`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `product_id` | `bigint` | NOT NULL | — | Mã sản phẩm liên kết (`catalog.products.id`) |
| `user_id` | `bigint` | NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `author_name` | `VARCHAR(255)` | NOT NULL | — | Tên tác giả hiển thị |
| `rating` | `integer` | NOT NULL | — | Số sao đánh giá (từ 1 đến 5) |
| `title` | `VARCHAR(255)` | NULL | — | Tiêu đề hiển thị |
| `content` | `text` | NOT NULL | — | Nội dung chi tiết |
| `is_verified_purchase` | `boolean` | NOT NULL | `false` | Xác nhận khách đã mua hàng thật trước khi đánh giá |
| `helpful_count` | `integer` | NOT NULL | `0` | Số lượt khách bấm hữu ích |
| `is_approved` | `boolean` | NOT NULL | `true` | Đánh dấu đánh giá đã được duyệt hiển thị |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `catalog.product_variants`** (8 cột)
> Các biến thể bán hàng thực tế của sản phẩm theo mã `sku` duy nhất, thuộc tính JSON và mức giá riêng.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (sku) | CHECK ((price >= (0)::numeric))`
- *Khóa ngoại:* `FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `product_id` | `bigint` | NOT NULL | — | Mã sản phẩm liên kết (`catalog.products.id`) |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `attributes` | `jsonb` | NOT NULL | `'{}'` | Cặp khóa–giá trị thuộc tính riêng của biến thể (JSONB) |
| `price` | `NUMERIC(14,2)` | NOT NULL | — | Đơn giá bán (VNĐ) |
| `image_url` | `VARCHAR(500)` | NULL | — | Đường dẫn URL hình ảnh |
| `is_active` | `boolean` | NOT NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `catalog.products`** (14 cột)
> Thông tin chính của sản phẩm Nếp Tre (tên, slug SEO, mô tả, giá cơ sở, điểm đánh giá tổng hợp và vector tìm kiếm tiếng Việt).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (slug) | CHECK ((base_price >= (0)::numeric))`
- *Khóa ngoại:* `FOREIGN KEY (category_id) REFERENCES catalog.categories(id) ON DELETE SET NULL`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(500)` | NOT NULL | — | Tên hiển thị |
| `slug` | `VARCHAR(500)` | NOT NULL | — | Đường dẫn thân thiện SEO (duy nhất) |
| `description` | `text` | NULL | — | Mô tả chi tiết |
| `category_id` | `bigint` | NULL | — | Mã danh mục liên kết (`catalog.categories.id`) |
| `base_price` | `NUMERIC(14,2)` | NOT NULL | — | Giá cơ sở hiển thị của sản phẩm (VNĐ) |
| `status` | `catalog.product_status` | NOT NULL | `'draft'::catalog.product_status` | Trạng thái hiện tại của bản ghi |
| `avg_rating` | `NUMERIC(3,2)` | NOT NULL | `0` | Điểm đánh giá trung bình (1.00–5.00) |
| `review_count` | `integer` | NOT NULL | `0` | Tổng số đánh giá hợp lệ |
| `search_vector` | `tsvector` | NULL | — | Vector tìm kiếm toàn văn tiếng Việt (GIN Index) |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `updated_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm cập nhật gần nhất |
| `is_active` | `boolean` | NOT NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `attribute_options` | `jsonb` | NOT NULL | `'{}'` | Tập lựa chọn biến thể khả dụng của sản phẩm (JSONB) |

**Bảng `catalog.warehouses`** (5 cột)
> Bảng kho legacy trong schema `catalog` (được giữ lại để tương thích khóa ngoại với `hr.employees` và `inventory_mgmt.*`).
- *Ràng buộc:* `PRIMARY KEY (id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(255)` | NOT NULL | — | Tên hiển thị |
| `address` | `VARCHAR(500)` | NULL | — | Địa chỉ chi tiết |
| `is_active` | `boolean` | NOT NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

#### Schema `inventory` — Kho hàng, Nhà cung cấp & Nhập kho (Active API — 6 bảng)

**Bảng `inventory.inventories`** (7 cột)
> Số lượng tồn kho thực tế và số lượng đang giữ chỗ (`reserved_quantity`) theo từng cặp Kho–SKU; khả dụng = `quantity - reserved_quantity`.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `warehouse_id` | `bigint` | NULL | — | Mã kho hàng liên kết |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `quantity` | `integer` | NULL | `0` | Số lượng sản phẩm |
| `reserved_quantity` | `integer` | NULL | `0` | Số lượng đang tạm giữ chỗ cho đơn chờ xác nhận |
| `version` | `integer` | NULL | `1` | Số phiên bản kiểm soát đồng thời |
| `updated_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm cập nhật gần nhất |

**Bảng `inventory.stock_import_items`** (5 cột)
> Chi tiết từng dòng SKU, số lượng và đơn giá nhập bên trong một phiếu nhập kho.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (import_id) REFERENCES inventory.stock_imports(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `import_id` | `bigint` | NOT NULL | — | Mã phiếu nhập kho liên kết (`inventory.stock_imports.id`) |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `quantity` | `integer` | NOT NULL | — | Số lượng sản phẩm |
| `unit_cost` | `NUMERIC(15,2)` | NOT NULL | — | Đơn giá nhập kho (VNĐ) |

**Bảng `inventory.stock_imports`** (9 cột)
> Phiếu nhập kho (PO) ghi nhận hàng về từ nhà cung cấp/làng nghề theo trạng thái (`draft` → `completed`).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (code)`
- *Khóa ngoại:* `FOREIGN KEY (supplier_id) REFERENCES inventory.suppliers(id) ON DELETE SET NULL ; FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `code` | `VARCHAR(50)` | NOT NULL | — | Mã định danh nghiệp vụ |
| `supplier_id` | `bigint` | NULL | — | Mã nhà cung cấp / xưởng làng nghề |
| `warehouse_id` | `bigint` | NULL | — | Mã kho hàng liên kết |
| `status` | `VARCHAR(50)` | NULL | `'draft'` | Trạng thái hiện tại của bản ghi |
| `total_amount` | `NUMERIC(15,2)` | NULL | `0.00` | Tổng giá trị tiền (VNĐ) |
| `created_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm tạo bản ghi |
| `completed_at` | `timestamp with time zone` | NULL | — | Thời điểm hoàn tất phiếu nhập |
| `updated_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm cập nhật gần nhất |

**Bảng `inventory.stock_movements`** (7 cột)
> Sổ cái bất biến ghi lại mọi biến động nhập, xuất, giữ chỗ, nhả chỗ, kiểm kê và hoàn trả tồn kho.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (warehouse_id) REFERENCES inventory.warehouses(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `warehouse_id` | `bigint` | NULL | — | Mã kho hàng liên kết |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `movement_type` | `VARCHAR(50)` | NOT NULL | — | Loại biến động tồn kho (nhập, xuất, giữ, nhả, điều chỉnh) |
| `quantity_change` | `integer` | NOT NULL | — | Mức thay đổi tồn kho (dương = nhập, âm = xuất) |
| `reference_id` | `VARCHAR(100)` | NULL | — | Mã chứng từ / đơn hàng tham chiếu |
| `created_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `inventory.suppliers`** (10 cột)
> Danh sách nhà cung cấp / xưởng làng nghề đối tác (Thái Mỹ, Hòa Thành, Thủ Dầu Một...).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (code)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(255)` | NOT NULL | — | Tên hiển thị |
| `code` | `VARCHAR(50)` | NOT NULL | — | Mã định danh nghiệp vụ |
| `contact_name` | `VARCHAR(100)` | NULL | — | Tên người liên hệ phía nhà cung cấp |
| `phone` | `VARCHAR(20)` | NULL | — | Số điện thoại liên hệ |
| `email` | `VARCHAR(100)` | NULL | — | Địa chỉ email |
| `address` | `text` | NULL | — | Địa chỉ chi tiết |
| `is_active` | `boolean` | NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `created_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm tạo bản ghi |
| `updated_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm cập nhật gần nhất |

**Bảng `inventory.warehouses`** (7 cột)
> Danh sách kho hàng đang vận hành chính của API `/api/v1/inventory` và trang Cài đặt Kho trên Admin.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (code)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(255)` | NOT NULL | — | Tên hiển thị |
| `code` | `VARCHAR(50)` | NOT NULL | — | Mã định danh nghiệp vụ |
| `address` | `text` | NULL | — | Địa chỉ chi tiết |
| `is_active` | `boolean` | NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `created_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm tạo bản ghi |
| `updated_at` | `timestamp with time zone` | NULL | `now()` | Thời điểm cập nhật gần nhất |

#### Schema `inventory_mgmt` — Nhập/Xuất kho mở rộng v2 (6 bảng)

**Bảng `inventory_mgmt.stock_export_items`** (4 cột)
> Chi tiết SKU và số lượng xuất trong một phiếu xuất kho nội bộ.
- *Ràng buộc:* `PRIMARY KEY (id) | CHECK ((quantity > 0))`
- *Khóa ngoại:* `FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku) ; FOREIGN KEY (stock_export_id) REFERENCES inventory_mgmt.stock_exports(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `stock_export_id` | `bigint` | NOT NULL | — | Mã phiếu xuất kho liên kết (`inventory_mgmt.stock_exports.id`) |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `quantity` | `integer` | NOT NULL | — | Số lượng sản phẩm |

**Bảng `inventory_mgmt.stock_exports`** (6 cột)
> Phiếu xuất kho nội bộ (hư hỏng, điều chuyển kho, trả nhà cung cấp).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (created_by) REFERENCES iam.users(id) ; FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `warehouse_id` | `bigint` | NOT NULL | — | Mã kho hàng liên kết |
| `reason` | `inventory_mgmt.export_reason` | NOT NULL | — | Lý do xuất kho (`damaged`, `transfer`, `return_to_supplier`, `other`) |
| `created_by` | `bigint` | NOT NULL | — | Mã người tạo phiếu / thực hiện thao tác |
| `note` | `text` | NULL | — | Ghi chú nghiệp vụ |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `inventory_mgmt.stock_import_items`** (6 cột)
> Chi tiết mặt hàng và thành tiền (`subtotal`) của phiếu nhập kho mở rộng.
- *Ràng buộc:* `PRIMARY KEY (id) | CHECK ((quantity > 0)) · CHECK ((unit_cost >= (0)::numeric))`
- *Khóa ngoại:* `FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku) ; FOREIGN KEY (stock_import_id) REFERENCES inventory_mgmt.stock_imports(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `stock_import_id` | `bigint` | NOT NULL | — | Mã phiếu nhập kho liên kết (`inventory_mgmt.stock_imports.id`) |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `quantity` | `integer` | NOT NULL | — | Số lượng sản phẩm |
| `unit_cost` | `NUMERIC(14,2)` | NOT NULL | — | Đơn giá nhập kho (VNĐ) |
| `subtotal` | `NUMERIC(14,2)` | NOT NULL | — | Thành tiền từng dòng (`quantity × unit_cost`) |

**Bảng `inventory_mgmt.stock_imports`** (11 cột)
> Phiếu nhập kho mở rộng có thêm bước người tạo (`created_by`) và người duyệt (`approved_by`).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (code)`
- *Khóa ngoại:* `FOREIGN KEY (approved_by) REFERENCES iam.users(id) ; FOREIGN KEY (created_by) REFERENCES iam.users(id) ; FOREIGN KEY (supplier_id) REFERENCES inventory_mgmt.suppliers(id) ; FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `supplier_id` | `bigint` | NULL | — | Mã nhà cung cấp / xưởng làng nghề |
| `warehouse_id` | `bigint` | NOT NULL | — | Mã kho hàng liên kết |
| `code` | `VARCHAR(50)` | NOT NULL | — | Mã định danh nghiệp vụ |
| `status` | `inventory_mgmt.import_status` | NOT NULL | `'draft'::inventory_mgmt.import_status` | Trạng thái hiện tại của bản ghi |
| `total_amount` | `NUMERIC(14,2)` | NOT NULL | `0` | Tổng giá trị tiền (VNĐ) |
| `created_by` | `bigint` | NOT NULL | — | Mã người tạo phiếu / thực hiện thao tác |
| `approved_by` | `bigint` | NULL | — | Mã người phê duyệt phiếu |
| `note` | `text` | NULL | — | Ghi chú nghiệp vụ |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `completed_at` | `timestamp with time zone` | NULL | — | Thời điểm hoàn tất phiếu nhập |

**Bảng `inventory_mgmt.stock_movements`** (9 cột)
> Nhật ký biến động tồn kho mở rộng có gắn loại chứng từ (`reference_type`) và người thao tác.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (created_by) REFERENCES iam.users(id) ; FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `warehouse_id` | `bigint` | NOT NULL | — | Mã kho hàng liên kết |
| `movement_type` | `inventory_mgmt.stock_movement_type` | NOT NULL | — | Loại biến động tồn kho (nhập, xuất, giữ, nhả, điều chỉnh) |
| `quantity_change` | `integer` | NOT NULL | — | Mức thay đổi tồn kho (dương = nhập, âm = xuất) |
| `reference_id` | `bigint` | NULL | — | Mã chứng từ / đơn hàng tham chiếu |
| `reference_type` | `VARCHAR(50)` | NULL | — | Loại đối tượng tham chiếu (`order`, `import`...) |
| `created_by` | `bigint` | NULL | — | Mã người tạo phiếu / thực hiện thao tác |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `inventory_mgmt.suppliers`** (7 cột)
> Danh sách nhà cung cấp thuộc schema mở rộng `inventory_mgmt` (giữ tương thích thiết kế v2 có quy trình duyệt nâng cao).
- *Ràng buộc:* `PRIMARY KEY (id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(255)` | NOT NULL | — | Tên hiển thị |
| `contact_name` | `VARCHAR(255)` | NULL | — | Tên người liên hệ phía nhà cung cấp |
| `phone` | `VARCHAR(20)` | NULL | — | Số điện thoại liên hệ |
| `email` | `VARCHAR(255)` | NULL | — | Địa chỉ email |
| `address` | `VARCHAR(500)` | NULL | — | Địa chỉ chi tiết |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

#### Schema `sales` — Giỏ hàng, Đơn hàng & Transactional Outbox (6 bảng)

**Bảng `sales.cart_items`** (4 cột)
> Danh sách SKU và số lượng sản phẩm đang nằm trong giỏ hàng của khách.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (cart_id, sku) | CHECK ((quantity > 0))`
- *Khóa ngoại:* `FOREIGN KEY (cart_id) REFERENCES sales.carts(id) ON DELETE CASCADE ; FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `cart_id` | `bigint` | NOT NULL | — | Mã giỏ hàng liên kết (`sales.carts.id`) |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `quantity` | `integer` | NOT NULL | — | Số lượng sản phẩm |

**Bảng `sales.carts`** (3 cột)
> Giỏ hàng hiện tại của từng khách hàng thành viên (mỗi tài khoản có tối đa 1 giỏ hàng đang mở).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (user_id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NOT NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `updated_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm cập nhật gần nhất |

**Bảng `sales.order_items`** (6 cột)
> Chi tiết từng sản phẩm trong đơn hàng; lưu snapshot `product_name` và `price_at_order` tại thời điểm mua để bảo toàn hóa đơn.
- *Ràng buộc:* `PRIMARY KEY (id) | CHECK ((quantity > 0))`
- *Khóa ngoại:* `FOREIGN KEY (order_id) REFERENCES sales.orders(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `order_id` | `bigint` | NOT NULL | — | Mã đơn hàng liên kết (`sales.orders.id`) |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `product_name` | `VARCHAR(500)` | NOT NULL | — | Snapshot tên sản phẩm tại thời điểm đặt hàng |
| `quantity` | `integer` | NOT NULL | — | Số lượng sản phẩm |
| `price_at_order` | `NUMERIC(14,2)` | NOT NULL | — | Snapshot đơn giá tại thời điểm đặt hàng |

**Bảng `sales.order_status_history`** (6 cột)
> Nhật ký chuyển trạng thái của đơn hàng (ai đổi, đổi lúc nào, ghi chú lý do).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (changed_by) REFERENCES iam.users(id) ; FOREIGN KEY (order_id) REFERENCES sales.orders(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `order_id` | `bigint` | NOT NULL | — | Mã đơn hàng liên kết (`sales.orders.id`) |
| `status` | `sales.order_status` | NOT NULL | — | Trạng thái hiện tại của bản ghi |
| `changed_by` | `bigint` | NULL | — | Mã người thực hiện đổi trạng thái |
| `note` | `VARCHAR(500)` | NULL | — | Ghi chú nghiệp vụ |
| `changed_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm chuyển trạng thái |

**Bảng `sales.orders`** (11 cột)
> Đơn hàng đa kênh (`web`, `shopee`, `lazada`, `tiktok`), tổng tiền, trạng thái xử lý và khóa chống tạo trùng `idempotency_key`.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (idempotency_key) · UNIQUE (source, external_order_id)`
- *Khóa ngoại:* `FOREIGN KEY (shipping_address_id) REFERENCES iam.addresses(id) ; FOREIGN KEY (user_id) REFERENCES iam.users(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `source` | `VARCHAR(50)` | NOT NULL | `'web'` | Nguồn đơn hàng / webhook (`web`, `shopee`, `lazada`, `tiktok`) |
| `external_order_id` | `VARCHAR(100)` | NULL | — | Mã đơn hàng gốc từ sàn thương mại điện tử |
| `status` | `sales.order_status` | NOT NULL | `'pending_confirm'::sales.order_status` | Trạng thái hiện tại của bản ghi |
| `total_amount` | `NUMERIC(14,2)` | NOT NULL | — | Tổng giá trị tiền (VNĐ) |
| `idempotency_key` | `VARCHAR(100)` | NULL | — | Khóa chống gửi trùng request khi tạo đơn / thanh toán |
| `shipping_address_id` | `bigint` | NULL | — | Mã địa chỉ giao hàng tham chiếu (`iam.addresses.id`) |
| `note` | `text` | NULL | — | Ghi chú nghiệp vụ |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `updated_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm cập nhật gần nhất |

**Bảng `sales.outbox_events`** (7 cột)
> Hàng đợi sự kiện theo mẫu Transactional Outbox; được ghi cùng transaction với đơn hàng rồi xử lý bất đồng bộ (tạo thông báo, ghi Audit Log).
- *Ràng buộc:* `PRIMARY KEY (id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `event_type` | `VARCHAR(100)` | NOT NULL | — | Loại sự kiện Outbox (ví dụ `order_created`) |
| `payload` | `json` | NOT NULL | — | Dữ liệu sự kiện dạng JSON |
| `status` | `sales.outbox_event_status` | NOT NULL | — | Trạng thái hiện tại của bản ghi |
| `error_message` | `text` | NULL | — | Nội dung lỗi nếu xử lý/đồng bộ thất bại |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `processed_at` | `timestamp with time zone` | NULL | — | Thời điểm hoàn tất xử lý sự kiện / webhook |

#### Schema `logistics` — Thanh toán & Vận chuyển (2 bảng)

**Bảng `logistics.payments`** (9 cột)
> Lưu giao dịch thanh toán (COD, VietQR/SePay, VNPay, MoMo), mã đối soát ngân hàng và trạng thái thanh toán/hoàn tiền.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (idempotency_key) · UNIQUE (transaction_id)`
- *Khóa ngoại:* `FOREIGN KEY (order_id) REFERENCES sales.orders(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `order_id` | `bigint` | NOT NULL | — | Mã đơn hàng liên kết (`sales.orders.id`) |
| `provider` | `VARCHAR(50)` | NOT NULL | — | Tên cổng thanh toán / đơn vị vận chuyển (`vietqr`, `cod`, `vnpay`, `ghn`...) |
| `transaction_id` | `VARCHAR(100)` | NULL | — | Mã giao dịch từ ngân hàng / cổng thanh toán |
| `amount` | `NUMERIC(14,2)` | NOT NULL | — | Số tiền giao dịch (VNĐ) |
| `status` | `logistics.payment_status` | NOT NULL | `'pending'::logistics.payment_status` | Trạng thái hiện tại của bản ghi |
| `paid_at` | `timestamp with time zone` | NULL | — | Thời điểm xác nhận thanh toán thành công |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `idempotency_key` | `VARCHAR(100)` | NULL | — | Khóa chống gửi trùng request khi tạo đơn / thanh toán |

**Bảng `logistics.shipments`** (9 cột)
> Lưu vận đơn giao hàng, đơn vị vận chuyển, mã tracking, phí vận chuyển và mốc thời gian giao.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (order_id) REFERENCES sales.orders(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `order_id` | `bigint` | NOT NULL | — | Mã đơn hàng liên kết (`sales.orders.id`) |
| `provider` | `VARCHAR(50)` | NULL | — | Tên cổng thanh toán / đơn vị vận chuyển (`vietqr`, `cod`, `vnpay`, `ghn`...) |
| `tracking_code` | `VARCHAR(100)` | NULL | — | Mã vận đơn do đơn vị vận chuyển cấp |
| `status` | `logistics.shipment_status` | NOT NULL | `'pending'::logistics.shipment_status` | Trạng thái hiện tại của bản ghi |
| `shipping_fee` | `NUMERIC(14,2)` | NULL | `0` | Phí vận chuyển (VNĐ) |
| `shipped_at` | `timestamp with time zone` | NULL | — | Thời điểm bàn giao đơn cho đơn vị vận chuyển |
| `delivered_at` | `timestamp with time zone` | NULL | — | Thời điểm giao hàng thành công |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

#### Schema `omnichannel` — Đa kênh sàn & Live Chat CSKH (5 bảng)

**Bảng `omnichannel.channel_products`** (6 cột)
> Bảng ánh xạ giữa `sku` nội bộ và `channel_sku` trên từng sàn thương mại điện tử cùng trạng thái đồng bộ.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (channel_id, sku)`
- *Khóa ngoại:* `FOREIGN KEY (channel_id) REFERENCES omnichannel.channels(id) ON DELETE CASCADE ; FOREIGN KEY (sku) REFERENCES catalog.product_variants(sku) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `channel_id` | `bigint` | NOT NULL | — | Mã kênh bán hàng liên kết (`omnichannel.channels.id`) |
| `sku` | `VARCHAR(100)` | NOT NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `channel_sku` | `VARCHAR(100)` | NULL | — | Mã SKU tương ứng trên sàn thương mại điện tử |
| `sync_status` | `omnichannel.sync_status_type` | NOT NULL | `'pending'::omnichannel.sync_status_type` | Trạng thái đồng bộ tồn kho với sàn |
| `last_synced_at` | `timestamp with time zone` | NULL | — | Thời điểm đồng bộ gần nhất |

**Bảng `omnichannel.channels`** (5 cột)
> Cấu hình các kênh bán hàng tích hợp (Shopee, Lazada, TikTok Shop) kèm thông tin xác thực API mã hóa.
- *Ràng buộc:* `PRIMARY KEY (id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `name` | `VARCHAR(50)` | NOT NULL | — | Tên hiển thị |
| `api_credentials_encrypted` | `text` | NULL | — | Khóa kết nối API sàn TMĐT đã mã hóa |
| `is_active` | `boolean` | NOT NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `omnichannel.chat_messages`** (8 cột)
> Lưu tin nhắn Live Chat tư vấn hai chiều giữa khách hàng và nhân viên CSKH Admin (đang hoạt động chính).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE SET NULL`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `session_id` | `VARCHAR(100)` | NOT NULL | — | Mã phiên hội thoại Live Chat |
| `user_id` | `bigint` | NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `sender_type` | `VARCHAR(20)` | NOT NULL | — | Loại người gửi (`customer` hoặc `admin`) |
| `sender_name` | `VARCHAR(255)` | NOT NULL | — | Tên người gửi hiển thị trong chat |
| `message` | `text` | NOT NULL | — | Nội dung tin nhắn / thông báo |
| `is_read` | `boolean` | NOT NULL | — | Đánh dấu đã đọc hay chưa |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `omnichannel.sync_logs`** (7 cột)
> Nhật ký các lần đồng bộ tồn kho/giá sang sàn TMĐT (thành công, thất bại, thông báo lỗi).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (channel_id) REFERENCES omnichannel.channels(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `channel_id` | `bigint` | NULL | — | Mã kênh bán hàng liên kết (`omnichannel.channels.id`) |
| `sku` | `VARCHAR(100)` | NULL | — | Mã biến thể sản phẩm duy nhất (SKU) |
| `action` | `VARCHAR(50)` | NULL | — | Tên hành động thực hiện (audit log / đồng bộ) |
| `status` | `VARCHAR(20)` | NULL | — | Trạng thái hiện tại của bản ghi |
| `error_message` | `text` | NULL | — | Nội dung lỗi nếu xử lý/đồng bộ thất bại |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `omnichannel.webhook_logs`** (5 cột)
> Lưu mã sự kiện webhook đã xử lý từ sàn ngoài nhằm tránh xử lý trùng lặp (idempotency).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (source, external_id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `source` | `VARCHAR(50)` | NOT NULL | — | Nguồn đơn hàng / webhook (`web`, `shopee`, `lazada`, `tiktok`) |
| `external_id` | `VARCHAR(100)` | NOT NULL | — | Mã sự kiện / đơn hàng bên ngoài để chống trùng webhook |
| `payload_hash` | `VARCHAR(255)` | NULL | — | Mã băm kiểm tra toàn vẹn nội dung webhook |
| `processed_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm hoàn tất xử lý sự kiện / webhook |

#### Schema `marketing` — Voucher, Thông báo, Đánh giá & Bài viết làng nghề (8 bảng)

**Bảng `marketing.articles`** (13 cột)
> Lưu bài viết chuyên mục **Câu chuyện làng nghề** được soạn thảo bằng trình soạn thảo Tiptap v3 trên Admin.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (slug)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `title` | `VARCHAR(255)` | NOT NULL | — | Tiêu đề hiển thị |
| `slug` | `VARCHAR(280)` | NOT NULL | — | Đường dẫn thân thiện SEO (duy nhất) |
| `village` | `VARCHAR(120)` | NOT NULL | `'Thái Mỹ · Củ Chi'` | Tên làng nghề gắn với bài viết (ví dụ: Thái Mỹ · Củ Chi) |
| `summary` | `text` | NOT NULL | — | Đoạn tóm tắt ngắn (sapo) |
| `content` | `text` | NOT NULL | — | Nội dung chi tiết |
| `image_url` | `VARCHAR(500)` | NULL | — | Đường dẫn URL hình ảnh |
| `author_name` | `VARCHAR(120)` | NOT NULL | `'Ban biên tập Nếp Tre'` | Tên tác giả hiển thị |
| `views` | `integer` | NOT NULL | `0` | Số lượt đọc bài viết |
| `is_featured` | `boolean` | NOT NULL | `false` | Đánh dấu bài viết nổi bật trên trang chủ |
| `status` | `VARCHAR(20)` | NOT NULL | `'published'` | Trạng thái hiện tại của bản ghi |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `updated_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm cập nhật gần nhất |

**Bảng `marketing.notifications`** (8 cột)
> Thông báo khuyến mãi/voucher gửi riêng tới một khách hoặc phát sóng toàn hệ thống (`user_id = NULL`).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE ; FOREIGN KEY (voucher_id) REFERENCES marketing.vouchers(id) ON DELETE SET NULL`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `title` | `VARCHAR(255)` | NOT NULL | — | Tiêu đề hiển thị |
| `message` | `text` | NOT NULL | — | Nội dung tin nhắn / thông báo |
| `notif_type` | `VARCHAR(50)` | NOT NULL | `'voucher'` | Phân loại thông báo (`voucher`, `order_status`...) |
| `voucher_id` | `bigint` | NULL | — | Mã voucher liên kết (`marketing.vouchers.id`) |
| `is_read` | `boolean` | NOT NULL | `false` | Đánh dấu đã đọc hay chưa |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `marketing.order_vouchers`** (3 cột)
> Bảng trung gian M:N ghi lại mã voucher nào đã áp vào đơn hàng nào và số tiền thực tế được giảm.
- *Ràng buộc:* `PRIMARY KEY (order_id, voucher_id)`
- *Khóa ngoại:* `FOREIGN KEY (order_id) REFERENCES sales.orders(id) ON DELETE CASCADE ; FOREIGN KEY (voucher_id) REFERENCES marketing.vouchers(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `order_id` | `bigint` | NOT NULL | — | Mã đơn hàng liên kết (`sales.orders.id`) |
| `voucher_id` | `bigint` | NOT NULL | — | Mã voucher liên kết (`marketing.vouchers.id`) |
| `discount_applied` | `NUMERIC(14,2)` | NOT NULL | — | Số tiền thực tế đã giảm cho đơn hàng |

**Bảng `marketing.review_images`** (3 cột)
> Danh sách hình ảnh khách hàng đính kèm trong một đánh giá xác thực.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (review_id) REFERENCES marketing.reviews(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `review_id` | `bigint` | NOT NULL | — | Mã đánh giá liên kết (`marketing.reviews.id`) |
| `image_url` | `VARCHAR(500)` | NOT NULL | — | Đường dẫn URL hình ảnh |

**Bảng `marketing.review_replies`** (5 cột)
> Phản hồi chính thức của nhân viên/quản trị viên dưới một đánh giá sản phẩm.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (replied_by) REFERENCES iam.users(id) ; FOREIGN KEY (review_id) REFERENCES marketing.reviews(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `review_id` | `bigint` | NOT NULL | — | Mã đánh giá liên kết (`marketing.reviews.id`) |
| `replied_by` | `bigint` | NOT NULL | — | Mã nhân viên phản hồi đánh giá |
| `content` | `text` | NOT NULL | — | Nội dung chi tiết |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `marketing.reviews`** (8 cột)
> Đánh giá xác thực gắn liền với đơn hàng đã mua (`order_id`) — mỗi đơn chỉ đánh giá mỗi sản phẩm 1 lần.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (order_id, product_id) | CHECK (((rating >= 1) AND (rating <= 5)))`
- *Khóa ngoại:* `FOREIGN KEY (order_id) REFERENCES sales.orders(id) ; FOREIGN KEY (product_id) REFERENCES catalog.products(id) ON DELETE CASCADE ; FOREIGN KEY (user_id) REFERENCES iam.users(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `product_id` | `bigint` | NOT NULL | — | Mã sản phẩm liên kết (`catalog.products.id`) |
| `user_id` | `bigint` | NOT NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `order_id` | `bigint` | NOT NULL | — | Mã đơn hàng liên kết (`sales.orders.id`) |
| `rating` | `smallint` | NOT NULL | — | Số sao đánh giá (từ 1 đến 5) |
| `comment` | `text` | NULL | — | Nội dung bình luận đánh giá |
| `status` | `marketing.review_status` | NOT NULL | `'pending'::marketing.review_status` | Trạng thái hiện tại của bản ghi |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `marketing.user_vouchers`** (6 cột)
> Ví voucher khách hàng đã lưu từ thông báo web để dùng khi thanh toán (mỗi khách lưu mỗi mã tối đa 1 lần).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (user_id, voucher_id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE ; FOREIGN KEY (voucher_id) REFERENCES marketing.vouchers(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NOT NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `voucher_id` | `bigint` | NOT NULL | — | Mã voucher liên kết (`marketing.vouchers.id`) |
| `is_used` | `boolean` | NOT NULL | `false` | Đánh dấu voucher đã sử dụng hay chưa |
| `used_at` | `timestamp with time zone` | NULL | — | Thời điểm khách sử dụng mã |
| `saved_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm khách lưu mã |

**Bảng `marketing.vouchers`** (14 cột)
> Quản lý mã giảm giá công khai (`public`) và riêng tư (`private`), loại giảm % hoặc tiền mặt, điều kiện đơn tối thiểu và thời gian áp dụng.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (code)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `code` | `VARCHAR(50)` | NOT NULL | — | Mã định danh nghiệp vụ |
| `discount_type` | `marketing.discount_type` | NOT NULL | — | Loại giảm giá (`percent` hoặc `fixed`) |
| `discount_value` | `NUMERIC(14,2)` | NOT NULL | — | Giá trị giảm (% hoặc số tiền tùy `discount_type`) |
| `min_order_amount` | `NUMERIC(14,2)` | NOT NULL | `0` | Giá trị đơn hàng tối thiểu để áp dụng mã |
| `usage_limit` | `integer` | NULL | — | Tổng số lượt sử dụng tối đa của mã |
| `used_count` | `integer` | NOT NULL | `0` | Số lượt mã đã được sử dụng |
| `expires_at` | `timestamp with time zone` | NULL | — | Thời điểm hết hạn hiệu lực |
| `is_active` | `boolean` | NOT NULL | `true` | Cờ bật/tắt hoạt động (`true` = đang hoạt động) |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |
| `name` | `VARCHAR(255)` | NULL | — | Tên hiển thị |
| `starts_at` | `timestamp with time zone` | NULL | — | Thời điểm bắt đầu hiệu lực |
| `max_discount_amount` | `NUMERIC(14,2)` | NULL | — | Mức giảm tối đa (áp dụng với mã phần trăm) |
| `visibility` | `VARCHAR(20)` | NOT NULL | `'public'` | Chế độ hiển thị (`public` = công khai, `private` = riêng tư) |

#### Schema `hr` — Nhân sự, Chấm công & Hiệu suất (3 bảng)

**Bảng `hr.attendance_logs`** (5 cột)
> Nhật ký chấm công giờ vào/ra hằng ngày của nhân viên.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (employee_id, work_date)`
- *Khóa ngoại:* `FOREIGN KEY (employee_id) REFERENCES hr.employees(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `employee_id` | `bigint` | NOT NULL | — | Mã nhân viên liên kết (`hr.employees.id`) |
| `check_in` | `timestamp with time zone` | NULL | — | Thời điểm vào ca |
| `check_out` | `timestamp with time zone` | NULL | — | Thời điểm tan ca |
| `work_date` | `date` | NOT NULL | — | Ngày chấm công |

**Bảng `hr.employee_performance`** (5 cột)
> Theo dõi chỉ số năng suất đóng gói đơn hàng theo ngày của nhân viên kho.
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (employee_id, metric_date)`
- *Khóa ngoại:* `FOREIGN KEY (employee_id) REFERENCES hr.employees(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `employee_id` | `bigint` | NOT NULL | — | Mã nhân viên liên kết (`hr.employees.id`) |
| `metric_date` | `date` | NOT NULL | — | Ngày ghi nhận hiệu suất |
| `orders_packed` | `integer` | NOT NULL | `0` | Số đơn hàng đã đóng gói trong ngày |
| `notes` | `text` | NULL | — | Ghi chú thêm |

**Bảng `hr.employees`** (12 cột)
> Hồ sơ nhân sự nội bộ (mã nhân viên, phòng ban, chức vụ, kho phụ trách, lương cơ bản và trạng thái làm việc).
- *Ràng buộc:* `PRIMARY KEY (id) | UNIQUE (employee_code) · UNIQUE (user_id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ; FOREIGN KEY (warehouse_id) REFERENCES catalog.warehouses(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NOT NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `employee_code` | `VARCHAR(50)` | NOT NULL | — | Mã số nhân viên nội bộ |
| `department` | `VARCHAR(100)` | NULL | — | Phòng ban làm việc |
| `position` | `VARCHAR(100)` | NULL | — | Chức vụ / vị trí công việc |
| `warehouse_id` | `bigint` | NULL | — | Mã kho hàng liên kết |
| `id_card_number` | `VARCHAR(50)` | NULL | — | Số CCCD/CMND nhân viên |
| `hire_date` | `date` | NOT NULL | — | Ngày bắt đầu làm việc |
| `termination_date` | `date` | NULL | — | Ngày nghỉ việc (nếu có) |
| `salary_base` | `NUMERIC(14,2)` | NULL | — | Mức lương cơ bản (VNĐ) |
| `status` | `hr.employment_status` | NOT NULL | `'active'::hr.employment_status` | Trạng thái hiện tại của bản ghi |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

#### Schema `system` — Nhật ký kiểm toán, Thông báo & Cấu hình (3 bảng)

**Bảng `system.audit_logs`** (7 cột)
> Nhật ký kiểm toán lưu vết các thao tác quan trọng trong hệ thống (ví dụ `CREATE_ORDER`) kèm dữ liệu chi tiết JSONB.
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `action` | `VARCHAR(100)` | NOT NULL | — | Tên hành động thực hiện (audit log / đồng bộ) |
| `entity_type` | `VARCHAR(50)` | NULL | — | Loại đối tượng tác động (ví dụ `Order`, `Product`) |
| `entity_id` | `bigint` | NULL | — | Mã định danh của đối tượng tác động |
| `details` | `jsonb` | NULL | — | Dữ liệu chi tiết bổ sung dạng JSONB |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `system.notifications`** (7 cột)
> Thông báo hệ thống gửi cho người dùng (ví dụ xác nhận đặt hàng thành công sinh từ `OutboxEvent`).
- *Ràng buộc:* `PRIMARY KEY (id)`
- *Khóa ngoại:* `FOREIGN KEY (user_id) REFERENCES iam.users(id) ON DELETE CASCADE`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `id` | `bigint` | NOT NULL | `AUTO_INC` | Khóa chính tự tăng định danh bản ghi |
| `user_id` | `bigint` | NOT NULL | — | Mã người dùng liên kết (`iam.users.id`) |
| `type` | `VARCHAR(50)` | NULL | — | Phân loại thông báo hệ thống |
| `title` | `VARCHAR(255)` | NULL | — | Tiêu đề hiển thị |
| `content` | `text` | NULL | — | Nội dung chi tiết |
| `is_read` | `boolean` | NOT NULL | `false` | Đánh dấu đã đọc hay chưa |
| `created_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm tạo bản ghi |

**Bảng `system.settings`** (3 cột)
> Cấu hình hệ thống dạng key–value JSONB (ví dụ số tiền đã giải ngân của Quỹ Đồng Hành Nếp Tre, tham số vận hành).
- *Ràng buộc:* `PRIMARY KEY (key)`

| Cột | Kiểu dữ liệu | Null | Mặc định | Mô tả |
|---|---|---|---|---|
| `key` | `VARCHAR(100)` | NOT NULL | — | Khóa cấu hình hệ thống duy nhất |
| `value` | `jsonb` | NOT NULL | — | Giá trị cấu hình dạng JSONB |
| `updated_at` | `timestamp with time zone` | NOT NULL | `now()` | Thời điểm cập nhật gần nhất |


---
