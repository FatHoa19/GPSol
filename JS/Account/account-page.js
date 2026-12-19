// =========================================================
// TRANG TÀI KHOẢN & LIÊN KẾT SÀN (account.html)
// Nạp sau: app-data.js, cart-store.js, auth-store.js, points-store.js, link-store.js, auth-ui.js
// =========================================================
(function () {
  const WEEKLY_GOAL_GRAMS = 500;

  const metaEl = document.getElementById("account-meta");
  const callbackAlertEl = document.getElementById("account-callback-alert");
  const guestViewEl = document.getElementById("account-guest-view");
  const guestDescEl = document.getElementById("account-guest-desc");
  const authedViewEl = document.getElementById("account-authed-view");
  const cartCountEl = document.getElementById("cart-count");

  const avatarEl = document.getElementById("acc-avatar");
  const displayNameEl = document.getElementById("acc-display-name");
  const statusBadgeEl = document.getElementById("acc-status-badge");
  const emailEl = document.getElementById("acc-email");
  const providersEl = document.getElementById("acc-providers");
  const createdNoteEl = document.getElementById("acc-created-note");
  const nameForm = document.getElementById("form-edit-name");
  const nameInput = document.getElementById("input-display-name");
  const saveNameBtn = document.getElementById("btn-save-name");
  const logoutBtn = document.getElementById("btn-account-logout");

  const pointsGramsEl = document.getElementById("acc-points-grams");
  const pointsCountEl = document.getElementById("acc-points-count");
  const pointsPctEl = document.getElementById("acc-points-pct");
  const pointsBarEl = document.getElementById("acc-points-bar");
  const guestMergeBoxEl = document.getElementById("acc-guest-merge-box");

  const linksCountEl = document.getElementById("acc-links-count");
  const linksListEl = document.getElementById("acc-links-list");
  const ledgerCountEl = document.getElementById("acc-ledger-count");
  const ledgerListEl = document.getElementById("acc-ledger-list");

  const SOURCE_LABELS = {
    choice: "Chọn sản phẩm xanh",
    order: "Hoàn tất đơn & phân loại",
    guest_import: "Chuyển từ điểm khách",
    legacy: "Dữ liệu Green Tracker cũ",
    merge: "Gộp từ tài khoản sàn"
  };

  const STATUS_LABELS = {
    active: "Đang hoạt động",
    shadow: "Tài khoản ảo",
    merged: "Đã gộp"
  };

  let profileData = null;

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDateTime(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (e) {
      return iso;
    }
  }

  function formatDate(iso) {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
    } catch (e) {
      return iso;
    }
  }

  function showCallbackAlert(type, message) {
    if (!callbackAlertEl) return;
    callbackAlertEl.hidden = false;
    callbackAlertEl.className = `auth-alert auth-alert-${type}`;
    callbackAlertEl.textContent = message;
  }

  function renderCartBadge() {
    if (!cartCountEl || typeof CartStore === "undefined") return;
    const units = CartStore.count();
    cartCountEl.textContent = units;
    cartCountEl.hidden = units === 0;
  }

  // ---------- Tải bảng profiles ----------
  async function loadProfile(user) {
    if (!user || !gpsolDb) {
      profileData = null;
      return;
    }
    const { data, error } = await gpsolDb
      .from("profiles")
      .select("display_name, status, created_at")
      .eq("id", user.id)
      .maybeSingle();

    if (!error && data) {
      profileData = data;
      renderProfile(user);
    }
  }

  function renderProfile(user) {
    const name = (profileData && profileData.display_name) || AuthStore.displayName(user);
    const avatar = AuthStore.avatarUrl(user);
    const initial = (name.trim()[0] || "G").toUpperCase();

    avatarEl.innerHTML = avatar
      ? `<img src="${escapeHtml(avatar)}" alt="" referrerpolicy="no-referrer" />`
      : `<span>${escapeHtml(initial)}</span>`;

    displayNameEl.textContent = name;
    if (document.activeElement !== nameInput) {
      nameInput.value = name;
    }

    const status = (profileData && profileData.status) || "active";
    statusBadgeEl.textContent = STATUS_LABELS[status] || status;
    emailEl.textContent = user.email || "";

    const providers = AuthStore.providers(user);
    providersEl.innerHTML = providers
      .map((p) => {
        const label = p === "google" ? "Google (Gmail)" : p === "email" ? "Email & mật khẩu" : p;
        return `<span class="acc-provider-chip">${escapeHtml(label)}</span>`;
      })
      .join("");

    const createdAt = (profileData && profileData.created_at) || user.created_at;
    createdNoteEl.textContent = createdAt ? `Tham gia ngày ${formatDate(createdAt)}` : "";
  }

  // ---------- Điểm xanh + sổ cái ----------
  function renderPoints() {
    const summary = PointsStore.summary();
    const pct = Math.min(100, Math.round((summary.grams / WEEKLY_GOAL_GRAMS) * 100));

    pointsGramsEl.textContent = summary.mode === "loading" ? "…" : `${summary.grams}g`;
    pointsCountEl.textContent = summary.mode === "loading" ? "…" : summary.count;
    pointsPctEl.textContent = `${pct}% (${summary.grams} / ${WEEKLY_GOAL_GRAMS}g)`;
    pointsBarEl.style.width = `${pct}%`;

    const guest = PointsStore.guestSummary();
    if (summary.mode === "account" && guest.grams > 0) {
      guestMergeBoxEl.hidden = false;
      guestMergeBoxEl.innerHTML = `
        <div>
          <strong>Đang có ${guest.grams} g điểm khách trên máy này</strong>
          <span>(${guest.count} lần chọn lúc chưa đăng nhập).</span>
        </div>
        <button type="button" class="btn btn-soft" id="btn-acc-import-guest">Chuyển vào tài khoản</button>
      `;
      const btn = document.getElementById("btn-acc-import-guest");
      btn.addEventListener("click", async () => {
        btn.disabled = true;
        btn.textContent = "Đang chuyển…";
        try {
          const added = await PointsStore.importGuest();
          AuthUI.showNotice("Đã chuyển điểm!", `+${added} g đã được ghi vào sổ cái của bạn.`);
        } catch (err) {
          btn.disabled = false;
          btn.textContent = "Chuyển vào tài khoản";
          AuthUI.showNotice("Lỗi", AuthStore.friendlyError(err));
        }
      });
    } else {
      guestMergeBoxEl.hidden = true;
      guestMergeBoxEl.innerHTML = "";
    }

    // Sổ cái
    const rows = PointsStore.history();
    ledgerCountEl.textContent = `${rows.length} dòng`;
    if (!rows.length) {
      ledgerListEl.innerHTML = `<div class="ledger-empty">Chưa có dòng điểm nào. Hãy chọn sản phẩm xanh hoặc hoàn tất đơn hàng để bắt đầu tích điểm.</div>`;
      return;
    }

    ledgerListEl.innerHTML = rows
      .map((entry) => {
        const store = entry.storeId && LinkStore.storeById(entry.storeId);
        const metaParts = [
          store ? store.name : null,
          entry.orderRef ? `Đơn ${entry.orderRef}` : null,
          formatDateTime(entry.createdAt)
        ].filter(Boolean);
        return `
          <div class="ledger-row">
            <div class="ledger-main">
              <span class="ledger-source">${escapeHtml(SOURCE_LABELS[entry.source] || entry.source)}</span>
              <span class="ledger-meta">${escapeHtml(metaParts.join(" · "))}</span>
            </div>
            <div class="ledger-grams">+${entry.grams} g</div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Danh sách sàn đối tác ----------
  function renderLinks() {
    const stores = LinkStore.partnerStores();
    const linkedList = LinkStore.list();
    linksCountEl.textContent = `${linkedList.length} / ${stores.length} sàn`;

    linksListEl.innerHTML = stores
      .map((store) => {
        const linked = LinkStore.getByStore(store.id);
        if (linked) {
          return `
            <div class="partner-link-row is-linked">
              <div class="partner-link-info">
                <div class="partner-link-top">
                  <strong>${escapeHtml(store.name)}</strong>
                  <span class="partner-badge partner-badge-ok">
                    <svg class="ico" aria-hidden="true"><use href="#i-check"></use></svg>
                    Đã liên kết
                  </span>
                </div>
                <div class="partner-link-sub">
                  Tài khoản sàn: <b>${escapeHtml(linked.externalName)}</b> (<code>${escapeHtml(linked.externalUserId)}</code>) · Liên kết ngày ${escapeHtml(formatDate(linked.linkedAt))}
                </div>
              </div>
              <button type="button" class="btn btn-outline partner-unlink-btn" data-unlink-store="${escapeHtml(store.id)}">Hủy liên kết</button>
            </div>
          `;
        }
        return `
          <div class="partner-link-row">
            <div class="partner-link-info">
              <div class="partner-link-top">
                <strong>${escapeHtml(store.name)}</strong>
                <span class="partner-badge">Chưa liên kết</span>
              </div>
              <div class="partner-link-sub">${escapeHtml(store.meta)}</div>
            </div>
            <button type="button" class="btn btn-primary" data-link-store="${escapeHtml(store.id)}">
              <svg class="ico" aria-hidden="true"><use href="#i-external"></use></svg>
              Liên kết tài khoản
            </button>
          </div>
        `;
      })
      .join("");
  }

  linksListEl.addEventListener("click", async (event) => {
    const linkBtn = event.target.closest("[data-link-store]");
    if (linkBtn) {
      const storeId = linkBtn.dataset.linkStore;
      window.location.href = LinkStore.buildAuthorizeUrl(storeId);
      return;
    }

    const unlinkBtn = event.target.closest("[data-unlink-store]");
    if (unlinkBtn) {
      const storeId = unlinkBtn.dataset.unlinkStore;
      const store = LinkStore.storeById(storeId);
      const ok = window.confirm(
        `Hủy liên kết với ${store ? store.name : storeId}?\nĐiểm xanh bạn đã tích trước đó vẫn được giữ nguyên.`
      );
      if (!ok) return;
      unlinkBtn.disabled = true;
      unlinkBtn.textContent = "Đang hủy…";
      try {
        await LinkStore.unlink(storeId);
        AuthUI.showNotice("Đã hủy liên kết", `Đã gỡ liên kết ${store ? store.name : storeId}. Điểm đã tích vẫn giữ nguyên.`);
      } catch (err) {
        AuthUI.showNotice("Không hủy được liên kết", err.message);
        renderLinks();
      }
    }
  });

  // ---------- Xử lý callback quay về từ partner-auth.html ----------
  async function handlePartnerCallback() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("partner_cancelled") === "1") {
      showCallbackAlert("warn", "Bạn đã hủy thao tác liên kết tài khoản sàn.");
      history.replaceState(null, "", "account.html");
      return;
    }
    if (params.get("partner_link") !== "1") return;

    const storeId = params.get("store") || "";
    const state = params.get("state") || "";
    const externalUserId = params.get("ext_id") || "";
    const externalName = params.get("ext_name") || "";

    // Xóa query khỏi thanh địa chỉ để F5 không gửi lại
    history.replaceState(null, "", "account.html");

    const user = await AuthStore.whenReady();
    if (!user) {
      showCallbackAlert("error", "Bạn cần đăng nhập tài khoản GPSol trước khi hoàn tất liên kết sàn.");
      return;
    }

    if (!LinkStore.consumeAuthorizeState(storeId, state)) {
      showCallbackAlert("error", "Phiên xác thực liên kết đã hết hạn hoặc không hợp lệ. Vui lòng bấm Liên kết lại.");
      return;
    }

    try {
      const linked = await LinkStore.link({ storeId, externalUserId, externalName });
      const store = LinkStore.storeById(storeId);
      showCallbackAlert(
        "success",
        `Đã liên kết ${store ? store.name : storeId} với tài khoản "${linked.externalName}" (${linked.externalUserId}).`
      );
    } catch (err) {
      showCallbackAlert("error", err.message || "Không thể liên kết tài khoản sàn này.");
    }
  }

  // ---------- Đổi tên hiển thị ----------
  nameForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const user = AuthStore.currentUser();
    if (!user || !gpsolDb) return;
    const nextName = nameInput.value.trim();
    if (!nextName) return;

    saveNameBtn.disabled = true;
    saveNameBtn.textContent = "Đang lưu…";
    try {
      const { error: dbErr } = await gpsolDb
        .from("profiles")
        .update({ display_name: nextName })
        .eq("id", user.id);
      if (dbErr) throw dbErr;

      await gpsolDb.auth.updateUser({ data: { display_name: nextName } });
      profileData = { ...(profileData || {}), display_name: nextName };
      renderProfile(AuthStore.currentUser() || user);
      AuthUI.refresh();
      AuthUI.showNotice("Đã cập nhật tên", `Tên hiển thị mới: ${nextName}`);
    } catch (err) {
      AuthUI.showNotice("Chưa lưu được tên", AuthStore.friendlyError(err));
    } finally {
      saveNameBtn.disabled = false;
      saveNameBtn.textContent = "Lưu tên";
    }
  });

  logoutBtn.addEventListener("click", async () => {
    await AuthStore.signOut();
    window.location.href = "index.html";
  });

  // ---------- Tổng hợp hiển thị theo trạng thái đăng nhập ----------
  function renderPage() {
    renderCartBadge();
    if (!AuthStore.isReady() && AuthStore.hasStoredSession()) {
      metaEl.textContent = "Đang tải thông tin tài khoản…";
      guestViewEl.hidden = true;
      authedViewEl.hidden = true;
      return;
    }

    const user = AuthStore.currentUser();
    if (!user) {
      metaEl.textContent = "Chế độ khách · chưa đăng nhập";
      guestViewEl.hidden = false;
      authedViewEl.hidden = true;
      const guest = PointsStore.guestSummary();
      if (!AuthStore.isConfigured()) {
        guestDescEl.innerHTML =
          "Chưa điền cấu hình Supabase trong <code>JS/Account/supabase-config.js</code> (xem <code>SETUP-SUPABASE.md</code>). Hiện bạn đang dùng chế độ khách.";
      } else if (guest.grams > 0) {
        guestDescEl.innerHTML =
          `Máy này đang lưu tạm <b>${guest.grams} g</b> điểm xanh (${guest.count} lần chọn). Đăng nhập để lưu lên hệ thống và liên kết tài khoản các sàn đối tác.`;
      }
      return;
    }

    metaEl.textContent = `Đã đăng nhập · ${user.email}`;
    guestViewEl.hidden = true;
    authedViewEl.hidden = false;
    renderProfile(user);
    renderPoints();
    renderLinks();
  }

  window.addEventListener("auth:change", () => {
    const user = AuthStore.currentUser();
    if (user) loadProfile(user);
    else profileData = null;
    renderPage();
  });
  window.addEventListener("points:change", () => {
    if (AuthStore.currentUser()) renderPoints();
  });
  window.addEventListener("links:change", () => {
    if (AuthStore.currentUser()) renderLinks();
  });
  window.addEventListener("cart:change", renderCartBadge);

  AuthStore.whenReady().then((user) => {
    if (user) loadProfile(user);
    renderPage();
  });

  renderPage();
  handlePartnerCallback();
})();
