// Tính ngày xong và vẽ tờ lịch bằng ô len.
import { oVuong } from "../len/mon.mjs";
import { mauLen, xoay } from "../len/tho.js";
import { cachNgay, homNay, lanToi, nghi, ngayChu, themNgay, thu, xep, PHUT_NGAY } from "../lich.mjs";
import { DIP, GIAO } from "../tiem.mjs";
import { gio, kepSo, kip, len, loai, mon, tinh } from "../tinh.mjs";
import { $, $$, doi, layDon, nghe } from "./don.js";
import { layTho } from "./tho-chung.js";

const form = $("[data-kip]");
const { so, can } = form.elements;
const lich = $("[data-lich]");
const tao = (the, cls, chu) => Object.assign(document.createElement(the), { className: cls ?? "", textContent: chu ?? "" });
const donVi = (d) => (d.mon === "bo" ? loai(d.loai).goi : `${mon(d.mon).goi} ${loai(d.loai).goi}`);

/* Miếng len vuông cho tờ lịch, móc bằng màu đang chọn */
const daMoc = new Map();
let vuong = null;
function oLen(hex) {
  if (!daMoc.has(hex)) {
    const tho = layTho();
    vuong ??= oVuong();
    const h = tho.nap(vuong);
    tho.co(128, 128);
    tho.ve(h, { nhin: xoay(), tl: 14.6, x: 63, y: 63, mau: Array(4).fill(mauLen(hex)) });
    tho.bo(h);
    const c = document.createElement("canvas");
    tho.chep(c);
    daMoc.set(hex, `url(${c.toDataURL()})`);
  }
  return daMoc.get(hex);
}

const CAU = {
  chua_chon: (k) => [`Tới tay ${ngayChu(k.tay, false)}`, `Đó là sớm nhất, nếu đặt trong hôm nay. Chọn ngày tặng để biết dư hay thiếu mấy bữa.`],
  qua_roi: () => ["Ngày này qua rồi", "Bạn chọn lại ngày tặng giúp."],
  kip: (k) => (k.du ? [`Kịp, dư ${k.du} ngày`, `Tới tay bạn ${ngayChu(k.tay)}, trước ngày tặng ${k.du} ngày.`] : ["Kịp, vừa khít", `Tới tay bạn đúng ${ngayChu(k.tay)}. Không dư bữa nào, nên nhắn sớm trong hôm nay.`]),
  tre: (k) => [`Trễ ${-k.du} ngày`, `Sớm nhất ${ngayChu(k.tay)} mới tới tay.`],
};

function cuu(d, k) {
  const ra = [];
  const nut = (chu, lam) => { const b = tao("button", "", chu); b.type = "button"; b.addEventListener("click", lam); ra.push(b); };
  if (k.ket !== "tre") return ra;
  if (k.bot) nut(`Bớt ${d.so - k.bot}, lấy ${k.bot} là kịp`, () => doi({ so: k.bot }));
  for (const id of k.doi.slice(0, 3)) nut(`Đổi sang ${loai(id).goi}, vẫn đủ ${d.so}`, () => doi({ loai: id }));
  if (!ra.length) ra.push(tao("p", "", d.giao === "lay" ? "Bớt bông hay đổi loại cũng không kịp. Bạn gọi thử, có bữa khách trước dời ngày." : "Bớt bông hay đổi loại cũng không kịp. Thử chọn tới nhà lấy, hoặc gọi hỏi tiệm có dời đơn được không."));
  return ra;
}

