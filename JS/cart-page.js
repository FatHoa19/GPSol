// =========================================================
// TRANG GIỎ HÀNG (cart.html)
// =========================================================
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

function deltaText(value) {
  if (value <= 0) return "Bằng giá đồ thường";
  return `${CartStore.signedMoney(value)} so với thường`;
}

function storeIcon() {
  return "i-bag";
}

function cartRowHtml(row) {
  const product = row.product;
  return `
    <div class="cart-row" data-id="${product.id}" data-category="${product.category || ""}">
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

// Chọn cách nhận hàng cho từng gian hàng:
// giao tận nhà (phí do sàn quyết định) hoặc tự đến điểm lấy hàng (0 đ).
function fulfilmentHtml(group) {
  const state = Delivery.summary(group.store, group.totals.subtotal);
  const config = group.store.delivery || {};
  const deliveryFee = Delivery.feeFor(group.store, group.totals.subtotal);

  const deliverySub = [config.eta, config.freeFrom ? `miễn phí từ ${CartStore.money(config.freeFrom)}` : ""]
    .filter(Boolean)
    .join(" · ");

  const pickupSub = state.point
    ? `${state.point.name} · cách ${Delivery.formatKm(state.walkKm)} · tránh ≈ ${state.savedCo2} g CO₂`
    : "Tự đến lấy, không mất phí ship";

  const option = (mode, icon, title, sub, price, free) => `
    <button
      type="button"
      class="fulfil-opt${state.mode === mode ? " is-active" : ""}"
      role="radio"
      aria-checked="${state.mode === mode}"
      data-mode="${mode}"
      data-store="${group.store.id}"
    >
      <span class="fulfil-dot" aria-hidden="true"></span>
      <span class="fulfil-main">
        <span class="fulfil-title">
          <svg class="ico" aria-hidden="true"><use href="#${icon}"></use></svg>
          ${title}
        </span>
        <span class="fulfil-sub">${sub}</span>
      </span>
      <span class="fulfil-price${free ? " is-free" : ""}">${price}</span>
    </button>
  `;

  return `
    <div class="cart-fulfil">
      <div class="cart-fulfil-head">
        <span class="cart-fulfil-label">Nhận hàng</span>
        <span class="cart-fulfil-partner">Phí giao do sàn quyết định</span>
      </div>
      <div class="cart-fulfil-options" role="radiogroup" aria-label="Cách nhận hàng">
        ${option(
          "delivery",
          "i-truck",
          "Giao tận nhà",
          deliverySub,
          deliveryFee === 0 ? "Miễn phí" : CartStore.money(deliveryFee),
          deliveryFee === 0
        )}
        ${option("pickup", "i-pin", "Nhận tại điểm lấy hàng", pickupSub, "0 đ", true)}
      </div>
      ${
        state.mode === "pickup"
          ? `<button type="button" class="fulfil-link" data-pickup-point="${group.store.id}">Đổi điểm lấy hàng</button>`
          : ""
      }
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
      ${fulfilmentHtml(group)}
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

  const shipping = groups.reduce(
    (sum, group) => sum + Delivery.summary(group.store, group.totals.subtotal).fee,
    0
  );
  const total = all.subtotal + shipping;
  const pickupCount = groups.filter((group) => Delivery.modeOf(group.store.id) === "pickup").length;

  const storeActions = groups
    .map((group) => {
      const mode = cartMode(group.store);
      const state = Delivery.summary(group.store, group.totals.subtotal);
      const modeText =
        state.mode === "pickup"
          ? `Nhận tại ${state.point.name} · 0 đ phí`
          : `Giao tận nhà · ${state.fee === 0 ? "miễn phí ship" : CartStore.money(state.fee)}`;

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
            <span class="cart-act-amount">${CartStore.money(group.totals.subtotal + state.fee)}</span>
          </div>
          <div class="cart-act-mode">${modeText} · hoá đơn điện tử</div>
          ${linkedNote}
          ${actionHtml}
        </div>
      `;
    })
    .join("");

  return `
    <div class="cart-sum-row cart-sum-main"><span>Tạm tính</span><b>${CartStore.money(all.subtotal)}</b></div>
    <div class="cart-sum-row"><span>Giá đồ thường</span><b>${CartStore.money(all.conventional)}</b></div>
    <div class="cart-sum-row"><span>Chênh lệch</span><b>${CartStore.signedMoney(all.delta)} (${CartStore.percent(all.delta, all.conventional)})</b></div>
    <div class="cart-sum-row"><span>Phí giao hàng</span><b>${shipping === 0 ? "0 đ" : CartStore.money(shipping)}</b></div>
    <div class="cart-sum-row cart-sum-total"><span>Tổng thanh toán</span><b>${CartStore.money(total)}</b></div>
    ${pickupCount ? `<div class="cart-sum-note">${pickupCount} gian hàng tự đến lấy · không mất phí ship</div>` : ""}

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

// Chốt một nhóm sàn TMĐT thành đơn, rồi sang trang Đơn của tôi.
// Sàn gửi hoá đơn điện tử nên đơn đã đối chiếu sẵn, vào thẳng câu hỏi.
// Gram chỉ vào Green Tracker sau khi trả lời câu hỏi phân loại.
function confirmStorePurchase(storeId) {
  const group = CartStore.grouped().find((g) => g.store.id === storeId);
  if (!group) return;

  const state = Delivery.summary(group.store, group.totals.subtotal);
  const fulfilment = {
    mode: state.mode,
    fee: state.fee,
    point:
      state.mode === "pickup" && state.point
        ? {
            id: state.point.id,
            name: state.point.name,
            network: state.point.network,
            address: state.point.address,
            walkKm: Math.round(state.walkKm * 10) / 10,
            savedCo2: state.savedCo2
          }
        : null
  };

  const order = OrdersStore.createFromCart(group, fulfilment);
  const grams = group.totals.grams;
  const questions = group.rows.length;
  const howReceive = fulfilment.point
    ? `nhận tại ${fulfilment.point.name}`
    : `giao tận nhà${fulfilment.fee ? " · phí " + CartStore.money(fulfilment.fee) : " · miễn phí ship"}`;

  CartStore.removeStore(storeId);
  renderCartPage();

  showCartToast(
    "Sàn đã gửi hoá đơn điện tử",
    `${order.code} · ${howReceive} · trả lời ${questions} câu để ghi nhận ${grams} g.`
  );

  window.setTimeout(() => {
    window.location.href = `orders.html#mo=${order.code}`;
  }, 900);
}

// Sự kiện trên danh sách giỏ
cartLedgerEl.addEventListener("click", (event) => {
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    CartStore.add(addBtn.dataset.add, 1);
    renderCartPage();
    return;
  }

  const modeBtn = event.target.closest("[data-mode]");
  if (modeBtn) {
    Delivery.setMode(modeBtn.dataset.store, modeBtn.dataset.mode);
    return;
  }

  const pointBtn = event.target.closest("[data-pickup-point]");
  if (pointBtn) {
    Delivery.open(pointBtn.dataset.pickupPoint);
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
  if (!buyBtn) return;
  confirmStorePurchase(buyBtn.dataset.buy);
});

window.addEventListener("cart:change", renderCartPage);
window.addEventListener("fulfilment:change", renderCartPage);
window.addEventListener("links:change", renderCartPage);
window.addEventListener("auth:change", renderCartPage);

renderCartPage();
