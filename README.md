# Len Lén, tiệm hoa len móc tay

**Xem demo: https://hoalen.nguyenphattai.id.vn**

[![Len Lén, tiệm hoa len móc tay](public/chia-se.jpg)](https://hoalen.nguyenphattai.id.vn)

Kéo tới đâu bông len móc tới đó, từng mũi một. Chọn bó thì ra giá và ngày xong.

- **Công nghệ:** Astro, CSS thuần, JavaScript, WebGL2, Cloudflare Workers
- **Người làm:** Nguyễn Phát Tài, https://nguyenphattai.id.vn
- **Bản mẫu:** thương hiệu, giá và thông tin cửa hàng là giả định, không bán hàng thật
- **Bản quyền:** mã để xem và tham khảo. Muốn dùng lại thì hỏi tôi trước. Phông, ảnh, mẫu 3D của người khác theo giấy phép riêng của họ

**Dùng agent (Claude Code, Codex…) để sửa web này:** mở thư mục này rồi giao việc. Claude Code tự đọc `CLAUDE.md`; agent khác thì bảo nó "đọc README.md và AGENTS.md rồi làm".

---

Trang mẫu của Nguyễn Phát Tài, để đưa chủ tiệm hoa len, đồ móc coi. Tiệm, địa chỉ, giá, số điện thoại đều là giả định.

## Chạy

```
npm ci
npm run dev        # xem ở localhost:4321
npm run build      # ra dist/
npm run kiem       # bài thử riêng, chạy sau khi build, chừng nửa phút
node kiem/chung.mjs   # bộ kiểm chung cho các trang mẫu
```

Cần Google Chrome cài sẵn trên máy. `npm run kiem` chạy hết các bài kiểm.

## Thiết kế theo ý nào

- **Khách của trang:** học sinh, sinh viên, người đi làm trẻ mua quà bất ngờ. Họ không biết móc tay lâu cỡ nào và có kịp ngày tặng không.
- **Điểm nhấn:** bông hiện ra từng mũi một, kéo tới lui được, sơ đồ móc bên cạnh sáng theo; chọn ngày cần thì biết có kịp không.
- **Nhìn:** nền vàng ruột bắp chín, chữ tím than, còn lại là màu của len. Mọi thứ thấy ra sợi. Chữ Grandstander và Baloo 2.
- **Giữ nguyên khi sửa:** hình bông và sơ đồ đọc chung một danh sách mũi. Ký hiệu móc phải đúng nghĩa. Vui nhưng không trẻ con.

## Khách thật thì sửa ở đâu

Hết thảy nằm trong `src/tiem.mjs`:

| Cần sửa | Chỗ |
| --- | --- |
| Tên tiệm, số điện thoại, địa chỉ, tên miền | `TIEM` |
| Màu len đang có | `LEN` |
| Loại bông, giá một bông, màu mặc định | `LOAI` |
| Tiền giấy, nơ, công gói theo cỡ bó | `GOI` |
| Chậu, móc khóa | `MON` |
| Ai móc, mỗi ngày mấy phút | `THO` |
| Đơn đang dở, tính bằng phút (sửa mỗi sáng) | `DANG_DO` |
| Ngày nghỉ | `NGHI_TUAN`, `NGHI_DAI` |
| Giao mất mấy ngày | `GIAO` |

Nút Zalo hiện chỉ cho coi tin nhắn. Trang thật thì nối ở `src/scripts/dat.js`, chỗ `submit`.

## Bông vẽ bằng gì

Không có ảnh chụp, không có thư viện 3D. Mỗi mũi móc là đường đi thật của sợi len (`src/len/mui.mjs`), nối lại thành một sợi liền. `src/len/bong.mjs` ghi công thức từng loại bông theo vòng. Hình bông và sơ đồ móc cùng đọc một danh sách mũi nên số mũi luôn khớp nhau.

- `src/len/tho.js` vẽ bằng WebGL2. Máy không có thì `tho-du-phong.js` vẽ bằng canvas thường, thử bằng `?khong-webgl`.
- `src/scripts/moc.js` lo thanh kéo, cây kim, sợi chạy từ cuộn len.
- `src/lich.mjs`, `src/tinh.mjs` tính ngày, giờ, tiền và soạn tin.
- Phút móc một bông tính từ số mũi, mỗi loại mũi mấy giây ghi ở `MUI`. Đây là số ước, khách thật thì bấm giờ rồi sửa.

Hình tĩnh trong `src/anh` do `node ve/xuat.mjs` vẽ ra từ `ve/hinh.html`. Ảnh chia sẻ do `node kiem/ve-chia-se.mjs`. Mấy trang `ve/thu-*.html` để soi từng mũi, từng bông, mở qua `node ve/chup.mjs`.

## Chữ và giấy phép

Grandstander và Baloo 2, giấy phép OFL, kèm trong `src/fonts`.
