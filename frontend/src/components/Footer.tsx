import React from 'react';
import { ShieldCheck, Phone, Mail, MapPin, ExternalLink } from 'lucide-react';

import { PolicySection } from '../pages/PolicyPage';

interface FooterProps {
  onOpenChat?: () => void;
  onOpenPolicy?: (section: PolicySection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPolicy }) => {
  return (
    <footer className="relative bg-[#2B1A10] pt-14 pb-24 md:pb-10 text-[#FAF8F4] overflow-hidden">
      {/* Subtle Bamboo-Gold Top Accent Strip */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#2C5E2E] via-[#B68942] to-[#2C5E2E]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Cột 1 – Thông tin chủ quản (Nghị định 248/2026/NĐ-CP) */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-2xl bg-[#FAF8F4]/10 border border-white/10">
                <img
                  src="/images/neptre/logo.png"
                  alt="Logo Nếp Tre"
                  className="w-12 h-12 object-contain"
                />
              </div>
              <div>
                <div className="font-serif-heading font-bold text-xl text-[#FAF8F4] leading-none">
                  Nếp Tre
                </div>
                <div className="text-[10px] tracking-[0.16em] uppercase text-[#F3D58D] font-semibold mt-1">
                  Giữ nếp Việt trong từng sợi đan
                </div>
              </div>
            </div>

            <div className="text-xs text-[#E2D7C5]/90 space-y-2 leading-relaxed pt-1">
              <p className="font-bold text-[#FAF8F4] tracking-wide">HỘ KINH DOANH THỦ CÔNG MỸ NGHỆ NẾP TRE</p>
              <p className="text-[#D0C2B0]">Mã số thuế: 031xxxxxxx · Nơi cấp: TP. Hồ Chí Minh</p>
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#F3D58D] shrink-0 mt-0.5" />
                <span>Trụ sở và Kho: TP. Hồ Chí Minh</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#F3D58D] shrink-0" />
                <span>Hotline / Zalo: 0396938628 (08:30 – 20:00 hàng ngày)</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#F3D58D] shrink-0" />
                <span>Email: trucxauzai2@gmail.com</span>
              </p>
            </div>
          </div>

          {/* Cột 2 – Chính sách & Quy định */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="font-serif-heading text-base font-semibold text-[#FAF8F4]">
              Chính sách &amp; Quy định
            </h4>
            <ul className="space-y-2.5 text-xs text-[#E2D7C5]/90">
              {[
                { key: 'terms' as PolicySection, label: 'Điều kiện giao dịch chung' },
                { key: 'shipping' as PolicySection, label: 'Chính sách vận chuyển; Đóng gói 3 lớp' },
                { key: 'returns' as PolicySection, label: 'Chính sách đổi trả 100% và giải quyết khiếu nại' },
                { key: 'privacy' as PolicySection, label: 'Chính sách bảo vệ dữ liệu cá nhân (NĐ 356/2025)' },
              ].map((item) => (
                <li key={item.key}>
                  <button
                    onClick={() => onOpenPolicy?.(item.key)}
                    className="group inline-flex items-center gap-2 hover:text-[#F3D58D] transition-colors cursor-pointer text-left"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#B68942] group-hover:scale-150 transition-transform" />
                    <span>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 3 – Chứng nhận Bộ Công Thương */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="font-serif-heading text-base font-semibold text-[#FAF8F4]">
              Chứng nhận pháp lý
            </h4>
            <a
              href="http://online.gov.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-[#2C5E2E] text-white px-4 py-3 rounded-2xl text-xs font-semibold shadow-md hover:bg-[#224924] border border-[#3E7A40] transition-all hover:-translate-y-0.5"
            >
              <ShieldCheck className="w-5 h-5 text-[#F3D58D] shrink-0" />
              <div className="text-[11px] leading-tight">
                <span className="block font-bold tracking-wider">ĐÃ THÔNG BÁO</span>
                <span className="block opacity-95">BỘ CÔNG THƯƠNG</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
            <p className="text-xs text-[#D0C2B0] leading-relaxed [text-wrap:pretty]">
              Website tuân thủ quy định công khai thông tin thương mại điện tử theo Nghị định 248/2026/NĐ-CP.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#C4B4A0]">
          <p>© 2026 Hộ kinh doanh Thủ công mỹ nghệ Nếp Tre. Tất cả quyền được bảo lưu.</p>
          <p className="text-[#F3D58D]/90 font-medium">Thủ công làng nghề Việt · Quỹ Đồng Hành Nếp Tre (2%)</p>
        </div>
      </div>
    </footer>
  );
};
