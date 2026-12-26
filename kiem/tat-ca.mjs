// Bài thử của trang Len Lén. Chạy sau khi build: npm run kiem
// Số trông đợi ở đây tính tay hoặc tính bằng cách khác, không lấy từ mã của trang.
import { LOAI as CO_BONG, bong } from "../src/len/bong.mjs";
import { COT } from "../src/len/mui.mjs";
import { homNay, ngayChu, xep } from "../src/lich.mjs";
import { LEN, LOAI } from "../src/tiem.mjs";
import { giaiMa, gio, kip, maHoa, motBong, tinh, tinNhan } from "../src/tinh.mjs";
import { mo } from "./may-chu.mjs";

let dat = 0, hong = 0;
const thu = (ten, dung, kem = "") => (dung ? dat++ : hong++, console.log(`${dung ? "đạt " : "HỎNG"} ${ten}${dung ? "" : "  → " + (typeof kem === "string" ? kem : JSON.stringify(kem))}`));
const bang = (ten, co, mong) => thu(ten, JSON.stringify(co) === JSON.stringify(mong), `có ${JSON.stringify(co)}, đúng ra ${JSON.stringify(mong)}`);
const lenGoc = (id) => LOAI.find((l) => l.id === id).len;
const don = (x) => ({ loai: "cuc", len: lenGoc(x.loai ?? "cuc"), mon: "bo", so: 5, giao: "gan", can: "", ...x });

/* ---------- Số mũi: đếm tay theo lời từng vòng ---------- */

const MUI_TAY = {
  cuc: [6, 12, 12 * 16, 25], // cánh: 8 bính đi ra, 8 mũi đi vào
  huong_duong: [6, 12, 18, 24, 12 * 16, 12 * 18, 25],
  tulip: [6, 12, 18, 18, 18, 18, 18, 3 * 8, 34],
  hong: [5 * 4, 5 * 7, 5 * 6, 5 * 9, 5 * 8, 5 * 11, 25],
  oai_huong: [27, 18 * 5, 9 * 5, 28],
  mai: [5, 10, 5 * 12, 25],
};
bang("đủ sáu loại bông", [...CO_BONG].sort(), Object.keys(MUI_TAY).sort());
for (const [id, tay] of Object.entries(MUI_TAY)) {
  const b = bong(id), tong = tay.reduce((x, y) => x + y);
  bang(`${id}: số mũi từng vòng`, b.vong.map((v) => v.mui.length), tay);
  // đếm trên hình: mỗi mẫu sợi có ghi nó thuộc mũi nào
  const coVe = new Set();
  for (let i = 0; i < b.mau.length; i += COT) if (b.mau[i + 7] < b.so) coVe.add(Math.floor(b.mau[i + 7] + 1e-4));
  thu(`${id}: hình vẽ đủ ${tong} mũi, không sót không dư`, coVe.size === tong && motBong(id).mui === tong, `hình có ${coVe.size}, bảng ghi ${motBong(id).mui}`);
}

/* ---------- Giá và giờ, tính tay ---------- */

for (const [x, gia] of [
  [{ loai: "cuc", so: 1 }, 45000], [{ loai: "cuc", so: 5 }, 205000], [{ loai: "mai", so: 5 }, 155000],
  [{ loai: "hong", so: 9 }, 450000], [{ loai: "huong_duong", so: 3 }, 230000], [{ loai: "tulip", so: 10 }, 480000],
  [{ loai: "oai_huong", so: 60 }, 2250000], [{ loai: "tulip", so: 2, mon: "chau" }, 160000], [{ loai: "hong", so: 1, mon: "khoa" }, 50000],
]) bang(`giá ${x.so} ${x.mon ?? "bó"} ${x.loai}`, tinh(don(x)).gia, gia);
bang("giờ móc bó 5 cúc: 5 x 30 + 15 phút gói", [tinh(don({})).phut, gio(165)], [165, "2 tiếng 45 phút"]);
let lechDong = 0;
for (const l of LOAI) for (const m of ["bo", "chau", "khoa"]) for (let n = 1; n <= 60; n++) {
  const t = tinh(don({ loai: l.id, mon: m, so: n })), cong = (ds, k) => ds.reduce((a, d) => a + d[k], 0);
  if (cong(t.dong, "gia") !== t.gia || cong(t.gioDong, "phut") !== t.phut) lechDong++;
}
bang("các dòng cộng lại đúng bằng tổng, mọi loại, mọi món, 1 tới 60", lechDong, 0);

