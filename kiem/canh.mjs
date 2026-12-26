// Chụp vài cảnh giữa chừng để soi: node kiem/canh.mjs <thư mục cất hình> <390|1440> <cảnh,cảnh...>
import { mo } from "./may-chu.mjs";
const [ra, rong = "1440", chon = ""] = process.argv.slice(2);
const m = await mo(), w = +rong;
const p = await m.trang(w, w < 700 ? 844 : 900, { deviceScaleFactor: w < 700 ? 2 : 1 });
const bam = (s) => p.locator(s).evaluate((e) => e.click());
const loai = (x) => bam(`input[name="loai"][value="${x}"]`);
const len = async (i, x) => { await bam(`input[name="phan"][value="${i}"]`); await bam(`input[name="cuon"][value="${x}"]`); };
const chup = (ten, o = {}) => p.screenshot({ path: `${ra}/${ten}-${w}.png`, ...o });
const CANH = {
  async doi_mau() { await p.waitForTimeout(300); await len(1, "muc"); await p.waitForTimeout(420); await chup("doi_mau_a"); await p.waitForTimeout(260); await chup("doi_mau_b"); },
  async hong() { await loai("hong"); await p.waitForTimeout(4200); await chup("hong"); },
  async tulip() { await loai("tulip"); await p.waitForTimeout(4600); await chup("tulip"); },
  async oai() { await loai("oai_huong"); await p.waitForTimeout(4600); await chup("oai"); },
  async huong() { await loai("huong_duong"); await p.waitForTimeout(8000); await chup("huong"); },
  async than() { await loai("hong"); await len(0, "than"); await len(1, "than"); await p.waitForTimeout(13000); await chup("than"); },
  async vang() { await loai("mai"); await len(0, "bo"); await len(1, "bo"); await p.waitForTimeout(13000); await chup("vang"); },
  async tre() { await loai("hong"); await p.locator("#k-so").fill("20"); await bam('[name="giao"][value="xa"]'); await p.evaluate(() => { const e = document.querySelector("#k-can"); const d = new Date(Date.now() + 7 * 36e5 + 6 * 864e5).toISOString().slice(0, 10); e.value = d; e.dispatchEvent(new Event("input", { bubbles: true })); }); await p.locator("#kip").scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.locator("#kip").screenshot({ path: `${ra}/tre-${w}.png` }); },
  async bo() { for (const [l, s] of [["cuc", "bo-9"], ["tulip", "bo-5"], ["hong", "bo-9"], ["oai_huong", "bo-9"], ["huong_duong", "bo-3"], ["mai", "bo-1"], ["tulip", "chau-1"], ["hong", "khoa-1"]]) { await loai(l); await bam(`[data-bo-chon] input[value="${s}"]`); await p.locator("[data-bo-hinh]").scrollIntoViewIfNeeded(); await p.waitForTimeout(350); await p.locator("[data-bo-hinh]").screenshot({ path: `${ra}/bo-${l}-${s}.png` }); } },
  async kin() { await p.locator("#d-the").fill("Chúc mừng Thảo ra trường. Bông này khỏi tưới, để bàn làm việc nha!"); await bam('[name="kin"]'); await p.locator("#dat").scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await p.locator("#dat").screenshot({ path: `${ra}/kin-${w}.png` }); },
};
for (const c of chon.split(",")) { await p.goto(m.url); await p.waitForTimeout(500); await CANH[c](); }
console.log("lỗi:", p.loi);
await m.dong();
