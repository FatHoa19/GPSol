// =========================================================
// ĐĂNG NHẬP / ĐĂNG KÝ (Supabase Auth)
// Nạp sau: JS/Account/supabase-client.js
// ---------------------------------------------------------
// Phát sự kiện window "auth:change" mỗi khi đăng nhập / đăng xuất.
// Các file khác chỉ cần:
//   AuthStore.currentUser()   → user hoặc null
//   window.addEventListener("auth:change", ...)
// =========================================================
const AuthStore = (function () {
  let user = null;
  let ready = !gpsolDb; // chưa cấu hình backend → coi như đã sẵn sàng ở chế độ khách
  const readyWaiters = [];

  function isConfigured() {
    return !!gpsolDb;
  }

  function isReady() {
    return ready;
  }

  function currentUser() {
    return user;
  }

  // Đoán nhanh (không cần chờ mạng) xem máy này có đang lưu phiên đăng nhập không.
  // Dùng để hiện "Đang tải…" thay vì nháy giao diện khách trong tích tắc.
  function hasStoredSession() {
    if (!gpsolDb) return false;
    try {
      return Object.keys(localStorage).some((key) => /^sb-.+-auth-token$/.test(key));
    } catch (e) {
      return false;
    }
  }

  function whenReady() {
    if (ready) return Promise.resolve(user);
    return new Promise((resolve) => readyWaiters.push(resolve));
  }

  function emit() {
    window.dispatchEvent(new CustomEvent("auth:change", { detail: { user } }));
  }

  function displayName(u) {
    const target = u || user;
    if (!target) return "";
    const meta = target.user_metadata || {};
    return meta.display_name || meta.full_name || meta.name || (target.email || "").split("@")[0];
  }

  function avatarUrl(u) {
    const target = u || user;
    if (!target) return "";
    const meta = target.user_metadata || {};
    return meta.avatar_url || meta.picture || "";
  }

  // Danh sách cách đăng nhập đã gắn với tài khoản: ["email", "google"]
  function providers(u) {
    const target = u || user;
    if (!target) return [];
    const list = (target.identities || []).map((identity) => identity.provider);
    return list.length ? list : [(target.app_metadata || {}).provider].filter(Boolean);
  }

  function absoluteUrl(path) {
    return new URL(path, window.location.href).href;
  }

  // Dịch các lỗi hay gặp của Supabase sang tiếng Việt
  function friendlyError(error) {
    const msg = String((error && error.message) || error || "");
    const rules = [
      [/invalid login credentials/i, "Email hoặc mật khẩu không đúng."],
      [/user already registered|already been registered/i, "Email này đã được đăng ký. Hãy đăng nhập."],
      [/email not confirmed/i, "Bạn chưa xác nhận email. Hãy mở hộp thư và bấm vào link xác nhận."],
      [/password should be at least|weak password/i, "Mật khẩu quá yếu: cần ít nhất 6 ký tự."],
      [/rate limit|too many requests|security purposes/i, "Bạn thao tác quá nhanh. Đợi một lúc rồi thử lại."],
      [/provider is not enabled|unsupported provider/i, "Đăng nhập Google chưa được bật trong Supabase (xem SETUP-SUPABASE.md)."],
      [/unable to validate email|invalid email|email address .* is invalid/i, "Email không hợp lệ."],
      [/failed to fetch|network/i, "Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."]
    ];
    const hit = rules.find(([pattern]) => pattern.test(msg));
    return hit ? hit[1] : msg || "Có lỗi xảy ra, vui lòng thử lại.";
  }

  function requireDb() {
    if (!gpsolDb) throw new Error("Chưa cấu hình Supabase. Mở JS/Account/supabase-config.js để điền URL và anon key.");
  }

  // Đăng ký bằng email. Trả về { needsConfirm: true } nếu Supabase yêu cầu xác nhận email.
  async function signUp({ email, password, displayName: name }) {
    requireDb();
    const { data, error } = await gpsolDb.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
        emailRedirectTo: absoluteUrl("account.html")
      }
    });
    if (error) throw error;
    // Khi bật xác nhận email, Supabase không báo lỗi với email đã tồn tại
    // mà trả về user không có identity nào.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error("User already registered");
    }
    return { needsConfirm: !data.session };
  }

  async function signIn(email, password) {
    requireDb();
    const { error } = await gpsolDb.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  // Chuyển sang trang Google, xong quay về nextPage
  async function signInWithGoogle(nextPage) {
    requireDb();
    const { error } = await gpsolDb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: absoluteUrl(nextPage || "index.html") }
    });
    if (error) throw error;
  }

  async function signOut() {
    if (!gpsolDb) return;
    await gpsolDb.auth.signOut();
  }

  function setUser(nextUser) {
    const changed = (user && user.id) !== (nextUser && nextUser.id);
    user = nextUser;
    const wasReady = ready;
    ready = true;
    if (!wasReady) readyWaiters.splice(0).forEach((resolve) => resolve(user));
    // setTimeout: không gọi Supabase ngay trong callback onAuthStateChange (tránh kẹt khóa phiên)
    if (changed || !wasReady) setTimeout(emit, 0);
  }

  function init() {
    if (!gpsolDb) return;
    gpsolDb.auth.onAuthStateChange((event, session) => {
      setUser(session ? session.user : null);
    });
  }

  init();

  return {
    isConfigured,
    isReady,
    whenReady,
    currentUser,
    hasStoredSession,
    displayName,
    avatarUrl,
    providers,
    friendlyError,
    signUp,
    signIn,
    signInWithGoogle,
    signOut
  };
})();