/* ---------- Ngày: vài ca tính tay, rồi đối chiếu với cách tính theo từng phút ---------- */

const d2 = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
// Tiệm: 480 phút một ngày, Chủ nhật nghỉ, nghỉ Tết 4 tới 10/2/2027, đơn trước còn 360 phút, bắt đầu từ ngày mai.
for (const [ten, phut, nay, xong] of [
  ["thứ Bảy đặt, Chủ nhật nghỉ, thứ Hai còn 120 phút", 120, "2026-12-26", "2026-12-28"],
  ["dư 1 phút thì qua hôm sau", 121, "2026-12-26", "2026-12-29"],
  ["qua năm mới", 120 + 480 * 3 + 1, "2026-12-26", "2027-01-01"],
  ["qua tháng", 120 + 1, "2027-03-30", "2027-04-01"],
  ["tháng Hai năm nhuận", 1, "2028-02-28", "2028-02-29"],
  ["nhảy qua Tết", 121, "2027-02-02", "2027-02-11"],
]) bang(`ngày xong: ${ten}`, xep(phut, nay).xong, xong);

const mongXong = (phut, nay) => { // đi từng 5 phút một, không chia ngày bằng công thức
  let [y, m, d] = nay.split("-").map(Number), can = phut + 360, ngay = nay;
  while (can > 0) {
    ngay = d2(y, m, ++d);
    const t = new Date(ngay + "T12:00:00Z").getUTCDay();
    if (t === 0 || (ngay >= "2027-02-04" && ngay <= "2027-02-10")) continue;
    for (let p = 0; p < 480 && can > 0; p += 5) can -= 5;
  }
  return ngay;
};
let hat = 7;
const rut = (n) => (hat = (hat * 48271) % 2147483647) % n;
let lech = [], tre = 0, saiBot = [], saiDoi = [], saiKet = [];
const THEM = { lay: 0, gan: 1, xa: 3 };
for (let i = 0; i < 1500; i++) {
  const nay = d2(2026, 12, 1 + rut(500));
  const d = don({ loai: LOAI[rut(6)].id, mon: ["bo", "bo", "chau", "khoa"][rut(4)], so: 1 + rut(60), giao: ["lay", "gan", "xa"][rut(3)] });
  const cong = (ng, n) => { const [y, m, dd] = ng.split("-").map(Number); return d2(y, m, dd + n); };
  const tay = (x) => cong(mongXong(tinh(x).phut, nay), THEM[x.giao]);
  d.can = cong(nay, rut(9));
  const k = kip(d, nay), t = tay(d);
  if (k.tay !== t) lech.push([nay, d.loai, d.so, k.tay, t]);
  if ((k.ket === "kip") !== t <= d.can) saiKet.push([nay, d.can, t, k.ket]);
  if (k.ket !== "tre") continue;
  tre++;
  const vua = (n) => tay({ ...d, so: n }) <= d.can;
  if (k.bot ? !vua(k.bot) || vua(k.bot + 1) || kip({ ...d, so: k.bot }, nay).ket !== "kip" : vua(1)) saiBot.push([nay, d.so, k.bot]);
  for (const l of LOAI) if (l.id !== d.loai && k.doi.includes(l.id) !== tay({ ...d, loai: l.id }) <= d.can) saiDoi.push([nay, d.loai, l.id]);
}
bang("1500 đơn bất kỳ: ngày tới tay khớp cách tính từng phút", lech.slice(0, 3), []);
bang("1500 đơn: kịp hay trễ phán đúng", saiKet.slice(0, 3), []);
thu(`${tre} đơn trễ: bớt đúng số gợi ý thì kịp thật, bớt ít hơn thì vẫn trễ`, tre > 300 && !saiBot.length, saiBot.slice(0, 3));
bang(`${tre} đơn trễ: đổi loại gợi ý thì kịp thật, không sót loại nào`, saiDoi.slice(0, 3), []);
bang("ngày đã qua", kip(don({ can: "2026-12-25" }), "2026-12-26").ket, "qua_roi");
bang("đúng hôm nay thì chưa qua, mà trễ", kip(don({ can: "2026-12-26" }), "2026-12-26").ket, "tre");
bang("ngày gõ bậy coi như chưa chọn", ["2027-02-30", "abc", ""].map((can) => kip(don({ can }), "2026-12-26").ket), Array(3).fill("chua_chon"));
bang("nửa đêm Việt Nam mới sang ngày", [homNay(Date.parse("2026-12-31T16:59:00Z")), homNay(Date.parse("2026-12-31T17:00:00Z"))], ["2026-12-31", "2027-01-01"]);
bang("thứ trong tuần", ["2026-12-26", "2027-02-14", "2027-03-08"].map((n) => ngayChu(n)), ["thứ Bảy 26/12/2026", "Chủ nhật 14/2/2027", "thứ Hai 8/3/2027"]);

