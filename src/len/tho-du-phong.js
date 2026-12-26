// Thợ vẽ dự phòng cho máy không có WebGL2: cùng cách gọi với tho.js, vẽ bằng canvas thường. Không có lông tơ, mũi móc vẫn đủ.
import { COT } from "./mui.mjs";

const KHUC = 5; // mấy mẫu gộp thành một nét
const rgb = (c, k, them = 0) => `rgb(${c.map((x) => Math.round(Math.min(1, Math.sqrt(x) * k + them) * 255)).join()})`;

export function taoThoDuPhong() {
  const canvas = document.createElement("canvas");
  const x = canvas.getContext("2d");
  let [W, H] = [1, 1];
  return {
    canvas,
    nap(mau) {
      const so = mau.length / COT;
      const khuc = [];
      for (let i = 0; i < so - 1; i += KHUC) {
        let j = i;
        while (j < Math.min(so - 1, i + KHUC) && mau[j * COT + 8] >= 0) j++;
        if (j > i) khuc.push([i, j]);
        if (j < i + KHUC) i = j + 1 - KHUC;
      }
      return { so, mau, khuc };
    },
    bo() {},
    co(w, h) {
      [W, H] = [w, h];
      if (canvas.width < w || canvas.height < h) [canvas.width, canvas.height] = [Math.max(canvas.width, w), Math.max(canvas.height, h)];
      x.clearRect(0, 0, w, h);
      x.lineCap = x.lineJoin = "round";
    },
    lenTren() {},
    chep(c) {
      if (c.width !== W || c.height !== H) [c.width, c.height] = [W, H];
      const g = c.getContext("2d");
      g.clearRect(0, 0, W, H);
      g.drawImage(canvas, 0, 0, W, H, 0, 0, W, H);
    },
    ve(h, o) {
      const { mau } = h, m = o.nhin, toi = o.toi ?? h.so;
      const diem = (i) => { const [a, b, c] = [mau[i * COT], mau[i * COT + 1], mau[i * COT + 2]]; return [m[0] * a + m[4] * b + m[8] * c, m[1] * a + m[5] * b + m[9] * c, m[2] * a + m[6] * b + m[10] * c]; };
      const ds = h.khuc.filter(([i]) => i < toi).map(([i, j]) => [i, Math.min(j, Math.floor(toi)), diem(i)[2]]).sort((a, b) => a[2] - b[2]);
      for (const [i, j] of ds) {
        const nhom = Math.floor(mau[i * COT + 8] + 0.01);
        const c = mau[i * COT + 7] < (o.quet?.[nhom] ?? 1e9) ? o.mau[nhom] : (o.mauCu ?? o.mau)[nhom];
        const p = new Path2D();
        for (let k = i; k <= j; k++) { const [a, b] = diem(k); p[k === i ? "moveTo" : "lineTo"](o.x + a * o.tl, o.y - b * o.tl); }
        const r = mau[i * COT + 9] * o.tl;
        for (const [rong, net, lech] of [[2.3, rgb(c, 0.52), 0.12], [1.7, rgb(c, 0.9), 0], [0.6, rgb(c, 1, 0.1), -0.3]]) {
          x.save();
          x.translate(lech * r, lech * r);
          x.lineWidth = rong * r;
          x.strokeStyle = net;
          x.stroke(p);
          x.restore();
        }
      }
    },
  };
}
