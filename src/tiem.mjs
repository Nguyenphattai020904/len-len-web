// Chữ, giá, giờ làm của tiệm. Muốn sửa gì cho khách thì sửa ở đây, không đụng tới chỗ khác.
export const TIEM = {
  ten: "Len Lén",
  sdt: "0900000432",
  web: "https://hoalen.nguyenphattai.id.vn/",
  dia_chi: "Gần chợ Mỏ Cày, Bến Tre",
};

/** Mười sáu cuộn trên kệ. Thêm cuộn mới thì thêm ở cuối, link khách đã gửi nhớ cuộn theo số thứ tự. */
export const LEN = [
  { id: "gon", ten: "Gòn", ta: "trắng", hex: "#f8f5ee" },
  { id: "bo", ten: "Bơ", ta: "vàng nhạt", hex: "#ffe58c" },
  { id: "nghe", ten: "Nghệ", ta: "vàng đậm", hex: "#f7a30a" },
  { id: "gac", ten: "Gấc", ta: "đỏ cam", hex: "#ee5a24" },
  { id: "keo", ten: "Kẹo bông", ta: "hồng nhạt", hex: "#f8b9ca" },
  { id: "man", ten: "Mận", ta: "hồng đậm", hex: "#e3437c" },
  { id: "ot", ten: "Ớt", ta: "đỏ tươi", hex: "#cf2233" },
  { id: "trau", ten: "Bã trầu", ta: "đỏ sẫm", hex: "#7f1a38" },
  { id: "sim", ten: "Sim", ta: "tím nhạt", hex: "#c4a7ee" },
  { id: "ca", ten: "Cà", ta: "tím đậm", hex: "#7d52c7" },
  { id: "may", ten: "Mây", ta: "xanh da trời", hex: "#a5d2f1" },
  { id: "muc", ten: "Mực", ta: "xanh dương", hex: "#2f5fc4" },
  { id: "chuoi", ten: "Chuối non", ta: "xanh lá non", hex: "#a2cd4b" },
  { id: "oi", ten: "Ổi", ta: "xanh lá", hex: "#4a9a48" },
  { id: "go", ten: "Gỗ", ta: "nâu", hex: "#6b4129" },
  { id: "than", ten: "Than", ta: "đen", hex: "#25222e" },
];

/**
 * Sáu loại bông. Sơ đồ móc của từng loại nằm ở src/len/bong.mjs.
 * rap: phút giấu đầu len, ráp lá, cuốn cọng. phan: ba chỗ đổi được len, theo thứ tự nhụy, cánh, lá.
 */
export const LOAI = [
  { id: "cuc", ten: "Cúc", goi: "bông cúc", gia: 35000, rap: 11, phan: ["Nhụy", "Cánh", "Lá"], len: ["nghe", "gon", "oi"], loi: "Cánh dài, móc từng cánh một." },
  { id: "huong_duong", ten: "Hướng dương", goi: "bông hướng dương", gia: 70000, rap: 15, phan: ["Nhụy", "Cánh", "Lá"], len: ["go", "nghe", "oi"], loi: "Hai lớp cánh, bông to nhất tiệm." },
  { id: "tulip", ten: "Tulip", goi: "bông tulip", gia: 40000, rap: 12, phan: ["Chân bông", "Thân bông", "Lá"], len: ["bo", "man", "oi"], loi: "Móc tròn từ đáy lên như móc cái ly." },
  { id: "hong", ten: "Hồng", goi: "bông hồng", gia: 45000, rap: 12, phan: ["Lòng bông", "Cánh ngoài", "Lá"], len: ["trau", "ot", "oi"], loi: "Ba lớp cánh, lớp sau luồn dưới lớp trước." },
  { id: "oai_huong", ten: "Oải hương", goi: "nhánh oải hương", gia: 35000, rap: 10, phan: ["Ngọn", "Thân bông", "Lá"], len: ["sim", "ca", "oi"], loi: "Một dây dài cuốn xoắn quanh cọng." },
  { id: "mai", ten: "Mai", goi: "bông mai", gia: 25000, rap: 9, phan: ["Nhụy", "Cánh", "Lá"], len: ["gac", "nghe", "oi"], loi: "Năm cánh tròn, móc mau nhất." },
];

/** Cách bó. tien và phut là tiền giấy, nơ và công gói, cộng một lần. */
export const GOI = [
  { toi: 1, ten: "Bó 1 bông", tien: 10000, phut: 5 },
  { toi: 3, ten: "Bó 3 bông", tien: 20000, phut: 10 },
  { toi: 5, ten: "Bó 5 bông", tien: 30000, phut: 15 },
  { toi: 9, ten: "Bó 9 bông", tien: 45000, phut: 20 },
  { toi: 20, ten: "Bó lớn", tien: 80000, phut: 35 },
  { toi: 60, ten: "Bó thiệt lớn", tien: 150000, phut: 60 },
];
export const TOI_DA = 60;

/** Hai món nhỏ, làm theo bông đang chọn. */
export const MON = [
  { id: "bo", ten: "Bó" },
  { id: "chau", ten: "Chậu để bàn", goi: "chậu", tien: 40000, phut: 35, loi: "1 bông cắm trong chậu móc, cao chừng gang tay" },
  { id: "khoa", ten: "Móc khóa", goi: "móc khóa", tien: 5000, phut: 5, loi: "1 bông móc bằng sợi mảnh, có khoen sắt, không cọng không lá", khong_la: true },
];

/** Hai chị em móc: [tên, phút một ngày]. */
export const THO = [["Chị Hai", 300], ["Em Út", 180]];
/** Đơn khách trước còn dở, tính bằng phút. Mỗi sáng tiệm sửa số này. */
export const DANG_DO = 360;
/** Chủ nhật nghỉ (0). */
export const NGHI_TUAN = 0;
/** Nghỉ dài: [từ, tới, vì sao]. */
export const NGHI_DAI = [["2027-02-04", "2027-02-10", "nghỉ Tết"]];

/** Đường đi tới tay khách, cộng thêm mấy ngày sau hôm móc xong. */
export const GIAO = [
  { id: "lay", ten: "Tới nhà lấy", ngay: 0, tin: "tới nhà lấy" },
  { id: "gan", ten: "Giao quanh Bến Tre", ngay: 1, tin: "giao quanh Bến Tre" },
  { id: "xa", ten: "Gửi đi tỉnh khác", ngay: 3, tin: "gửi đi tỉnh khác" },
];

/** Ngày hay tặng: [tháng, ngày, tên]. */
export const DIP = [[2, 14, "Valentine"], [3, 8, "8 tháng 3"], [10, 20, "20 tháng 10"], [11, 20, "20 tháng 11"]];
