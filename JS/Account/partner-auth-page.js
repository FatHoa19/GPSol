// =========================================================
// TRANG MÔ PHỎNG OAUTH CỦA SÀN ĐỐI TÁC (partner-auth.html)
// Nạp sau: JS/app-data.js
// =========================================================
(function () {
  const params = new URLSearchParams(window.location.search);
  const storeId = params.get("store") || "";
  const state = params.get("state") || "";

  const titleEl = document.getElementById("partner-store-title");
  const subEl = document.getElementById("partner-store-sub");
  const errorEl = document.getElementById("partner-error");
  const chipsEl = document.getElementById("partner-quick-chips");
  const form = document.getElementById("form-partner-auth");
  const extIdInput = document.getElementById("partner-ext-id");
  const extNameInput = document.getElementById("partner-ext-name");

  const stores = typeof SAMPLE_DATA !== "undefined" ? SAMPLE_DATA.stores : [];
  const store = stores.find((s) => s.id === storeId && s.id !== "all");

  if (!store || !state) {
    errorEl.hidden = false;
    errorEl.textContent = "Yêu cầu liên kết không hợp lệ hoặc thiếu tham số. Hãy bắt đầu lại từ trang Tài khoản.";
    form.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  document.title = `Đăng nhập ${store.name} · GPSol Demo`;
  titleEl.textContent = store.name;
  subEl.innerHTML = `<b>GPSol</b> muốn liên kết với tài khoản của bạn trên <b>${store.name}</b>.`;

  const prefix = store.id.replace(/^san_/, "").slice(0, 6);
  const presets = [
    { id: `${prefix}_minh_01`, name: "Minh Nguyễn" },
    { id: `${prefix}_lan_02`, name: "Lan Trần" },
    { id: `${prefix}_phat_03`, name: "Hòa Phát" }
  ];

  chipsEl.innerHTML = presets
    .map(
      (acc) =>
        `<button type="button" class="pill partner-preset-chip" data-id="${acc.id}" data-name="${acc.name}">${acc.name} (${acc.id})</button>`
    )
    .join("");

  chipsEl.addEventListener("click", (event) => {
    const chip = event.target.closest(".partner-preset-chip");
    if (!chip) return;
    extIdInput.value = chip.dataset.id;
    extNameInput.value = chip.dataset.name;
    chipsEl.querySelectorAll(".partner-preset-chip").forEach((el) => el.classList.remove("active"));
    chip.classList.add("active");
    errorEl.hidden = true;
  });

  // Điền sẵn mẫu đầu tiên để bấm thử nhanh
  extIdInput.value = presets[0].id;
  extNameInput.value = presets[0].name;
  const firstChip = chipsEl.querySelector(".partner-preset-chip");
  if (firstChip) firstChip.classList.add("active");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const extId = extIdInput.value.trim();
    const extName = extNameInput.value.trim();
    if (!extId) {
      errorEl.hidden = false;
      errorEl.textContent = "Vui lòng nhập mã tài khoản trên sàn.";
      return;
    }

    const back = new URLSearchParams({
      partner_link: "1",
      store: store.id,
      state,
      ext_id: extId,
      ext_name: extName || extId
    });
    window.location.href = `account.html?${back.toString()}`;
  });
})();
