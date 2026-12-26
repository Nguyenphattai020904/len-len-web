// Tính ngày xong. Ngày viết dạng "2027-01-05", tính theo giờ Việt Nam, không dính tới giờ của máy đang mở trang.
import { DANG_DO, GIAO, NGHI_DAI, NGHI_TUAN, THO } from "./tiem.mjs";

const NGAY = 864e5;
const so = (iso) => Date.parse(iso + "T00:00:00Z");
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Hôm nay ở Việt Nam (UTC+7, không đổi giờ mùa hè). */
export const homNay = (luc = Date.now()) => iso(+luc + 7 * 36e5);
export const themNgay = (ngay, n) => iso(so(ngay) + n * NGAY);
export const cachNgay = (a, b) => Math.round((so(b) - so(a)) / NGAY);
export const thu = (ngay) => new Date(so(ngay)).getUTCDay();
export const dungNgay = (s) => /^\d{4}-\d\d-\d\d$/.test(s ?? "") && !Number.isNaN(so(s)) && iso(so(s)) === s;

export const PHUT_NGAY = THO.reduce((a, [, p]) => a + p, 0);
/** Vì sao hôm đó không móc, "" nếu có móc. */
export const nghi = (ngay) => {
  const dai = NGHI_DAI.find(([a, b]) => ngay >= a && ngay <= b);
  return dai ? dai[2] : thu(ngay) === NGHI_TUAN ? "nghỉ Chủ nhật" : "";
};

/**
 * Xếp việc từ ngày mai: làm cho hết đơn dở của khách trước, rồi tới đơn này.
 * Trả về từng ngày { ngay, nghi, truoc: phút cho đơn trước, minh: phút cho đơn này } và ngày móc xong.
 */
export function xep(phut, nay, dangDo = DANG_DO) {
  let [truoc, minh] = [dangDo, phut];
  const ngay = [];
  let xong = nay;
  for (let i = 1; minh > 0; i++) {
    const d = themNgay(nay, i);
    const vi = nghi(d);
    let con = vi ? 0 : PHUT_NGAY;
    const a = Math.min(con, truoc);
    con -= a;
    const b = Math.min(con, minh);
    truoc -= a;
    minh -= b;
    ngay.push({ ngay: d, nghi: vi, truoc: a, minh: b });
    if (b) xong = d;
  }
  return { ngay, xong };
}
/** Ngày tới tay khách. */
export const toiTay = (phut, giao, nay, dangDo) => themNgay(xep(phut, nay, dangDo).xong, GIAO.find((g) => g.id === giao).ngay);

const THU = ["Chủ nhật", "thứ Hai", "thứ Ba", "thứ Tư", "thứ Năm", "thứ Sáu", "thứ Bảy"];
export const ngayChu = (ngay, nam = true) => {
  const [y, m, d] = ngay.split("-").map(Number);
  return `${THU[thu(ngay)]} ${d}/${m}${nam ? "/" + y : ""}`;
};
/** Lần tới của một ngày trong năm. */
export const lanToi = (thang, ngay, nay) => {
  const f = (y) => `${y}-${String(thang).padStart(2, "0")}-${String(ngay).padStart(2, "0")}`;
  const y = +nay.slice(0, 4);
  return f(y) >= nay ? f(y) : f(y + 1);
};
