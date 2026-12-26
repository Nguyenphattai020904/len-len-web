// Chụp trang để soi: node kiem/xem.mjs <thư mục cất hình> [390|1440|...] [đuôi địa chỉ] [chờ mấy ms]
import { mo } from "./may-chu.mjs";
const [ra, rong = "1440", duoi = "", cho = "700"] = process.argv.slice(2);
const m = await mo();
const w = +rong;
const p = await m.trang(w, w < 700 ? 844 : 900, { deviceScaleFactor: w < 700 ? 2 : 1 });
await p.goto(m.url + duoi);
await p.waitForTimeout(+cho);
await p.screenshot({ path: `${ra}/dau-${w}.png` });
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); } scrollTo(0, 0); });
await p.waitForTimeout(500);
for (const id of process.env.PHAN?.split(",") ?? []) await p.locator("#" + id).screenshot({ path: `${ra}/${id}-${w}.png` });
await p.screenshot({ path: `${ra}/ca-${w}.png`, fullPage: true });
console.log("lỗi:", p.loi, "tràn:", await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
await m.dong();
