// TRANG GIỎ HÀNG (cart.html)
const cartLedgerEl = document.getElementById("cart-ledger");
const cartSummaryEl = document.getElementById("cart-summary");
const cartMetaEl = document.getElementById("cart-title-meta");
const cartCountEl = document.getElementById("cart-count");

const ONLINE_CART_MODE = {
  chip: "Mua trên sàn",
  foot: "Sàn gửi hoá đơn điện tử, đối chiếu tự động",
  action: "Xác nhận đã đặt trên sàn"
};

function cartMode() {
  return ONLINE_CART_MODE;
}

function storeIcon() {
  return "i-bag";
}

function cartRowHtml(row) {
  const product = row.product;
  const variantChip = row.variantLabel
    ? `<span class="cart-variant-chip">Phân loại: ${row.variantLabel}</span>`
    : "";
  return `
    <div class="cart-row" data-id="${row.key}" data-product-id="${product.id}" data-category="${getPrimaryCategory(product)}">
      <div class="cart-product">
        <span class="cart-product-icon" aria-hidden="true">${product.icon}</span>
        <div>
          <a href="product.html?id=${encodeURIComponent(product.id)}" class="cart-product-name">${product.name}</a>
          ${variantChip}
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
          <svg class="ico" aria-hidden="true"><use href="#i-external"></use></svg>
          ${mode.foot}
        </span>
        <span class="cart-foot-right">
          <span class="cart-foot-label">Tạm tính</span>
          <span class="cart-foot-sum">${CartStore.money(group.totals.subtotal)}</span>
        </span>
      </div>
    </section>
  `;
}

function cartSummaryHtml(groups) {
  const all = CartStore.totals();

  const storeActions = groups
    .map((group) => {
      const mode = cartMode(group.store);

      const linked =
        typeof LinkStore !== "undefined" ? LinkStore.getByStore(group.store.id) : null;
      const linkedNote = linked
        ? `<div class="cart-act-linked">Tài khoản sàn: <b>${linked.externalName}</b> (${linked.externalUserId})</div>`
        : "";

      const actionHtml = `<button type="button" class="btn btn-primary btn-block" data-buy="${group.store.id}">
        <svg class="ico" aria-hidden="true"><use href="#i-external"></use></svg>${mode.action}
      </button>`;

      return `
        <div class="cart-store-action">
          <div class="cart-act-top">
            <span class="cart-act-store">${group.store.name}</span>
            <span class="cart-act-amount">${CartStore.money(group.totals.subtotal)}</span>
          </div>
          <div class="cart-act-mode">Giao hàng &amp; phí ship theo sàn đối tác · hoá đơn điện tử</div>
          ${linkedNote}
          ${actionHtml}
        </div>
      `;
    })
    .join("");

  return `
    <div class="cart-sum-row cart-sum-total"><span>Tạm tính tiền hàng</span><b>${CartStore.money(all.subtotal)}</b></div>
    <div class="cart-sum-note">Địa chỉ nhận hàng, phí vận chuyển &amp; mã ưu đãi sẽ được tính trực tiếp trên sàn đối tác.</div>

    <div class="cart-divider"></div>

    <div class="cart-pending">
      <div class="cart-pending-top">
        <span class="cart-pending-label">Nhựa dự kiến giảm</span>
        <span class="cart-pending-flag">Chưa ghi nhận</span>
      </div>
      <div class="cart-pending-figure">${all.grams}<small>g</small></div>
      <div class="cart-pending-note">Ghi vào Green Tracker sau khi xác minh hoá đơn</div>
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
  cartLedgerEl.innerHTML = groups.map(cartGroupHtml).join("");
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

// Chốt một nhóm sàn TMĐT thành đơn, rồi sang trang Đơn của tôi.
// Sàn gửi hoá đơn điện tử nên đơn đã đối chiếu sẵn, vào thẳng câu hỏi.
// Gram chỉ vào Green Tracker sau khi trả lời câu hỏi phân loại.
function confirmStorePurchase(storeId) {
  const group = CartStore.grouped().find((g) => g.store.id === storeId);
  if (!group) return;

  const order = OrdersStore.createFromCart(group, null);
  const grams = group.totals.grams;
  const questions = group.rows.length;

  CartStore.removeStore(storeId);
  renderCartPage();

  showCartToast(
    "Sàn đã gửi hoá đơn điện tử",
    `${order.code} · trả lời ${questions} câu để ghi nhận ${grams} g.`
  );

  window.setTimeout(() => {
    window.location.href = `orders.html#mo=${order.code}`;
  }, 900);
}

// Sự kiện trên danh sách giỏ
cartLedgerEl.addEventListener("click", (event) => {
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
  if (!buyBtn) return;
  confirmStorePurchase(buyBtn.dataset.buy);
});

window.addEventListener("cart:change", renderCartPage);
window.addEventListener("links:change", renderCartPage);
window.addEventListener("auth:change", renderCartPage);

renderCartPage();