/* ---------- Mã trong link ---------- */

let saiMa = 0;
for (const l of LOAI) for (const a of LEN) for (const b of LEN) { const d = { loai: l.id, len: [a.id, b.id, a.id] }; if (JSON.stringify(giaiMa(maHoa(d))) !== JSON.stringify(d)) saiMa++; }
bang("mã link đi về y nguyên, mọi loại mọi màu", saiMa, 0);
bang("mã bậy thì bỏ qua", ["zzzz", "0", "", null, "<b>x", "0gg0"].map(giaiMa), Array(6).fill(null));

/* ---------- Trên trang thật, giả bữa nay là thứ Bảy 26/12/2026 ---------- */

const m = await mo();
const BUA_NAY = new Date("2026-12-26T10:00:00+07:00");
const trang = async (w, h, o) => { const p = await m.trang(w, h, o); await p.clock.setFixedTime(BUA_NAY); p.gui = []; p.on("request", (r) => (r.method() !== "GET" || !r.url().startsWith(m.url)) && !r.url().startsWith("data:") && p.gui.push(r.url())); return p; };
const bam = (p, s) => p.locator(s).evaluate((e) => e.click());
const chu = (p, s) => p.locator(s).innerText();
const cho = (p, f, a) => p.waitForFunction(f, a, { timeout: 8000 }).then(() => true, () => false);
const roi = (p) => p.evaluate(() => document.querySelectorAll("[data-so-do] [data-roi]").length);
/** Dấu tay của hình trên canvas, và màu trung bình ở một điểm. */
const hinh = (p, s = "[data-khung]") => p.evaluate(async (s) => {
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const c = document.querySelector(s), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  let dau = 0, day = 0, mau = [0, 0, 0];
  for (let i = 0; i < d.length; i += 4) { dau = (dau * 31 + d[i] * 7 + d[i + 1] * 3 + d[i + 2] + d[i + 3]) | 0; if (d[i + 3] > 250) (day++, (mau = mau.map((v, k) => v + d[i + k]))); }
  return { dau, day, mau: mau.map((v) => Math.round(v / Math.max(1, day))) };
}, s);

/** Đọc mồi một lần rồi vẽ lại: lần đọc đầu Chrome chuyển canvas từ GPU qua CPU, màu làm tròn lệch 1/255 ở vài điểm. Sau đó thì y hệt nhau. */
const hinhChuan = async (p) => { await hinh(p); await p.locator("[data-moc-vong] button").last().evaluate((e) => e.click()); return hinh(p); };

