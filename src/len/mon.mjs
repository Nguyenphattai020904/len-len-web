// Những món khác cũng bằng len: cuộn len, chữ hiệu, viền móc, chậu, nơ, cọng, dây bính.
import { MUI, R, cong, co, donVi, nhan, sinh, sinhMui, tru } from "./mui.mjs";

const { PI, cos, sin, sqrt, round } = Math;
const TAU = PI * 2;
const Z = [0, 0, 1];
const mang = (f) => { const r = []; f(r); return new Float32Array(r); };
const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/** Cuộn len: mấy lớp dây quấn chéo nhau quanh trái banh bán kính 3, thòng một đầu ra ngoài. */
export const cuonLen = () => mang((r) => {
  const B = 3;
  const lop = [[0.2, 0.9, 9], [1.35, -0.4, 7], [-0.75, 0.55, 6], [0.62, 0.25, 5]]; // [quay, ngả, nửa số vòng]
  lop.forEach(([quay, ngaTruc, so], k) => {
    const truc = donVi([cos(quay) * cos(ngaTruc), sin(quay) * cos(ngaTruc), sin(ngaTruc)]);
    const x = donVi(co(truc, Z)), y = co(truc, x);
    const rb = B + k * 0.13;
    const moc = [];
    const gian = k ? 0.335 : 0.5;
    for (let j = -so; j <= so; j++) {
      const d = j * gian * (k ? 1 - k * 0.04 : 1);
      if (Math.abs(d) > rb * 0.985) continue;
      const rr = sqrt(rb * rb - d * d);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * TAU, dd = d + (i / 22) * gian;
        const r2 = sqrt(Math.max(0.01, rb * rb - dd * dd));
        moc.push({ p: cong(cong(nhan(truc, dd), x, cos(a) * (Math.abs(dd) < rb ? r2 : rr)), y, sin(a) * (Math.abs(dd) < rb ? r2 : rr)), mui: 0 });
      }
    }
    sinh(r, moc, 0);
  });
});

/* Chữ hiệu: một sợi len to viết liền tay. x sang phải, y lên trên, chữ thường cao 1. */
const CHU_L = [[0.12, 1.3], [0.5, 1.36], [0.96, 1.88], [1.02, 2.45], [0.72, 2.62], [0.46, 2.2], [0.44, 1.3], [0.38, 0.42], [0.12, 0.02], [-0.16, 0.16], [0.06, 0.38], [0.5, 0.14], [0.95, 0], [1.3, 0.16]];
const CHU_E = [[0.1, 0.38], [0.46, 0.58], [0.6, 0.86], [0.38, 1.04], [0.12, 0.78], [0.1, 0.32], [0.42, 0], [0.78, 0.18]];
const CHU_N = [[0.1, 0.66], [0.24, 0.98], [0.34, 0.6], [0.32, 0.04], [0.4, 0.5], [0.66, 0.98], [0.92, 0.82], [0.92, 0.3], [1.08, 0.0], [1.38, 0.14]];
export const CHU_RONG = 7.9;
export const chuHieu = () => mang((r) => {
  const viet = [];
  let x = 0;
  const chu = (ds, rong) => { ds.forEach(([a, b]) => viet.push([x + a, b])); x += rong; };
  const z = (i) => 0.12 * sin(i * 1.7); // chỗ sợi bắt chéo thì sợi trước sợi sau
  chu(CHU_L, 1.22); chu(CHU_E, 0.86); chu(CHU_N, 1.62);
  viet.push([x + 0.1, 0.42]);
  x += 0.42;
  chu(CHU_L.slice(1), 1.22); chu(CHU_E, 0.86); chu(CHU_N, 1.4);
  const du = viet.at(-1);
  viet.push([du[0] + 0.4, 0.42], [du[0] + 0.72, 0.2], [du[0] + 0.98, 0.36]);
  sinh(r, viet.map(([a, b], i) => ({ p: [a, b, z(i)], mui: 0 })), 0, 0.142);
  const e = 1.22 + 0.86 + 1.62 + 0.42 + 1.22;
  sinh(r, [[e + 0.28, 1.34], [e + 0.45, 1.56], [e + 0.7, 1.86]].map(([a, b]) => ({ p: [a, b, 0.1], mui: 0 })), 1, 0.142);
});

