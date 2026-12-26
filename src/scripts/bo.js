// Hình bó lớn và bảng giá, đổi theo loại và màu len đang chọn. Chỉ vẽ khi sắp cuộn tới.
import { KHUNG, TOI_DA_VE, xepBo, xepChau, xepKhoa, xepNo } from "../len/bo.mjs";
import { veCanh } from "../len/ve-canh.js";
import { gio, len, loai, taMon, tien, tinh } from "../tinh.mjs";
import { $, $$, doi, dpr, layDon, nghe } from "./don.js";
import { layTho } from "./tho-chung.js";

const o = $("[data-bo-hinh]");
const khung = $("[data-bo-khung]");
const no = $("[data-bo-no]");
const form = $("[data-bo-chon]");
const hexCua = (d) => d.len.map((x) => len(x).hex);
let gan = false, daVe = "", cho = 0;

function ve() {
  cho = 0;
  const d = layDon();
  const so = d.mon === "bo" ? Math.min(TOI_DA_VE, d.so) : 1;
  const w = o.clientWidth;
  if (!gan || !w) return;
  const ma = [d.loai, d.len, d.mon, so, w, dpr()].join();
  if (ma === daVe) return;
  daVe = ma;
  const to = (w / KHUNG[0]) * dpr();
  const tho = layTho();
  tho.co(Math.round(KHUNG[0] * to), Math.round(KHUNG[1] * to));
  veCanh(tho, d.mon === "bo" ? xepBo(d.loai, so) : d.mon === "chau" ? xepChau(d.loai) : xepKhoa(d.loai), hexCua(d), to);
  tho.chep(khung);
  if (d.mon === "bo") { // nơ lấy cùng len với cánh
    tho.co(Math.round(170 * to), Math.round(140 * to));
    veCanh(tho, [{ ...xepNo(), x: 85, y: 48 }], [hexCua(d)[1], "#000000", "#000000"], to);
    tho.chep(no);
  }
}
const hen = () => (cho ||= requestAnimationFrame(ve));

nghe((d) => {
  o.dataset.mon = d.mon;
  o.dataset.co = d.so <= 1 ? "1" : d.so <= 3 ? "3" : d.so <= 5 ? "5" : "9";
  khung.setAttribute("aria-label", `${taMon(d)}, ${loai(d.loai).phan.slice(0, 2).map((p, i) => `${p.toLowerCase()} ${len(d.len[i]).ta}`).join(", ")}`);
  for (const li of $$("[data-so]", form)) {
    const t = tinh({ loai: d.loai, mon: li.dataset.mon, so: +li.dataset.so });
    $("[data-gia]", li).textContent = tien(t.gia);
    $("[data-gio]", li).textContent = gio(t.phut);
    $("input", li).checked = d.mon === li.dataset.mon && (d.mon !== "bo" || d.so === +li.dataset.so);
  }
  const ta = taMon(d);
  $("[data-bo-ta]").textContent = ta[0].toLowerCase() + ta.slice(1) + (d.mon === "bo" && d.so > TOI_DA_VE ? ` (hình vẽ ${TOI_DA_VE})` : "");
  $("[data-bo-nut]").textContent = d.mon === "bo" ? (d.so > 1 ? `bó ${d.so} bông` : "1 bông") : `${d.so} ${d.mon === "chau" ? "chậu" : "móc khóa"}`;
  hen();
});
form.addEventListener("change", (e) => {
  const [mon, so] = e.target.value.split("-");
  doi({ mon, so: +so });
});
form.addEventListener("submit", (e) => e.preventDefault());
new IntersectionObserver((ds) => { gan = ds.at(-1).isIntersecting; if (gan) hen(); }, { rootMargin: "500px" }).observe(o);
new ResizeObserver(hen).observe(o);
addEventListener("doi-tho", () => ((daVe = ""), hen()));
