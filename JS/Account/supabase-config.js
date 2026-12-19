// =========================================================
// CẤU HÌNH SUPABASE
// ---------------------------------------------------------
// Lấy 2 giá trị ở: Supabase Dashboard → Project Settings → API
//   - Project URL        → url
//   - anon / public key  → anonKey   (chuỗi dài bắt đầu bằng "eyJ..." hoặc "sb_publishable_...")
//
// anon key ĐƯỢC PHÉP để công khai trong code trình duyệt, dữ liệu được bảo vệ
// bằng Row Level Security trong supabase/schema.sql.
// TUYỆT ĐỐI KHÔNG dán "service_role key" / "secret key" vào đây.
//
// Để trống thì web vẫn chạy bình thường ở chế độ khách (điểm lưu trên máy).
// =========================================================
const SUPABASE_CONFIG = {
  url: "https://qbfghsusftbhwbghiybb.supabase.co",
  anonKey: "sb_publishable_6DFir3pKTFy6yTlthxHLPA_W_AOwQSF"
};