const p = await trang(1440, 900, { reducedMotion: "reduce" }); // mức Tắt: hình đứng yên nên so được từng điểm
await p.goto(m.url);
bang("không có id trùng", await p.evaluate(() => { const ds = [...document.querySelectorAll("[id]")].map((e) => e.id); return ds.filter((x, i) => ds.indexOf(x) !== i); }), []);
for (const [id, tay] of Object.entries(MUI_TAY)) {
  await bam(p, `input[name="loai"][value="${id}"]`);
  const tong = tay.reduce((x, y) => x + y);
  const o = await p.evaluate(() => ({ kyHieu: document.querySelectorAll("[data-so-do] [data-m]").length, roi: document.querySelectorAll("[data-so-do] [data-roi]").length, ghi: document.querySelector("[data-so-mui]").textContent, giai: [...document.querySelectorAll("[data-k]:not([hidden]) b")].reduce((a, e) => a + +e.textContent, 0) }));
  bang(`${id}: sơ đồ, chữ ghi và chú giải đều ra ${tong}`, o, { kyHieu: tong, roi: tong, ghi: `${tong} mũi`, giai: tong });
}

await bam(p, 'input[name="loai"][value="cuc"]');
const xong = await hinhChuan(p);
const keo = p.locator("[data-keo]");
const vongO = p.locator("[data-moc-vong] button");
bang("thanh kéo có 4 vòng với khúc cọng", await vongO.allInnerTexts(), ["1", "2", "3", "Lá", "Cọng"]);
const qua = [], hinhVong = [];
for (const i of [0, 1, 2, 3, 4]) { await vongO.nth(i).evaluate((e) => e.click()); qua.push(await roi(p)); hinhVong.push((await hinh(p)).day); }
bang("bấm hết từng vòng, sơ đồ sáng đúng số mũi", qua, [6, 18, 210, 235, 235]);
thu("mỗi vòng bông to thêm ra", hinhVong.every((v, i) => !i || v > hinhVong[i - 1]), hinhVong);
await bam(p, "[data-lui]"); const l1 = await roi(p);
await bam(p, "[data-lui]"); await bam(p, "[data-lui]"); const l3 = await roi(p);
await bam(p, "[data-toi]"); const t1 = await roi(p);
bang("tháo ba vòng rồi móc thêm một vòng", [l1, l3, t1], [235, 18, 210]);
await keo.focus();
await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowRight");
bang("phím mũi tên đi từng mũi", [await roi(p), await keo.getAttribute("aria-valuetext")], [209, "Vòng 3, cánh, mũi 192 trên 192"]);
await p.keyboard.press("PageDown"); const pd = await roi(p); await p.keyboard.press("PageUp");
bang("PageDown, PageUp đi từng vòng", [pd, await roi(p)], [18, 210]);
const o = await p.locator("[data-keo-o]").boundingBox();
await p.mouse.move(o.x + o.width * 0.99, o.y + 22); await p.mouse.down();
const theoTay = [];
for (const k of [0.8, 0.5, 0.2, 0.4, 0.7]) { await p.mouse.move(o.x + o.width * k, o.y + 22, { steps: 4 }); theoTay.push(await roi(p)); }
thu("kéo chuột lui thì tháo, kéo tới thì móc", theoTay[0] > theoTay[1] && theoTay[1] > theoTay[2] && theoTay[2] < theoTay[3] && theoTay[3] < theoTay[4], theoTay);
await p.mouse.move(o.x + o.width + 20, o.y + 22, { steps: 4 }); await p.mouse.up();
bang("kéo hết tay thì về y hình ban đầu, từng điểm ảnh", [await roi(p), (await hinh(p)).dau], [235, xong.dau]);

