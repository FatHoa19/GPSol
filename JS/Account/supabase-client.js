// =========================================================
// KẾT NỐI SUPABASE DÙNG CHUNG
// Nạp sau: thư viện supabase-js (CDN) và JS/Account/supabase-config.js
// Nếu chưa cấu hình hoặc mất mạng → gpsolDb = null, web chạy chế độ khách.
// =========================================================
const gpsolDb = (function () {
  const cfg = typeof SUPABASE_CONFIG !== "undefined" ? SUPABASE_CONFIG : null;
  if (!cfg || !cfg.url || !cfg.anonKey) return null;
  if (typeof supabase === "undefined" || !supabase.createClient) {
    console.warn("[GPSol] Không tải được thư viện Supabase, chuyển sang chế độ khách.");
    return null;
  }
  return supabase.createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,      // giữ đăng nhập sau khi tắt trình duyệt
      autoRefreshToken: true,    // tự gia hạn phiên
      detectSessionInUrl: true   // đọc kết quả trả về sau khi đăng nhập Google
    }
  });
})();
