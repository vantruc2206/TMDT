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
  X,
  BookOpen,
  ExternalLink,
} from 'lucide-react';

const LEGAL_PDF_DOCS = {
  law91: {
    badge: 'QUỐC HỘI · Luật số 91/2025/QH15',
    title: 'Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15',
    subtitle: 'Thông qua ngày 26/06/2025 · Hiệu lực từ 01/01/2026 (23 trang)',
    url: '/legal/91qh.signed.pdf',
  },
  decree356: {
    badge: 'CHÍNH PHỦ · Số 356/2025/NĐ-CP',
    title: 'Nghị định số 356/2025/NĐ-CP quy định chi tiết Luật Bảo vệ dữ liệu cá nhân',
    subtitle: 'Ban hành ngày 31/12/2025 · Hiệu lực từ 01/01/2026 (71 trang)',
    url: '/legal/356-nd.signed.pdf',
  },
} as const;

export type PolicySection = 'terms' | 'shipping' | 'returns' | 'privacy';

interface PolicyPageProps {
  initialSection?: PolicySection;
  backLabel?: string;
  onBack: () => void;
}

const TABS: { id: PolicySection; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'terms', label: 'Chủ quản & Điều kiện GD', icon: FileText },
  { id: 'shipping', label: 'Vận chuyển & Đóng gói 3 lớp', icon: Truck },
  { id: 'returns', label: 'Đổi trả & Khiếu nại', icon: RotateCcw },
  { id: 'privacy', label: 'Bảo vệ dữ liệu cá nhân', icon: ShieldCheck },
];