/** Dây bính thẳng, so mắt. cuon(i): mắt thứ i thuộc cuộn nào. */
export const dayBinh = (so, cuon = () => 0) => mang((r) => {
  const L = MUI.binh.cao;
  let dau = 0;
  while (dau < so) {
    let cuoi = dau;
    while (cuoi < so && cuon(cuoi) === cuon(dau)) cuoi++;
    sinhMui(r, lap(cuoi - dau, (i) => ({ k: "binh", b: [(dau + i) * L, 0, 0], t: [(dau + i + 1) * L, 0, 0], n: Z, sb: [0, 1, 0], st: [0, 1, 0] })), cuon(dau), dau);
    dau = cuoi;
  }
});

/** Dây bính chạy vòng quanh khung chữ nhật bo góc, dùng làm viền cho ô. Mỗi cạnh thẳng đúng số mắt để nối được. */
export const khungBinh = (thang, goc) => mang((r) => {
  const L = MUI.binh.cao, a = (thang * L) / 2, bk = (goc * L * 2) / PI;
  const diem = (i) => { // i: số mắt đã đi, bắt đầu từ góc trên trái, chạy theo chiều kim đồng hồ
    const vong = thang + goc, canh = Math.floor(i / vong) % 4, d = i % vong;
    const [x, y] = d <= thang ? [-a + d * L, a + bk] : [a + bk * sin(((d - thang) / goc) * (PI / 2)), a + bk * cos(((d - thang) / goc) * (PI / 2))];
    const g = (-canh * PI) / 2;
    return [x * cos(g) - y * sin(g), x * sin(g) + y * cos(g), 0];
  };
  const so = 4 * (thang + goc);
  sinhMui(r, lap(so + 1, (i) => { const [b, t] = [diem(i), diem(i + 1)]; const s = donVi(co(Z, tru(t, b))); return { k: "binh", b, t, n: Z, sb: s, st: s }; }), 0);
});

/** Viền vỏ sò: một hàng mũi đơn, dưới mỗi 6 mũi treo một vỏ sò 7 mũi kép xòe từ cùng một chân. */
export const VO_SO = 6;
export const vienVoSo = (so) => mang((r) => {
  sinhMui(r, lap(so * VO_SO, (i) => ({ k: "don", b: [i + 0.5, 1.0, 0], t: [i + 0.5, 0.1, 0], n: Z, sb: [-1, 0, 0], st: [-1, 0, 0] })).reverse(), 0);
  for (let s = 0; s < so; s++) {
    const x = s * VO_SO + VO_SO / 2;
    const f = (u, l) => { const a = (u - 0.5) * PI * 1.02; return [x + sin(a) * l * 1.42, 0.1 - cos(a) * l, 0.1 + l * 0.12]; };
    const n = 9;
    sinhMui(r, lap(n, (i) => {
      const u = (i + 0.5) / n;
      return { k: "kep", b: f(u, 0.22), t: f(u, 1.95), n: Z, sb: tru(f(u + 0.5 / n, 0.3), f(u - 0.5 / n, 0.3)), st: tru(f(u + 0.5 / n, 1.95), f(u - 0.5 / n, 1.95)) };
    }), 1);
  }
});

/** Miếng vải móc mũi đơn, ngang x hàng. */
export const mieng = (ngang, hang, k = "don") => mang((r) => {
  for (let j = 0; j < hang; j++) sinhMui(r, lap(ngang, (i) => ({ k, b: [i, j * 0.92, 0], t: [i, (j + 1) * 0.92, 0], n: Z, sb: [1, 0, 0], st: [1, 0, 0] })), 0);
});

/** Ô vuông len bốn vòng, dùng cho tờ lịch. */
export const oVuong = () => mang((r) => {
  const vuong = (b, u) => { // đi một vòng hình vuông nửa cạnh b
    const v = ((u % 1) + 1) % 1, c = Math.floor(v * 4), d = v * 4 - c - 0.5;
    const p = [d * 2 * b, b], g = (-c * PI) / 2;
    return [p[0] * cos(g) - p[1] * sin(g), p[0] * sin(g) + p[1] * cos(g), 0];
  };
  sinhMui(r, lap(8, (i) => { const a = ((i + 0.5) / 8) * TAU; return { k: "don", b: [0.2 * cos(a), 0.2 * sin(a), 0.1], t: [1.05 * cos(a), 1.05 * sin(a), 0.1], n: Z, sb: [-sin(a) * 0.2, cos(a) * 0.2, 0], st: [-sin(a) * 0.8, cos(a) * 0.8, 0] }; }), 0);
  for (const [trong, ngoai, so] of [[1.05, 1.95, 16], [1.95, 2.85, 24], [2.85, 3.75, 32]]) {
    sinhMui(r, lap(so, (i) => {
      const u = (i + 0.5) / so;
      return { k: "don", b: vuong(trong, u), t: vuong(ngoai, u), n: Z, sb: tru(vuong(trong, u + 0.4 / so), vuong(trong, u - 0.4 / so)), st: nhan(donVi(tru(vuong(ngoai, u + 0.5 / so), vuong(ngoai, u - 0.5 / so))), (ngoai * 8) / so) };
    }), 0);
  }
});

