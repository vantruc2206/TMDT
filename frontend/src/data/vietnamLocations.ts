export interface VietnamProvince {
  name: string;
  wards: string[];
}

// Danh sách dự phòng 34 Tỉnh / Thành phố Việt Nam sau sáp nhập (Nghị quyết 202/2025/QH15)
export const VIETNAM_34_PROVINCES: VietnamProvince[] = [
  { name: 'TP. Hồ Chí Minh', wards: ['Phường Sài Gòn', 'Phường Bến Thành', 'Phường Cầu Ông Lãnh', 'Phường Tân Định', 'Xã Thái Mỹ', 'Xã Củ Chi'] },
  { name: 'Thành phố Hà Nội', wards: ['Phường Hoàn Kiếm', 'Phường Ba Đình', 'Phường Đống Đa', 'Phường Cầu Giấy', 'Phường Hai Bà Trưng'] },
  { name: 'Thành phố Đà Nẵng', wards: ['Phường Hải Châu', 'Phường Thanh Khê', 'Phường Sơn Trà', 'Phường Ngũ Hành Sơn'] },
  { name: 'Thành phố Hải Phòng', wards: ['Phường Hồng Bàng', 'Phường Ngô Quyền', 'Phường Lê Chân', 'Phường Thủy Nguyên'] },
  { name: 'Thành phố Cần Thơ', wards: ['Phường Ninh Kiều', 'Phường Cái Khế', 'Phường Bình Thủy', 'Phường Cái Răng'] },
  { name: 'Thành phố Huế', wards: ['Phường Thuận Hóa', 'Phường Phú Xuân', 'Phường Hương Thủy'] },
  { name: 'Tỉnh An Giang', wards: ['Phường Long Xuyên', 'Phường Châu Đốc', 'Phường Rạch Giá', 'Đặc khu Phú Quốc'] },
  { name: 'Tỉnh Bắc Ninh', wards: ['Phường Kinh Bắc', 'Phường Võ Cường', 'Phường Bắc Giang'] },
  { name: 'Tỉnh Cà Mau', wards: ['Phường An Xuyên', 'Phường Tân Thành', 'Phường Bạc Liêu'] },
  { name: 'Tỉnh Cao Bằng', wards: ['Phường Thục Phán', 'Phường Nùng Trí Cao'] },
  { name: 'Tỉnh Đắk Lắk', wards: ['Phường Buôn Ma Thuột', 'Phường Tuy Hòa'] },
  { name: 'Tỉnh Điện Biên', wards: ['Phường Điện Biên Phủ', 'Phường Mường Lay'] },
  { name: 'Tỉnh Đồng Nai', wards: ['Phường Trấn Biên', 'Phường Tam Hiệp', 'Phường Long Khánh', 'Phường Bình Phước'] },
  { name: 'Tỉnh Đồng Tháp', wards: ['Phường Cao Lãnh', 'Phường Sa Đéc', 'Phường Mỹ Tho'] },
  { name: 'Tỉnh Gia Lai', wards: ['Phường Pleiku', 'Phường Quy Nhơn'] },
  { name: 'Tỉnh Hà Tĩnh', wards: ['Phường Thành Sen', 'Phường Sông Trí'] },
  { name: 'Tỉnh Hưng Yên', wards: ['Phường Phố Hiến', 'Phường Thái Bình'] },
  { name: 'Tỉnh Khánh Hòa', wards: ['Phường Nha Trang', 'Phường Cam Ranh', 'Phường Phan Rang'] },
  { name: 'Tỉnh Lai Châu', wards: ['Phường Tân Phong', 'Phường Đoàn Kết'] },
  { name: 'Tỉnh Lạng Sơn', wards: ['Phường Lương Văn Tri', 'Phường Đông Kinh'] },
  { name: 'Tỉnh Lào Cai', wards: ['Phường Lào Cai', 'Phường Yên Bái', 'Phường Sa Pa'] },
  { name: 'Tỉnh Lâm Đồng', wards: ['Phường Xuân Hương - Đà Lạt', 'Phường Bảo Lộc', 'Phường Phan Thiết'] },
  { name: 'Tỉnh Nghệ An', wards: ['Phường Trường Vinh', 'Phường Thành Vinh', 'Phường Cửa Lò'] },
  { name: 'Tỉnh Ninh Bình', wards: ['Phường Hoa Lư', 'Phường Nam Định', 'Phường Phủ Lý'] },
  { name: 'Tỉnh Phú Thọ', wards: ['Phường Việt Trì', 'Phường Vĩnh Yên', 'Phường Hòa Bình'] },
  { name: 'Tỉnh Quảng Ngãi', wards: ['Phường Cẩm Thành', 'Phường Kon Tum'] },
  { name: 'Tỉnh Quảng Ninh', wards: ['Phường Hạ Long', 'Phường Bãi Cháy', 'Phường Cẩm Phả', 'Phường Móng Cái'] },
  { name: 'Tỉnh Quảng Trị', wards: ['Phường Đông Hà', 'Phường Đồng Hới'] },
  { name: 'Tỉnh Sơn La', wards: ['Phường Tô Hiệu', 'Phường Mộc Châu'] },
  { name: 'Tỉnh Tây Ninh', wards: ['Phường Tân Ninh', 'Phường Long Hoa', 'Phường Long An'] },
  { name: 'Tỉnh Thái Nguyên', wards: ['Phường Phan Đình Phùng', 'Phường Bắc Kạn'] },
  { name: 'Tỉnh Thanh Hóa', wards: ['Phường Hạc Thành', 'Phường Sầm Sơn'] },
  { name: 'Tỉnh Tuyên Quang', wards: ['Phường Minh Xuân', 'Phường Hà Giang 1'] },
  { name: 'Tỉnh Vĩnh Long', wards: ['Phường Long Châu', 'Phường Bến Tre', 'Phường Trà Vinh'] },
];

