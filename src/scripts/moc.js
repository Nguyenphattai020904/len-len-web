// Móc thử một bông: sợi đi tới đâu vẽ tới đó, sơ đồ sáng theo từng mũi, bấm cuộn len nào thì sợi từ cuộn đó chạy ra.
import { bong } from "../len/bong.mjs";
import { dayBinh } from "../len/mon.mjs";
import { COT, MUI } from "../len/mui.mjs";
import { mauLen, xoay } from "../len/tho.js";
import { soDo, vienKhung } from "../len/so-do.mjs";
import { vuaKhung } from "../len/ve-canh.js";
import { gio, len, loai, motBong, tien } from "../tinh.mjs";
import { $, $$, coLink, doi, dpr, layDon, muc, nghe } from "./don.js";
import { layTho } from "./tho-chung.js";

const san = $("#moc"), ban = $("[data-ban]"), khung = $("[data-khung]"), kim = $("[data-kim]"), day = $("[data-day]");
const keo = $("[data-keo]"), keoO = $("[data-keo-o]"), dayKhung = $("[data-day-binh]"), ke = $("[data-ke]"), svg = $("[data-so-do]");
const TRANG = mauLen("#f8f5ee"), CHUA = mauLen("#e3a70f");
const em = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);

let b, hinh, dayHinh, muiMau; // bông đang có, hình của nó, dây bính, số mũi của từng mẫu
let mocO = []; // các quãng trên thanh kéo: { ten, a, b: từ mũi nào tới mũi nào, x0, x1: phần trăm }
let toi = 0, tocDo = 0, chay = false, thao = null; // thao: đang tháo ngược, { tu, den, luc }
let mauNay = [], mauCu = null, quet = null; // quet: đang đổi màu, { cuon, luc }
let soi = null; // sợi đang bay từ cuộn vừa bấm, { o, luc, cuon }
let phan = 1; // đang đổi len cho phần nào
let ngo = [0, 0], ngoToi = [0, 0]; // bông ngó theo chuột
let nhe = 1, cham = 0; // máy vẽ không kịp thì bớt nét
let kyHieuO = []; // ký hiệu trên sơ đồ, theo số thứ tự mũi
let kimO = null, thay = true, khungHen = 0, truoc = 0, muiHien = -1;

/* ---------- Đo đạc ---------- */

const mauThu = (m) => { // mẫu đầu tiên thuộc mũi m trở đi
  let [a, z] = [0, muiMau.length];
  while (a < z) { const g = (a + z) >> 1; muiMau[g] < m ? (a = g + 1) : (z = g); }
  return a;
};
const diem = (i, k, nhin) => {
  const [x, y, z] = [b.mau[i * COT], b.mau[i * COT + 1], b.mau[i * COT + 2]];
  return [k.x + (nhin[0] * x + nhin[4] * y + nhin[8] * z) * k.tl, k.y - (nhin[1] * x + nhin[5] * y + nhin[9] * z) * k.tl];
};
const cuonLuc = (m) => { const v = b.vong.find((x) => m < x.dau + x.mui.length); return v ? v.cuon : 2; };

