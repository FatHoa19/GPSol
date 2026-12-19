// =========================================================
// LIÊN KẾT TÀI KHOẢN SÀN TMĐT ĐỐI TÁC (Supabase)
// Nạp sau: JS/app-data.js, JS/Account/auth-store.js
// ---------------------------------------------------------
// Dữ liệu lưu trong bảng public.marketplace_links:
//   - UNIQUE (store_id, external_user_id): 1 tài khoản sàn chỉ thuộc 1 tài khoản GPSol
//   - UNIQUE (user_id, store_id): 1 tài khoản GPSol chỉ liên kết 1 tài khoản / mỗi sàn
//
// Phát sự kiện window "links:change" mỗi khi danh sách liên kết thay đổi.
// =========================================================
const LinkStore = (function () {
  const OAUTH_STATE_KEY = "gpsol_partner_oauth_state_v1";
  let links = [];
  let loaded = false;
  let loadToken = 0;

  function emit() {
    window.dispatchEvent(new CustomEvent("links:change", { detail: { links: list(), loaded } }));
  }

  function partnerStores() {
    if (typeof SAMPLE_DATA === "undefined" || !Array.isArray(SAMPLE_DATA.stores)) return [];
    return SAMPLE_DATA.stores.filter((store) => store.id !== "all");
  }

  function storeById(storeId) {
    return partnerStores().find((store) => store.id === storeId) || null;
  }

  function fromRow(row) {
    return {
      id: row.id,
      storeId: row.store_id,
      externalUserId: row.external_user_id,
      externalName: row.external_name || row.external_user_id,
      linkedAt: row.linked_at
    };
  }

  function list() {
    return links.slice();
  }

  function isLoaded() {
    return loaded;
  }

  function getByStore(storeId) {
    return links.find((item) => item.storeId === storeId) || null;
  }

  async function reload() {
    const user = AuthStore.currentUser();
    const token = ++loadToken;
    if (!user || !gpsolDb) {
      links = [];
      loaded = true;
      emit();
      return list();
    }

    const { data, error } = await gpsolDb
      .from("marketplace_links")
      .select("id, store_id, external_user_id, external_name, linked_at")
      .order("linked_at", { ascending: false });

    if (token !== loadToken) return list();
    if (error) {
      console.warn("[GPSol] Không tải được danh sách sàn đã liên kết:", error.message);
      links = [];
    } else {
      links = (data || []).map(fromRow);
    }
    loaded = true;
    emit();
    return list();
  }

  // Dịch lỗi ràng buộc UNIQUE sang thông báo rõ ràng
  function friendlyLinkError(error) {
    const code = error && error.code;
    const msg = String((error && error.message) || error || "");
    if (code === "23505" || /duplicate key/i.test(msg)) {
      if (/marketplace_links_store_external_key/i.test(msg)) {
        return "Tài khoản sàn này đã được liên kết với một tài khoản GPSol khác. (Ở giai đoạn 2, chỗ này sẽ mở yêu cầu tích hợp tài khoản.)";
      }
      if (/marketplace_links_user_store_key/i.test(msg)) {
        return "Bạn đã liên kết một tài khoản trên sàn này rồi. Hãy hủy liên kết cũ trước nếu muốn đổi.";
      }
      return "Liên kết này đã tồn tại trên hệ thống.";
    }
    return AuthStore.friendlyError(error);
  }

  async function link({ storeId, externalUserId, externalName }) {
    const user = AuthStore.currentUser();
    if (!user || !gpsolDb) {
      throw new Error("Bạn cần đăng nhập GPSol trước khi liên kết sàn.");
    }
    if (!storeById(storeId)) {
      throw new Error("Sàn đối tác không hợp lệ.");
    }
    const extId = String(externalUserId || "").trim().toLowerCase();
    const extName = String(externalName || "").trim() || extId;
    if (!extId) {
      throw new Error("Thiếu mã tài khoản của sàn đối tác.");
    }

    const { data, error } = await gpsolDb
      .from("marketplace_links")
      .insert({
        store_id: storeId,
        external_user_id: extId,
        external_name: extName
      })
      .select("id, store_id, external_user_id, external_name, linked_at")
      .single();

    if (error) {
      throw new Error(friendlyLinkError(error));
    }

    const item = fromRow(data);
    links = [item, ...links.filter((existing) => existing.storeId !== storeId)];
    loaded = true;
    emit();
    return item;
  }

  async function unlink(storeId) {
    const user = AuthStore.currentUser();
    if (!user || !gpsolDb) {
      throw new Error("Bạn cần đăng nhập trước.");
    }

    const { error } = await gpsolDb
      .from("marketplace_links")
      .delete()
      .eq("store_id", storeId);

    if (error) {
      throw new Error(AuthStore.friendlyError(error));
    }

    links = links.filter((item) => item.storeId !== storeId);
    emit();
  }

  // ---------- Mô phỏng state của OAuth 2.0 (chống giả mạo callback) ----------
  function makeRandomState() {
    if (window.crypto && crypto.getRandomValues) {
      const bytes = new Uint8Array(12);
      crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    }
    return "st_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function buildAuthorizeUrl(storeId) {
    const state = makeRandomState();
    try {
      sessionStorage.setItem(
        OAUTH_STATE_KEY,
        JSON.stringify({ storeId, state, createdAt: Date.now() })
      );
    } catch (e) {
      // Nếu trình duyệt chặn sessionStorage thì vẫn cho đi tiếp
    }
    const params = new URLSearchParams({ store: storeId, state });
    return `partner-auth.html?${params.toString()}`;
  }

  function consumeAuthorizeState(storeId, state) {
    try {
      const raw = sessionStorage.getItem(OAUTH_STATE_KEY);
      sessionStorage.removeItem(OAUTH_STATE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      const notExpired = Date.now() - Number(saved.createdAt || 0) < 15 * 60 * 1000;
      return saved.storeId === storeId && saved.state === state && notExpired;
    } catch (e) {
      return false;
    }
  }

  // Đồng bộ tự động khi đổi trạng thái đăng nhập
  function syncWithAuth() {
    if (AuthStore.currentUser() && gpsolDb) {
      loaded = false;
      reload();
    } else if (AuthStore.isReady() || !AuthStore.hasStoredSession()) {
      loadToken++;
      links = [];
      loaded = true;
      emit();
    }
  }

  if (AuthStore.isReady()) {
    syncWithAuth();
  }
  window.addEventListener("auth:change", syncWithAuth);

  return {
    partnerStores,
    storeById,
    list,
    isLoaded,
    getByStore,
    reload,
    link,
    unlink,
    buildAuthorizeUrl,
    consumeAuthorizeState
  };
})();
