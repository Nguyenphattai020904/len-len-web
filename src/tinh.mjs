// Tính tiền, giờ móc, kịp hay không, và soạn tin nhắn. Không đụng tới trang nên thử được bằng Node.
import { LOAI as SO_DO, bong, demMui } from "./len/bong.mjs";
import { MUI } from "./len/mui.mjs";
import { cachNgay, dungNgay, ngayChu, toiTay } from "./lich.mjs";
import { GIAO, GOI, LEN, LOAI, MON, TIEM, TOI_DA } from "./tiem.mjs";

const tim = (ds, id) => ds.find((x) => x.id === id);
export const loai = (id) => tim(LOAI, id);
export const len = (id) => tim(LEN, id);
export const mon = (id) => tim(MON, id);
if (LOAI.some((l) => !SO_DO.includes(l.id))) throw new Error("Có loại bông chưa có sơ đồ móc");

export const tien = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".") + "đ";
export const soDt = (sdt) => sdt.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3");
export const chuanSo = (s) => (s ?? "").replace(/[\s.-]/g, "").replace(/^\+?84/, "0");
export const gio = (phut) => {
  const [h, m] = [Math.floor(phut / 60), phut % 60];
  return [h && `${h} tiếng`, (m || !h) && `${m} phút`].filter(Boolean).join(" ");
};
const tron5 = (p) => Math.ceil(p / 5) * 5;

/** Số mũi và phút móc một bông: cộng giây của từng mũi, thêm giờ ráp, làm tròn lên 5 phút. */
export function motBong(id, khongLa = false) {
  const b = bong(id);
  const vong = khongLa ? b.vong.slice(0, -1) : b.vong;
  const d = demMui({ vong });
  const giay = Object.entries(d).reduce((a, [k, n]) => a + n * MUI[k].giay, 0);
  const rap = khongLa ? 5 : loai(id).rap;
  return { mui: Object.values(d).reduce((a, n) => a + n, 0), dem: d, giay, rap, phut: tron5(giay / 60 + rap) };
}

export const cachGoi = (n) => GOI.find((g) => n <= g.toi);
/** Tiền và giờ của cả đơn. so: mấy bông trong bó, hoặc mấy chậu, mấy cái móc khóa. */
export function tinh({ loai: id, mon: m, so }) {
  const l = loai(id);
  if (m === "bo") {
    const [g, b] = [cachGoi(so), motBong(id)];
    return {
      gia: so * l.gia + g.tien, phut: so * b.phut + g.phut,
      dong: [{ ten: `${so} ${l.goi} × ${tien(l.gia)}`, gia: so * l.gia }, { ten: "Giấy, nơ, công gói", gia: g.tien }],
      gioDong: [{ ten: `${so} ${l.goi} × ${b.phut} phút`, phut: so * b.phut }, { ten: "Bó và gói", phut: g.phut }],
    };
  }
  const x = mon(m);
  const b = motBong(id, x.khong_la);
  return {
    gia: so * (l.gia + x.tien), phut: so * (b.phut + x.phut),
    dong: [{ ten: `${so} ${x.goi} ${l.ten.toLowerCase()} × ${tien(l.gia + x.tien)}`, gia: so * (l.gia + x.tien) }],
    gioDong: [{ ten: `${so} ${x.goi} × ${b.phut + x.phut} phút`, phut: so * (b.phut + x.phut) }],
  };
}

/**
 * Có kịp không. don: { loai, mon, so, giao, can: ngày cần }.
 * ket: "chua_chon" | "qua_roi" | "kip" | "tre". Trễ thì kèm bot: còn mấy món là kịp (0 là chịu), doi: các loại đổi qua là kịp mà vẫn đủ số.
 */
export function kip(don, nay, dangDo) {
  const toi = (d) => toiTay(tinh(d).phut, don.giao, nay, dangDo);
  const tay = toi(don);
  if (!dungNgay(don.can)) return { ket: "chua_chon", tay };
  if (don.can < nay) return { ket: "qua_roi", tay };
  const du = cachNgay(tay, don.can);
  if (du >= 0) return { ket: "kip", tay, du };
  let bot = 0;
  for (let n = don.so - 1; n > 0 && !bot; n--) if (toi({ ...don, so: n }) <= don.can) bot = n;
  const doi = LOAI.filter((l) => l.id !== don.loai && toi({ ...don, loai: l.id }) <= don.can).map((l) => l.id);
  return { ket: "tre", tay, du, bot, doi };
}

/* Mã bông để gửi link: loại rồi ba cuộn len, mỗi thứ một ký tự. */
const vt = (ds, id) => ds.findIndex((x) => x.id === id).toString(36);
export const maHoa = (d) => vt(LOAI, d.loai) + d.len.map((x) => vt(LEN, x)).join("");
export function giaiMa(ma) {
  if (!/^[0-9a-z]{4}$/.test(ma ?? "")) return null;
  const l = LOAI[parseInt(ma[0], 36)];
  const ds = [...ma.slice(1)].map((c) => LEN[parseInt(c, 36)]?.id);
  return l && ds.every(Boolean) ? { loai: l.id, len: ds } : null;
}
export const kepSo = (n) => Math.min(TOI_DA, Math.max(1, Math.round(+n) || 1));

const thuong = (s) => s[0].toLowerCase() + s.slice(1);
export const taMon = (d) => (d.mon === "bo" ? `${d.so > 1 ? "Bó " : ""}${d.so} ${loai(d.loai).goi}` : `${d.so} ${mon(d.mon).goi} ${loai(d.loai).goi}`);
/** Tin khách gửi cho tiệm, mỗi phần tử một dòng. Chỗ chưa điền để ba chấm. */
export function tinNhan(d, { ten, dt, the, kin } = {}) {
  const l = loai(d.loai);
  const t = tinh(d);
  const phan = l.phan.map((p, i) => [p, d.len[i]]).slice(0, mon(d.mon).khong_la ? 2 : 3);
  const g = tim(GIAO, d.giao);
  return [
    `Chào tiệm ${TIEM.ten}, mình muốn đặt hoa len.`,
    `${taMon(d)}.`,
    `Len: ${phan.map(([p, m]) => `${thuong(p)} ${len(m).ten} (${len(m).ta})`).join(", ")}.`,
    `Tạm tính ${tien(t.gia)}, móc chừng ${gio(t.phut)}.`,
    `Ngày cần: ${dungNgay(d.can) ? ngayChu(d.can) : "..."}, ${g.tin}.`,
    ...(the?.trim() ? [`Thẻ ghi: “${the.trim()}”`] : []),
    ...(kin ? ["Gói kín giúp mình, đừng ghi tên tiệm ngoài hộp."] : []),
    `Mình tên ${ten?.trim() || "..."}, số ${/^0\d{9}$/.test(chuanSo(dt)) ? soDt(chuanSo(dt)) + "." : "..."}`,
    `Xem bông: ${TIEM.web}?b=${maHoa(d)}`,
  ];
}
