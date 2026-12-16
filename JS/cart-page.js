// =========================================================
// TRANG GIỎ HÀNG (cart.html)
// =========================================================
const cartLedgerEl = document.getElementById("cart-ledger");
const cartSummaryEl = document.getElementById("cart-summary");
const cartMetaEl = document.getElementById("cart-title-meta");
const cartCountEl = document.getElementById("cart-count");

const CART_MODE = {
  supermarket: {
    chip: "Nhận tại quầy",
    foot: "Mua trực tiếp tại quầy",
    action: "Xác nhận đã mua tại quầy"
  },
  ecommerce: {
    chip: "Mở trên sàn",
    foot: "Thanh toán trên sàn đối tác",
    action: "Xem sản phẩm tại sàn"
  }
};

function cartMode(store) {
  return CART_MODE[(store && store.type) || "ecommerce"] || CART_MODE.ecommerce;
}

function deltaText(value) {
  if (value <= 0) return "Bằng giá đồ thường";
  return `${CartStore.signedMoney(value)} so với thường`;
}

function storeIcon(store) {
  return (store && store.type) === "supermarket" ? "i-store" : "i-bag";
}

function cartRowHtml(row) {
  const product = row.product;
  return `
    <div class="cart-row" data-id="${product.id}">
      <div class="cart-product">
        <span class="cart-product-icon" aria-hidden="true">${product.icon}</span>
        <div>
          <div class="cart-product-name">${product.name}</div>
          <div class="cart-product-note">${product.note}</div>
        </div>
      </div>
      <div class="qty-stepper">
        <button type="button" data-act="dec" aria-label="Giảm số lượng ${product.name}"${row.qty <= 1 ? " disabled" : ""}>
          <svg class="ico" aria-hidden="true"><use href="#i-minus"></use></svg>
        </button>
        <span class="qty-value">${row.qty}</span>
        <button type="button" data-act="inc" aria-label="Tăng số lượng ${product.name}">
          <svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>
        </button>
      </div>
      <div class="cart-grams">${row.lineGrams} g</div>
      <div class="cart-amount">
        <b>${CartStore.money(row.lineTotal)}</b>
        <span>${deltaText(row.lineDelta)}</span>
      </div>
      <button type="button" class="cart-remove" data-act="remove" aria-label="Xóa ${product.name}">
        <svg class="ico" aria-hidden="true"><use href="#i-trash"></use></svg>
      </button>
    </div>
  `;
}

function cartGroupHtml(group) {
  const mode = cartMode(group.store);
  return `
    <section class="cart-group" data-store="${group.store.id}">
      <div class="cart-group-head">
        <span class="cart-group-icon" aria-hidden="true">
          <svg class="ico"><use href="#${storeIcon(group.store)}"></use></svg>
        </span>
        <span class="cart-group-name">${group.store.name}</span>
        <span class="cart-mode-chip">${mode.chip}</span>
        <span class="cart-group-count">${group.totals.units} sản phẩm</span>
      </div>
      <div class="cart-cols">
        <span>Sản phẩm</span>
        <span>Số lượng</span>
        <span class="num">Nhựa</span>
        <span class="num">Thành tiền</span>
        <span></span>
      </div>
      ${group.rows.map(cartRowHtml).join("")}
      <div class="cart-group-foot">
        <span class="cart-foot-mode">
          <svg class="ico" aria-hidden="true"><use href="#${group.store.type === "supermarket" ? "i-store" : "i-external"}"></use></svg>
          ${mode.foot}
        </span>
        <span class="cart-foot-right">
          <span class="cart-foot-label">Tạm tính</span>
          <span class="cart-foot-sum">${CartStore.money(group.totals.subtotal)}</span>
          <span class="cart-foot-delta">${CartStore.signedMoney(group.totals.delta)}</span>
        </span>
      </div>
    </section>
  `;
}

function cartSuggestHtml(groups) {
  const inCart = new Set(CartStore.rows().map((r) => r.id));
  const categories = new Set(
    CartStore.rows().map((r) => r.product.category).filter(Boolean)
  );
  const suggestions = SAMPLE_DATA.products
    .filter((p) => categories.has(p.category) && !inCart.has(p.id))
    .slice(0, 3);

  if (!suggestions.length) return "";

  return `
    <section class="cart-suggest">
      <div class="cart-suggest-head">
        <h2>Sản phẩm cùng loại</h2>
        <span>${suggestions.length} sản phẩm</span>
      </div>
      ${suggestions
        .map(
          (p) => `
        <div class="cart-suggest-row">
          <span class="cart-suggest-icon" aria-hidden="true">${p.icon}</span>
          <div>
            <div class="cart-suggest-name">${p.name}</div>
            <div class="cart-suggest-meta">${p.storeName} · giảm ${p.plasticSavedGrams} g nhựa</div>
          </div>
          <div class="cart-suggest-right">
            <span class="cart-suggest-price">${CartStore.money(p.price)}</span>
            <button type="button" class="btn btn-outline cart-suggest-add" data-add="${p.id}">Thêm</button>
          </div>
        </div>
      `
        )
        .join("")}
    </section>
  `;
}

