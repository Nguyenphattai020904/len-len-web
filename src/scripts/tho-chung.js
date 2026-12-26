// Một thợ vẽ dùng chung cho cả trang. Máy không có WebGL2 thì lui về canvas thường.
import { taoThoDuPhong } from "../len/tho-du-phong.js";
import { taoTho } from "../len/tho.js";

let tho;
try {
  if (new URLSearchParams(location.search).has("khong-webgl")) throw 0; // để thử đường lui
  tho = taoTho();
} catch {}
tho ??= taoThoDuPhong();
export const layTho = () => tho;
// Máy lấy lại card đồ họa giữa chừng: đổi qua đường lui, báo mọi nơi vẽ lại.
tho.canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  tho = taoThoDuPhong();
  dispatchEvent(new Event("doi-tho"));
});