function chiaThanh() { // quãng nào nhiều mũi thì dài hơn, nhưng quãng nào cũng đủ to để bấm
  const rong = keoO.clientWidth || 340;
  const ds = [...b.vong.map((v, i) => ({ ten: v.ten === "Lá" ? "Lá" : String(i + 1), day_du: v.ten, a: v.dau, b: v.dau + v.mui.length })), { ten: "Cọng", day_du: "Cuốn cọng", a: b.so, b: b.het }];
  const toiThieu = Math.min(38, rong / ds.length - 1);
  const nang = ds.map((d) => Math.sqrt(d.b - d.a)), tong = nang.reduce((x, y) => x + y, 0);
  let x = 0;
  mocO = ds.map((d, i) => { const w = ((toiThieu + ((rong - toiThieu * ds.length) * nang[i]) / tong) / rong) * 1000; const o = { ...d, x0: x, x1: x + w }; x += w; return o; });
  mocO.at(-1).x1 = 1000;
  $("[data-moc-vong]").replaceChildren(...mocO.map((o) => {
    const n = document.createElement("button");
    n.type = "button";
    n.textContent = o.ten;
    n.setAttribute("aria-label", `Tới hết ${o.day_du.toLowerCase()}`);
    n.style.left = o.x0 / 10 + "%";
    n.style.width = (o.x1 - o.x0) / 10 + "%";
    n.addEventListener("click", () => dung(o.b));
    return n;
  }));
  const so = Math.max(12, Math.round(rong / 13.5));
  if (dayHinh) layTho().bo(dayHinh);
  dayHinh = layTho().nap(dayBinh(so, (i) => { const g = ((i + 0.5) / so) * 1000, o = mocO.findIndex((q) => g < q.x1); return b.vong[o]?.cuon ?? 2; }));
  dayHinh.mat = so;
}
const raX = (m) => { const o = mocO.find((q) => m <= q.b) ?? mocO.at(-1); return o.x0 + ((m - o.a) / (o.b - o.a)) * (o.x1 - o.x0); };
const raMui = (x) => { const o = mocO.find((q) => x <= q.x1) ?? mocO.at(-1); return o.a + ((x - o.x0) / (o.x1 - o.x0)) * (o.b - o.a); };

/* ---------- Vẽ một khung hình ---------- */

function veBong(luc, net = nhe) {
  const w = ban.clientWidth, h = ban.clientHeight;
  if (!w || !b) return;
  const p = Math.max(1, dpr() * net), tho = layTho();
  const [W, H] = [Math.round(w * p), Math.round(h * p)];
  const k = vuaKhung(b, W, H);
  const nhin = xoay(ngo[1] * 0.22, ngo[0] * 0.3);
  tho.co(W, H);
  let q = null;
  if (quet) {
    const cuon = b.vong.filter((v) => v.cuon === quet.cuon);
    const [a, z] = [cuon[0].dau, Math.min(Math.max(toi, cuon[0].dau + 1), quet.cuon === 2 ? b.het : cuon.at(-1).dau + cuon.at(-1).mui.length)];
    q = [1e9, 1e9, 1e9, 1e9];
    q[quet.cuon] = a + (z - a) * em(Math.min(1, Math.max(0, (luc - quet.luc) / 850)));
  }
  tho.ve(hinh, { nhin, ...k, toi: toi >= b.het ? hinh.so : mauThu(toi), mau: [...mauNay, TRANG], mauCu: mauCu && [...mauCu, TRANG], quet: q, long: net >= 1 });
  tho.chep(khung);

  const dangMoc = toi > 0 && toi < b.het;
  let dauSoi = null;
  if (dangMoc) {
    const i = Math.min(muiMau.length - 1, mauThu(toi));
    const [x, y] = diem(i, k, nhin).map((c) => c / p);
    kimO = !kimO || Math.hypot(kimO[0] - x, kimO[1] - y) > 90 || !chay ? [x, y] : [kimO[0] + (x - kimO[0]) * 0.35, kimO[1] + (y - kimO[1]) * 0.35];
    const f = (toi % 1) * Math.PI * 2, to = muc() === "full" ? 1.6 : 1, nhip = chay ? 1 : 0;
    dauSoi = [kimO[0] + Math.cos(f) * 3 * to * nhip, kimO[1] + Math.sin(f) * 5 * to * nhip];
    kim.style.transform = `translate(${dauSoi[0].toFixed(1)}px,${dauSoi[1].toFixed(1)}px) rotate(${(-36 + Math.sin(f) * 5 * to * nhip).toFixed(1)}deg)`;
  } else kimO = null;
  kim.toggleAttribute("data-hien", dangMoc);
  veSoi(luc, dauSoi, k, p);
}

