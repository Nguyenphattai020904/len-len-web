// Cách móc từng loại bông. Mỗi mũi khai một lần, có hai chỗ đứng: trên bông (không gian ba chiều) và trên sơ đồ (mặt phẳng).
// Hình bông và sơ đồ cùng đọc danh sách này nên số mũi luôn khớp nhau.
import { MUI, cong, co, donVi, nhan, sinh, sinhMui, tru } from "./mui.mjs";

const { PI, cos, sin, abs, max, min, round } = Math;
const TAU = PI * 2;
const NHUY = 0, CANH = 1, LA = 2;
const Z = [0, 0, 1];
const cuc = (r, a, z = 0) => [r * cos(a), r * sin(a), z];
const tron = (a, b, k) => a + (b - a) * k;

/* ---------- Các kiểu vòng ---------- */

/** Vòng tròn quanh tâm: so mũi, móc lên trên vòng trước có truoc mũi. b, t: [bán kính, z] ở chân và đầu mũi. */
function vongTron(k, so, truoc, b, t, sd, lech = 0) {
  const muot = so > truoc ? 0.45 : 1; // mũi tăng chung chân: trên bông kéo nhẹ ra cho khỏi chồng khít
  return Array.from({ length: so }, (_, i) => {
    const at = ((i + 0.5) / so) * TAU + lech;
    const goc = Math.floor((i * truoc) / so);
    const ab0 = truoc ? ((goc + 0.5) / truoc) * TAU + lech : at;
    const ab = tron(ab0, at, truoc ? muot : 1);
    const nt = donVi([cos(at) * (b[1] - t[1]), sin(at) * (b[1] - t[1]), max(0.25, t[0] - b[0])]);
    return {
      k, b: cuc(b[0], ab, b[1]), t: cuc(t[0], at, t[1]), n: nt,
      sb: nhan([-sin(ab), cos(ab), 0], (TAU * max(b[0], 0.3)) / so), st: nhan([-sin(at), cos(at), 0], (TAU * t[0]) / so),
      sd: [cuc(sd[0], ab0), cuc(sd[1], at)],
    };
  });
}

/** Cánh dài: bính đi ra tới ngọn, quay đầu, móc trở vào từng mũi một. ho: các mũi móc vào, kể từ ngọn. */
function canhDai({ a, r0, so, ho, mat, sd0, sdBuoc = 1, nghieng = 0.14 }) {
  const L = MUI.binh.cao;
  const rong = max(...ho.map((k) => MUI[k].cao));
  const [ca, sa] = [cos(a), sin(a)];
  const len = (s) => mat(s / (so * L));
  // s: đi dọc cánh, l: ngang cánh
  const p = (s, l) => {
    const z = len(s) + (l + rong / 2) * nghieng - ((l / rong) ** 2) * 0.5;
    const r = r0 + s;
    return [r * ca - l * sa, r * sa + l * ca, z];
  };
  const phap = (s, l) => donVi(co(tru(p(s + 0.1, l), p(s, l)), tru(p(s, l + 0.1), p(s, l))));
  const q = (s, l) => [(sd0 + s * sdBuoc) * ca - l * sa, (sd0 + s * sdBuoc) * sa + l * ca];
  const l0 = -rong / 2;
  const ds = [];
  for (let i = 0; i < so; i++) {
    const cuoi = i === so - 1;
    const [s0, s1] = [i * L, (i + 1) * L];
    const b = p(s0, l0), t = cuoi ? p(s1 - 0.1, l0 + 0.5) : p(s1, l0);
    const n = phap(s0, l0);
    ds.push({ k: "binh", b, t, n, sb: donVi(co(n, tru(t, b))), st: donVi(co(n, tru(t, b))), sd: [q(i, -0.55), cuoi ? q(i + 0.8, -0.1) : q(i + 1, -0.55)] });
  }
  ho.forEach((k, j) => {
    const i = so - 2 - j;
    const s = (i + 0.5) * L;
    const h = MUI[k].cao;
    const b = p(s, l0 + 0.12), t = p(s, l0 + 0.12 + h);
    const vao = nhan(donVi(tru(p(s - 0.1, 0), p(s, 0))), L);
    ds.push({ k, b, t, n: phap(s, 0), sb: vao, st: vao, sd: [q(i + 0.5, -0.2), q(i + 0.5, -0.2 + h * 0.9)] });
  });
  return ds;
}