function veLich(d, k, nay) {
  const x = xep(tinh(d).phut, nay);
  const viec = new Map(x.ngay.map((n) => [n.ngay, n]));
  const dau = themNgay(nay, -((thu(nay) + 6) % 7));
  const canGan = k.ket === "kip" || k.ket === "tre" ? d.can : "";
  let cuoi = k.tay;
  const xaQua = canGan && cachNgay(dau, canGan) >= 42;
  if (canGan > cuoi && !xaQua) cuoi = canGan;
  const tuan = Math.min(8, Math.floor(cachNgay(dau, cuoi) / 7) + 1);
  const giao = GIAO.find((g) => g.id === d.giao);
  lich.style.setProperty("--len-ban", oLen(len(d.len[1]).hex));
  lich.style.setProperty("--len-truoc", oLen("#9d92c9"));
  const ds = [];
  for (let i = 0; i < tuan * 7; i++) {
    const n = themNgay(dau, i), v = viec.get(n);
    const li = tao("li");
    const laNghi = n > nay && !!nghi(n);
    const cls = [n < nay && "qua", n === nay && "nay", laNghi && "nghi", v?.truoc && "truoc", v?.minh && "minh", n === canGan && "can", n === k.tay && "tay", n > x.xong && n < k.tay && "duong"].filter(Boolean);
    li.className = cls.join(" ");
    if (v?.minh || v?.truoc) { // ô len đầy vơi theo số phút hôm đó
      const o = tao("span", "len");
      const lam = v.truoc + v.minh, cao = 45 + (lam / PHUT_NGAY) * 55; // ít giờ mấy cũng phải thấy có móc
      o.style.setProperty("--truoc", ((cao * v.truoc) / lam).toFixed(1) + "%");
      o.style.setProperty("--day", cao.toFixed(1) + "%");
      o.append(tao("i", "a"), tao("i", "b"));
      li.append(o);
    }
    li.append(tao("b", "", `${+n.slice(8)}${n.endsWith("-01") || !i ? "/" + +n.slice(5, 7) : ""}`));
    const chu = n === canGan && n === k.tay ? ["tặng", "tới, tặng"] : n === canGan ? ["tặng", "ngày tặng"] : n === k.tay ? (d.giao === "lay" ? ["xong", "xong, lấy"] : ["tới", "tới tay"]) : n === x.xong ? ["xong", "móc xong"] : n === nay ? ["nay", "hôm nay"] : laNghi ? ["nghỉ", "nghỉ"] : cls.includes("duong") ? ["giao", "đang giao"] : null;
    if (chu) { const o = tao("small"); o.append(tao("span", "ngan", chu[0]), tao("span", "dai", chu[1])); li.append(o); }
    ds.push(li);
  }
  $("[data-lich-o]").replaceChildren(...ds);
  const dong = [
    ...tinh(d).gioDong.map((g) => [g.ten, gio(g.phut)]),
    ["Đơn này cộng lại", gio(tinh(d).phut)],
    ["Móc xong", ngayChu(x.xong)],
    [giao.ten + (giao.ngay ? `, thêm ${giao.ngay} ngày` : ""), ngayChu(k.tay)],
  ];
  $("[data-tinh-dong]").replaceChildren(...dong.map(([a, b]) => { const o = tao("div"); o.append(tao("dt", "", a), tao("dd", "", b)); return o; }));
}

/* Lịch chỉ vẽ khi sắp cuộn tới, khỏi giành việc với bông đang móc lúc mở trang */
let gan = false, no = null;
new IntersectionObserver((ds) => { gan = ds.at(-1).isIntersecting; if (gan && no) (no(), (no = null)); }, { rootMargin: "600px" }).observe(lich);

nghe((d) => {
  const nay = homNay();
  const k = kip(d, nay);
  if (document.activeElement !== so || +so.value !== d.so) so.value = d.so;
  can.min = nay;
  if (can.value !== d.can) can.value = d.can;
  form.elements.giao.value = d.giao;
  $("[data-don-vi]").textContent = donVi(d);
  const pq = $("[data-ket]");
  pq.dataset.ket = k.ket;
  const [to, cau] = CAU[k.ket](k);
  $("[data-to]").textContent = to;
  $("[data-cau]").textContent = cau;
  $("[data-cuu]").replaceChildren(...cuu(d, k));
  for (const b of $$("[data-dip] button")) b.setAttribute("aria-pressed", b.dataset.ngay === d.can);
  no = () => veLich(layDon(), k, nay);
  if (gan) (no(), (no = null));
});

{ // các ngày hay tặng, tính lần tới gần nhất
  const nay = homNay();
  const ds = DIP.map(([t, n, ten]) => ({ ten, ngay: lanToi(t, n, nay) })).sort((a, b) => (a.ngay < b.ngay ? -1 : 1)).slice(0, 3);
  $("[data-dip]").append(...ds.map((x) => {
    const b = tao("button", "", x.ten);
    b.type = "button";
    b.dataset.ngay = x.ngay;
    b.append(" ", tao("small", "", `còn ${cachNgay(nay, x.ngay)} ngày`));
    b.addEventListener("click", () => doi({ can: x.ngay }));
    return b;
  }));
}
form.addEventListener("submit", (e) => e.preventDefault());
form.addEventListener("input", (e) => {
  if (e.target === so && so.value) doi({ so: kepSo(so.value) });
  if (e.target === can) doi({ can: can.value });
  if (e.target.name === "giao") doi({ giao: e.target.value });
});
so.addEventListener("blur", () => (so.value = layDon().so));
$("[data-bot]").addEventListener("click", () => doi({ so: kepSo(layDon().so - 1) }));
$("[data-them]").addEventListener("click", () => doi({ so: kepSo(layDon().so + 1) }));
if (matchMedia("(max-width: 700px)").matches) $("[data-tinh-sao]").open = false;
