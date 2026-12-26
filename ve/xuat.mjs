// Vẽ lại mọi hình len tĩnh vào src/anh: node ve/xuat.mjs [chỉ các tên bắt đầu bằng...]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire("D:/TAI/de-web/mau-3d/package.json")("playwright-core");
const goc = path.resolve(import.meta.dirname, "..");
const chi = process.argv[2] ?? "";
const sv = http.createServer((q, s) => { const f = path.join(goc, q.url.split("?")[0]); fs.existsSync(f) ? s.writeHead(200, { "Content-Type": f.endsWith(".html") ? "text/html; charset=utf-8" : "text/javascript" }).end(fs.readFileSync(f)) : s.writeHead(404).end(); });
await new Promise((r) => sv.listen(0, r));
const b = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
p.on("pageerror", (e) => console.log("LỖI", e.message));
await p.goto(`http://localhost:${sv.address().port}/ve/hinh.html`);
await p.waitForFunction(() => window.xong, null, { timeout: 60000 });
if (process.argv[3]) await p.screenshot({ path: process.argv[3], fullPage: true });
let tong = 0;
for (const [ten, d] of Object.entries(await p.evaluate(() => window.hinh))) {
  if (!ten.startsWith(chi)) continue;
  const buf = Buffer.from(d.split(",")[1], "base64");
  fs.writeFileSync(`${goc}/src/anh/${ten}.webp`, buf);
  tong += buf.length;
  console.log(ten, Math.round(buf.length / 102.4) / 10 + " KB");
}
console.log("Tổng", Math.round(tong / 1024), "KB", JSON.stringify(await p.evaluate(() => window.khungCo)));
await b.close();
sv.close();