/** Một mũi dời cài cánh vào vòng trong. */
const caiVao = (a, r, z, sd) => ({ k: "doi", b: cuc(r, a, z), t: cuc(r + 0.3, a, z), n: Z, sb: nhan([-sin(a), cos(a), 0], 0.6), st: nhan([-sin(a), cos(a), 0], 0.6), sd: [cuc(sd - 0.15, a), cuc(sd + 0.15, a)] });

/** Cánh tròn: các mũi xòe ra như nan quạt. ho: mũi, day/dinh: hàm (u từ 0 tới 1) ra điểm chân và điểm đầu. */
function canhQuat(ho, day, dinh, sdDay, sdDinh, phong = 0, sang = [1, 1]) {
  const n = ho.length;
  return ho.map((k, i) => {
    const u = (i + 0.5) / n;
    const [b, t] = [day(u), dinh(u)];
    const [sb, st] = [day, dinh].map((f) => tru(f(min(1, u + 0.5 / n)), f(max(0, u - 0.5 / n))));
    const h = tru(t, b);
    let nn = donVi(co(h, st));
    if (nn[2] < 0) nn = nhan(nn, -1);
    return { k, b, t, sb, st, n: nn, phong, sang, sd: [sdDay(u), sdDinh(u)] };
  });
}

/** Dây bính cung tròn ở mặt sau, chỗ để cánh lớp sau bám vào. */
function dayBinh(so, a0, a1, r, vong, z, sdr) {
  const f = (u) => cuc(r + vong * sin(PI * u), tron(a0, a1, u), z);
  const g = (u) => cuc(sdr + 0.7 * sin(PI * u), tron(a0 + 0.06, a1 - 0.06, u));
  return Array.from({ length: so }, (_, i) => {
    const [b, t] = [f(i / so), f((i + 1) / so)];
    const s = donVi(co(Z, tru(t, b)));
    return { k: "binh", b, t, n: Z, sb: s, st: s, sd: [g(i / so), g((i + 1) / so)] };
  });
}

/* ---------- Lá: bính làm gân giữa, móc xuống một bên rồi vòng lên bên kia ---------- */

const LA_THUONG = ["doi", "don", "nua", "kep", "kep", "kep", "nua", "don"];
const LA_HEP = ["doi", "don", "don", "nua", "nua", "nua", "nua", "don", "don"];
const LA_DAI = ["doi", "don", "don", "nua", "nua", "kep", "kep", "kep", "nua", "nua", "don"];
/** truc(s): điểm trên gân lá, s từ 0 (cuống) tới 1 (ngọn). sd: [x, y] góc trái sơ đồ lá. */
function la(ho, truc, sd, matLa = Z, gap = 0.22) {
  const so = ho.length + 1;
  const g = (s) => truc(min(1.02, max(-0.02, s)));
  const huong = (s) => donVi(tru(g(s + 0.02), g(s - 0.02)));
  const ngang = (s) => donVi(co(matLa, huong(s)));
  const ds = [];
  const q = (x, y) => [sd[0] + x, sd[1] + y];
  for (let i = 0; i < so; i++) {
    const [b, t] = [g(i / so), g((i + 1) / so)];
    const s = ngang((i + 0.5) / so);
    ds.push({ k: "binh", b, t, n: matLa, sb: s, st: s, sd: [q(i, 0), q(i + 1, 0)] });
  }
  for (const ben of [1, -1]) {
    const thu = ho.map((k, j) => [k, so - 2 - j]);
    if (ben < 0) thu.reverse();
    for (const [k, i] of thu) {
      const s = (i + 0.5) / so;
      const h = MUI[k].cao * 0.86;
      const w = ngang(s), d = huong(s);
      const b = cong(cong(g(s), w, 0.16 * ben), matLa, 0.06);
      const t = cong(cong(cong(b, w, ben * h), d, 0.3 * h), matLa, gap * h);
      const di = nhan(d, (-ben * MUI.binh.cao) * 1.02);
      const n = donVi(cong(matLa, w, -ben * gap));
      ds.push({ k, b, t, n, sb: di, st: di, sd: [q(i + 0.5, 0.42 * ben), q(i + 0.5, (0.42 + h) * ben)] });
    }
  }
  return ds;
}