function veSoi(luc, dau, k, p) { // sợi từ cuộn len trên kệ tới mũi kim, hoặc tới giữa bông khi vừa đổi màu
  const bay = soi && luc - soi.luc < 1500;
  if (!bay) soi = null;
  const cuon = bay ? soi.o : dau && (chay || thao) ? layDon().len[cuonLuc(toi)] : null;
  const o = cuon && $(`[data-cuon-len="${cuon}"]`);
  day.toggleAttribute("data-hien", !!o);
  if (!o) return;
  const g = san.getBoundingClientRect(), c = o.getBoundingClientRect(), t = ban.getBoundingClientRect();
  if (g.width !== +day.dataset.w || g.height !== +day.dataset.h) { day.setAttribute("viewBox", `0 0 ${g.width} ${g.height}`); [day.dataset.w, day.dataset.h] = [g.width, g.height]; }
  // màn hẹp: kệ len nằm dưới mấy dòng chữ, nên lúc đang móc thì sợi chạy ra mép trái; vừa bấm cuộn nào thì vẫn bay từ cuộn đó
  const raMep = !bay && t.width > g.width * 0.9;
  const [x0, y0] = raMep ? [-14, t.bottom - g.top - t.height * 0.1] : [c.left + c.width / 2 - g.left, c.top + c.height * 0.3 - g.top];
  const [dx, dy] = dau ?? [k.x / p, k.y / p];
  const [x1, y1] = [t.left - g.left + dx, t.top - g.top + dy];
  const lac = Math.sin(luc / 260) * (muc() === "full" ? 16 : 8);
  const cao = Math.abs(y1 - y0);
  const g1 = raMep ? [x0 + 80, y0 + 20 + lac] : [x0 + lac, y0 - cao * 0.55], g2 = [x1 + (x0 > x1 ? 90 : -90) + lac, y1 + cao * 0.42];
  const mau = len(cuon).hex;
  if (day.dataset.mau !== mau) (day.style.setProperty("--soi", mau), (day.dataset.mau = mau));
  const di = bay ? Math.min(1, (luc - soi.luc) / 360) : 1, rut = bay && !dau ? Math.max(0, (luc - soi.luc - 1100) / 400) : 0;
  // sợi: một đường cong, trên đó các vạch xéo cho ra tao len xoắn
  const het = Math.max(0.02, di * (1 - rut)), diemO = (t) => { const v = 1 - t; return [0, 1].map((i) => v * v * v * [x0, y0][i] + 3 * v * v * t * g1[i] + 3 * v * t * t * g2[i] + t * t * t * [x1, y1][i]); };
  const so = Math.round((Math.hypot(x1 - x0, y1 - y0) * 1.15 * het) / 5.2) + 2;
  let than = "", xoan = "", cu = diemO(0);
  for (let i = 0; i <= so; i++) {
    const p = diemO((i / so) * het);
    than += (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1);
    if (i) {
      const d = Math.hypot(p[0] - cu[0], p[1] - cu[1]) || 1, [tx, ty] = [(p[0] - cu[0]) / d, (p[1] - cu[1]) / d];
      const [ax, ay] = [tx * 2.7 - ty * 2.5, ty * 2.7 + tx * 2.5];
      xoan += `M${(p[0] - ax).toFixed(1)} ${(p[1] - ay).toFixed(1)}q${(ax * 1.2 - ty).toFixed(1)} ${(ay * 0.8 + tx).toFixed(1)} ${(ax * 2).toFixed(1)} ${(ay * 2).toFixed(1)}`;
    }
    cu = p;
  }
  day.children[0].setAttribute("d", than);
  day.children[1].setAttribute("d", than);
  day.children[2].setAttribute("d", xoan);
}

function veDay() {
  const w = keoO.clientWidth;
  if (!w || !dayHinh) return;
  const tho = layTho(), p = dpr(), W = Math.round(w * p), H = Math.round(22 * p);
  tho.co(W, H);
  const m = [...mauNay, TRANG], q = (raX(toi) / 1000) * dayHinh.mat;
  tho.ve(dayHinh, { nhin: xoay(), tl: W / (dayHinh.mat * MUI.binh.cao + 0.25), x: 2 * p, y: H / 2, mau: m, mauCu: [CHUA, CHUA, CHUA, CHUA], quet: [q, q, q, q] });
  tho.chep(dayKhung);
}

/* ---------- Chữ và sơ đồ theo mũi đang móc ---------- */