/* Chấm vàng trên sơ đồ phải nằm ngay ký hiệu của mũi đang móc, kể cả phần lá được dời chỗ */
for (const [ten, w, h] of [["1440", 1440, 900], ["390", 390, 844]]) {
  const q = await trang(w, h, { reducedMotion: "reduce" });
  await q.goto(m.url);
  const xa = [];
  for (const [id, tay] of Object.entries(MUI_TAY)) {
    await bam(q, `input[name="loai"][value="${id}"]`);
    let dau = 0;
    for (const [i, n] of tay.entries()) {
      await q.locator("[data-moc-vong] button").nth(i).evaluate((e) => e.click());
      const lui = 1 + (n >> 1);
      await q.locator("[data-keo]").focus();
      for (let k = 0; k < Math.min(lui, 12); k++) await q.keyboard.press("ArrowLeft");
      const mui = dau + n - Math.min(lui, 12);
      const r = await q.evaluate((mui) => { const g = (e) => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width]; }; const [c, k] = [document.querySelector("[data-cho]"), document.querySelector(`[data-so-do] [data-m="${mui}"]`)].map(g); return Math.hypot(c[0] - k[0], c[1] - k[1]) / c[2]; }, mui);
      if (!(r < 0.75)) xa.push([id, i + 1, +r.toFixed(2)]);
      dau += n;
    }
  }
  bang(`chấm vàng nằm đúng mũi đang móc, mọi vòng mọi loại (${ten})`, xa, []);
  await q.context().close();
}

/* Đổi màu */
await bam(p, 'input[name="phan"][value="1"]');
await bam(p, 'input[name="cuon"][value="muc"]');
const xanh = await hinh(p);
thu("đổi cánh sang xanh dương thì hình xanh lên", xanh.mau[2] - xanh.mau[0] > 40 && xong.mau[2] - xong.mau[0] < 10 && xanh.day === xong.day, [xong, xanh]);
bang("màu mới vào chữ, vào đơn, vào tin", [await chu(p, "[data-ten-len]"), (await chu(p, "[data-don-len]")).includes("Cánh: Mực, xanh dương"), (await p.locator("[data-tin]").innerText()).includes("cánh Mực (xanh dương)")], ["Mực, xanh dương", true, true]);
await bam(p, 'input[name="loai"][value="hong"]'); await bam(p, 'input[name="loai"][value="cuc"]');
bang("qua loại khác rồi về, màu mình chọn còn nguyên", (await hinh(p)).dau, xanh.dau);
const link = p.url();
const p2 = await trang(1440, 900, { reducedMotion: "reduce" });
await p2.goto(link);
bang("mở link gửi cho bạn thì ra đúng bông đó", [(await hinhChuan(p2)).dau, await chu(p2, "[data-ten-loai]")], [xanh.dau, "bông cúc"]);
await p2.goto(m.url + "?b=%3Cscript%3E");
bang("link bậy thì ra bông mặc định, không lỗi", [(await hinhChuan(p2)).dau, p2.loi], [xong.dau, []]);

/* Tính ngày trên trang */
await p2.goto(m.url);
await bam(p2, 'input[name="loai"][value="hong"]');
await p2.locator("#k-so").fill("20");
await bam(p2, 'input[name="giao"][value="xa"]');
await p2.getByLabel("Tặng ngày nào").first().fill("2027-01-01");
bang("20 bông hồng gửi tỉnh khác, tặng 1/1: trễ một ngày", [await chu(p2, "[data-to]"), await chu(p2, "[data-cau]")], ["Trễ 1 ngày", "Sớm nhất thứ Bảy 2/1/2027 mới tới tay."]);
const nut = await p2.locator("[data-cuu] button").allInnerTexts();
bang("gợi ý gỡ", nut, ["Bớt 4, lấy 16 là kịp", "Đổi sang nhánh oải hương, vẫn đủ 20", "Đổi sang bông mai, vẫn đủ 20"]);
await p2.locator("#kip").scrollIntoViewIfNeeded();
await cho(p2, () => document.querySelectorAll("[data-lich-o] li, .lich-o li").length > 0);
bang("lịch đánh dấu đúng ngày", await p2.evaluate(() => Object.fromEntries(["nay", "can", "tay", "nghi"].map((c) => [c, [...document.querySelectorAll(`.lich-o .${c}`)].map((e) => e.querySelector("b").textContent)]))), { nay: ["26"], can: ["1/1"], tay: ["2"], nghi: ["27", "3"] });
await p2.locator("[data-cuu] button").first().click();
bang("bấm bớt bông thì kịp thật", [await chu(p2, "[data-to]"), await p2.locator("#k-so").inputValue()], ["Kịp, vừa khít", "16"]);
await p2.getByLabel("Tặng ngày nào").first().fill("2026-12-20");
bang("chọn ngày đã qua", await chu(p2, "[data-to]"), "Ngày này qua rồi");
bang("ô ngày ở phần đặt đi theo và báo lỗi", [await p2.locator("#d-can").inputValue(), await chu(p2, "#l-can")], ["2026-12-20", "Ngày này qua rồi, bạn chọn lại giúp."]);
await p2.locator("#k-so").fill("999"); await p2.locator("#k-so").blur();
bang("gõ 999 bông thì kẹp lại 60", await p2.locator("#k-so").inputValue(), "60");
await p2.locator("[data-dip] button").first().click();
bang("bấm Valentine", [await p2.locator("#k-can").inputValue(), await p2.locator("[data-dip] button").first().getAttribute("aria-pressed")], ["2027-02-14", "true"]);