/** Cuốn len quanh cọng kẽm. truc như trên, dai: chiều dài thật. */
function cong2(ra, truc, dai, mui0, r = 0.2) {
  const vong = round(dai / 0.36);
  const buoc = 10;
  const moc = [];
  for (let i = 0; i <= vong * buoc; i++) {
    const s = i / (vong * buoc), a = (i / buoc) * TAU;
    const g = truc(s);
    const h = donVi(tru(truc(min(1, s + 0.01)), truc(max(0, s - 0.01))));
    const x = donVi(co(h, Z)), z = co(x, h);
    moc.push({ p: cong(cong(g, x, cos(a) * r), z, sin(a) * r), mui: mui0 + s * SO_CONG });
  }
  sinh(ra, moc, LA, 0.185);
}
/** Khúc cuốn cọng chiếm một quãng trên thanh kéo, không tính là mũi móc. */
export const SO_CONG = 14;

/* ---------- Sáu loại bông ---------- */

const lap = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
const quat5 = (kep, giua = "kep") => ["don", "nua", ...Array(kep).fill(giua), "nua", "don"];

function cucHoa() {
  const canh = (i) => {
    const a = ((i + 0.5) / 12) * TAU;
    return [
      ...canhDai({ a: a + 0.02, r0: 2.1, so: 8, ho: ["don", "nua", "nua", "nua", "nua", "don", "doi"], mat: (s) => 0.0 + 0.8 * sin(s * 2.6) - 0.35 * s - (i % 2) * 0.12, sd0: 4.1, sdBuoc: 0.86 }),
      caiVao(a + 0.2, 1.85, 0.2, 3.45),
    ];
  };
  return {
    vong: [
      { ten: "Vòng 1", loi: "6 mũi đơn vào vòng tròn len", cuon: NHUY, mui: vongTron("don", 6, 0, [0.2, 1.3], [1.12, 1.22], [0.55, 1.5]) },
      { ten: "Vòng 2", loi: "mỗi chân 2 mũi đơn, ra 12", cuon: NHUY, mui: vongTron("don", 12, 6, [1.12, 1.2], [2.02, 0.62], [1.85, 2.9]) },
      { ten: "Vòng 3, cánh", loi: "12 cánh, mỗi cánh 8 bính rồi móc trở vào", cuon: CANH, mui: lap(12, canh) },
    ],
    dau: { nghieng: -0.42, ban: 9 },
  };
}

