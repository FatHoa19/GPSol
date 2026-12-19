// =========================================================
// GIAO DIỆN TÀI KHOẢN DÙNG CHUNG TRÊN HEADER + GỢI Ý CHUYỂN ĐIỂM KHÁCH
// Nạp sau: JS/Account/auth-store.js, JS/Account/points-store.js
// =========================================================
const AuthUI = (function () {
  const DISMISS_IMPORT_KEY = "gpsol_dismiss_guest_import_v1";
  let menuOpen = false;

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function currentRelativePage() {
    const file = window.location.pathname.split("/").pop() || "index.html";
    return file + window.location.search + window.location.hash;
  }

  function showNotice(title, message) {
    const stack = document.getElementById("toast-stack");
    if (!stack) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<div class="toast-title">${escapeHtml(title)}</div><div>${escapeHtml(message)}</div>`;
    stack.appendChild(toast);
    setTimeout(() => toast.remove(), 3800);
  }

  function userInitial(name) {
    const trimmed = String(name || "").trim();
    return trimmed ? trimmed[0].toUpperCase() : "G";
  }

  function closeMenu() {
    menuOpen = false;
    const slot = document.getElementById("auth-nav-slot");
    if (!slot) return;
    const menu = slot.querySelector(".auth-dropdown");
    const trigger = slot.querySelector(".auth-trigger");
    if (menu) menu.hidden = true;
    if (trigger) trigger.setAttribute("aria-expanded", "false");
  }

  function renderHeaderNav() {
    const slot = document.getElementById("auth-nav-slot");
    if (!slot) return;

    // Đang chờ Supabase xác nhận phiên đã lưu
    if (!AuthStore.isReady() && AuthStore.hasStoredSession()) {
      slot.innerHTML = `<span class="auth-loading-pill" aria-label="Đang kiểm tra tài khoản">Đang tải…</span>`;
      return;
    }

    const user = AuthStore.currentUser();
    if (!user) {
      const next = encodeURIComponent(currentRelativePage());
      const isLoginPage = /(^|\/)login\.html$/i.test(window.location.pathname);
      slot.innerHTML = `
        <a href="login.html?next=${next}" class="btn-auth ${isLoginPage ? "is-active" : ""}">
          <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="8" r="4"></circle>
            <path d="M5 20a7 7 0 0 1 14 0"></path>
          </svg>
          <span>Đăng nhập</span>
        </a>
      `;
      return;
    }

    const name = AuthStore.displayName(user);
    const email = user.email || "";
    const avatar = AuthStore.avatarUrl(user);
    const pts = typeof PointsStore !== "undefined" ? PointsStore.summary() : { grams: 0, mode: "account" };
    const ptsLabel = pts.mode === "loading" ? "Đang tải điểm…" : `${pts.grams} g nhựa đã giảm`;

    const avatarHtml = avatar
      ? `<img class="auth-avatar-img" src="${escapeHtml(avatar)}" alt="" referrerpolicy="no-referrer" />`
      : `<span class="auth-avatar-fallback" aria-hidden="true">${escapeHtml(userInitial(name))}</span>`;

    slot.innerHTML = `
      <div class="auth-menu-wrap">
        <button type="button" class="auth-trigger" aria-haspopup="menu" aria-expanded="${menuOpen ? "true" : "false"}">
          ${avatarHtml}
          <span class="auth-trigger-name">${escapeHtml(name)}</span>
          <svg class="ico auth-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6"></path>
          </svg>
        </button>
        <div class="auth-dropdown" role="menu" ${menuOpen ? "" : "hidden"}>
          <div class="auth-dropdown-head">
            <div class="auth-dropdown-name">${escapeHtml(name)}</div>
            <div class="auth-dropdown-email">${escapeHtml(email)}</div>
            <div class="auth-dropdown-pts">${escapeHtml(ptsLabel)}</div>
          </div>
          <a href="account.html" class="auth-dropdown-item" role="menuitem">Tài khoản &amp; Sàn liên kết</a>
          <a href="orders.html" class="auth-dropdown-item" role="menuitem">Đơn của tôi</a>
          <div class="auth-dropdown-sep"></div>
          <button type="button" class="auth-dropdown-item auth-dropdown-danger" data-auth-logout role="menuitem">Đăng xuất</button>
        </div>
      </div>
    `;

    const trigger = slot.querySelector(".auth-trigger");
    const menu = slot.querySelector(".auth-dropdown");
    const logoutBtn = slot.querySelector("[data-auth-logout]");

    if (trigger && menu) {
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        menuOpen = !menuOpen;
        menu.hidden = !menuOpen;
        trigger.setAttribute("aria-expanded", String(menuOpen));
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        closeMenu();
        await AuthStore.signOut();
        showNotice("Đã đăng xuất", "Bạn đang dùng GPSol ở chế độ khách. Điểm mới sẽ lưu tạm trên máy này.");
      });
    }
  }

  // ---------- Thanh gợi ý chuyển điểm khách vào tài khoản ----------
  function renderGuestImportBanner() {
    const existing = document.getElementById("guest-import-banner");
    const user = AuthStore.currentUser();

    if (
      !user ||
      typeof PointsStore === "undefined" ||
      PointsStore.mode() !== "account"
    ) {
      if (existing) existing.remove();
      return;
    }

    const guest = PointsStore.guestSummary();
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(DISMISS_IMPORT_KEY) === user.id;
    } catch (e) {
      dismissed = false;
    }

    if (guest.grams <= 0 || dismissed) {
      if (existing) existing.remove();
      return;
    }

    let banner = existing;
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "guest-import-banner";
      banner.className = "guest-import-banner";
      const header = document.querySelector("header");
      if (header && header.parentNode) {
        header.insertAdjacentElement("afterend", banner);
      } else {
        document.body.prepend(banner);
      }
    }

    banner.innerHTML = `
      <div class="container guest-import-inner">
        <div class="guest-import-text">
          <strong>Tìm thấy ${guest.grams} g điểm xanh trên máy này</strong>
          <span>(${guest.count} lần chọn đồ xanh trước khi đăng nhập). Bạn có muốn gộp vào tài khoản <b>${escapeHtml(AuthStore.displayName(user))}</b> không?</span>
        </div>
        <div class="guest-import-actions">
          <button type="button" class="btn btn-primary" data-import-now>Chuyển vào tài khoản</button>
          <button type="button" class="btn btn-outline" data-import-later>Để sau</button>
        </div>
      </div>
    `;

    const importBtn = banner.querySelector("[data-import-now]");
    const laterBtn = banner.querySelector("[data-import-later]");

    importBtn.addEventListener("click", async () => {
      importBtn.disabled = true;
      importBtn.textContent = "Đang chuyển…";
      try {
        const added = await PointsStore.importGuest();
        banner.remove();
        showNotice(
          "Đã gộp điểm vào tài khoản!",
          `+${added} g nhựa đã được chuyển vào tài khoản ${AuthStore.displayName(user)}.`
        );
      } catch (err) {
        importBtn.disabled = false;
        importBtn.textContent = "Chuyển vào tài khoản";
        showNotice("Chưa chuyển được điểm", AuthStore.friendlyError(err));
      }
    });

    laterBtn.addEventListener("click", () => {
      try {
        sessionStorage.setItem(DISMISS_IMPORT_KEY, user.id);
      } catch (e) {
        // Bỏ qua
      }
      banner.remove();
    });
  }

  function refresh() {
    renderHeaderNav();
    renderGuestImportBanner();
  }

  document.addEventListener("click", (event) => {
    if (!menuOpen) return;
    const slot = document.getElementById("auth-nav-slot");
    if (slot && !slot.contains(event.target)) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) closeMenu();
  });

  window.addEventListener("auth:change", refresh);
  window.addEventListener("points:change", refresh);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", refresh);
  } else {
    refresh();
  }

  return { refresh, showNotice };
})();
