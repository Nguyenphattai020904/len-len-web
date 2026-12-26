// Vẽ lại public/chia-se.jpg (1200 x 630) từ bông trên trang. Chạy sau npm run build, rồi build lại.
import { mo } from "./may-chu.mjs";

const m = await mo();
const p = await m.trang(1200, 630);
await p.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    const css = new CSSStyleSheet();
    css.replaceSync(`.mau, .dau, .vien, .chan, main > *:not(.san), .thanh, .ke, .to-so-do, .hang-nut, .nhanh { display: none !important }
      .san { display: block !important; height: 630px; padding: 0; overflow: hidden }
      .ban { position: absolute; left: 20px; top: 14px; width: 560px; height: 640px; min-height: 0; margin: 0 }
      .chao { position: absolute; left: 590px; top: 150px; width: 590px; padding: 0 }
      .chao h1 { font-size: 61px; margin-top: 26px }
      .chao > p { font-size: 30px; line-height: 1.35; margin-top: 14px }
      .chao img { width: 300px; height: auto; margin-left: -10px }`);
    document.adoptedStyleSheets = [css];
    document.querySelector(".chao").prepend(document.querySelector(".hieu img").cloneNode());
    document.querySelector(".chao > p").textContent = "Mỏ Cày, Bến Tre. Bó 5 bông từ 155.000đ.";
  });
});
await p.goto(m.url);
await p.waitForTimeout(500);
await p.evaluate(() => document.querySelectorAll("[data-moc-vong] button")[2].click()); // móc gần xong, còn cây kim cắm trên cánh
await p.evaluate(() => { const k = document.querySelector("[data-keo]"); k.value = +k.value - 45; k.dispatchEvent(new Event("input", { bubbles: true })); });
await p.waitForTimeout(400);
await p.screenshot({ path: import.meta.dirname + "/../public/chia-se.jpg", type: "jpeg", quality: 88 });
await m.dong();