function huongDuong() {
  const lop = (n, lech, r0, so, ho, mat, sd0) => lap(n, (i) => {
    const a = ((i + lech) / n) * TAU;
    return [...canhDai({ a, r0, so, ho, mat, sd0, sdBuoc: 0.8, nghieng: 0.12 }), caiVao(a + 0.17, r0 - 0.2, mat(0) + 0.15, sd0 - 0.45)];
  });
  return {
    vong: [
      { ten: "Vòng 1", loi: "6 mũi đơn vào vòng tròn len", cuon: NHUY, mui: vongTron("don", 6, 0, [0.16, 1.15], [1.0, 1.12], [0.5, 1.3]) },
      { ten: "Vòng 2", loi: "mỗi chân 2 mũi đơn, ra 12", cuon: NHUY, mui: vongTron("don", 12, 6, [1.0, 1.1], [1.85, 0.95], [1.55, 2.4]) },
      { ten: "Vòng 3", loi: "cách 1 chân tăng 1 mũi, ra 18", cuon: NHUY, mui: vongTron("don", 18, 12, [1.85, 0.93], [2.7, 0.65], [2.65, 3.5]) },
      { ten: "Vòng 4", loi: "cách 2 chân tăng 1 mũi, ra 24", cuon: NHUY, mui: vongTron("don", 24, 18, [2.7, 0.62], [3.45, 0.15], [3.75, 4.6]) },
      { ten: "Vòng 5, cánh trên", loi: "12 cánh nhọn", cuon: CANH, mui: lop(12, 0.25, 3.45, 8, ["don", "nua", "kep", "kep", "kep", "nua", "don"], (s) => 0.05 + 0.7 * sin(s * 2.5) - 0.3 * s, 5.7) },
      { ten: "Vòng 6, cánh dưới", loi: "12 cánh nữa, chen vào giữa", cuon: CANH, mui: lop(12, 0.75, 3.3, 9, ["don", "nua", "kep", "kep", "kep", "kep", "nua", "don"], (s) => -0.9 + 0.5 * sin(s * 2.4) - 0.35 * s, 9.9) },
    ],
    dau: { nghieng: -0.4, ban: 11 },
  };
}

function mai() {
  const canh = (i) => {
    const a = (i / 5) * TAU + PI / 2, nua = (TAU / 5) * 0.5;
    const ho = ["kep", "doi_kep", "doi_kep", "doi_kep", "doi_kep", "doi_kep", "kep"];
    const goc = (u, k) => a + (u - 0.5) * 2 * nua * k;
    const day = (u) => cuc(1.95, goc(u, 0.72), 0.2);
    const dinh = (u) => {
      const v = (u - 0.5) * 2;
      return cuc(2.0 + 3.15 * (1 - 0.5 * abs(v) ** 2.6), goc(u, 1.02 + 0.12 * (1 - abs(v))), 0.75 - 0.35 * v * v + v * 0.42);
    };
    return [
      caiVao(a - nua * 0.96, 1.75, 0.3, 3.45),
      ...dayBinh(2, a - nua * 0.9, a - nua * 0.72, 2.2, 0.9, 0.25, 4.1).map((m, j) => {
        const f = (x) => cuc(2.0 + x * 0.85, a - nua * (0.84 + 0.1 * x), 0.25 + 0.05 * x);
        const s = donVi(co(Z, tru(f(j + 1), f(j))));
        return { ...m, b: f(j), t: f(j + 1), sb: s, st: s, sd: [cuc(3.9 + j, a - nua * 0.86), cuc(4.9 + j, a - nua * 0.86)] };
      }),
      ...canhQuat(ho, day, dinh, (u) => cuc(3.7, goc(u, 0.4)), (u) => cuc(3.7 + MUI[ho[min(6, Math.floor(u * 7))]].cao * 1.15, goc(u, 0.66)), 0, [0.55, 1]),
      ...[0, 1].map((j) => {
        const f = (x) => cuc(2.0 + x * 0.85, a + nua * (0.84 + 0.1 * x), 0.62 - 0.12 * (2 - x));
        const s = donVi(co(Z, tru(f(1 - j), f(2 - j))));
        return { k: "binh", b: f(2 - j), t: f(1 - j), n: Z, sb: s, st: s, sd: [cuc(5.9 - j, a + nua * 0.86), cuc(4.9 - j, a + nua * 0.86)] };
      }),
    ];
  };
  return {
    vong: [
      { ten: "Vòng 1", loi: "5 mũi đơn vào vòng tròn len", cuon: NHUY, mui: vongTron("don", 5, 0, [0.16, 0.75], [0.95, 0.72], [0.55, 1.5]) },
      { ten: "Vòng 2", loi: "mỗi chân 2 mũi đơn, ra 10", cuon: NHUY, mui: vongTron("don", 10, 5, [0.95, 0.7], [1.75, 0.3], [1.85, 2.9]) },
      { ten: "Vòng 3, cánh", loi: "5 cánh tròn, toàn mũi cao nên lên mau", cuon: CANH, mui: lap(5, canh) },
    ],
    dau: { nghieng: -0.42, ban: 5.6 },
  };
}