function cartSummaryHtml(groups) {
  const all = CartStore.totals();

  const storeActions = groups
    .map((group) => {
      const mode = cartMode(group.store);
      const isSupermarket = group.store.type === "supermarket";
      const actionHtml = isSupermarket
        ? `<button type="button" class="btn btn-primary btn-block" data-buy="${group.store.id}">
             <svg class="ico" aria-hidden="true"><use href="#i-store"></use></svg>${mode.action}
           </button>`
        : `<button type="button" class="cart-link-out" data-sell="${group.store.id}">
             ${mode.action}<svg class="ico" aria-hidden="true"><use href="#i-external"></use></svg>
           </button>`;

      return `
        <div class="cart-store-action">
          <div class="cart-act-top">
            <span class="cart-act-store">${group.store.name}</span>
            <span class="cart-act-amount">${CartStore.money(group.totals.subtotal)}</span>
          </div>
          <div class="cart-act-mode">${mode.foot}</div>
          ${actionHtml}
        </div>
      `;
    })
    .join("");

  return `
    <div class="cart-sum-row cart-sum-main"><span>Tạm tính</span><b>${CartStore.money(all.subtotal)}</b></div>
    <div class="cart-sum-row"><span>Giá đồ thường</span><b>${CartStore.money(all.conventional)}</b></div>
    <div class="cart-sum-row"><span>Chênh lệch</span><b>${CartStore.signedMoney(all.delta)} (${CartStore.percent(all.delta, all.conventional)})</b></div>

    <div class="cart-divider"></div>

    <div class="cart-pending">
      <div class="cart-pending-top">
        <span class="cart-pending-label">Nhựa dự kiến giảm</span>
        <span class="cart-pending-flag">Chưa ghi nhận</span>
      </div>
      <div class="cart-pending-figure">${all.grams}<small>g</small></div>
      <div class="cart-pending-note">Ghi vào Green Tracker sau khi mua xong</div>
    </div>

    ${storeActions}
  `;
}

function renderCartBadge() {
  const units = CartStore.count();
  if (!cartCountEl) return;
  cartCountEl.textContent = units;
  cartCountEl.hidden = units === 0;
}

function renderCartPage() {
  const groups = CartStore.grouped();
  const all = CartStore.totals();

  renderCartBadge();

  if (!groups.length) {
    cartMetaEl.textContent = "0 sản phẩm";
    cartLedgerEl.innerHTML = `
      <div class="cart-empty">
        <p class="cart-empty-title">Giỏ hàng trống</p>
        <a class="btn btn-primary" href="index.html">Xem sản phẩm</a>
      </div>
    `;
    cartSummaryEl.innerHTML = "";
    cartSummaryEl.hidden = true;
    return;
  }

  cartSummaryEl.hidden = false;
  cartMetaEl.textContent = `${all.units} sản phẩm · ${groups.length} gian hàng`;
  cartLedgerEl.innerHTML = groups.map(cartGroupHtml).join("") + cartSuggestHtml(groups);
  cartSummaryEl.innerHTML = cartSummaryHtml(groups);
}

function showCartToast(title, message) {
  const stack = document.getElementById("toast-stack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<div class="toast-title">${title}</div><div>${message}</div>`;
  stack.appendChild(toast);
  setTimeout(() => toast.remove(), 3600);
}

function confirmStorePurchase(storeId) {
  const group = CartStore.grouped().find((g) => g.store.id === storeId);
  if (!group) return;

  const grams = group.totals.grams;
  CartStore.addToTracker(grams, group.totals.units);
  CartStore.removeStore(storeId);
  renderCartPage();

  showCartToast(
    "Đã ghi nhận mua tại quầy",
    `+${grams} g nhựa từ ${group.store.name} đã vào Green Tracker.`
  );
}

// Sự kiện trên danh sách giỏ
cartLedgerEl.addEventListener("click", (event) => {
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    CartStore.add(addBtn.dataset.add, 1);
    renderCartPage();
    return;
  }

  const row = event.target.closest(".cart-row");
  if (!row) return;
  const id = row.dataset.id;
  const action = (event.target.closest("[data-act]") || {}).dataset;
  if (!action || !action.act) return;

  if (action.act === "inc") CartStore.setQty(id, CartStore.qtyOf(id) + 1);
  if (action.act === "dec") CartStore.setQty(id, CartStore.qtyOf(id) - 1);
  if (action.act === "remove") CartStore.remove(id);
});

cartSummaryEl.addEventListener("click", (event) => {
  const buyBtn = event.target.closest("[data-buy]");
  if (buyBtn) {
    confirmStorePurchase(buyBtn.dataset.buy);
    return;
  }

  const sellBtn = event.target.closest("[data-sell]");
  if (sellBtn) {
    showCartToast(
      "Bản demo chưa nối sàn đối tác",
      "Giỏ của bạn được giữ nguyên, không ghi nhận tác động."
    );
  }
});

window.addEventListener("cart:change", renderCartPage);

renderCartPage();
