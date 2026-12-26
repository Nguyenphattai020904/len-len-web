// Xếp bó: mỗi bông đứng đâu, nghiêng về đâu. Tính theo khung 520 x 600, chỗ buộc nơ ở (260, 455).
import { bong } from "./bong.mjs";
import { COT } from "./mui.mjs";
import { chau, congThang, no, soi } from "./mon.mjs";
import { xoay } from "./tho.js";

export const KHUNG = [520, 600];
const BUOC = [260, 455];
const { sin, cos, sqrt, min, max } = Math;

/** Bán kính nhìn thấy của phần bông, đơn vị len. */
const TAM = { cuc: [0, 0, 8.9], huong_duong: [0, 0, 11.2], mai: [0, 0, 5.4], hong: [0, 0.2, 5.3], tulip: [0, 3.7, 4.1], oai_huong: [0, 6, 6.6] };
const TAY = { // xếp tay cho số ít, đơn vị là đường kính một bông
  1: [[0, 0.1]],
  2: [[-0.42, -0.1], [0.42, 0.12]],
  3: [[0.04, -0.4], [-0.42, 0.22], [0.42, 0.27]],
  4: [[-0.08, -0.55], [-0.6, -0.02], [0.56, -0.08], [0, 0.34]],
  5: [[-0.32, -0.5], [0.4, -0.52], [-0.68, 0.12], [0.68, 0.1], [0, 0.26]],
  9: [[-0.42, -0.86], [0.36, -0.9], [-0.98, -0.42], [0.96, -0.46], [-0.02, -0.38], [-0.62, 0.12], [0.6, 0.08], [-0.98, 0.3], [0.02, 0.38]],
};
/** Chỗ đứng của n bông tròn, từ sau ra trước. */
function choTron(n) {
  if (TAY[n]) return TAY[n];
  const ds = Array.from({ length: n }, (_, i) => { const r = 0.42 * sqrt(i + 0.35), a = i * 2.39996 + 0.5; return [r * cos(a) * 1.08, r * sin(a) * 0.9 - 0.22]; });
  return ds.sort((a, b) => a[1] - b[1]);
}
const CO = [[1, 250], [2, 215], [3, 200], [4, 180], [5, 168], [7, 150], [9, 136], [12, 120]];
export const TOI_DA_VE = 12;

/**
 * Trả về các món cần vẽ, từ sau ra trước: { mau: hình, toi, nhin, tl, x, y, len: cuộn nào cho mỗi nhóm }.
 * Nhóm 0, 1, 2 là nhụy, cánh, lá.
 */
export function xepBo(id, so) {
  const n = min(TOI_DA_VE, so);
  const b = bong(id);
  const la = b.mau.slice(b.mauLa * COT, b.mauCong * COT);
  const dauBong = b.mau.slice(0, b.mauLa * COT);
  const co = (CO.find(([k]) => n <= k) ?? CO.at(-1))[1];
  const ra = [];
  const [, ty, br] = TAM[id];
  const goc = b.gocLa;
  const themLa = (x, y, quay, tl) => ra.push({ khoa: id + "-la", mau: la, nhin: xoay(0, 0, quay), tl, x, y, tam: goc });
  if (b.dung) { // tulip, oải hương: xòe như nan quạt, cành dài ngắn khác nhau
    const cao = id === "tulip" ? { 1: 200, 3: 165, 5: 145, 9: 118, 12: 105 } : { 1: 270, 3: 235, 5: 210, 9: 180, 12: 165 };
    const h = cao[Object.keys(cao).find((k) => n <= +k)];
    const tl = h / (br * 2);
    const hang = id === "oai_huong" ? (n <= 3 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)]) : n <= 2 ? [n] : n <= 3 ? [1, n - 1] : n <= 5 ? [n - 3, 3] : n <= 7 ? [2, n - 4, 2] : [Math.floor(n / 3), n - 2 * Math.floor(n / 3), Math.floor(n / 3)];
    const cho = hang.flatMap((k, j) => Array.from({ length: k }, (_, i) => {
      const cach = id === "tulip" ? 0.31 * (n <= 5 ? 1.12 : n <= 9 ? 0.95 : 0.78) : n <= 5 ? 0.24 : n <= 9 ? 0.19 : 0.155;
      const a = (i - (k - 1) / 2) * cach * (1 + j * 0.12) + (j % 2 ? 0.03 : -0.02);
      const xa = 232 - (j / max(1, hang.length - 1)) * (hang.length > 1 ? (id === "tulip" ? 112 : 62) : 0) - (n === 1 ? 40 : 0);
      return [a, xa];
    }));
    ra.push({ khoa: `cong-${id}-${n}`, mau: congThang(cho.map(([a, d]) => [[0, 0, -1], [(sin(a) * d) / 24, (cos(a) * d) / 24, 0]]), 0.24), nhin: xoay(), tl: 24, x: BUOC[0], y: BUOC[1], doiNhom: [2] });
    themLa(BUOC[0] - 30, BUOC[1] - 110, 0.75, tl * 0.95);
    themLa(BUOC[0] + 25, BUOC[1] - 105, -0.5, tl * 0.95);
    for (const [a, d] of cho) ra.push({ khoa: id, mau: dauBong, nhin: xoay(0.12, a * 0.5, -a), tl, x: BUOC[0] + sin(a) * d, y: BUOC[1] - cos(a) * d });
    return ra;
  }
  const tl = co / (br * 2);
  const [cx, cy] = [260, n === 1 ? 195 : n <= 5 ? 215 : 232];
  const la2 = min(tl * 1.25, 17);
  const R = n <= 1 ? 0.62 : n <= 3 ? 0.98 : n <= 5 ? 1.12 : 1.3;
  for (const [a, k] of n > 5 ? [[2.75, 1], [0.35, 1], [2.05, 0.95], [1.0, 0.95], [3.35, 0.9], [-0.2, 0.9]] : [[2.6, 1], [0.55, 1], [3.3, 0.9]]) themLa(cx + cos(a) * co * R * k * 0.72, cy - sin(a) * co * R * k * 0.6, a - 0.62, la2);
  for (const [x, y] of choTron(n)) {
    ra.push({ khoa: id, mau: dauBong, nhin: xoay(y * -0.24 + 0.16, x * 0.34, -x * 0.3 + y * 0.4), tl, x: cx + x * co, y: cy + y * co - ty * tl });
  }
  return ra;
}