function hong() {
  // Mỗi lớp 5 cánh. Lớp trong đứng, ôm lấy lòng bông; lớp ngoài ngả dần ra.
  const lopCanh = (kep, lech, r0, z0, r1, z1, sdr, om) => lap(5, (i) => {
    const a = ((i + lech) / 5) * TAU, nua = PI / 5;
    const ho = quat5(kep);
    const goc = (u, k) => a + (u - 0.5) * 2 * nua * k;
    return canhQuat(
      ho,
      (u) => cuc(r0, goc(u, 0.94), z0),
      (u) => {
        const v = (u - 0.5) * 2;
        const cao = 1 - 0.42 * abs(v) ** 2.4;
        return cuc(tron(r0, r1, cao) , goc(u, 1.24), tron(z0, z1, cao) + v * om);
      },
      (u) => cuc(sdr, goc(u, 0.78)),
      (u) => cuc(sdr + 0.25 + MUI[ho[min(ho.length - 1, Math.floor(u * ho.length))]].cao * 0.85, goc(u, 0.92)),
      0.3,
      [0.12, 1],
    );
  });
  const day = (so, lech, r, z, sdr) => lap(5, (i) => {
    const a = ((i + lech - 0.5) / 5) * TAU;
    return [caiVao(a, r - 0.25, z, sdr), ...dayBinh(so, a + 0.03, a + TAU / 5 - 0.03, r, 0.25, z, sdr)];
  });
  return {
    vong: [
      { ten: "Vòng 1", loi: "5 lần: 1 mũi đơn, 3 bính", cuon: NHUY, mui: lap(5, (i) => {
        const a = (i / 5) * TAU, b = ((i + 1) / 5) * TAU;
        const f = (u) => cuc(0.75 + 0.35 * sin(PI * u), tron(a + 0.16, b - 0.16, u), 1.7);
        const g = (u) => cuc(1.5 + 0.55 * sin(PI * u), tron(a + 0.2, b - 0.2, u));
        return [
          { ...vongTron("don", 1, 0, [0.1, 1.5], [0.8, 1.75], [0.45, 1.35], a - PI)[0], sb: nhan([-sin(a), cos(a), 0], 0.4), st: nhan([-sin(a), cos(a), 0], 0.6), n: Z },
          ...[0, 1, 2].map((j) => { const [p, q] = [f(j / 3), f((j + 1) / 3)]; const s = donVi(co(Z, tru(q, p))); return { k: "binh", b: p, t: q, n: Z, sb: s, st: s, sd: [g(j / 3), g((j + 1) / 3)] }; }),
        ];
      }) },
      { ten: "Vòng 2, lớp cánh trong", loi: "5 cánh nhỏ, đứng ôm lòng bông", cuon: NHUY, mui: lopCanh(3, 0.5, 1.15, 1.35, 1.45, 3.1, 2.45, 0.12) },
      { ten: "Vòng 3", loi: "luồn ra sau, 5 dây 5 bính", cuon: CANH, mui: day(5, 0, 1.6, 0.8, 5.0) },
      { ten: "Vòng 4, lớp cánh giữa", loi: "5 cánh, chen giữa lớp trong", cuon: CANH, mui: lopCanh(5, 0, 1.75, 0.65, 3.35, 2.5, 5.9, 0.2) },
      { ten: "Vòng 5", loi: "luồn ra sau, 5 dây 7 bính", cuon: CANH, mui: day(7, 0.5, 2.4, 0.1, 8.5) },
      { ten: "Vòng 6, lớp cánh ngoài", loi: "5 cánh to nhất, xòe ra", cuon: CANH, mui: lopCanh(7, 0.5, 2.6, 0, 5.1, 1.15, 9.4, 0.3) },
    ],
    dau: { nghieng: -0.5, ban: 5.4 },
  };
}

