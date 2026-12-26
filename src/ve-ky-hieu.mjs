// Ký hiệu móc cho phần chú giải, cùng nét với sơ đồ.
import { kyHieu } from "./len/so-do.mjs";
const DAI = { binh: 0.9, doi: 0.4, don: 0.9, nua: 1.1, kep: 1.4, doi_kep: 1.7 };
export const chuGiai = (k) => `<svg viewBox="-1 -1 2 2" aria-hidden="true"><path class="${k === "doi" ? "dac" : "net"}" d="${k === "binh" ? kyHieu(k, [-DAI[k] / 2, 0], [DAI[k] / 2, 0]) : kyHieu(k, [0, -DAI[k] / 2], [0, DAI[k] / 2])}"/></svg>`;