/* Đặt: tin nhắn đúng từng chữ */
await p2.goto(m.url);
await p2.getByRole("button", { name: "Nhắn Zalo cho tiệm" }).click();
bang("bỏ trống thì báo từng ô, đứng ở ô đầu", [await p2.locator("[data-dat] .loi").allInnerTexts(), await p2.evaluate(() => document.activeElement.id), await p2.locator("[data-ket-dat]").isVisible()], [["Bạn chọn giúp ngày tặng, tiệm mới xếp được đơn.", "Cho tiệm xin tên để gọi cho đúng.", "Số điện thoại có 10 số, bắt đầu bằng số 0."], "d-can", false]);
await bam(p2, 'input[name="loai"][value="tulip"]');
await bam(p2, 'input[name="phan"][value="1"]'); await bam(p2, 'input[name="cuon"][value="sim"]');
await bam(p2, '[data-bo-chon] input[value="bo-9"]');
await p2.locator("#d-can").fill("2027-01-05");
await p2.locator("#d-the").fill("Mừng <b>Thảo</b> ra trường");
await p2.locator('[name="kin"]').check();
await p2.locator("#d-ten").fill("Ngọc"); await p2.locator("#d-dt").fill("+84 900.000-111");
await p2.getByRole("button", { name: "Nhắn Zalo cho tiệm" }).click();
const TIN = ["Chào tiệm Len Lén, mình muốn đặt hoa len.", "Bó 9 bông tulip.", null, "Tạm tính 405.000đ, móc chừng 4 tiếng 50 phút.", "Ngày cần: thứ Ba 5/1/2027, giao quanh Bến Tre.", "Thẻ ghi: “Mừng <b>Thảo</b> ra trường”", "Gói kín giúp mình, đừng ghi tên tiệm ngoài hộp.", "Mình tên Ngọc, số 0900 000 111.", null];
const tin = await p2.locator("[data-tin] p").allInnerTexts();
bang("tin nhắn đúng từng dòng", tin.map((t, i) => TIN[i] && t), TIN);
thu("dòng len và link trong tin", /Sim \(/.test(tin[2]) && tin[2].split(",").length === 3 && giaiMa(tin[8].split("?b=")[1])?.len[1] === "sim" && tin[8].startsWith("Xem bông: https://hoalen.nguyenphattai.id.vn/?b="), [tin[2], tin[8]]);
bang("gửi xong nói rõ là bản mẫu, đứng đúng chỗ", [(await chu(p2, "[data-ket-dat]")).startsWith("Tin chưa gửi đi đâu cả."), await p2.evaluate(() => document.activeElement.hasAttribute("data-ket-dat"))], [true, true]);
bang("bó, giá và lời trên trang khớp tin", [await chu(p2, "[data-don-ta]"), await chu(p2, "[data-don-gia]")], ["Bó 9 bông tulip", "405.000đ"]);
await bam(p2, '[data-bo-chon] input[value="khoa-1"]');
thu("móc khóa không có lá thì tin không ghi lá", !/lá /.test((await p2.locator("[data-tin] p").allInnerTexts())[2]), await p2.locator("[data-tin]").innerText());

/* Bó: mỗi cỡ một hình */
const daiBo = new Set();
for (const v of ["bo-1", "bo-3", "bo-5", "bo-9", "chau-1", "khoa-1"]) { await bam(p2, `[data-bo-chon] input[value="${v}"]`); await p2.locator("[data-bo-hinh]").scrollIntoViewIfNeeded(); await p2.waitForTimeout(120); daiBo.add((await hinh(p2, "[data-bo-hinh] canvas")).dau); }
bang("sáu món ra sáu hình khác nhau", daiBo.size, 6);

/* Chuyển động */
const p3 = await trang(390, 844);
await p3.goto(m.url);
bang("mở trang bằng máy thường thì ở mức Vừa", await p3.evaluate(() => document.documentElement.dataset.motion), "some");
thu("bông tự tuột ra rồi móc lại", await cho(p3, () => document.querySelectorAll("[data-so-do] [data-roi]").length < 150), "không thấy tháo ra");
const day = await p3.evaluate(() => new Promise((r) => { let cu = 1e9; const f = () => { const n = document.querySelectorAll("[data-so-do] [data-roi]").length; n > cu ? r(cu) : ((cu = n), requestAnimationFrame(f)); }; f(); })); // chỗ thấp nhất, từ đó mới móc lên
const a1 = await roi(p3); await p3.waitForTimeout(900); const a2 = await roi(p3);
thu("đang móc thì mũi tăng dần, có kim", day >= 18 && day < 100 && a2 > a1 && (await p3.locator("[data-kim]").getAttribute("data-hien")) !== null, [day, a1, a2]);
await bam(p3, "[data-chay]"); const b1 = await roi(p3); await p3.waitForTimeout(500);
bang("bấm Ngưng tay là đứng", await roi(p3), b1);
await bam(p3, "[data-chay]"); await p3.waitForTimeout(300);
await bam(p3, 'input[name="motion"][value="off"]');
bang("chuyển sang Tắt thì bông xong liền, không còn gì chạy", [await roi(p3), await p3.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length), await p3.locator("[data-chay]").isVisible()], [235, 0, false]);