function tulip() {
  // Móc xoắn ốc từ đáy lên thành cái ly, rồi ba cánh nhọn khép lại.
  const mep = [[0.12, -0.1], [0.95, 0], [1.85, 0.35], [2.55, 0.98], [2.86, 1.82], [2.92, 2.7], [2.82, 3.58], [2.6, 4.42]]; // [bán kính, cao]
  const diem = (r, y, a) => [r * cos(a), y, r * sin(a)];
  const vong = (i, so, truoc) => {
    const [[r0, y0], [r1, y1]] = [mep[i], mep[i + 1]];
    const nr = donVi([y1 - y0, r0 - r1, 0]);
    return Array.from({ length: so }, (_, j) => {
      const at = ((j + 0.5) / so) * TAU;
      const g0 = truoc ? ((Math.floor((j * truoc) / so) + 0.5) / truoc) * TAU : at;
      const ab = so > truoc ? tron(g0, at, 0.45) : at;
      const sv = (a, r) => nhan([-sin(a), 0, cos(a)], (TAU * max(r, 0.3)) / so);
      return { k: "don", b: diem(r0, y0, ab), t: diem(r1, y1, at), n: [nr[0] * cos(at), nr[1], nr[0] * sin(at)], sb: sv(ab, r0), st: sv(at, r1), sd: [cuc(0.5 + i * 1.08, g0), cuc(1.35 + i * 1.08, at)] };
    });
  };
  const ngon = lap(3, (p) => {
    const giua = (p / 3) * TAU + PI / 2, nua = PI / 3;
    const ho = ["doi", "nua", "kep", "doi_kep", "doi_kep", "kep", "nua", "doi"];
    const f = (u, k, y, r) => { const a = giua + (u - 0.5) * 2 * nua * k; return diem(r, y, a); };
    const ds = canhQuat(ho, (u) => f(u, 0.97, 4.42, 2.6), (u) => {
      const v = abs(u - 0.5) * 2;
      const h = 3.0 * (1 - v ** 1.7);
      return f(u, 0.97 - 0.42 * (1 - v), 4.6 + h, 2.62 - 0.62 * (1 - v));
    }, (u) => cuc(8.35, giua + (u - 0.5) * 2 * nua * 0.94), (u) => cuc(8.35 + MUI[ho[min(7, Math.floor(u * 8))]].cao * 0.8, giua + (u - 0.5) * 2 * nua * 0.86), 0.12);
    return ds.map((m) => { const g = Math.atan2(m.b[2], m.b[0]); return { ...m, n: donVi([cos(g), 0.25, sin(g)]) }; });
  });
  return {
    vong: [
      { ten: "Vòng 1", loi: "6 mũi đơn vào vòng tròn len", cuon: NHUY, mui: vong(0, 6, 0) },
      { ten: "Vòng 2", loi: "mỗi chân 2 mũi đơn, ra 12", cuon: NHUY, mui: vong(1, 12, 6) },
      { ten: "Vòng 3", loi: "cách 1 chân tăng 1 mũi, ra 18", cuon: NHUY, mui: vong(2, 18, 12) },
      ...[4, 5, 6, 7].map((v) => ({ ten: `Vòng ${v}`, loi: "18 mũi đơn, đi thẳng lên", cuon: CANH, mui: vong(v - 1, 18, 18) })),
      { ten: "Vòng 8, ba cánh", loi: "3 cánh nhọn, mũi thấp lên cao rồi xuống", cuon: CANH, mui: ngon },
    ],
    dau: { nghieng: 0.2, ban: 4, dung: true },
  };
}

