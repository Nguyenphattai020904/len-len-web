// Mỗi mũi móc là một đoạn đường đi của sợi len trong không gian: xuống chân, vòng ra sau, lên, rồi quàng thành bím ở đầu mũi.
// Nối các mũi lại thì ra đúng một sợi liền, nên "móc tới đâu" chỉ là "sợi đi tới đâu".
// Đơn vị: 1 là bề ngang một mũi đơn. Không đụng tới trang, chạy được trong Node.

export const cong = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const tru = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const nhan = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dai = (a) => Math.hypot(a[0], a[1], a[2]);
export const donVi = (a) => nhan(a, 1 / (dai(a) || 1));
export const co = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Bán kính sợi len. */
export const R = 0.185;

// Một điểm: [x theo bề ngang mũi (-0,5 tới 0,5), x thêm theo đơn vị thật, y theo chiều cao (0 chân, 1 đầu), y thêm, z ra phía người xem]
const BIM = [ // bím ở đầu mũi: sợi trước đi về trái, vòng lại, sợi sau đi qua phải
  [0.2, 0, 1, 0.15, 0.24], [-0.3, 0, 1, 0.13, 0.24], [-0.54, 0, 1, 0.23, 0.06], [-0.24, 0, 1, 0.41, -0.04], [0.26, 0, 1, 0.4, -0.06],
];
const CHAN = [[0, -0.07, 0, -0.06, 0], [0, 0, 0, -0.14, -0.22], [0, 0.07, 0, -0.06, 0]]; // luồn qua chân mũi
const DON = [[-0.5, 0, 1, 0.02, 0.08], [-0.3, -0.04, 0.72, 0, 0.24], [0, -0.14, 0.27, 0, 0.26], ...CHAN, [0, 0.14, 0.27, 0, 0.26], [0.3, 0.04, 0.72, 0, 0.24], [0.44, 0, 1, 0, 0.16], ...BIM];
/** Thân cao: hai sợi đi sát nhau, mỗi lần quấn thêm một vạch chéo vắt ngang thân. */
const than = (quan) => [
  [-0.5, 0, 1, 0.02, 0.06], [-0.12, -0.16, 0.94, 0, 0.18], [0, -0.17, 0.6, 0, 0.2], [0, -0.15, 0.2, 0, 0.2], ...CHAN, [0, 0.15, 0.14, 0, 0.2],
  ...quan.flatMap((y) => [[0, 0.17, y - 0.08, 0, 0.16], [0, 0.1, y - 0.03, 0, -0.16], [0, -0.24, y - 0.03, 0, -0.04], [0, -0.22, y, -0.03, 0.3], [0, 0.02, y, 0.06, 0.44], [0, 0.24, y, 0.17, 0.26]]),
  [0, 0.16, Math.max(0.8, (quan.at(-1) ?? 0) + 0.16), 0, 0.2], [0.16, 0.12, 0.95, 0, 0.2], [0.42, 0, 1, 0.03, 0.18], ...BIM,
];
const BINH = [[0, 0, 0, 0.02, 0.0], [0, -0.13, 0.12, 0, 0.1], [0, -0.25, 0.6, 0, 0.2], [0, -0.2, 1, 0.02, 0.24], [0, 0, 1, 0.17, 0.27], [0, 0.2, 1, 0.02, 0.24], [0, 0.25, 0.6, 0, 0.2], [0, 0.13, 0.12, 0, 0.1], [0, 0.02, 0, -0.04, -0.06], [0, 0, 0.35, 0, -0.2], [0, 0, 0.8, 0, -0.16]];
const DOI = [[-0.5, 0, 1, 0.02, 0.04], [-0.3, 0, 0.5, 0, 0.14], [0, -0.1, 0, 0, 0.2], [0, 0, 0, -0.1, 0], [0, 0.12, 0, 0, 0.16], [0.3, 0, 0.5, 0, 0.2], [0.44, 0, 1, 0, 0.16], [0.1, 0, 1, 0.08, 0.22], [-0.36, 0, 1, 0.08, 0.18], [-0.46, 0, 1, 0.2, 0.02], [0, 0, 1, 0.3, -0.05], [0.3, 0, 1, 0.24, -0.05]];

/** Cao: chiều cao thật của mũi. giay: móc tay một mũi mất chừng bao lâu, tính cả lúc đếm và gỡ. */
export const MUI = {
  binh: { ten: "bính", cao: 0.82, giay: 3, duong: BINH },
  doi: { ten: "mũi dời", cao: 0.35, giay: 3, duong: DOI },
  don: { ten: "mũi đơn", cao: 0.9, giay: 5, duong: DON },
  nua: { ten: "nửa kép", cao: 1.3, giay: 6, duong: than([0.6]) },
  kep: { ten: "mũi kép", cao: 1.9, giay: 7, duong: than([0.46]) },
  doi_kep: { ten: "kép đôi", cao: 2.6, giay: 9, duong: than([0.32, 0.6]) },
};

