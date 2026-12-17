import React from 'react';
import { ShieldCheck, Phone, Mail, MapPin, ExternalLink } from 'lucide-react';

import { PolicySection } from '../pages/PolicyPage';

interface FooterProps {
  onOpenChat?: () => void;
  onOpenPolicy?: (section: PolicySection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPolicy }) => {
  return (
    <footer className="bg-[#F3EFE8] border-t border-[#E6DFD3] pt-12 pb-24 md:pb-10 text-[#2B2B2B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#E6DFD3]">
          {/* Cột 1 – Thông tin chủ quản (Nghị định 248/2026/NĐ-CP) */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/neptre/logo.jpg"
                alt="Logo Nếp Tre"
                className="w-10 h-10 rounded-xl object-cover border border-[#E6DFD3]"
              />
              <div>
                <div className="font-serif-heading font-bold text-lg text-[#2B2B2B] leading-none">
                  Nếp Tre
                </div>
                <div className="text-[10px] tracking-[0.12em] uppercase text-[#8C6239] font-semibold mt-0.5">
                  Giữ nếp Việt trong từng sợi đan
                </div>
              </div>
            </div>

            <div className="text-xs text-[#5C5852] space-y-1.5 leading-relaxed pt-2">
              <p className="font-bold text-[#2B2B2B]">HỘ KINH DOANH THỦ CÔNG MỸ NGHỆ NẾP TRE</p>
              <p>Mã số thuế: 0319002026 · Nơi cấp: Sở KH&amp;ĐT TP. Hồ Chí Minh</p>
              <p className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8C6239] shrink-0 mt-0.5" />
                <span>Trụ sở &amp; Kho: Xã Thái Mỹ, Huyện Củ Chi, TP. Hồ Chí Minh</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#8C6239] shrink-0" />
                <span>Hotline / Zalo B2B: 0909 000 248 (08:30 – 20:00 hàng ngày)</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#8C6239] shrink-0" />
                <span>Email: lienhe@neptre.vn</span>
              </p>
            </div>
          </div>

          {/* Cột 2 – Chính sách & Quy định */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-serif-heading text-sm font-semibold text-[#2B2B2B]">
              Chính sách &amp; Quy định
            </h4>
            <ul className="space-y-2 text-xs text-[#5C5852]">
              <li>
                <button
                  onClick={() => onOpenPolicy?.('terms')}
                  className="hover:text-[#2D5A27] transition-colors cursor-pointer text-left"
                >
                  Điều kiện giao dịch chung
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenPolicy?.('shipping')}
                  className="hover:text-[#2D5A27] transition-colors cursor-pointer text-left"
                >
                  Chính sách vận chuyển &amp; Đóng gói 3 lớp
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenPolicy?.('returns')}
                  className="hover:text-[#2D5A27] transition-colors cursor-pointer text-left"
                >
                  Chính sách đổi trả 100% &amp; Giải quyết khiếu nại
                </button>
              </li>
              <li>
                <button
                  onClick={() => onOpenPolicy?.('privacy')}
                  className="hover:text-[#2D5A27] transition-colors cursor-pointer text-left"
                >
                  Chính sách bảo vệ dữ liệu cá nhân (NĐ 356/2025)
                </button>
              </li>
            </ul>
          </div>

          {/* Cột 3 – Chứng nhận Bộ Công Thương */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-serif-heading text-sm font-semibold text-[#2B2B2B]">
              Chứng nhận pháp lý
            </h4>
            <a
              href="http://online.gov.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-[#2D5A27] text-white px-4 py-2.5 rounded-xl text-xs font-semibold shadow-xs hover:bg-[#23471E] transition-colors"
            >
              <ShieldCheck className="w-5 h-5 text-[#F3D58D]" />
              <div className="text-[11px] leading-tight">
                <span className="block font-bold tracking-wider">ĐÃ THÔNG BÁO</span>
                <span className="block opacity-95">BỘ CÔNG THƯƠNG</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
            <p className="text-xs text-[#5C5852] leading-relaxed [text-wrap:pretty]">
              Website tuân thủ quy định công khai thông tin thương mại điện tử theo Nghị định 248/2026/NĐ-CP.
            </p>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#5C5852]">
          <p>© 2026 Hộ kinh doanh Thủ công mỹ nghệ Nếp Tre. Tất cả quyền được bảo lưu.</p>
          <p>Thủ công làng nghề Việt · Quỹ Đồng Hành Nếp Tre (2%)</p>
        </div>
      </div>
    </footer>
  );
};