function oaiHuong() {
  // Một dây bính dài, móc chùm nhỏ dọc dây, rồi cuốn xoắn quanh cọng.
  const SO = 27, NGON = 9;
  const cao = 11.8, vongQuan = SO / 5.4;
  const o = (s, r) => { const a = s * vongQuan * TAU + 0.4; return [r * cos(a), s * cao, r * sin(a)]; };
  const sdT = (s) => { // sơ đồ vẽ dây cuộn hai vòng cho vừa khung
    const [r0, k, het] = [2.7, 0.53, 1.62 * TAU]; // bán kính đầu, nở mỗi radian, tổng góc
    const dai = s * (r0 * het + (k * het * het) / 2);
    const goc = (Math.sqrt(r0 * r0 + 2 * k * dai) - r0) / k; // chia đều theo chiều dài dây
    return [r0 + k * goc, goc - PI / 2];
  };
  const sd = (s, len = 0, doc = 0) => { const [r, a] = sdT(s); return cuc(r + len, a + doc / (r + len)); };
  const day = Array.from({ length: SO }, (_, i) => {
    const [b, t] = [o(i / SO, 0.42), o((i + 1) / SO, 0.42)];
    const g = ((i + 0.5) / SO) * vongQuan * TAU + 0.4;
    const n = [cos(g), 0, sin(g)];
    const s = donVi(co(n, tru(t, b)));
    return { k: "binh", b, t, n, sb: s, st: s, sd: [sd(i / SO), sd((i + 1) / SO)] };
  });
  const chum = (i) => {
    const s = (i + 0.5) / SO;
    const g = s * vongQuan * TAU + 0.4;
    const to = 0.98 - 0.42 * s ** 2.4; // lên ngọn nhỏ dần
    const goc = o(s, 0.5);
    const ra = [cos(g), 0, sin(g)], ngang = [-sin(g), 0, cos(g)];
    const p = (x, y, z) => cong(cong(cong(goc, ngang, x * to), [0, 1, 0], y * to), ra, z * to);
    const vongB = [p(-0.42, 0.1, 0.25), p(-0.62, 0.75, 0.75), p(0, 1.15, 1.05), p(0.62, 0.75, 0.8), p(0.4, 0.05, 0.35)];
    const len = (ds) => ds.map(([b, t], j) => {
      const h = donVi(tru(t, b));
      const n = donVi(cong(ra, [0, 1, 0], 0.35));
      const w = donVi(co(n, h));
      return { k: "binh", b, t, n, sb: w, st: w, sd: [[sd(s, 1.05, -0.42), sd(s, 1.85, -0.5)], [sd(s, 1.95, -0.42), sd(s, 1.95, 0.4)], [sd(s, 1.85, 0.48), sd(s, 1.05, 0.44)]][j] };
    });
    const nn = donVi(cong(ra, [0, 1, 0], 0.3));
    return [
      { k: "don", b: p(-0.3, -0.45, 0.1), t: p(-0.32, 0.35, 0.55), n: nn, sb: nhan(ngang, 0.7), st: nhan(ngang, 0.7), sd: [sd(s, 0.3, -0.36), sd(s, 0.95, -0.36)] },
      ...len([[vongB[0], vongB[1]], [vongB[1], vongB[2]], [vongB[2], vongB[3]]]),
      { k: "doi", b: p(0.35, -0.2, 0.3), t: p(0.4, 0.3, 0.55), n: nn, sb: nhan(ngang, 0.6), st: nhan(ngang, 0.6), sd: [sd(s, 0.5, 0.36), sd(s, 0.75, 0.36)] },
    ];
  };
  return {
    vong: [
      { ten: "Hàng 1, dây gốc", loi: "27 bính, chưa ra hình gì hết", cuon: CANH, mui: day },
      { ten: "Hàng 2, chùm dưới", loi: "18 chùm, mỗi chùm 1 đơn, 3 bính, 1 dời", cuon: CANH, mui: lap(SO - NGON, chum) },
      { ten: "Hàng 3, chùm ngọn", loi: "9 chùm nữa, đổi cuộn len", cuon: NHUY, mui: lap(NGON, (i) => chum(i + SO - NGON)) },
    ],
    dau: { nghieng: 0.12, ban: 2, dung: true },
  };
}