/** Chậu để bàn: chậu móc, cọng ngắn, hai lá. */
export function xepChau(id) {
  const b = bong(id);
  const la = b.mau.slice(b.mauLa * COT, b.mauCong * COT);
  const dauBong = b.mau.slice(0, b.mauLa * COT);
  const [, ty, br] = TAM[id];
  const tl = (b.dung ? 210 : 235) / (br * 2);
  const [x, y] = [260, 205];
  const day = b.dung ? y + ty * tl : y;
  const c = chau();
  return [
    { khoa: "chau-cong-" + id, mau: congThang([[[0, (day - 505) / 20, -1], [0, 0, -1.5]]], 0.32), nhin: xoay(), tl: 20, x, y: day, doiNhom: [2] },
    { khoa: id + "-la", mau: la, nhin: xoay(0, 0, 0.35), tl: min(17, tl * 1.2), x: x + 4, y: 392, tam: b.gocLa },
    { khoa: id + "-la", mau: la, nhin: xoay(0, 0, 1.75), tl: min(17, tl * 1.2), x: x - 4, y: 400, tam: b.gocLa },
    { khoa: "chau", mau: c, nhin: xoay(0.3), tl: 24, x, y: 520, doiNhom: [3, 1] },
    { khoa: id, mau: dauBong, nhin: xoay(b.dung ? 0.1 : 0.14, 0, 0), tl, x, y: day },
  ];
}

/** Móc khóa: khoen sắt (trang vẽ), sợi bính, một bông. */
export function xepKhoa(id) {
  const b = bong(id);
  const [, ty, br] = TAM[id];
  const tl = (b.dung ? 250 : 270) / (br * 2);
  const y = 370;
  const dinh = b.dung ? y - br * tl : y - br * tl * 0.82;
  return [
    { khoa: "khoa-day-" + id, mau: soi([[0.12, 0, -0.5], [0.55, 2.2, 0], [0.2, 4.6, 0.6], [-0.35, 5.05, 0.1], [-0.42, 4.3, -0.6], [-0.35, 2, -0.2], [-0.15, 0, -0.5]].map(([a, c, d]) => [a, (c * (dinh - 128)) / (4.6 * 20), d]), 0.2), nhin: xoay(), tl: 20, x: 262, y: dinh + 8, doiNhom: [1] },
    { khoa: id, mau: b.mau.slice(0, b.mauLa * COT), nhin: xoay(0.2, 0.1, 0.08), tl, x: 260, y: b.dung ? y + ty * tl : y },
  ];
}
export const xepNo = () => ({ khoa: "no", mau: no(), nhin: xoay(), tl: 20, x: BUOC[0], y: BUOC[1] + 4 });