/**
 * Đặt một mũi vào không gian. m: { k, b: chân, t: đầu, sb: hướng ngang ở chân, st: hướng ngang ở đầu (dài bằng bề ngang), n: hướng ra ngoài, phong: thân ưỡn ra bao nhiêu }
 * Trả về các điểm mốc của sợi.
 */
export function diem(m) {
  const cao = tru(m.t, m.b);
  const len = donVi(cao);
  const ub = donVi(m.sb), ut = donVi(m.st);
  return MUI[m.k].duong.map(([xw, xa, y, ya, z]) => {
    const g = Math.min(1, Math.max(0, y));
    const ngang = cong(nhan(m.sb, 1 - g), m.st, g);
    const huong = cong(nhan(ub, 1 - g), ut, g);
    let p = cong(m.b, cao, y);
    p = cong(p, len, ya);
    p = cong(p, ngang, xw);
    p = cong(p, huong, xa);
    return cong(p, m.n, z + (m.phong ?? 0) * 4 * g * (1 - g));
  });
}

const BUOC = 0.2; // lấy mẫu sợi cách nhau xa nhất chừng này, chỗ cong thì dày hơn
/** Số trong mỗi mẫu: vị trí 3, hướng 3, chiều dài đã đi, số thứ tự mũi (có phần lẻ), cuộn len cộng 0,4 x độ sáng, bán kính. */
export const COT = 10;

/** Nối các mốc thành đường cong trơn (Catmull-Rom) rồi lấy mẫu đều. moc: [{ p, mui, sang: 0 khuất trong kẽ, 1 ngoài sáng }] */
export function sinh(ra, moc, nhom, r = R, dau = 0) {
  const n = moc.length;
  let u = dau;
  const tu = ra.length / COT;
  const dat = (p, t, s, sang) => ra.push(p[0], p[1], p[2], t[0], t[1], t[2], u, s, nhom + 0.4 * sang, r);
  let truoc = null;
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [moc[Math.max(0, i - 1)].p, moc[i].p, moc[i + 1].p, moc[Math.min(n - 1, i + 2)].p];
    const d = dai(tru(p2, p1));
    const [h1, h2, h3] = [tru(p2, p0), tru(p2, p1), tru(p3, p1)].map(donVi);
    const gap = (a, b) => Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
    const k = Math.max(i === 0 || i === n - 2 ? 5 : 1, Math.ceil(d / BUOC), Math.ceil((gap(h1, h2) + gap(h2, h3)) / 0.3));
    for (let j = i ? 1 : 0; j <= k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      const p = [0, 1, 2].map((c) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3));
      const h = donVi([0, 1, 2].map((c) => 0.5 * (p2[c] - p0[c] + 2 * (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t + 3 * (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t2)));
      if (truoc) u += dai(tru(p, truoc));
      truoc = p;
      const [s1, s2] = [moc[i].sang ?? 1, moc[i + 1].sang ?? 1];
      dat(p, h, moc[i].mui + (moc[i + 1].mui - moc[i].mui) * t, s1 + (s2 - s1) * t);
    }
  }
  // hai đầu sợi túm tròn lại
  const cuoi = ra.length / COT - 1;
  for (let i = tu; i <= cuoi; i++) {
    const d = Math.min(ra[i * COT + 6] - dau, u - ra[i * COT + 6]) / r;
    if (d < 1) ra[i * COT + 9] = r * Math.sqrt(1 - (1 - d) ** 2) + 1e-3;
  }
  if (cuoi >= tu) ra[cuoi * COT + 8] = -1 - nhom; // số âm: hết sợi, không nối qua đoạn sau
  return u;
}

/** Cả dãy mũi liền nhau cùng một cuộn len. Mũi thứ i chiếm quãng [dau + i, dau + i + 1). */
export function sinhMui(ra, ds, nhom, dau = 0) {
  const moc = ds.flatMap((m, i) => {
    const ps = diem(m), duong = MUI[m.k].duong, [toi, sang] = m.sang ?? [1, 1];
    return ps.map((p, j) => ({ p, mui: dau + i + j / ps.length, sang: toi + (sang - toi) * Math.min(1, Math.max(0, duong[j][2])) }));
  });
  return sinh(ra, moc, nhom);
}