function chuTheo(ep) {
  const n = Math.min(b.het, Math.floor(toi + 1e-6));
  if (n === muiHien && !ep) return;
  const cu = ep ? -1 : muiHien;
  muiHien = n;
  const xong = toi >= b.het;
  const j = b.vong.findIndex((v) => n < v.dau + v.mui.length);
  const v = b.vong[j], m = v?.mui[n - v.dau];
  $("[data-vong]").textContent = xong ? "Xong một bông" : v ? v.ten : "Cuốn cọng";
  $("[data-mui]").textContent = xong ? `${b.so} mũi, chừng ${gio(motBong(b.id).phut)}` : v ? `mũi ${n - v.dau + 1} trên ${v.mui.length}, ${MUI[m.k].ten}. ${v.loi[0].toUpperCase() + v.loi.slice(1)}.` : "ráp lá, quấn len kín cọng kẽm, giấu đầu len.";
  if (document.activeElement !== keo || chay || thao) keo.value = raX(toi);
  keo.setAttribute("aria-valuetext", xong ? "Xong một bông" : v ? `${v.ten}, mũi ${n - v.dau + 1} trên ${v.mui.length}` : "Cuốn cọng");
  for (const [i, e] of [...$("[data-moc-vong]").children].entries()) e.toggleAttribute("data-dang", !xong && i === (j < 0 ? b.vong.length : j));

  svg.toggleAttribute("data-do", !xong);
  if (cu < 0) for (const e of $$("[data-m]", svg)) e.toggleAttribute("data-roi", +e.dataset.m < n);
  else for (let i = Math.min(cu, n); i < Math.max(cu, n); i++) kyHieuO[i]?.toggleAttribute("data-roi", i < n);
  for (const e of $$("[data-vg]", svg)) e.toggleAttribute("data-dang", !xong && +e.dataset.vg === j);
  const d = $("[data-cho]", svg);
  if (d) {
    d.toggleAttribute("data-hien", !xong && !!m);
    if (m) { const nhom = $(`[data-vg="${j}"]`, svg); if (d.parentNode !== nhom) nhom.prepend(d); } // nằm chung nhóm với mũi, nhóm lá dời đi đâu thì đi theo
    if (m) { const [p, q] = m.sd; d.setAttribute("cx", ((p[0] + q[0]) / 2).toFixed(2)); d.setAttribute("cy", (-(p[1] + q[1]) / 2).toFixed(2)); }
  }
}

/* ---------- Nhịp ---------- */

function nhip(luc) {
  khungHen = 0;
  const troi = truoc ? Math.min(250, luc - truoc) : 16;
  if (truoc && (chay || quet)) { // đo sức máy: chậm quá thì bớt nét
    cham = cham * 0.9 + (luc - truoc) * 0.1;
    if (cham > 42 && nhe > 0.6) (nhe = nhe > 0.8 ? 0.75 : 0.55), (cham = 20);
  }
  truoc = luc;
  const batDau = performance.now();
  let con = false;
  if (thao) {
    const k = Math.min(1, (luc - thao.luc) / thao.lau);
    toi = thao.tu + (thao.den - thao.tu) * em(k);
    if (k >= 1) { thao = null; bat(12); }
    con = true;
  } else if (chay) {
    const het = b.so / (muc() === "full" ? 13 : 10) + 6;
    tocDo = Math.min(het, tocDo + (het / 3.2) * (troi / 1000));
    toi = Math.min(b.het, toi + tocDo * (troi / 1000));
    if (toi >= b.het) tat();
    con = true;
  }
  if (quet && luc - quet.luc > 860) (quet = null), (mauCu = null);
  if (quet || soi) con = true;
  for (const i of [0, 1]) { const d = ngoToi[i] - ngo[i]; if (Math.abs(d) > 0.004) (ngo[i] += d * 0.12), (con = true); }
  veBong(luc, con ? nhe : 1); // dừng tay thì vẽ lại một hình cho nét
  if (chay || thao || muiHien !== Math.floor(toi)) veDay();
  chuTheo();
  const lam = performance.now() - batDau;
  if (!con || !thay) truoc = 0;
  else if (lam > 40) setTimeout(hen, Math.min(200, lam)); // máy quá yếu: nghỉ một nhịp cho người ta còn cuộn trang
  else hen();
}
const hen = () => (khungHen ||= requestAnimationFrame(nhip));

