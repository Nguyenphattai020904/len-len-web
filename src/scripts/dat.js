// Đặt móc: soạn tin theo những gì đã chọn và điền. Bấm gửi thì chỉ cho xem, không gửi đi đâu.
import { bong } from "../len/bong.mjs";
import { veCanh } from "../len/ve-canh.js";
import { xoay } from "../len/tho.js";
import { homNay, ngayChu } from "../lich.mjs";
import { chuanSo, kip, len, loai, mon, taMon, tien, tinh, tinNhan } from "../tinh.mjs";
import { $, doi, layDon, nghe } from "./don.js";
import { layTho } from "./tho-chung.js";

const form = $("[data-dat]");
const tin = $("[data-tin]");
const ket = $("[data-ket-dat]");
const { can, the, kin, ten, dt } = form.elements;
const dien = () => ({ ten: ten.value, dt: dt.value, the: the.value, kin: kin.checked });
const soDung = () => /^0\d{9}$/.test(chuanSo(dt.value));

const LOI = {
  can: () => (!layDon().can ? "Bạn chọn giúp ngày tặng, tiệm mới xếp được đơn." : layDon().can < homNay() ? "Ngày này qua rồi, bạn chọn lại giúp." : ""),
  ten: () => (ten.value.trim() ? "" : "Cho tiệm xin tên để gọi cho đúng."),
  dt: () => (soDung() ? "" : "Số điện thoại có 10 số, bắt đầu bằng số 0."),
};
const kiem = (n) => {
  const loi = LOI[n]();
  $(`[data-loi-cua="${n}"]`).textContent = loi;
  form.elements[n].setAttribute("aria-invalid", !!loi);
  return !loi;
};

function soan() {
  const d = layDon();
  tin.replaceChildren(...tinNhan(d, dien()).map((s) => Object.assign(document.createElement("p"), { textContent: s })));
  const chu = the.value.trim();
  const o = $("[data-the-xem] span");
  o.textContent = chu || the.placeholder;
  o.toggleAttribute("data-mo", !chu);
  $("[data-hop]").toggleAttribute("data-kin", kin.checked);
  $("[data-hop-loi]").textContent = kin.checked ? "Hộp trơn, không một chữ." : "Hộp có dán tên tiệm.";
  ket.hidden = true;
}

let daVe = "";
function hinh(d) {
  const ma = [d.loai, d.len].join();
  if (ma === daVe) return;
  daVe = ma;
  const tho = layTho(), b = bong(d.loai);
  const [tl, y] = { cuc: [7.9, 75], huong_duong: [6.3, 75], mai: [12.6, 75], hong: [12.8, 75], tulip: [17, 140], oai_huong: [11.6, 146] }[d.loai];
  tho.co(150, 150);
  veCanh(tho, [{ khoa: "nho-" + d.loai, mau: b.mau.slice(0, b.mauLa * 10), nhin: xoay(), tl, x: 75, y }], d.len.map((x) => len(x).hex));
  tho.chep($("[data-don-hinh]"));
}

nghe((d) => {
  const l = loai(d.loai), t = tinh(d);
  $("[data-don-ta]").textContent = taMon(d);
  $("[data-don-gia]").textContent = tien(t.gia);
  $("[data-don-len]").replaceChildren(
    ...l.phan.slice(0, mon(d.mon).khong_la ? 2 : 3).map((p, i) => {
      const li = document.createElement("li"), c = document.createElement("i");
      c.className = "cham";
      c.style.background = len(d.len[i]).hex;
      li.append(c, `${p}: ${len(d.len[i]).ten}, ${len(d.len[i]).ta}`);
      return li;
    }),
  );
  if (can.value !== d.can) can.value = d.can;
  can.min = homNay();
  const k = kip(d, homNay());
  const bao = $("[data-bao-kip]");
  bao.dataset.ket = k.ket;
  bao.textContent = k.ket === "kip" ? `Kịp, tới tay ${ngayChu(k.tay, false)}.` : k.ket === "tre" ? `Trễ ${-k.du} ngày. Coi lại phần tính ngày, có cách gỡ.` : "";
  if (d.can || can.getAttribute("aria-invalid") === "true") kiem("can");
  $("[data-theo-gia]").textContent = tien(t.gia);
  $("[data-theo-ta]").textContent = taMon(d);
  soan();
  (window.requestIdleCallback ?? setTimeout)(() => hinh(layDon()), { timeout: 800 });
});
addEventListener("doi-tho", () => ((daVe = ""), hinh(layDon())));

form.addEventListener("input", (e) => {
  if (e.target === can) return doi({ can: can.value });
  soan();
  const n = e.target.name;
  if (LOI[n] && e.target.getAttribute("aria-invalid") === "true") kiem(n);
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const sai = Object.keys(LOI).filter((n) => !kiem(n));
  if (sai.length) return form.elements[sai[0]].focus();
  ket.hidden = false;
  chepLoi.textContent = "";
  ket.focus();
});
const chepLoi = $("[data-chep-loi]");
$("[data-chep]").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(tinNhan(layDon(), dien()).join("\n"));
    chepLoi.textContent = "Đã chép.";
  } catch {
    getSelection().selectAllChildren(tin);
    chepLoi.textContent = "Máy không cho chép tự động. Tin đã được bôi đen, bạn bấm giữ rồi chép.";
  }
});

/* Thanh nhỏ dưới màn điện thoại: hiện khi bông đã trôi qua, mất khi tới chỗ đặt */
const theo = $("[data-theo]");
const thay = { moc: true, dat: false };
const xem = new IntersectionObserver((ds) => {
  for (const d of ds) thay[d.target.id] = d.isIntersecting || (d.target.id === "dat" && d.boundingClientRect.top < 0);
  theo.hidden = thay.moc || thay.dat;
});
for (const i of ["moc", "dat"]) xem.observe($("#" + i));
