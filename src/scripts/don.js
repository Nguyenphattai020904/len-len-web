// Đơn đang chọn, dùng chung cho mọi phần. Loại và màu nhớ trong địa chỉ trang để gửi link được.
import { LOAI } from "../tiem.mjs";
import { giaiMa, maHoa } from "../tinh.mjs";

const url = () => new URL(location.href);
const tu = giaiMa(url().searchParams.get("b"));
let don = { loai: LOAI[0].id, len: [...LOAI[0].len], mon: "bo", so: 5, giao: "gan", can: "", ...tu };
export const coLink = !!tu;
const mauRieng = new Map([[don.loai, don.len]]); // mỗi loại nhớ màu mình đã chọn

export const layDon = () => don;
export function doi(gi) {
  const cu = don;
  if (gi.loai && gi.loai !== don.loai) gi.len ??= mauRieng.get(gi.loai) ?? [...LOAI.find((l) => l.id === gi.loai).len];
  don = { ...don, ...gi };
  mauRieng.set(don.loai, don.len);
  if (maHoa(cu) !== maHoa(don)) {
    const u = url();
    u.searchParams.set("b", maHoa(don));
    try {
      history.replaceState(null, "", u);
    } catch {} // Safari chặn khi đổi quá nhiều lần liền, bỏ qua được
  }
  dispatchEvent(new CustomEvent("don", { detail: { cu } }));
}
export const nghe = (f) => {
  addEventListener("don", (e) => f(don, e.detail.cu));
  f(don, null);
};
export const muc = () => document.documentElement.dataset.motion;
export const $ = (s, o = document) => o.querySelector(s);
export const $$ = (s, o = document) => [...o.querySelectorAll(s)];
/** Điểm ảnh thật trên mỗi điểm CSS. Quá 2 mắt không thấy hơn mà máy yếu vẽ mệt. */
export const dpr = () => Math.min(2, devicePixelRatio || 1);