export const PolicyPage: React.FC<PolicyPageProps> = ({
  initialSection = 'terms',
  backLabel = 'Quay lại cửa hàng Nếp Tre',
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<PolicySection>(initialSection);
  const [activeLegalDoc, setActiveLegalDoc] = useState<'law91' | 'decree356' | null>(null);

  useEffect(() => {
    if (!activeLegalDoc) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveLegalDoc(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLegalDoc]);

  const currentDoc = activeLegalDoc ? LEGAL_PDF_DOCS[activeLegalDoc] : null;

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
              Luật TMĐT 122/2025/QH15 · Luật Bảo vệ NTD 19/2023/QH15 · Luật BVDLCN 91/2025/QH15 · NĐ 356/2025 &amp; NĐ 248/2026/NĐ-CP
            </span>
          </div>
          <h1 className="font-serif-heading text-2xl sm:text-3xl font-semibold text-[#2B2B2B]">
            Điều Khoản &amp; Chính Sách Website Nếp Tre
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            Ban hành bởi <strong>Hộ kinh doanh Thủ công mỹ nghệ Nếp Tre</strong> · Phiên bản 1.0 · Có hiệu lực từ ngày 01/07/2026.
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
            <div className="space-y-6 text-[#5C5852]">
              <section className="space-y-2">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  1. Thông tin chủ quản website
                </h2>
                <p>
                  Website do <strong className="text-[#2B2B2B]">HỘ KINH DOANH THỦ CÔNG MỸ NGHỆ NẾP TRE</strong> (thương hiệu <strong>Nếp Tre</strong>) sở hữu và vận hành.
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Mã số đăng ký kinh doanh / Mã số thuế:</strong> 0319002026</li>
                  <li><strong>Địa chỉ:</strong> Xã Thái Mỹ, Huyện Củ Chi, TP. Hồ Chí Minh</li>
                  <li><strong>Điện thoại / Zalo:</strong> 0909 000 248 · <strong>Email:</strong> lienhe@neptre.vn</li>
                  <li><strong>Giờ tiếp nhận hỗ trợ:</strong> 08:00 – 21:00 hằng ngày</li>
                  <li><strong>Thông báo với cơ quan quản lý:</strong> Đang cập nhật số/ngày thông báo trên Hệ thống quản lý hoạt động thương mại điện tử của Bộ Công Thương.</li>
                </ul>
                <p>
                  Nếp Tre là nền tảng thương mại điện tử kinh doanh trực tiếp: Nếp Tre tự mua hàng từ làng nghề, hợp tác xã, xưởng sản xuất, tự bán và chịu trách nhiệm về hàng hóa bán ra. Nếp Tre không phải sàn trung gian cho người bán khác.
                </p>
              </section>

              <section className="space-y-3 border-t border-[#E6DFD3] pt-5">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  2. Điều kiện giao dịch chung
                </h2>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.1. Phạm vi áp dụng</h3>
                  <p>Các điều khoản này áp dụng cho mọi giao dịch mua hàng qua website và các kênh bán hàng chính thức của Nếp Tre. Khi đặt hàng, bạn xác nhận đã đọc và đồng ý với các điều khoản này cùng chính sách vận chuyển, đổi trả, khiếu nại và bảo vệ dữ liệu cá nhân.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.2. Người mua</h3>
                  <p>Người mua từ đủ 18 tuổi và có năng lực hành vi dân sự. Người dưới 18 tuổi chỉ đặt hàng khi có sự đồng ý và giám sát của cha, mẹ hoặc người giám hộ.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.3. Thông tin sản phẩm và giá</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Mỗi sản phẩm hiển thị tên, hình ảnh, chất liệu, kích thước, xuất xứ/làng nghề, hướng dẫn bảo quản và giá bán bằng đồng Việt Nam.</li>
                    <li>Giá bán là giá đã gồm các khoản bắt buộc theo quy định (nếu có). <strong>Phí vận chuyển và mọi chi phí khác được hiển thị riêng, rõ ràng trước khi bạn xác nhận đặt hàng.</strong> Nếp Tre không thu thêm khoản nào không được hiển thị trước.</li>
                    <li>Sản phẩm thủ công từ tre nứa có thể khác biệt nhẹ về vân, màu và kích thước so với ảnh minh họa. Mức sai lệch được ghi chú tại trang từng sản phẩm.</li>
                    <li>Giá và khuyến mại có thể thay đổi theo thời điểm. Giá áp dụng cho đơn là giá hiển thị tại lúc bạn xác nhận đặt hàng.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.4. Đặt hàng và giao kết hợp đồng</h3>
                  <ol className="list-decimal pl-5 space-y-1">
                    <li>Bạn chọn sản phẩm, kiểm tra giỏ hàng, nhập thông tin nhận hàng và chọn phương thức thanh toán.</li>
                    <li>Trước khi bấm xác nhận, hệ thống cho phép bạn rà soát và sửa lại nội dung đơn hàng.</li>
                    <li>Hợp đồng mua bán được giao kết khi Nếp Tre gửi xác nhận đơn hàng qua email, tin nhắn hoặc hiển thị trên website. Nếp Tre có thể từ chối hoặc hủy đơn khi sản phẩm hết hàng, giá hiển thị sai rõ ràng hoặc thông tin nhận hàng không xác thực; trong trường hợp này Nếp Tre thông báo cho bạn và hoàn lại toàn bộ số tiền đã thanh toán (nếu có).</li>
                    <li>Bạn có thể hủy hoặc sửa đơn miễn phí trước khi đơn được bàn giao cho đơn vị vận chuyển bằng cách liên hệ 0909 000 248.</li>
                  </ol>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.5. Thanh toán</h3>
                  <p>
                    Nếp Tre chấp nhận: (a) thanh toán khi nhận hàng (COD); (b) chuyển khoản VietQR vào tài khoản đứng tên chủ thể kinh doanh Nếp Tre. Nếp Tre chỉ nhận tiền vào tài khoản đứng tên chủ thể kinh doanh, không yêu cầu bạn chuyển khoản vào tài khoản cá nhân. <strong>Nếp Tre sẽ không bao giờ yêu cầu bạn cung cấp mã OTP hoặc mật khẩu ngân hàng.</strong>
                  </p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.6. Hạn chế bán hàng</h3>
                  <p>Hiện tại Nếp Tre giao hàng trong lãnh thổ Việt Nam. Mỗi đơn có thể có giới hạn số lượng đối với sản phẩm khuyến mại hoặc số lượng ít; nội dung giới hạn được ghi tại trang sản phẩm.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.7. Quyền và nghĩa vụ của Nếp Tre</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Cung cấp thông tin hàng hóa trung thực, đầy đủ; bán hàng đúng mô tả, đúng chất lượng đã công bố.</li>
                    <li>Giao hàng, đổi trả, hoàn tiền theo các chính sách tại website.</li>
                    <li>Bảo mật thông tin cá nhân của bạn theo Mục 7.</li>
                    <li>Lưu trữ dữ liệu đơn hàng và hợp đồng theo quy định pháp luật (tối thiểu 3 năm).</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.8. Quyền và nghĩa vụ của người mua</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Được cung cấp thông tin chính xác, đầy đủ về hàng hóa và giao dịch; được xuất hóa đơn/chứng từ khi có yêu cầu theo quy định.</li>
                    <li>Được đổi trả, hoàn tiền, khiếu nại theo Mục 5 và 6.</li>
                    <li>Cung cấp thông tin nhận hàng đúng và đầy đủ, thanh toán đúng hạn, nhận hàng theo lịch giao, không sử dụng website vào mục đích trái pháp luật.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.9. Hành vi không được phép</h3>
                  <p>Cung cấp thông tin giả mạo, can thiệp trái phép vào hệ thống website, sử dụng hình ảnh/nội dung của Nếp Tre cho mục đích thương mại khi chưa được đồng ý bằng văn bản.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.10. Bất khả kháng</h3>
                  <p>Nếp Tre không chịu trách nhiệm đối với chậm trễ hoặc không thực hiện được nghĩa vụ do sự kiện bất khả kháng (thiên tai, dịch bệnh, sự cố hạ tầng, quyết định của cơ quan nhà nước...). Nếp Tre sẽ thông báo sớm và đề xuất phương án: giao chậm hơn hoặc hủy đơn và hoàn tiền.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.11. Sở hữu trí tuệ</h3>
                  <p>Tên, thương hiệu, hình ảnh, nội dung trên website thuộc Nếp Tre hoặc được sử dụng hợp pháp. Nếp Tre chỉ công bố thông tin sản phẩm, xuất xứ, chứng nhận khi có tài liệu chứng minh.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">2.12. Luật áp dụng và giải quyết tranh chấp</h3>
                  <p>Các điều khoản này chịu sự điều chỉnh của pháp luật Việt Nam. Tranh chấp được ưu tiên giải quyết qua thương lượng theo Mục 6; nếu không thành, các bên có thể yêu cầu hòa giải, trọng tài hoặc Tòa án có thẩm quyền theo quy định pháp luật.</p>
                </div>
              </section>

              <section className="space-y-2 border-t border-[#E6DFD3] pt-5">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  8. Quỹ Đồng Hành Nếp Tre
                </h2>
                <p>
                  Nếp Tre trích <strong>2% giá trị sản phẩm</strong> (sau giảm giá/voucher, không gồm phí vận chuyển) của mỗi đơn hàng giao thành công và hết thời hạn đổi trả để chuyển tới{' '}
                  <a
                    href="http://nguoikhuyettathcm.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#2D5A27] underline"
                  >
                    Hội Bảo trợ Người khuyết tật và Trẻ mồ côi TP. Hồ Chí Minh
                  </a>
                  . Khoản này nằm sẵn trong giá bán, bạn không phải trả thêm. Nội dung công khai chứng từ theo kỳ tại chuyên mục “Quỹ Đồng Hành Nếp Tre”.
                </p>
              </section>

              <section className="space-y-1.5 border-t border-[#E6DFD3] pt-5">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  9. Điều khoản chung
                </h2>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Nếp Tre có thể cập nhật các điều khoản này; bản mới được đăng công khai kèm ngày hiệu lực. Đơn đặt trước ngày hiệu lực áp dụng điều khoản tại thời điểm đặt hàng.</li>
                  <li>Nếu một điều khoản bị vô hiệu, các điều khoản còn lại vẫn có hiệu lực.</li>
                  <li>Phiên bản hiện hành: 1.0 · Có hiệu lực từ: 01/07/2026.</li>
                </ul>
              </section>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="space-y-6 text-[#5C5852]">
              <section className="space-y-3">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  3. Chính sách vận chuyển và giao nhận
                </h2>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">3.1. Khu vực và đơn vị vận chuyển</h3>
                  <p>Giao hàng toàn quốc qua các đối tác vận chuyển (GHN, GHTK, Viettel Post, J&amp;T Express). Thông tin tracking được gửi cho bạn khi đơn được bàn giao.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">3.2. Phí vận chuyển</h3>
                  <p>Phí được tính theo khu vực và khối lượng/kích thước kiện hàng, hiển thị tại bước giỏ hàng/thanh toán trước khi bạn xác nhận. Đơn từ 250.000đ được hỗ trợ 100% phí vận chuyển tiêu chuẩn; đơn dưới 250.000đ đồng giá 25.000đ.</p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-[#2B2B2B]">3.3. Thời gian xử lý và giao hàng dự kiến</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border border-[#E6DFD3] rounded-xl overflow-hidden text-xs">
                      <thead className="bg-[#FAF8F5] text-[#2B2B2B]">
                        <tr>
                          <th className="p-3 border-b border-[#E6DFD3]">Khu vực</th>
                          <th className="p-3 border-b border-[#E6DFD3]">Xử lý đơn</th>
                          <th className="p-3 border-b border-[#E6DFD3]">Giao hàng dự kiến</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-[#E6DFD3]">
                          <td className="p-3 font-medium text-[#2B2B2B]">TP. Hồ Chí Minh</td>
                          <td className="p-3">1 ngày làm việc</td>
                          <td className="p-3">1–2 ngày làm việc</td>
                        </tr>
                        <tr className="border-b border-[#E6DFD3]">
                          <td className="p-3 font-medium text-[#2B2B2B]">Các tỉnh/thành khác</td>
                          <td className="p-3">1 ngày làm việc</td>
                          <td className="p-3">3–5 ngày làm việc</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-medium text-[#2B2B2B]">Vùng sâu, vùng xa, hải đảo</td>
                          <td className="p-3">1 ngày làm việc</td>
                          <td className="p-3">5–7 ngày làm việc</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p>Thời gian trên là dự kiến, có thể dài hơn vào dịp lễ, Tết, thời tiết xấu hoặc sự kiện bất khả kháng. Nếp Tre sẽ chủ động thông báo nếu đơn bị chậm.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">3.4. Kiểm tra khi nhận hàng</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Bạn được kiểm tra bên ngoài kiện hàng (niêm phong, rách, móp, ướt) trước khi nhận. Nếu kiện hàng có dấu hiệu hư hỏng rõ ràng, bạn có quyền từ chối nhận và liên hệ ngay với Nếp Tre.</li>
                    <li>Nếp Tre khuyến khích bạn quay video khi mở kiện hàng để việc xử lý đổi trả nhanh hơn. Đây là khuyến nghị, <strong>không phải điều kiện bắt buộc</strong>; bạn vẫn có thể chứng minh bằng hình ảnh hoặc chứng cứ khác.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">3.5. Giao hàng không thành công</h3>
                  <p>Đơn vị vận chuyển sẽ liên hệ giao lại 2–3 lần. Nếu không liên lạc được hoặc bạn không nhận hàng không có lý do chính đáng, đơn được hoàn về Nếp Tre; với đơn đã thanh toán trước, Nếp Tre hoàn tiền sau khi trừ phí vận chuyển phát sinh thực tế (nếu đã thông báo rõ trước).</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">3.6. Hàng thất lạc hoặc hư hỏng trong vận chuyển</h3>
                  <p>Nếp Tre chịu trách nhiệm làm việc với đơn vị vận chuyển và xử lý cho bạn theo chính sách đổi trả ở Mục 5.</p>
                </div>
              </section>

              <section className="space-y-2 border-t border-[#E6DFD3] pt-5">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  4. Quy chuẩn đóng gói 3 lớp
                </h2>
                <p>Sản phẩm tre nứa dễ bị móp, nứt, ẩm mốc, nên Nếp Tre đóng gói theo <strong>quy chuẩn 3 lớp</strong>:</p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li><strong>Lớp 1 – Bảo vệ trực tiếp, chống ẩm:</strong> bọc sản phẩm bằng màng/túi chống ẩm (kèm gói hút ẩm nếu có), các góc cạnh dễ hư được bọc riêng.</li>
                  <li><strong>Lớp 2 – Đệm chống sốc:</strong> giấy kraft, giấy bóng khí hoặc vật liệu đệm lấp kín khoảng trống, giữ sản phẩm cố định trong hộp.</li>
                  <li><strong>Lớp 3 – Thùng/hộp ngoài chịu lực:</strong> thùng carton 3–5 lớp dán kín, có tem niêm phong và nhãn ghi chú “hàng dễ vỡ”.</li>
                </ol>
                <p>
                  Cam kết đóng gói: mỗi kiện hàng được đóng gói và kiểm tra trước khi xuất kho làm căn cứ khi có tranh chấp về hư hỏng. Nếu sản phẩm hư hỏng do đóng gói chưa đủ bảo vệ hoặc do vận chuyển, Nếp Tre <strong>đổi mới 100% hoặc hoàn tiền</strong> theo Mục 5. Vật liệu đóng gói ưu tiên loại tái chế hoặc có thể tái sử dụng, phù hợp định hướng tiêu dùng xanh của Nếp Tre.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'returns' && (
            <div className="space-y-6 text-[#5C5852]">
              <section className="space-y-3">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  5. Chính sách đổi trả và hoàn tiền
                </h2>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">5.1. Trường hợp được đổi/hoàn tiền (chi phí do Nếp Tre chịu)</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Sản phẩm hư hỏng, nứt, vỡ, móp méo do vận chuyển hoặc đóng gói.</li>
                    <li>Giao sai sản phẩm, sai kích thước, sai số lượng so với đơn hàng.</li>
                    <li>Sản phẩm có lỗi từ nhà sản xuất hoặc bị mốc, mọt, không đúng mô tả đã công bố.</li>
                    <li>Sản phẩm không đúng với thông tin, hình ảnh, cam kết mà Nếp Tre đã niêm yết.</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">5.2. Thời hạn yêu cầu</h3>
                  <p>Bạn gửi yêu cầu trong vòng <strong>07 ngày</strong> kể từ ngày nhận hàng, qua Hotline/Zalo <strong>0909 000 248</strong> hoặc Email <strong>lienhe@neptre.vn</strong> kèm mã đơn hàng và hình ảnh hoặc video thể hiện tình trạng sản phẩm.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">5.3. Hình thức xử lý</h3>
                  <p>Bạn được chọn: (a) đổi sản phẩm mới cùng loại; (b) hoàn tiền toàn bộ giá trị sản phẩm; hoặc (c) hình thức khác do hai bên thỏa thuận. Với trường hợp 5.1, Nếp Tre chịu phí vận chuyển hai chiều.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">5.4. Thời hạn xử lý</h3>
                  <p>Nếp Tre phản hồi yêu cầu trong <strong>24 giờ làm việc</strong> và hoàn tất đổi hoặc hoàn tiền trong <strong>05 ngày làm việc</strong> kể từ khi xác nhận yêu cầu hợp lệ. Hoàn tiền về đúng phương thức bạn đã dùng để thanh toán (hoặc tài khoản bạn chỉ định đối với đơn COD).</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">5.5. Trường hợp không áp dụng</h3>
                  <p>Hư hỏng do sử dụng, bảo quản sai hướng dẫn; sản phẩm đã qua sử dụng hoặc bị thay đổi; sản phẩm đặt làm riêng theo yêu cầu (đã thông báo trước); khác biệt nhỏ về vân, màu, kích thước nằm trong phạm vi sai lệch tự nhiên đã ghi chú tại trang sản phẩm.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">5.6. Đổi ý</h3>
                  <p>Chưa áp dụng đổi trả vì lý do đổi ý đối với hàng thủ công dễ móp khi vận chuyển ngược lại (nội dung này được công khai rõ trước khi đặt hàng).</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">5.7. Đơn hủy, hoàn trả và Quỹ Đồng Hành</h3>
                  <p>Đơn bị hủy, hoàn trả hoặc đổi mới do lỗi vận chuyển không được tính vào khoản trích 2% của Quỹ Đồng Hành Nếp Tre.</p>
                </div>
              </section>

              <section className="space-y-3 border-t border-[#E6DFD3] pt-5">
                <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                  6. Tiếp nhận và giải quyết khiếu nại
                </h2>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">6.1. Kênh tiếp nhận</h3>
                  <p>Hotline/Zalo: <strong>0909 000 248</strong> · Email: <strong>lienhe@neptre.vn</strong>. Khi gửi, bạn cung cấp: họ tên, số điện thoại, mã đơn hàng, nội dung phản ánh và hình ảnh/video/chứng từ (nếu có).</p>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-[#2B2B2B]">6.2. Quy trình và thời hạn</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border border-[#E6DFD3] rounded-xl overflow-hidden text-xs">
                      <thead className="bg-[#FAF8F5] text-[#2B2B2B]">
                        <tr>
                          <th className="p-3 border-b border-[#E6DFD3]">Bước</th>
                          <th className="p-3 border-b border-[#E6DFD3]">Nội dung</th>
                          <th className="p-3 border-b border-[#E6DFD3]">Thời hạn</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-[#E6DFD3]">
                          <td className="p-3 font-bold">1</td>
                          <td className="p-3">Tiếp nhận, gửi xác nhận đã nhận phản ánh</td>
                          <td className="p-3">Trong 24 giờ làm việc</td>
                        </tr>
                        <tr className="border-b border-[#E6DFD3]">
                          <td className="p-3 font-bold">2</td>
                          <td className="p-3">Xác minh thông tin, trao đổi với bạn và đơn vị vận chuyển/nhà cung cấp</td>
                          <td className="p-3">03 ngày làm việc</td>
                        </tr>
                        <tr className="border-b border-[#E6DFD3]">
                          <td className="p-3 font-bold">3</td>
                          <td className="p-3">Phản hồi phương án giải quyết (đổi, hoàn tiền, bồi hoàn...)</td>
                          <td className="p-3">Không quá 07 ngày làm việc kể từ khi nhận yêu cầu</td>
                        </tr>
                        <tr>
                          <td className="p-3 font-bold">4</td>
                          <td className="p-3">Thực hiện phương án đã thống nhất</td>
                          <td className="p-3">Theo Mục 5.4</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p>Trường hợp phức tạp cần thêm thời gian, Nếp Tre sẽ thông báo lý do và thời hạn dự kiến cho bạn.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">6.3. Thương lượng và các biện pháp tiếp theo</h3>
                  <p>Nếp Tre tiếp nhận và tiến hành thương lượng khi bạn yêu cầu trong thời hạn 07 ngày làm việc kể từ ngày nhận được yêu cầu. Nếu thương lượng không đạt kết quả, bạn có thể đề nghị hòa giải, gửi phản ánh đến cơ quan quản lý nhà nước về bảo vệ người tiêu dùng hoặc khởi kiện tại Tòa án có thẩm quyền.</p>
                </div>

                <div>
                  <h3 className="font-bold text-[#2B2B2B]">6.4. Lưu trữ</h3>
                  <p>Nếp Tre lưu hồ sơ khiếu nại và kết quả xử lý để phục vụ đối chiếu và báo cáo khi cơ quan có thẩm quyền yêu cầu.</p>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-5 text-[#5C5852]">
              <h2 className="font-serif-heading text-xl font-semibold text-[#2D5A27]">
                7. Chính sách bảo vệ dữ liệu cá nhân
              </h2>
              <p>
                Nếp Tre xử lý dữ liệu cá nhân theo{' '}
                <button
                  type="button"
                  onClick={() => setActiveLegalDoc('law91')}
                  className="inline-flex items-center gap-1.5 font-bold text-[#2D5A27] underline decoration-[#2D5A27]/50 underline-offset-4 hover:text-[#1e3d1a] hover:decoration-[#1e3d1a] transition-colors cursor-pointer"
                  title="Nhấn để xem bản PDF Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15</span>
                </button>{' '}
                và{' '}
                <button
                  type="button"
                  onClick={() => setActiveLegalDoc('decree356')}
                  className="inline-flex items-center gap-1.5 font-bold text-[#2D5A27] underline decoration-[#2D5A27]/50 underline-offset-4 hover:text-[#1e3d1a] hover:decoration-[#1e3d1a] transition-colors cursor-pointer"
                  title="Nhấn để xem bản PDF Nghị định số 356/2025/NĐ-CP"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Nghị định 356/2025/NĐ-CP</span>
                </button>
                . <span className="text-xs text-[#8C6239]">(nhấn vào tên văn bản để xem chi tiết)</span>
              </p>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.1. Bên kiểm soát dữ liệu</h3>
                <p>Hộ kinh doanh Thủ công mỹ nghệ Nếp Tre (thông tin liên hệ tại Mục 1). Đầu mối phụ trách tiếp nhận yêu cầu về dữ liệu cá nhân: Bộ phận Quản lý Dữ liệu Nếp Tre, Email: <strong>lienhe@neptre.vn</strong>.</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.2. Dữ liệu chúng tôi thu thập</h3>
                <p>Họ tên, số điện thoại, email, địa chỉ nhận hàng; thông tin đơn hàng và lịch sử giao dịch; thông tin thanh toán ở mức cần thiết để đối soát (Nếp Tre không lưu số thẻ/mật khẩu ngân hàng); nội dung liên hệ/khiếu nại; dữ liệu kỹ thuật như địa chỉ IP, loại thiết bị, cookie. Nếp Tre <strong>không chủ động thu thập dữ liệu cá nhân nhạy cảm</strong> (ví dụ sức khỏe, tôn giáo, chính trị...).</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.3. Mục đích xử lý</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Bắt buộc để thực hiện đơn hàng:</strong> xác nhận, đóng gói, giao hàng, thanh toán, đổi trả, khiếu nại, xuất chứng từ.</li>
                  <li><strong>Tuân thủ nghĩa vụ pháp lý:</strong> lưu trữ chứng từ, dữ liệu giao dịch theo quy định.</li>
                  <li><strong>Tùy chọn (chỉ khi bạn đồng ý riêng):</strong> gửi ưu đãi, bản tin, khảo sát; cá nhân hóa trải nghiệm; phân tích cải thiện website.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.4. Cơ sở xử lý và sự đồng ý</h3>
                <p>Đối với mục đích tùy chọn, Nếp Tre chỉ xử lý khi có sự đồng ý rõ ràng, tự nguyện của bạn, thể hiện bằng thao tác chủ động trên website (tích chọn). Nếp Tre lưu lại bằng chứng đồng ý (thời điểm, nội dung và phiên bản điều khoản bạn đã đồng ý) để có thể kiểm chứng khi cần. Việc không đồng ý các mục đích tùy chọn <strong>không ảnh hưởng</strong> đến quyền mua hàng của bạn.</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.5. Chia sẻ dữ liệu</h3>
                <p>Nếp Tre chỉ chia sẻ dữ liệu ở mức cần thiết cho: đơn vị vận chuyển, đơn vị cung cấp dịch vụ thanh toán, nhà cung cấp hạ tầng website/email, cơ quan nhà nước có thẩm quyền khi có yêu cầu hợp pháp. Nếp Tre <strong>không bán dữ liệu cá nhân của bạn</strong>. Các bên nhận dữ liệu phải có nghĩa vụ bảo mật tương ứng.</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.6. Thời gian lưu trữ</h3>
                <p>Dữ liệu được lưu trong thời gian cần thiết cho mục đích đã nêu; dữ liệu đơn hàng, hợp đồng giao kết được lưu tối thiểu 3 năm theo quy định; dữ liệu phục vụ marketing được xóa hoặc ngừng xử lý khi bạn rút lại đồng ý.</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.7. Quyền của bạn</h3>
                <p>Bạn có quyền được biết, đồng ý hoặc không đồng ý, rút lại sự đồng ý, truy cập, chỉnh sửa, yêu cầu cung cấp, hạn chế xử lý, phản đối, yêu cầu xóa dữ liệu và khiếu nại, tố cáo theo quy định pháp luật. Gửi yêu cầu tới email <strong>lienhe@neptre.vn</strong> hoặc hotline <strong>0909 000 248</strong>. Nếp Tre xác minh danh tính người yêu cầu và phản hồi trong thời hạn luật định; Nếp Tre cam kết phản hồi ban đầu trong <strong>07 ngày làm việc</strong>. Việc rút đồng ý không ảnh hưởng đến tính hợp pháp của việc xử lý đã thực hiện trước đó.</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.8. Bảo mật và sự cố</h3>
                <p>Nếp Tre áp dụng biện pháp kỹ thuật và quản lý phù hợp (kết nối HTTPS, phân quyền truy cập, sao lưu). Khi xảy ra sự cố lộ, mất dữ liệu, Nếp Tre sẽ thông báo cho cơ quan có thẩm quyền và người bị ảnh hưởng theo quy định pháp luật.</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.9. Cookie</h3>
                <p>Website dùng cookie cần thiết cho giỏ hàng và đăng nhập; cookie phân tích/quảng cáo (nếu có) chỉ bật khi bạn đồng ý qua biểu ngữ cookie.</p>
              </div>

              <div>
                <h3 className="font-bold text-[#2B2B2B]">7.10. Mẫu đồng ý tại trang thanh toán (ô tích không được tích sẵn)</h3>
                <div className="mt-2 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD3] p-4 space-y-2 text-xs text-[#2B2B2B]">
                  <p>☐ Tôi đồng ý để Nếp Tre thu thập và xử lý họ tên, số điện thoại, địa chỉ, email của tôi nhằm xử lý đơn hàng, giao hàng, đổi trả và hỗ trợ sau bán, theo Chính sách bảo vệ dữ liệu cá nhân. <em>(bắt buộc để đặt hàng)</em></p>
                  <p>☐ Tôi đồng ý nhận thông tin ưu đãi, bản tin của Nếp Tre qua email/tin nhắn. Tôi có thể rút lại đồng ý bất cứ lúc nào. <em>(không bắt buộc)</em></p>
                  <p>☐ Tôi đã đọc và đồng ý với Điều kiện giao dịch chung, Chính sách vận chuyển, Chính sách đổi trả. <em>(bắt buộc để đặt hàng)</em></p>
                </div>
              </div>
            </div>
          )}

          {/* Contact Box */}
          <div className="border-t border-[#E6DFD3] pt-5 flex flex-wrap items-center gap-4 text-xs text-[#5C5852]">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#8C6239]" /> Xã Thái Mỹ, Huyện Củ Chi, TP.HCM
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#8C6239]" /> 0909 000 248 (08:00–21:00)
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#8C6239]" /> lienhe@neptre.vn
            </span>
          </div>
        </div>
      </div>

      {/* Modal hiển thị trực tiếp PDF gốc */}
      {currentDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-6"
          onClick={() => setActiveLegalDoc(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-doc-modal-title"
        >
          <div
            className="w-full max-w-5xl h-[90vh] bg-[#FAF8F5] border border-[#E6DFD3] rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 bg-white border-b border-[#E6DFD3] flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2D5A27]/10 text-[#2D5A27] text-xs font-semibold">
                  <Scale className="w-3.5 h-3.5" />
                  <span>{currentDoc.badge}</span>
                </div>
                <h2
                  id="legal-doc-modal-title"
                  className="font-serif-heading text-lg sm:text-xl font-bold text-[#2B2B2B]"
                >
                  {currentDoc.title}
                </h2>
                <p className="text-xs text-[#5C5852]">{currentDoc.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="p-2 rounded-full border border-[#E6DFD3] bg-[#FAF8F5] text-[#5C5852] hover:text-[#2B2B2B] hover:border-[#2D5A27] transition-colors shrink-0 cursor-pointer"
                aria-label="Đóng văn bản"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Embedded PDF */}
            <div className="flex-1 bg-[#EAE5DC] overflow-hidden">
              <iframe
                src={currentDoc.url}
                title={currentDoc.title}
                className="w-full h-full border-0"
              />
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-7 py-3 bg-white border-t border-[#E6DFD3] flex flex-wrap items-center justify-between gap-3">
              <a
                href={currentDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D5A27] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Mở PDF trong tab mới / Tải về</span>
              </a>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="px-5 py-2 rounded-full bg-[#2D5A27] text-white text-xs font-semibold hover:bg-[#23471e] transition-colors cursor-pointer"
              >
                Đóng văn bản
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