/** Chậu móc tròn từ dưới lên, vòng miệng gập ra. */
export const chau = () => mang((r) => {
  const mep = [[2.15, 0], [2.35, 0.9], [2.55, 1.8], [2.75, 2.7], [2.95, 3.6], [3.1, 4.5]];
  const so = 20;
  const d = (rr, y, a) => [rr * cos(a), y, rr * sin(a)];
  mep.slice(1).forEach(([r1, y1], j) => {
    const [r0, y0] = mep[j];
    sinhMui(r, lap(so, (i) => { const a = ((i + 0.5) / so) * TAU; return { k: "don", b: d(r0, y0, a), t: d(r1, y1, a), n: [cos(a), 0, sin(a)], sb: nhan([-sin(a), 0, cos(a)], (TAU * r0) / so), st: nhan([-sin(a), 0, cos(a)], (TAU * r1) / so) }; }), j === 3 ? 1 : 0);
  });
  sinhMui(r, lap(26, (i) => { const f = (k) => d(3.32, 4.72, (k / 26) * TAU); const [b, t] = [f(i), f(i + 1)]; const n = [cos(((i + 0.5) / 26) * TAU), 0.5, sin(((i + 0.5) / 26) * TAU)]; const s = donVi(co(donVi(n), tru(t, b))); return { k: "binh", b, t, n: donVi(n), sb: s, st: s }; }), 0);
});

/** Nơ len: hai vành, hai dây thòng, một nút. */
export const no = () => mang((r) => {
  for (const h of [1, -1]) {
    for (const l of [0, 1]) sinh(r, [[0, 0], [1.2, 0.7], [2.5, 1.05 + l * 0.12], [3.1, 0.45], [2.6, -0.25], [1.3, -0.3], [0, -0.05]].map(([x, y], i) => ({ p: [h * x * (1 - l * 0.16), y * (1 - l * 0.32) + l * 0.05, 0.3 + 0.3 * sin(i) + l * 0.1], mui: 0 })), 0, 0.2);
    sinh(r, [[0, 0], [0.5, -0.9], [0.95, -1.9], [0.8, -3.0], [1.25 + h * 0.2, -3.9 - h * 0.35]].map(([x, y]) => ({ p: [h * x, y, 0.2], mui: 0 })), 0, 0.2);
  }
  for (let i = 0; i < 3; i++) sinh(r, [[-0.32, 0.45], [-0.36, 0], [-0.3, -0.45], [0.3, -0.45], [0.36, 0], [0.32, 0.45], [-0.3, 0.45]].map(([x, y], j) => ({ p: [x * (0.4 + i * 0.35), y, 0.75 - i * 0.08 + (j === 1 || j === 4 ? 0.1 : 0)], mui: 0 })), 0, 0.2);
});

/** Mấy cọng len thẳng: ds là [[từ, tới], ...]. */
export const congThang = (ds, r = 0.3) => mang((ra) => {
  for (const [a, b] of ds) {
    const h = donVi(tru(b, a)), x = donVi(co(h, Z)), y = co(x, h);
    const d = Math.hypot(...tru(b, a)), v = round(d / 0.36);
    sinh(ra, lap(v * 8 + 1, (i) => ({ p: cong(cong(cong(a, h, (i / (v * 8)) * d), x, cos((i / 8) * TAU) * r * 0.62), y, sin((i / 8) * TAU) * r * 0.62), mui: 0 })), 0, R);
  }
});
/** Sợi thả tự do theo các mốc [x, y, z]. */
export const soi = (ds, r = R) => mang((ra) => sinh(ra, ds.map((p) => ({ p, mui: 0 })), 0, r));
