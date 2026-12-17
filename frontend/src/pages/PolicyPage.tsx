import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  FileText,
  Truck,
  RotateCcw,
  ShieldCheck,
  Scale,
  Phone,
  Mail,
  MapPin,
  Printer,
} from 'lucide-react';

export type PolicySection = 'terms' | 'shipping' | 'returns' | 'privacy';

interface PolicyPageProps {
  initialSection?: PolicySection;
  backLabel?: string;
  onBack: () => void;
}

const TABS: { id: PolicySection; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'terms', label: 'Điều kiện giao dịch chung', icon: FileText },
  { id: 'shipping', label: 'Vận chuyển & Đóng gói 3 lớp', icon: Truck },
  { id: 'returns', label: 'Đổi trả 100% & Khiếu nại', icon: RotateCcw },
  { id: 'privacy', label: 'Bảo vệ dữ liệu cá nhân', icon: ShieldCheck },
];

export const PolicyPage: React.FC<PolicyPageProps> = ({
  initialSection = 'terms',
  backLabel = 'Quay lại cửa hàng Nếp Tre',
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<PolicySection>(initialSection);

  useEffect(() => {
    setActiveTab(initialSection);
  }, [initialSection]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2B2B2B] py-8 pb-24 md:pb-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C5852] hover:text-[#2D5A27] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{backLabel}</span>
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6239] hover:text-[#2D5A27] transition-colors cursor-pointer print:hidden"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In / Lưu PDF</span>
          </button>
        </div>

        {/* Page Header */}
        <div className="bg-white rounded-3xl border border-[#E6DFD3] p-6 sm:p-8 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2D5A27]/10 text-[#2D5A27] text-xs font-semibold">
            <Scale className="w-3.5 h-3.5" />
            <span>
              Tuân thủ Luật TMĐT 2025 · Luật Bảo vệ NTD 2023 · NĐ 13/2023 &amp; NĐ 356/2025/NĐ-CP · NĐ 248/2026/NĐ-CP
            </span>
          </div>
          <h1 className="font-serif-heading text-2xl sm:text-3xl font-semibold text-[#2B2B2B]">
            Điều Khoản Sử Dụng &amp; Chính Sách Pháp Lý Nếp Tre
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            Ban hành bởi <strong>Hộ kinh doanh Thủ công mỹ nghệ Nếp Tre</strong> (MST: 0319002026) · Phiên bản cập nhật 2026 · Có hiệu lực từ ngày 01/01/2026.
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 print:hidden">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 p-3.5 rounded-2xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#2D5A27] text-white border-[#2D5A27] shadow-sm'
                    : 'bg-white text-[#2B2B2B] border-[#E6DFD3] hover:border-[#2D5A27]/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="leading-snug">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Card */}
        <div className="bg-white rounded-3xl border border-[#E6DFD3] p-6 sm:p-10 text-xs sm:text-sm text-[#2B2B2B] leading-relaxed space-y-6">
          {activeTab === 'terms' && (
            <>
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 className="font-serif-heading text-xl sm:text-2xl font-semibold text-[#2D5A27]">
                  ĐIỀU KIỆN GIAO DỊCH CHUNG &amp; ĐIỀU KHOẢN SỬ DỤNG WEBSITE
                </h2>
                <p className="text-xs text-[#5C5852] mt-1">
                  Áp dụng đối với mọi giao dịch mua bán hàng hóa trực tuyến trên website thương mại điện tử Nếp Tre.
                </p>
              </div>

              <div className="space-y-5 text-[#5C5852]">
                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 1. Thông tin thương nhân sở hữu và vận hành</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Tên đơn vị kinh doanh:</strong> HỘ KINH DOANH THỦ CÔNG MỸ NGHỆ NẾP TRE</li>
                    <li><strong>Mã số thuế / Giấy chứng nhận ĐKDN:</strong> 0319002026 do Sở Kế hoạch và Đầu tư TP. Hồ Chí Minh cấp.</li>
                    <li><strong>Địa chỉ trụ sở &amp; kho đóng gói:</strong> Xã Thái Mỹ, Huyện Củ Chi, TP. Hồ Chí Minh.</li>
                    <li><strong>Điện thoại / Zalo hỗ trợ:</strong> 0909 000 248 (08:30 – 20:00 tất cả các ngày trong tuần).</li>
                    <li><strong>Email tiếp nhận giao dịch &amp; pháp lý:</strong> lienhe@neptre.vn.</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 2. Đối tượng sử dụng &amp; Điều kiện giao kết</h3>
                  <p>
                    Người mua hàng trên Nếp Tre là cá nhân từ đủ 18 tuổi trở lên có đầy đủ năng lực hành vi dân sự theo quy định
                    của Bộ luật Dân sự Việt Nam, hoặc tổ chức/doanh nghiệp (quán cà phê, homestay, đối tác quà tặng) có tư cách pháp nhân hợp pháp.
                    Trường hợp người dưới 18 tuổi thực hiện giao dịch phải có sự giám sát và đồng ý của cha mẹ hoặc người giám hộ hợp pháp.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 3. Quy trình đặt hàng &amp; Xác lập hợp đồng điện tử</h3>
                  <p>Theo Luật Giao dịch điện tử và Luật Thương mại điện tử 2025, giao dịch được thực hiện theo trình tự minh bạch:</p>
                  <ol className="list-decimal pl-5 space-y-1">
                    <li>Khách hàng tham khảo đầy đủ thông tin sản phẩm (hình ảnh thực tế, kích thước D×R×C, làng nghề xuất xứ, dung sai thủ công, giá đã gồm VAT).</li>
                    <li>Thêm sản phẩm vào Giỏ hàng và chuyển đến trang Thanh toán 1 trang.</li>
                    <li>Nhập thông tin nhận hàng, <strong>rà soát và tự do chỉnh sửa số lượng</strong>, kiểm tra tổng tiền thanh toán (giá hàng + ưu đãi + phí ship chính xác + thời gian giao dự kiến).</li>
                    <li>Chọn phương thức thanh toán (COD hoặc Chuyển khoản VietQR động đứng tên Công ty TNHH Nếp Tre Việt Nam).</li>
                    <li>Tích chọn chủ động ô đồng ý Điều kiện giao dịch chung, Chính sách đổi trả và Bảo mật dữ liệu cá nhân, sau đó nhấn <em>"Xác nhận đặt hàng"</em>.</li>
                    <li>Hợp đồng mua bán chính thức có hiệu lực khi hệ thống Nếp Tre ghi nhận đơn hàng và gửi thông báo xác nhận cho khách hàng.</li>
                  </ol>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 4. Giá bán, Thuế GTGT (VAT) &amp; Hóa đơn điện tử</h3>
                  <p>
                    Toàn bộ giá niêm yết trên website đã bao gồm thuế giá trị gia tăng (VAT) theo quy định pháp luật hiện hành.
                    Khách hàng cá nhân hoặc doanh nghiệp (B2B) có nhu cầu xuất hóa đơn điện tử VAT vui lòng cung cấp Tên đơn vị,
                    Mã số thuế, Địa chỉ và Email nhận hóa đơn tại phần ghi chú đơn hàng hoặc qua kênh Tư vấn B2B ngay tại thời điểm đặt hàng.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 5. Đặc thù sản phẩm thủ công mỹ nghệ &amp; Dung sai tự nhiên</h3>
                  <p>
                    100% sản phẩm Nếp Tre được đan tay từ tre nứa tự nhiên phơi sấy nhiệt, không tẩy trắng công nghiệp.
                    Vì vậy, sản phẩm cho phép <strong>dung sai kích thước ±0.5–1cm</strong> và sự khác biệt nhẹ về sắc độ vân tre tự nhiên
                    giữa các lô nguyên liệu. Các sai số trong ngưỡng công bố này là đặc trưng bản địa của hàng thủ công và không bị coi là lỗi kỹ thuật.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 6. Quyền, nghĩa vụ các bên &amp; Hành vi bị nghiêm cấm</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Nghĩa vụ của Nếp Tre:</strong> Cung cấp hàng đúng mô tả, đúng xuất xứ làng nghề; đóng gói đủ 3 lớp chống móp; xuất hóa đơn VAT hợp lệ; thực hiện đổi trả 100% khi có lỗi vận chuyển/sản xuất; trích lập 5.000đ/đơn thành công vào Quỹ Trồng Rừng Nếp Tre.</li>
                    <li><strong>Nghĩa vụ của Khách hàng:</strong> Cung cấp chính xác thông tin nhận hàng; thanh toán đầy đủ giá trị đơn; phối hợp kiểm tra và quay video đồng kiểm khi nhận hàng.</li>
                    <li><strong>Hành vi nghiêm cấm:</strong> Đặt hàng ảo, cung cấp thông tin giả mạo gây thiệt hại vận chuyển; lạm dụng mã khuyến mãi/lỗi hệ thống; sao chép trái phép nội dung/thương hiệu Nếp Tre; gian lận hoàn trả hàng hóa. Nếp Tre có quyền từ chối hoặc hủy đơn nếu phát hiện sai sót nghiêm trọng về giá do lỗi kỹ thuật hệ thống hoặc hành vi gian lận (và hoàn trả 100% tiền nếu khách đã chuyển khoản).</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 7. Quyền sở hữu trí tuệ</h3>
                  <p>
                    Logo Nếp Tre, tên miền, giao diện, bài viết câu chuyện làng nghề và hình ảnh sản phẩm thuộc quyền sở hữu trí tuệ
                    của Công ty TNHH Nếp Tre Việt Nam, được bảo hộ theo Luật Sở hữu trí tuệ Việt Nam. Mọi hành vi sao chép vì mục đích
                    thương mại khi chưa có văn bản chấp thuận đều bị nghiêm cấm.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 8. Sự kiện bất khả kháng &amp; Giải quyết tranh chấp</h3>
                  <p>
                    Hai bên được miễn trừ trách nhiệm trong trường hợp bất khả kháng (thiên tai, bão lũ, hỏa hoạn, dịch bệnh, đứt gãy hạ tầng viễn thông/vận tải hoặc quyết định của cơ quan nhà nước).
                    Mọi tranh chấp phát sinh được ưu tiên giải quyết thông qua thương lượng, hòa giải trong vòng 30 ngày kể từ ngày phát sinh khiếu nại.
                    Nếu không đạt được thỏa thuận, tranh chấp sẽ được đưa ra Tòa án nhân dân có thẩm quyền tại TP. Hồ Chí Minh giải quyết theo pháp luật Việt Nam.
                  </p>
                </section>
              </div>
            </>
          )}

          {activeTab === 'shipping' && (
            <>
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 className="font-serif-heading text-xl sm:text-2xl font-semibold text-[#2D5A27]">
                  CHÍNH SÁCH VẬN CHUYỂN &amp; QUY CHUẨN ĐÓNG GÓI 3 LỚP
                </h2>
                <p className="text-xs text-[#5C5852] mt-1">
                  Đảm bảo hàng thủ công mây tre đan nguyên vẹn từ xưởng Thái Mỹ (Củ Chi) đến tay khách hàng trên toàn quốc.
                </p>
              </div>

              <div className="space-y-5 text-[#5C5852]">
                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 1. Quy chuẩn đóng gói 3 lớp chống móp méo</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Lớp 1 (Chống ẩm):</strong> Giấy chống ẩm chuyên dụng bọc sát bề mặt sản phẩm tre nứa, ngăn hơi ẩm trong quá trình lưu kho trung chuyển.</li>
                    <li><strong>Lớp 2 (Giảm chấn):</strong> Giấy tổ ong sinh học hoặc vật liệu chèn góc cố định form đan, triệt tiêu lực va đập khi xếp dỡ.</li>
                    <li><strong>Lớp 3 (Chịu lực bên ngoài):</strong> Thùng carton 5 lớp cứng cáp, dán băng keo niêm phong và nhãn <em>"Hàng thủ công dễ móp – Xin nhẹ tay"</em>.</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 2. Phạm vi giao hàng &amp; Đơn vị vận chuyển</h3>
                  <p>
                    Nếp Tre giao hàng tại 63 tỉnh, thành phố trên toàn quốc thông qua các đối tác vận chuyển uy tín (Giao Hàng Nhanh - GHN, Giao Hàng Tiết Kiệm - GHTK, Viettel Post, J&amp;T Express).
                    Đối với đơn hàng B2B số lượng lớn (quán cà phê, homestay, doanh nghiệp), Nếp Tre hỗ trợ giao chành xe hoặc xe tải chuyên tuyến theo thỏa thuận.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 3. Biểu phí vận chuyển &amp; Chính sách hỗ trợ ship</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Đơn hàng từ 250.000đ trở lên:</strong> Hỗ trợ 100% phí vận chuyển tiêu chuẩn toàn quốc.</li>
                    <li><strong>Đơn hàng dưới 250.000đ:</strong> Phí vận chuyển tiêu chuẩn đồng giá 25.000đ/đơn.</li>
                    <li>Mọi khoản phí vận chuyển (nếu có) đều được hiển thị công khai, rõ ràng tại Bước 2 trang Thanh toán trước khi khách hàng xác nhận đơn.</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 4. Thời gian giao hàng dự kiến</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>TP. Hồ Chí Minh và các tỉnh Đông/Tây Nam Bộ lân cận:</strong> 1 – 2 ngày làm việc.</li>
                    <li><strong>Khu vực miền Trung, Tây Nguyên và miền Bắc (Hà Nội, Hải Phòng...):</strong> 2 – 4 ngày làm việc.</li>
                    <li>Trường hợp phát sinh chậm trễ do thời tiết, thiên tai hoặc cao điểm lễ Tết, Nếp Tre có trách nhiệm thông báo kịp thời qua SĐT/Zalo để khách hàng chủ động sắp xếp hoặc hủy đơn miễn phí nếu chưa xuất kho.</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 5. Chuyển giao rủi ro hàng hóa</h3>
                  <p>
                    Nếp Tre chịu hoàn toàn trách nhiệm về mất mát hoặc hư hỏng hàng hóa trong suốt quá trình vận chuyển cho đến thời điểm kiện hàng được bàn giao nguyên vẹn cho người nhận.
                  </p>
                </section>
              </div>
            </>
          )}

          {activeTab === 'returns' && (
            <>
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 className="font-serif-heading text-xl sm:text-2xl font-semibold text-[#2D5A27]">
                  CHÍNH SÁCH ĐỔI TRẢ 100%, BẢO HÀNH &amp; GIẢI QUYẾT KHIẾU NẠI
                </h2>
                <p className="text-xs text-[#5C5852] mt-1">
                  Bảo vệ quyền lợi người tiêu dùng theo Luật Bảo vệ quyền lợi người tiêu dùng 2023.
                </p>
              </div>

              <div className="space-y-5 text-[#5C5852]">
                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 1. Quyền đồng kiểm &amp; Quy định quay video mở hộp</h3>
                  <p>
                    Khách hàng có quyền kiểm tra ngoại quan thùng hàng (tình trạng niêm phong, không bị rách ướt, không móp biến dạng) trước khi nhận.
                    Để có căn cứ xác minh minh bạch với đơn vị vận chuyển, quý khách vui lòng <strong>quay video liền mạch quá trình mở hộp</strong> (thấy rõ mã vận đơn, 6 mặt kiện hàng và tình trạng sản phẩm bên trong).
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 2. Các trường hợp được đổi mới 100% hoặc hoàn tiền miễn phí</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Sản phẩm bị gãy nan, móp méo, nứt vỡ do quá trình vận chuyển.</li>
                    <li>Sản phẩm giao sai mẫu mã, sai kích thước, sai phân loại hoặc thiếu số lượng so với đơn hàng đã xác nhận.</li>
                    <li>Sản phẩm có dấu hiệu ẩm mốc, mối mọt ngay tại thời điểm mở hộp.</li>
                  </ul>
                  <p className="mt-1">
                    Trong các trường hợp trên, Nếp Tre cam kết <strong>đổi mới 100% sản phẩm khác hoặc hoàn tiền 100%</strong> và chịu toàn bộ chi phí vận chuyển thu hồi/gửi bù 2 chiều.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 3. Trường hợp không áp dụng đổi trả miễn phí</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Sản phẩm hư hỏng, ẩm mốc phát sinh sau thời gian sử dụng do bảo quản không đúng hướng dẫn (ngâm nước kéo dài, đặt trực tiếp nơi ẩm ướt thiếu thông thoáng, phơi nắng gắt liên tục).</li>
                    <li>Khác biệt nhỏ về vân tre tự nhiên hoặc dung sai thủ công trong ngưỡng ±0.5–1cm đã công bố.</li>
                    <li>Yêu cầu gửi quá 48 giờ sau khi nhận hàng mà không có video đồng kiểm đối với lỗi ngoại quan/thiếu hàng.</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 4. Thời hạn yêu cầu &amp; Quy trình xử lý</h3>
                  <ol className="list-decimal pl-5 space-y-1">
                    <li><strong>Bước 1 (Trong 48 giờ từ lúc nhận hàng):</strong> Khách hàng gửi mã đơn hàng + video/ảnh chụp qua Hotline/Zalo <strong>0909 000 248</strong> hoặc email <strong>lienhe@neptre.vn</strong>.</li>
                    <li><strong>Bước 2 (Trong 24 giờ):</strong> Bộ phận CSKH Nếp Tre kiểm tra đối chiếu và xác nhận phương án đổi mới hoặc hoàn tiền.</li>
                    <li><strong>Bước 3 (Trong 24–48 giờ làm việc):</strong> Xuất kho gửi sản phẩm mới hoàn toàn hoặc chuyển khoản hoàn tiền 100% về tài khoản ngân hàng của khách hàng.</li>
                  </ol>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 5. Quy trình giải quyết khiếu nại</h3>
                  <p>
                    Mọi khiếu nại về chất lượng hàng hóa, dịch vụ hoặc thái độ phục vụ được tiếp nhận qua <strong>0909 000 248</strong> / <strong>lienhe@neptre.vn</strong>.
                    Nếp Tre phản hồi lần đầu trong vòng 24 giờ và giải quyết dứt điểm tối đa trong <strong>07 ngày làm việc</strong>.
                    Trường hợp không đạt thỏa thuận, khách hàng có quyền gửi yêu cầu tới Hội Bảo vệ quyền lợi người tiêu dùng hoặc Tòa án nhân dân có thẩm quyền.
                  </p>
                </section>
              </div>
            </>
          )}

          {activeTab === 'privacy' && (
            <>
              <div className="border-b border-[#E6DFD3] pb-4">
                <h2 className="font-serif-heading text-xl sm:text-2xl font-semibold text-[#2D5A27]">
                  CHÍNH SÁCH BẢO VỆ DỮ LIỆU CÁ NHÂN
                </h2>
                <p className="text-xs text-[#5C5852] mt-1">
                  Tuân thủ Nghị định 13/2023/NĐ-CP và Nghị định 356/2025/NĐ-CP của Chính phủ về Bảo vệ dữ liệu cá nhân.
                </p>
              </div>

              <div className="space-y-5 text-[#5C5852]">
                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 1. Bên kiểm soát và xử lý dữ liệu cá nhân</h3>
                  <p>
                    <strong className="text-[#2B2B2B]">HỘ KINH DOANH THỦ CÔNG MỸ NGHỆ NẾP TRE</strong> (MST: 0319002026, địa chỉ: Xã Thái Mỹ, Huyện Củ Chi, TP. Hồ Chí Minh)
                    là Bên kiểm soát đồng thời là Bên xử lý dữ liệu cá nhân của khách hàng khi sử dụng website Nếp Tre.
                    Đầu mối liên hệ về dữ liệu cá nhân: <strong>lienhe@neptre.vn</strong> · Hotline: <strong>0909 000 248</strong>.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 2. Loại dữ liệu cá nhân được thu thập</h3>
                  <p>Nếp Tre chỉ thu thập <strong>dữ liệu cá nhân cơ bản</strong> tối thiểu phục vụ giao dịch:</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Họ và tên, Số điện thoại liên hệ, Địa chỉ giao nhận hàng hóa, Email (nếu cung cấp).</li>
                    <li>Thông tin đơn hàng, lịch sử giao dịch, thông tin xuất hóa đơn VAT (nếu yêu cầu).</li>
                    <li>Dữ liệu kỹ thuật tối thiểu (phiên đăng nhập JWT, giỏ hàng) để duy trì hoạt động website.</li>
                  </ul>
                  <p>Nếp Tre <strong>không</strong> thu thập dữ liệu cá nhân nhạy cảm (số thẻ ngân hàng, sinh trắc học, dữ liệu sức khỏe...) trên hệ thống.</p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 3. Mục đích xử lý dữ liệu cá nhân</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Xác lập, thực hiện hợp đồng mua bán: xác nhận đơn, đóng gói, bàn giao vận chuyển, đối soát thanh toán VietQR/COD.</li>
                    <li>Thực hiện nghĩa vụ pháp lý: xuất hóa đơn GTGT, lưu trữ chứng từ kế toán – thuế, xử lý đổi trả và khiếu nại.</li>
                    <li>Tiếp thị &amp; chăm sóc khách hàng (gửi thông tin ưu đãi, câu chuyện làng nghề): <strong>chỉ thực hiện khi khách hàng chủ động tích chọn đồng ý riêng</strong>.</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 4. Cơ chế đồng ý chủ động (Opt-in) &amp; Tách bạch mục đích</h3>
                  <p>
                    Tại màn hình Thanh toán, Nếp Tre bố trí 02 ô xác nhận để trống mặc định (không tích sẵn):
                    (1) Đồng ý với Điều kiện giao dịch chung, Chính sách đổi trả và Chính sách bảo vệ dữ liệu cá nhân để thực hiện đơn hàng;
                    (2) Đồng ý nhận thông tin ưu đãi và câu chuyện làng nghề qua email/Zalo. Khách hàng có thể đặt hàng mà không cần tích ô số (2).
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 5. Chia sẻ dữ liệu với bên thứ ba</h3>
                  <p>
                    Nếp Tre cam kết không bán, cho thuê hoặc trao đổi dữ liệu cá nhân của khách hàng. Dữ liệu chỉ được chia sẻ ở mức tối thiểu cần thiết cho:
                    (i) Đối tác vận chuyển để giao nhận hàng; (ii) Đối tác thanh toán/ngân hàng để đối soát giao dịch; (iii) Cơ quan nhà nước có thẩm quyền khi có yêu cầu hợp pháp bằng văn bản.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 6. Thời gian lưu trữ &amp; An toàn dữ liệu</h3>
                  <p>
                    Dữ liệu được mã hóa đường truyền (HTTPS), băm mật khẩu một chiều và phân quyền truy cập nghiêm ngặt trong nội bộ.
                    Thông tin tài khoản được lưu cho đến khi khách hàng yêu cầu xóa; chứng từ giao dịch kế toán được lưu trữ theo thời hạn quy định của Luật Kế toán Việt Nam.
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h3 className="font-bold text-[#2B2B2B]">Điều 7. Quyền của chủ thể dữ liệu cá nhân</h3>
                  <p>Theo quy định pháp luật, khách hàng có đầy đủ các quyền sau đối với dữ liệu cá nhân của mình:</p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Quyền được biết, quyền đồng ý và quyền <strong>rút lại sự đồng ý</strong> đối với hoạt động xử lý/tiếp thị bất kỳ lúc nào.</li>
                    <li>Quyền truy cập, xem, chỉnh sửa hoặc yêu cầu cung cấp bản sao dữ liệu cá nhân.</li>
                    <li>Quyền yêu cầu xóa dữ liệu, hạn chế hoặc phản đối xử lý dữ liệu (trừ trường hợp pháp luật bắt buộc lưu trữ chứng từ thuế/kế toán).</li>
                    <li>Quyền khiếu nại, tố cáo, khởi kiện và yêu cầu bồi thường thiệt hại nếu dữ liệu bị xâm phạm.</li>
                  </ul>
                </section>
              </div>
            </>
          )}

          {/* Contact Box */}
          <div className="border-t border-[#E6DFD3] pt-5 flex flex-wrap items-center gap-4 text-xs text-[#5C5852]">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#8C6239]" /> Xã Thái Mỹ, Huyện Củ Chi, TP.HCM
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#8C6239]" /> 0909 000 248
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#8C6239]" /> lienhe@neptre.vn
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