const DUNG = { cuc: cucHoa, huong_duong: huongDuong, tulip, hong, oai_huong: oaiHuong, mai };
const LA_CUA = { tulip: LA_DAI, oai_huong: LA_HEP };

/** Quay phần đầu bông quanh trục ngang cho nó ngửa mặt lên một chút. */
const nga = (v, g) => [v[0], v[1] * cos(g) - v[2] * sin(g), v[1] * sin(g) + v[2] * cos(g)];

const nho = new Map();
/** Trọn một bông: các vòng, vòng lá, sợi len liền từ mũi đầu tới lúc cuốn xong cọng. */
export function bong(id) {
  if (nho.has(id)) return nho.get(id);
  const g = DUNG[id]();
  const { nghieng, dung, ban } = g.dau;
  const quay = dung ? 0 : nghieng;
  const goc = dung ? 0 : -1; // cọng bắt đầu ở đâu
  const daiCong = { cuc: 15, huong_duong: 19, mai: 12, hong: 12, tulip: 11, oai_huong: 9 }[id];
  const x0 = dung ? 0 : 0.2;
  const truc = (s) => [x0 + 0.9 * sin(s * 2.2) * (daiCong / 12), goc - s * daiCong + (dung ? -0.05 : 0), (dung ? 0 : -1.6) + 0.3 * s];
  const hoLa = LA_CUA[id] ?? LA_THUONG;
  const daiLa = (hoLa.length + 1) * MUI.binh.cao;
  const cho = { cuc: 0.7, huong_duong: 0.74, mai: 0.66, hong: 0.68, tulip: 0.82, oai_huong: 0.62 }[id];
  const goc0 = truc(cho);
  const dungLa = { tulip: 1.18, oai_huong: 0.95 }[id] ?? 0.62; // lá tulip dựng đứng
  const trucLa = (s) => { // cong lên rồi rủ nhẹ ở ngọn
    const a = dungLa + 0.5 * (0.5 - s) * 0.55;
    return [goc0[0] + 0.25 + s * daiLa * cos(a) * 0.98, goc0[1] + 0.1 + s * daiLa * sin(a), goc0[2] + 0.5 + 0.9 * sin(s * 2.7) - 0.3 * s];
  };
  const vong = g.vong.map((v) => ({ ...v, mui: v.mui.map((m) => ({ ...m, b: nga(m.b, quay), t: nga(m.t, quay), n: nga(m.n, quay), sb: nga(m.sb, quay), st: nga(m.st, quay) })) }));
  const sdBan = max(...vong.flatMap((v) => v.mui.flatMap((m) => m.sd.map((p) => Math.hypot(p[0], p[1])))));
  const lx = -(hoLa.length + 1) / 2;
  vong.push({ ten: "Lá", loi: `${hoLa.length + 1} bính làm gân, móc một vòng quanh`, cuon: LA, mui: la(hoLa, trucLa, [lx, -sdBan - 4]) });
  let dem = 0;
  const mau = [];
  for (const v of vong) {
    v.dau = dem;
    v.mau0 = mau.length / 10;
    sinhMui(mau, v.mui, v.cuon, dem);
    dem += v.mui.length;
  }
  // mẫu của lá: từ v.mau0 của vòng Lá tới mauCong
  const mauCong = mau.length / 10;
  cong2(mau, truc, daiCong, dem);
  const ra = { id, vong, so: dem, het: dem + SO_CONG, sdBan, ban, dung: !!dung, mau: new Float32Array(mau), mauLa: vong.at(-1).mau0, mauCong, gocLa: trucLa(0) };
  nho.set(id, ra);
  return ra;
}
export const LOAI = Object.keys(DUNG);
/** Đếm mũi theo tên. */
export function demMui(b) {
  const d = {};
  for (const v of b.vong) for (const m of v.mui) d[m.k] = (d[m.k] ?? 0) + 1;
  return d;
}
