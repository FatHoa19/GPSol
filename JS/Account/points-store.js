// =========================================================
// ĐIỂM XANH DẠNG SỔ CÁI (ledger)
// Nạp sau: JS/Account/auth-store.js
// ---------------------------------------------------------
// Mỗi lần được cộng điểm = 1 dòng { grams, choices, source, storeId, orderRef }.
// Tổng điểm = cộng các dòng. Không lưu một con số tổng duy nhất.
//
//   Chưa đăng nhập → sổ cái nằm trong localStorage (gpsol_guest_points_v1)
//   Đã đăng nhập   → sổ cái nằm trong Supabase (bảng point_entries)
//
// Khi khách đăng nhập, auth-ui.js sẽ hỏi chuyển điểm trên máy vào tài khoản
// (importGuest). Đây cũng là bản nhỏ của chức năng gộp tài khoản ở GĐ2.
//
// Phát sự kiện window "points:change" mỗi khi tổng điểm thay đổi.
// =========================================================
const PointsStore = (function () {
  const GUEST_KEY = "gpsol_guest_points_v1";
  const LEGACY_KEY = "greenhub_tracker_v1";       // Green Tracker kiểu cũ (1 con số chung)
  const LEGACY_DONE_KEY = "gpsol_legacy_points_migrated_v1";
  const MAX_GRAMS_PER_ROW = 10000;                // khớp CHECK trong schema.sql
  const MAX_CHOICES_PER_ROW = 1000;

  let mode = "guest";        // "guest" | "loading" | "account"
  let accountEntries = [];   // sổ cái của tài khoản đang đăng nhập
  let loadToken = 0;

  function emit() {
    window.dispatchEvent(new CustomEvent("points:change", { detail: summary() }));
  }

  function makeId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "p_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  // ---------- Sổ cái của khách (localStorage) ----------
  function readGuest() {
    let list = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(GUEST_KEY) || "[]");
      if (Array.isArray(parsed)) list = parsed;
    } catch (e) {
      list = [];
    }
    return migrateLegacy(list);
  }

  function writeGuest(list) {
    try {
      localStorage.setItem(GUEST_KEY, JSON.stringify(list));
    } catch (e) {
      // Trình duyệt chặn localStorage: bỏ qua
    }
  }

  // Chuyển Green Tracker cũ { grams, count } thành 1 dòng sổ cái (chỉ làm 1 lần)
  function migrateLegacy(list) {
    try {
      if (localStorage.getItem(LEGACY_DONE_KEY)) return list;
      const old = JSON.parse(localStorage.getItem(LEGACY_KEY) || "null");
      localStorage.setItem(LEGACY_DONE_KEY, "1");
      const grams = Math.max(0, Math.round(Number(old && old.grams) || 0));
      if (grams > 0) {
        list.push({
          id: makeId(),
          grams,
          choices: Math.max(1, Number(old.count) || 1),
          source: "legacy",
          storeId: null,
          orderRef: null,
          createdAt: new Date().toISOString()
        });
        writeGuest(list);
      }
    } catch (e) {
      // Dữ liệu cũ hỏng: bỏ qua
    }
    return list;
  }

  // ---------- Tính tổng ----------
  function sum(list) {
    return list.reduce(
      (acc, entry) => {
        acc.grams += Number(entry.grams) || 0;
        acc.count += Number(entry.choices) || 0;
        return acc;
      },
      { grams: 0, count: 0 }
    );
  }

  // { grams, count, mode } của người đang dùng (tài khoản hoặc khách)
  function summary() {
    if (mode === "account") return { ...sum(accountEntries), mode };
    if (mode === "loading") return { grams: 0, count: 0, mode };
    return { ...sum(readGuest()), mode };
  }

  function guestSummary() {
    return sum(readGuest());
  }

  // Lịch sử, mới nhất trước (dùng cho trang tài khoản)
  function history() {
    const list = mode === "account" ? accountEntries : readGuest();
    return list.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  function getMode() {
    return mode;
  }

  // ---------- Đổi dòng giữa dạng JS và dạng cột database ----------
  function fromRow(row) {
    return {
      id: row.id,
      grams: row.grams,
      choices: row.choices,
      source: row.source,
      storeId: row.store_id,
      orderRef: row.order_ref,
      createdAt: row.created_at
    };
  }

  function toRow(entry) {
    return {
      grams: entry.grams,
      choices: entry.choices,
      source: entry.source,
      store_id: entry.storeId || null,
      order_ref: entry.orderRef || null
    };
  }

  // Dòng vượt giới hạn của database thì tách thành nhiều dòng nhỏ
  function splitForDb(entry) {
    const parts = [];
    let grams = entry.grams;
    let choices = entry.choices;
    do {
      parts.push({
        ...entry,
        grams: Math.min(grams, MAX_GRAMS_PER_ROW),
        choices: Math.max(1, Math.min(choices, MAX_CHOICES_PER_ROW))
      });
      grams -= MAX_GRAMS_PER_ROW;
      choices -= MAX_CHOICES_PER_ROW;
    } while (grams > 0);
    return parts;
  }

  // ---------- Cộng điểm ----------
  // source: "choice" (bấm Đến nơi bán) | "order" (hoàn tất đơn)
  async function add({ grams, choices = 1, source = "choice", storeId = null, orderRef = null }) {
    const entry = {
      id: makeId(),
      grams: Math.max(0, Math.round(Number(grams) || 0)),
      choices: Math.max(1, Math.round(Number(choices) || 1)),
      source,
      storeId,
      orderRef,
      createdAt: new Date().toISOString()
    };
    if (!entry.grams) return summary();

    const user = AuthStore.currentUser();
    if (mode === "account" && user && gpsolDb) {
      const { data, error } = await gpsolDb
        .from("point_entries")
        .insert(splitForDb(entry).map(toRow))
        .select();
      if (!error) {
        accountEntries.push(...data.map(fromRow));
        emit();
        return summary();
      }
      // Lỗi mạng/máy chủ: giữ điểm trên máy, lần đăng nhập sau sẽ được hỏi chuyển vào tài khoản
      console.warn("[GPSol] Không lưu được điểm lên Supabase, tạm giữ trên máy:", error.message);
    }

    const list = readGuest();
    list.push(entry);
    writeGuest(list);
    emit();
    return summary();
  }

  // Nút "Đặt lại 0g" (chỉ dùng để test, chỉ xóa điểm khách trên máy)
  function resetGuest() {
    writeGuest([]);
    emit();
  }

  // ---------- Tài khoản ----------
  async function loadAccount() {
    const token = ++loadToken;
    // Lưu ý: Supabase mặc định trả tối đa 1000 dòng/lần, đủ cho bản demo.
    const { data, error } = await gpsolDb
      .from("point_entries")
      .select("id, grams, choices, source, store_id, order_ref, created_at")
      .order("created_at", { ascending: false });
    if (token !== loadToken) return; // đã đăng xuất / đổi tài khoản trong lúc chờ
    if (error) {
      console.warn("[GPSol] Không tải được điểm của tài khoản:", error.message);
      accountEntries = [];
    } else {
      accountEntries = data.map(fromRow);
    }
    mode = "account";
    emit();
  }

  // Chuyển toàn bộ điểm khách trên máy vào tài khoản đang đăng nhập
  async function importGuest() {
    const user = AuthStore.currentUser();
    if (!user || !gpsolDb) throw new Error("Bạn cần đăng nhập trước.");
    const list = readGuest().filter((entry) => Number(entry.grams) > 0);
    if (!list.length) return 0;

    const rows = list
      .flatMap((entry) =>
        splitForDb({
          ...entry,
          grams: Math.round(Number(entry.grams) || 0),
          choices: Math.max(1, Math.round(Number(entry.choices) || 1)),
          source: "guest_import"
        })
      )
      .map(toRow);

    const { error } = await gpsolDb.from("point_entries").insert(rows);
    if (error) throw error;

    const total = sum(list).grams;
    writeGuest([]); // xóa bản trên máy để không bị nhập trùng
    await loadAccount();
    return total;
  }

  function syncWithAuth() {
    const user = AuthStore.currentUser();
    if (user && gpsolDb) {
      mode = "loading";
      emit();
      loadAccount();
    } else if (AuthStore.isReady() || !AuthStore.hasStoredSession()) {
      loadToken++;
      mode = "guest";
      accountEntries = [];
      emit();
    }
  }

  // Trạng thái ban đầu: có phiên lưu sẵn thì chờ tải, không thì dùng điểm khách
  if (AuthStore.isReady()) {
    if (AuthStore.currentUser()) syncWithAuth();
  } else if (AuthStore.hasStoredSession()) {
    mode = "loading";
  }
  window.addEventListener("auth:change", syncWithAuth);

  return {
    add,
    summary,
    guestSummary,
    history,
    mode: getMode,
    importGuest,
    resetGuest
  };
})();
