// Vẽ một danh sách món (xepBo, xepChau, xepNo...) lên mảng khung đang có của thợ. Hình đã đưa lên card thì nhớ lại dùng tiếp.
import { mauLen } from "./tho.js";

const kho = new WeakMap();
const TRANG = "#f8f5ee";
/** ds: các món. hex: ba màu nhụy, cánh, lá. to: phóng mấy lần so với cỡ gốc. */
export function veCanh(tho, ds, hex, to = 1) {
  if (!kho.has(tho)) kho.set(tho, new Map());
  const nho = kho.get(tho);
  const bon = [...hex, TRANG].map(mauLen);
  for (const m of ds) {
    if (!nho.has(m.khoa)) {
      if (nho.size > 40) { const [k, h] = nho.entries().next().value; tho.bo(h); nho.delete(k); }
      nho.set(m.khoa, tho.nap(m.mau));
    }
    let { x, y } = m;
    if (m.tam) { // xoay quanh điểm này chứ không quanh gốc hình
      const n = m.nhin;
      x -= (n[0] * m.tam[0] + n[4] * m.tam[1]) * m.tl;
      y += (n[1] * m.tam[0] + n[5] * m.tam[1]) * m.tl;
    }
    tho.lenTren();
    tho.ve(nho.get(m.khoa), { nhin: m.nhin, tl: m.tl * to, x: x * to, y: y * to, mau: m.doiNhom ? [0, 1, 2, 3].map((i) => bon[m.doiNhom[i] ?? m.doiNhom[0]]) : bon });
  }
}
/** Khung nhìn cho một bông vừa khít ô w x h. */
export function vuaKhung(b, w, h, le = 0.04) {
  const g = (b.khung ??= (() => {
    const k = [1e9, -1e9, 1e9, -1e9];
    for (let i = 0; i < b.mau.length; i += 10) { k[0] = Math.min(k[0], b.mau[i]); k[1] = Math.max(k[1], b.mau[i]); k[2] = Math.min(k[2], b.mau[i + 1]); k[3] = Math.max(k[3], b.mau[i + 1]); }
    return k;
  })());
  const tl = Math.min((w * (1 - le * 2)) / (g[1] - g[0] + 0.8), (h * (1 - le * 2)) / (g[3] - g[2] + 0.8));
  return { tl, x: w / 2 - ((g[0] + g[1]) / 2) * tl, y: h / 2 + ((g[2] + g[3]) / 2) * tl };
}