/* Máy không có WebGL, và máy mất card đồ họa giữa chừng */
const p4 = await trang(390, 844, { reducedMotion: "reduce" });
await p4.goto(m.url + "?khong-webgl");
const lui = await hinh(p4);
thu("không có WebGL vẫn ra bông", lui.day > 5000 && !p4.loi.length, [lui, p4.loi]);
const p5 = await trang(390, 844, { reducedMotion: "reduce" });
await p5.addInitScript(() => { const cu = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { const g = cu.call(this, k, ...a); if (k === "webgl2" && g) window.cacGl = [...(window.cacGl ?? []), g]; return g; }; });
await p5.goto(m.url);
const truocMat = await hinh(p5);
await p5.evaluate(() => window.cacGl.forEach((g) => g.getExtension("WEBGL_lose_context").loseContext()));
await p5.waitForTimeout(400);
await bam(p5, 'input[name="cuon"][value="muc"]');
const sauMat = await hinh(p5);
thu("mất card đồ họa giữa chừng thì vẫn vẽ tiếp, vẫn đổi màu", truocMat.day > 5000 && sauMat.day > 5000 && sauMat.mau[2] - sauMat.mau[0] > 30 && !p5.loi.length, [truocMat, sauMat, p5.loi]);
await p4.goto(m.url);
bang("màn điện thoại: ô bấm trong kệ, thanh kéo đều cao từ 40px", await p4.evaluate(() => [...document.querySelectorAll("[data-ke] label, .thanh-nut button:not([hidden]), .keo input, .dip button, .nhan label, .bang label")].filter((e) => e.getBoundingClientRect().height < 38 || e.getBoundingClientRect().width < 38).map((e) => e.innerText || e.outerHTML.slice(0, 60))), []);

for (const [ten, x] of [["1440", p], ["1440 lần hai", p2], ["390", p3], ["390 không WebGL", p4]]) bang(`không lỗi, không gọi ra ngoài (${ten})`, [x.loi, x.gui], [[], []]);
await m.dong();
console.log(`\n${dat} đạt, ${hong} hỏng`);
process.exit(hong ? 1 : 0);