export const FALLBACK_PROVINCES = VIETNAM_34_PROVINCES;

let cachedProvinces: VietnamProvince[] | null = null;

export async function getVietnamLocations(): Promise<VietnamProvince[]> {
  if (cachedProvinces) return cachedProvinces;
  try {
    const res = await fetch('https://provinces.open-api.vn/api/v2/?depth=2');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        cachedProvinces = data.map((p: any) => ({
          name: p.name.replace(/^Thành phố Hồ Chí Minh$/, 'TP. Hồ Chí Minh'),
          wards: (p.wards || []).map((w: any) => w.name),
        }));
        return cachedProvinces;
      }
    }
  } catch {
    // Fallback offline
  }
  return VIETNAM_34_PROVINCES;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Loại bỏ phần Phường/Xã và Tỉnh/TP bị người dùng gõ lặp ở cuối ô "Số nhà, tên đường"
 */
export function cleanDetailAddress(detail: string, ward?: string, province?: string): string {
  let cleaned = (detail || '').trim();
  if (!cleaned) return '';

  const rawPatterns: string[] = [];
  if (province) {
    rawPatterns.push(province);
    if (province.includes('Hồ Chí Minh')) {
      rawPatterns.push('Thành phố Hồ Chí Minh', 'TP. Hồ Chí Minh', 'TP Hồ Chí Minh', 'TP.HCM', 'TPHCM', 'TP HCM', 'Hồ Chí Minh', 'Sài Gòn');
    }
    const shortProv = province.replace(/^(Thành phố|TP\.|Tỉnh)\s+/i, '').trim();
    if (shortProv) rawPatterns.push(shortProv);
  }
  if (ward) {
    rawPatterns.push(ward);
    const shortWard = ward.replace(/^(Phường|Xã|Thị trấn|Đặc khu)\s+/i, '').trim();
    if (shortWard && shortWard.length >= 3) rawPatterns.push(shortWard);
  }

  // Ưu tiên khớp chuỗi dài nhất trước (ví dụ "thành phố hồ chí minh" trước "hồ chí minh")
  const patterns = Array.from(new Set(rawPatterns))
    .filter((p) => p && p.length >= 2)
    .sort((a, b) => b.length - a.length);

  let changed = true;
  while (changed) {
    changed = false;
    for (const p of patterns) {
      const re = new RegExp(`(?:,\\s*|\\s*-\\s*|\\s+)${escapeRegExp(p)}\\.?$`, 'i');
      const next = cleaned.replace(re, '').trim();
      if (next !== cleaned) {
        cleaned = next.replace(/[,\s-]+$/, '').trim();
        changed = true;
        break;
      }
    }
  }
  return cleaned;
}

/**
 * Ghép địa chỉ đầy đủ (34 tỉnh -> Phường/Xã) không bị trùng lặp
 */
export function formatFullAddress(detail: string, ward?: string, province?: string): string {
  const cleanDetail = cleanDetailAddress(detail, ward, province);
  const parts: string[] = [];
  if (cleanDetail) parts.push(cleanDetail);

  const lowerDetail = cleanDetail.toLowerCase();
  if (ward && !lowerDetail.includes(ward.toLowerCase())) {
    parts.push(ward);
  }
  if (province && !lowerDetail.includes(province.toLowerCase())) {
    parts.push(province);
  }
  return parts.join(', ');
}
