// Vẽ sơ đồ móc bằng ký hiệu quốc tế. Mỗi mũi trong công thức ra đúng một ký hiệu, có số thứ tự để tô theo lúc móc.
import { bong } from "./bong.mjs";

const s2 = (x) => String(Math.round(x * 100) / 100);
const D = (x, y) => `${s2(x)} ${s2(-y)}`;

/** Đường vẽ của một ký hiệu, từ chân tới đầu mũi trên sơ đồ. */
export function kyHieu(k, [bx, by], [tx, ty]) {
  const d = Math.hypot(tx - bx, ty - by) || 1;
  const [ux, uy] = [(tx - bx) / d, (ty - by) / d], [nx, ny] = [-uy, ux];
  const p = (l, n) => D(bx + ux * l + nx * n, by + uy * l + ny * n);
  if (k === "binh") { // bầu dục
    const [a, b] = [Math.min(0.62, Math.max(0.26, d * 0.44)), 0.2], g = (Math.atan2(-uy, ux) * 180) / Math.PI, m = d / 2;
    return `M${p(m - a, 0)}A${s2(a)} ${b} ${s2(g)} 1 1 ${p(m + a, 0)}A${s2(a)} ${b} ${s2(g)} 1 1 ${p(m - a, 0)}Z`;
  }
  if (k === "doi") { const m = d / 2; return `M${p(m - 0.17, 0)}A.17 .17 0 1 1 ${p(m + 0.17, 0)}A.17 .17 0 1 1 ${p(m - 0.17, 0)}Z`; }
  if (k === "don") { const m = d / 2, a = 0.27; return `M${p(m - a, -a)}L${p(m + a, a)}M${p(m - a, a)}L${p(m + a, -a)}`; }
  const gach = { nua: [], kep: [0.5], doi_kep: [0.38, 0.6] }[k];
  return `M${p(0, 0)}L${p(d, 0)}M${p(d, -0.3)}L${p(d, 0.3)}` + gach.map((g) => `M${p(d * g - 0.13, -0.26)}L${p(d * g + 0.13, 0.26)}`).join("");
}
/** Khung vừa khít phần bông. Phần lá nằm ngoài khung này, styles.css xếp nó xuống dưới hay qua bên. */
export const vienKhung = (b) => [-b.sdBan - 1, -b.sdBan - 1, 2 * b.sdBan + 2, 2 * b.sdBan + 2].map((x) => Math.round(x * 100) / 100);

/** Ruột của thẻ svg. Vòng nào nằm trong nhóm riêng của vòng đó. */
export function soDo(id) {
  const b = bong(id);
  const tam = id === "oai_huong" ? "" : `<circle class="tam" r=".42"/>`;
  return tam + b.vong.map((v, j) => `<g class="vg" data-vg="${j}" data-cuon="${v.cuon}">${v.mui.map((m, i) => `<path class="${m.k === "doi" ? "dac" : "net"}" data-m="${v.dau + i}" d="${kyHieu(m.k, ...m.sd)}"/>`).join("")}</g>`).join("");
}
