// Mở một trang thử trong thư mục web và chụp: node ve/chup.mjs ve/thu-mui.html ra.png [rộng] [cao] [dpr]
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire("D:/TAI/de-web/mau-3d/package.json")("playwright-core");
const goc = path.resolve(import.meta.dirname, "..");
const [trang, ra, w = 1200, h = 900, dpr = 1] = process.argv.slice(2);
const K = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webp": "image/webp" };
const sv = http.createServer((q, s) => {
  const f = path.join(goc, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(goc) || !fs.existsSync(f)) return s.writeHead(404).end();
  s.writeHead(200, { "Content-Type": K[path.extname(f)] ?? "application/octet-stream" }).end(fs.readFileSync(f));
});
await new Promise((r) => sv.listen(0, r));
const b = await chromium.launch({ channel: "chrome", args: ["--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr });
p.on("pageerror", (e) => console.log("LỖI", e.message.slice(0, 900)));
p.on("console", (m) => console.log(m.text().slice(0, 500)));
await p.goto(`http://localhost:${sv.address().port}/${trang.replaceAll("~", "&")}`);
await p.waitForFunction(() => window.xong, null, { timeout: 15000 }).catch(() => console.log("chờ quá lâu"));
await p.screenshot({ path: ra });
await b.close();
sv.close();
