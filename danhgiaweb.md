Website có vấn đề, chỉ cần sửa một số phần
https://tmdt-steel.vercel.app/
·
18:05 25/12/2026

Website có nền tảng kỹ thuật ổn định với giao diện di động và bảo mật HTTPS, song hiện chưa thể xác minh các yếu tố chuyển đổi hoặc trình bày bán hàng. Nhiều yếu tố then chốt như nội dung SEO cơ bản, trang giới thiệu và chính sách còn thiếu, gây bất lợi cho uy tín và khả năng tiếp cận khách hàng. Nên ưu tiên bổ sung nội dung và thông tin liên hệ, đồng thời nâng cấp kỹ thuật để tăng cơ hội phát sinh đơn hàng. AI nhận định

Căn cứ kết luận · 4
Đo thực tế
Điểm tổng 77/100 — kỹ thuật 85, SEO 68, chuyển đổi chưa đo, niềm tin chưa đo.
Đo thực tế
1 nhóm lỗi nghiêm trọng đo được: Nội dung chỉ hiện sau khi chạy JavaScript.
Đo thực tế
Nội dung trang dựng bằng JavaScript nên chưa đo được chuyển đổi/niềm tin từ HTML — sửa lỗi này trước rồi kiểm tra lại.
AI nhận định
Chưa đủ thông tin mục tiêu kinh doanh để đánh giá nhóm Kinh doanh — trả lời các câu hỏi bên dưới.
Kỹ thuật

85/100

SEO

68/100

Chuyển đổi

Chưa đo được

Niềm tin

Chưa đo được

Kinh doanh

Chưa đo được

Để đánh giá nhóm Kinh doanh chính xác hơn

Website đã có mô tả sản phẩm, giỏ hàng, quy trình mua hàng chưa?
Khách hàng có thể đặt mua trực tuyến hoặc liên hệ như thế nào?
Bổ sung trong Brand Brain →
Nên làm trước
Thu gọn
1
Nội dung chỉ hiển thị sau khi chạy JavaScript
SEO · Tác động lớn

Cần triển khai render phía server (SSR) hoặc pre-render để giúp Google và người dùng không có JavaScript vẫn thấy nội dung, cải thiện khả năng SEO và tiếp cận khách hàng.

Căn cứ: client_rendered

Đo thực tế
2
Không có thông tin liên hệ/nút liên hệ dễ thấy
Chuyển đổi · Tác động lớn

Bổ sung nút hoặc thông tin liên hệ ở trang chủ để khách hàng biết cách mua hàng hoặc hỏi đáp, giúp tăng chuyển đổi.

Căn cứ: Không phát hiện nút/liên hệ trên trang chủ khi quét HTML; chủ doanh nghiệp chưa cung cấp chi tiết.

AI nhận định · tin cậy vừa
3
Thiếu trang mô tả, giới thiệu, dự án và chính sách
Niềm tin · Tác động vừa

Tạo các trang như Giới thiệu doanh nghiệp, Chính sách bán hàng, Dự án/Khách hàng tiêu biểu để tăng độ tin cậy.

Căn cứ: no_about, no_projects, no_policy

Đo thực tế
4
Thiếu sitemap và meta description
SEO · Tác động vừa

Bổ sung sitemap.xml, robots.txt và meta description cho trang chủ để Google dễ index và hiển thị mô tả hấp dẫn trong kết quả tìm kiếm.

Căn cứ: no_sitemap, missing_description

Đo thực tế
5
Trang tải chậm trên di động
Kỹ thuật · Tác động vừa

Tối ưu và giảm JavaScript không cần thiết, cải thiện tốc độ tải cho người dùng điện thoại.

Căn cứ: psi_findings, LCP 5,8 giây

Đo thực tế
Google PageSpeed chỉ ra mục làm chậm trang trên điện thoại

Đo thực tế

Xử lý lần lượt các mục dưới đây - số đo bằng Lighthouse của Google.

tmdt-steel.vercel.app/c

Giảm JavaScript không dùng đến - Mức tiết kiệm ước tính: 50 KiB

tmdt-steel.vercel.app/c

robots.txt không hợp lệ - Đã tìm thấy 17 lỗi

tmdt-steel.vercel.app/c

Yêu cầu chặn hiển thị - Mức tiết kiệm ước tính: 750 mili giây

tmdt-steel.vercel.app/c
Cải thiện việc phân phối hình ảnh - Mức tiết kiệm ước tính: 3.680 KiB

tmdt-steel.vercel.app/c

Tránh các tài nguyên lớn trên mạng - Tổng kích thước là 5.158 KiB

tmdt-steel.vercel.app/c

Sử dụng thời gian hữu dụng của bộ nhớ đệm hiệu quả - Mức tiết kiệm ước tính: 48 KiB
Nghiem trong

Nội dung chi hiện sau khi chạy JavaScript

Đo thực tế
Google và công cụ Al đọc HTML trước - HTML trống thì khó lên top và khó được trích dẫn. Dựng nội dung ở máy chủ (SSR/SSG). Với Next.js: bọc phần dùng useSearchParams() trong <Suspense>, bỏ dynamic( ... , { ssr: false }) ở nội dung chính.

tmdt-steel.vercel.app/ c
HTML gửi về chỉ là khung trồng (-0 chữ), nội dung do JavaScript vẽ sau

Cảnh báo

Không tim thay sitemap

Đo thực to

Tạo sitemap.xml và khai báo trong robots.txt ('Sitemap: ... ").

tmdt-steel.vercel.opp/sitemap.xml C
Không có robots.txt, /sitemop.xml không dọc dược

Cảnh báo

Trang thieu mô ta (meta description)

Đo thực to

Thêm mô ta 70-160 ký tự - Google thường dùng làm đoạn giới thiệu.

tmdt-steel.vercel.opp/&
Không có <meta name="description">

Lưu ý

Trang chủ chưa có dữ liệu có cau trúc

Đo thực tế

Thêm JSON-LD Organization/LocalBusiness và WebSite.

tmdt-steel.vercel.app/ er
Không có <script type="application/ld+json">

Lưu ý

Trang chu thieu anh chia se (og:image)

Đo thực tế

Thêm og:image để link chia se lên Facebook/Zalo có ảnh.

tmdt-steel.vercel.opp/ C

Không có <meta property="og:image"s
Cảnh báo

Không có trang giới thiệu doanh nghiệp

Đo thực tế

Tạo trang Giới thiệu: câu chuyện, đội ngũ, năm thành lập.

tmdt-steel.vercel.app/ er
Không tìm thấy trang giới thiệu (/gioi-thieu, /about_) trên 0 trang đọc được

Cảnh bao

Không có trang dự án / khách hàng tiêu biểu

Đo thực tế

Thêm dự án đã làm, khách hàng tiêu biểu, ảnh thật.

tmdt-steel.vercel.app/ C
Không tìm thẩy trang dự án/khách hàng (/du-an, /portfolio_) trên 0 trang đọc được

Lưu ý

Không có trang chính sách

Đo thực tế

Thêm chính sách bảo hành/đổi trả/bảo mật phù hợp ngành.

tmdt-steel.vercel.opp/ c
Không tìm thầy trang chính sách (/chinh-sach, /privacy_) trên 0 trang đọc được