function nutChay() {
  const xong = toi >= b.het;
  $("[data-chay-chu]").textContent = chay || thao ? "Ngưng tay" : xong ? "Móc lại từ đầu" : "Móc tiếp";
  $("[data-hinh-chay]").setAttribute("d", chay || thao ? "M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" : xong ? "M12 5a7 7 0 1 1-6.7 5l-2-.6A9 9 0 1 0 12 3V.4L7.4 4 12 7.6z" : "M8 5.5v13l10-6.5z");
}
function bat(nhanh = 3) { chay = true; tocDo = nhanh; nutChay(); hen(); }
function tat() { chay = false; thao = null; nutChay(); }
/** Đứng ở mũi m, không chạy. */
function dung(m) {
  henMo && clearTimeout(henMo);
  tat();
  toi = Math.min(b.het, Math.max(0, m));
  nutChay();
  veDay();
  chuTheo();
  hen();
}

/* ---------- Đổi loại, đổi len ---------- */

function thayBong(d) {
  b = bong(d.loai);
  if (hinh) layTho().bo(hinh);
  hinh = layTho().nap(b.mau);
  muiMau = new Float32Array(b.mau.length / COT);
  for (let i = 0; i < muiMau.length; i++) muiMau[i] = b.mau[i * COT + 7];
  svg.setAttribute("viewBox", vienKhung(b).join(" "));
  svg.style.setProperty("--r", b.sdBan.toFixed(2));
  svg.innerHTML = `<circle class="cho" data-cho r=".95"/>` + soDo(d.loai);
  kyHieuO = $$("[data-m]", svg);
  const l = loai(d.loai), m = motBong(d.loai);
  svg.setAttribute("aria-label", `Sơ đồ móc ${l.goi}, ${m.mui} mũi`);
  $("[data-ten-loai]").textContent = l.goi;
  $("[data-loi-loai]").textContent = l.loi;
  $("[data-so-mui]").textContent = `${m.mui} mũi`;
  $("[data-phut-bong]").textContent = gio(m.phut);
  $("[data-gia-bong]").textContent = tien(l.gia);
  for (const li of $$("[data-k]")) { const n = m.dem[li.dataset.k] ?? 0; li.hidden = !n; $("b", li).textContent = n; }
  for (const s of $$("[data-phan]")) s.textContent = l.phan[s.dataset.phan];
  chiaThanh();
}
function chonPhan(d) {
  for (const [i, c] of $$("[data-cham]").entries()) c.style.background = len(d.len[i]).hex;
  for (const r of ke.elements.cuon) r.checked = r.value === d.len[phan];
  const l = len(d.len[phan]);
  $("[data-ten-len]").textContent = `${l.ten}, ${l.ta}`;
}

let henMo = 0;
nghe((d, cu) => {
  const moi = d.len.map((x) => mauLen(len(x).hex));
  ke.elements.loai.value = d.loai;
  khung.setAttribute("aria-label", `${loai(d.loai).goi} đang móc: ${loai(d.loai).phan.map((p, i) => `${p.toLowerCase()} ${len(d.len[i]).ta}`).join(", ")}`);
  if (!cu || cu.loai !== d.loai) {
    mauNay = moi;
    mauCu = quet = soi = null;
    thayBong(d);
    clearTimeout(henMo);
    if (!cu) toi = b.het;
    else if (muc() === "off") dung(b.het);
    else (toi = 0), (thao = null), bat(4);
    chuTheo(true);
    nutChay();
  } else {
    const i = d.len.findIndex((x, j) => x !== cu.len[j]);
    if (i >= 0) {
      if (muc() === "off") mauNay = moi;
      else {
        mauCu = mauNay;
        mauNay = moi;
        const luc = performance.now();
        soi = { o: d.len[i], cuon: i, luc };
        quet = { cuon: i, luc: luc + 300 };
      }
    }
  }
  chonPhan(d);
  veDay();
  hen();
});

/* ---------- Tay người bấm ---------- */

ke.addEventListener("change", (e) => {
  const { name, value } = e.target;
  if (name === "loai") doi({ loai: value });
  if (name === "phan") (phan = +value), chonPhan(layDon());
  if (name === "cuon") { const ds = [...layDon().len]; ds[phan] = value; doi({ len: ds }); }
});
ke.addEventListener("submit", (e) => e.preventDefault());

let tuTay = false; // đang kéo bằng chuột hay ngón tay
let dangChay = false;
keo.addEventListener("pointerdown", () => { dangChay = muc() !== "off"; tuTay = true; clearTimeout(henMo); tat(); });
keo.addEventListener("input", () => { tat(); clearTimeout(henMo); toi = raMui(+keo.value); if (toi > b.het - 0.01) toi = b.het; nutChay(); veDay(); chuTheo(); hen(); });
const tha = () => { if (!tuTay) return; tuTay = false; if (dangChay && toi < b.het) bat(6); };
for (const x of ["pointerup", "pointercancel"]) keo.addEventListener(x, () => setTimeout(tha));
keo.addEventListener("keydown", (e) => { // phím mũi tên đi từng mũi, PageUp PageDown đi từng vòng
  const di = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (di) dung(Math.floor(toi + 1e-6) + di);
  else if (e.key === "PageUp") dung(keTiep());
  else if (e.key === "PageDown") dung(keTruoc());
  else return;
  keo.value = raX(toi);
  e.preventDefault();
});
const keTiep = () => mocO.find((o) => o.b > toi + 1e-6)?.b ?? b.het;
const keTruoc = () => [...mocO].reverse().find((o) => o.a < toi - 1e-6)?.a ?? 0;
$("[data-toi]").addEventListener("click", () => dung(keTiep()));
$("[data-lui]").addEventListener("click", () => dung(keTruoc()));
$("[data-chay]").addEventListener("click", () => {
  clearTimeout(henMo);
  if (chay || thao) return tat(), hen();
  if (toi >= b.het) toi = 0;
  bat(toi ? 8 : 3);
});

/* Mức Nhiều: rê chuột thì bông ngó theo */
san.addEventListener("pointermove", (e) => {
  if (muc() !== "full" || e.pointerType !== "mouse") return;
  const g = ban.getBoundingClientRect();
  ngoToi = [(e.clientX - g.left) / g.width - 0.5, (e.clientY - g.top) / g.height - 0.5].map((x) => Math.max(-1, Math.min(1, x)));
  hen();
});
san.addEventListener("pointerleave", () => { ngoToi = [0, 0]; hen(); });
addEventListener("motion", () => {
  $("[data-chay]").hidden = muc() === "off";
  if (muc() === "off") { ngo = [0, 0]; ngoToi = [0, 0]; mauCu = quet = soi = null; if (chay || thao) dung(b.het); else hen(); }
});
$("[data-chay]").hidden = muc() === "off";

/* Ngoài màn hình thì nghỉ tay */
new IntersectionObserver((ds) => { thay = ds.at(-1).isIntersecting; if (thay) hen(); }).observe(ban);
new ResizeObserver(() => { chiaThanh(); veDay(); chuTheo(true); hen(); }).observe(ban);
addEventListener("doi-tho", () => { hinh = dayHinh = null; thayBong(layDon()); veDay(); hen(); });

/* Mở trang: bông có sẵn, tuột ra một khúc rồi móc lại cho thấy cách làm */
khung.hidden = false;
for (const e of [kim, day]) e.removeAttribute("hidden"); // thẻ svg không có .hidden
veBong(performance.now());
veDay();
$("[data-tinh]").hidden = true;
if (muc() !== "off") henMo = setTimeout(() => {
  if (toi < b.het || document.hidden) return;
  thao = { tu: b.het, den: coLink ? 0 : b.vong[1].dau + b.vong[1].mui.length + (b.vong[2].mui.length >> 2), luc: performance.now(), lau: 1300 };
  nutChay();
  hen();
}, 1100);
