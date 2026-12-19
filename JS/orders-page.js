
// TRANG ĐƠN CỦA TÔI (orders.html)
// Danh sách đơn + panel: hoá đơn điện tử → câu hỏi → kết quả
// Nạp sau: app-data.js, cart-store.js, order-data.js

const TRACKER_KEY = "greenhub_tracker_v1";

const ordersMetaEl = document.getElementById("orders-meta");
const pendingCountEl = document.getElementById("pending-count");
const doneCountEl = document.getElementById("done-count");
const pendingListEl = document.getElementById("pending-list");
const doneListEl = document.getElementById("done-list");
const cartCountEl = document.getElementById("cart-count");

const backdropEl = document.getElementById("ord-backdrop");
const sheetTitleEl = document.getElementById("ord-sheet-title");
const sheetSubEl = document.getElementById("ord-sheet-sub");
const stepsEl = document.getElementById("ord-steps");
const bodyEl = document.getElementById("ord-body");
const footEl = document.getElementById("ord-foot");

let activeCode = null;
let step = 1;
let qIndex = 0;

function trackerGrams() {
  if (typeof PointsStore !== "undefined") {
    return PointsStore.summary().grams || 0;
  }
  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    if (!raw) return 0;
    return Number(JSON.parse(raw).grams) || 0;
  } catch (e) {
    return 0;
  }
}

function showOrdersToast(title, message) {
  const stack = document.getElementById("toast-stack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<div class="toast-title">${title}</div><div>${message}</div>`;
  stack.appendChild(toast);
  setTimeout(() => toast.remove(), 3600);
}

function renderCartBadge() {
  if (!cartCountEl) return;
  const units = CartStore.count();
  cartCountEl.textContent = units;
  cartCountEl.hidden = units === 0;
}

// ---------------------------------------------------------
// Danh sách đơn
// ---------------------------------------------------------
// Cách nhận hàng của đơn: giao tận nhà (có phí) hoặc điểm lấy hàng (0 đ)
function orderFulfilHtml(order) {
  const fulfil = order.fulfilment;
  if (!fulfil) return "";

  if (fulfil.mode === "pickup" && fulfil.point) {
    const point = fulfil.point;
    const walk = Number(point.walkKm);
    const distance = walk
      ? ` · cách ${walk.toLocaleString("vi-VN", { minimumFractionDigits: 1 })} km`
      : "";
    return `
      <div class="ord-fulfil">
        <svg class="ico" aria-hidden="true"><use href="#i-pin"></use></svg>
        <span>Nhận tại ${point.name} · ${point.address}${distance}</span>
      </div>`;
  }

  return `
    <div class="ord-fulfil">
      <svg class="ico" aria-hidden="true"><use href="#i-truck"></use></svg>
      <span>Giao tận nhà · ${fulfil.fee ? "phí " + CartStore.money(fulfil.fee) : "miễn phí ship"}</span>
    </div>`;
}

function orderCardHtml(order) {
  const summary = orderSummary(order);
  const chip = `<span class="ord-status-chip ready">Chờ trả lời</span>`;
  const label = `Trả lời ${answerLines(order).length} câu`;

  const lines = order.lines
    .map((line) => {
      const product = CartStore.productById(line.id);
      if (!product) return "";
      return `
        <div class="ord-line">
          <span class="ord-line-icon" aria-hidden="true">${product.icon}</span>
          <div>
            <div class="ord-line-name">${product.name}</div>
            <div class="ord-line-meta">${CartStore.money(product.price)} · SL ${line.qty}</div>
          </div>
          <span class="ord-line-grams">${product.plasticSavedGrams * line.qty} g</span>
        </div>`;
    })
    .join("");

  const linkHtml = order.link
    ? `<span class="ord-link-chip" title="Tài khoản sàn đã liên kết">${order.link.externalName}</span>`
    : "";

  return `
    <article class="ord-card">
      <div class="ord-card-head">
        <span class="ord-code">${order.code}</span>
        ${chip}
        <span class="ord-store">${order.storeName}</span>
        ${linkHtml}
        <span class="ord-time">${order.createdAt}</span>
      </div>
      ${orderFulfilHtml(order)}
      <div class="ord-lines">${lines}</div>
      <div class="ord-card-foot">
        <span class="ord-card-sum">
          ${summary.units} sản phẩm · <b>${CartStore.money(summary.price)}</b> · ${summary.grams} g chờ ghi nhận
        </span>
        <button type="button" class="btn btn-primary" data-open="${order.code}">${label}</button>
      </div>
    </article>
  `;
}

function doneRowHtml(order) {
  return `
    <div class="ord-done-row">
      <div>
        <div class="ord-code">${order.code}</div>
        <div class="ord-done-label">${order.storeName} · ${order.completedAt}</div>
      </div>
      <div class="ord-done-score">${order.correct}/${order.total} câu đúng</div>
      <div class="ord-done-grams">+${order.grams} g</div>
      <div class="ord-done-check" aria-hidden="true">✓</div>
    </div>
  `;
}

function renderList() {
  const pending = OrdersStore.pending();
  const done = OrdersStore.done();

  renderCartBadge();

  ordersMetaEl.textContent = `${pending.length} đơn đang chờ · ${done.length} đơn đã hoàn tất`;
  pendingCountEl.textContent = `${pending.length} đơn`;
  doneCountEl.textContent = `${done.length} đơn`;

  pendingListEl.innerHTML = pending.length
    ? pending.map(orderCardHtml).join("")
    : `<div class="ord-empty">Không có đơn nào đang chờ. Đơn tạo từ giỏ hàng sẽ xuất hiện ở đây.</div>`;

  doneListEl.innerHTML = done.length
    ? done.map(doneRowHtml).join("")
    : `<div class="ord-empty">Chưa có đơn nào hoàn tất.</div>`;
}

// ---------------------------------------------------------
// Panel 3 bước
// ---------------------------------------------------------
function answerLines(order) {
  return order.lines.filter((line) => {
    const product = CartStore.productById(line.id);
    return product && materialOf(product);
  });
}

function openPanel(code) {
  const order = OrdersStore.find(code);
  if (!order) return;
  activeCode = code;
  step = 2;
  qIndex = 0;
  renderPanel();
  backdropEl.classList.add("open");
}

function closePanel() {
  backdropEl.classList.remove("open");
  activeCode = null;
  renderList();
}

function renderSteps() {
  const labels = ["Hoá đơn ĐT", "Câu hỏi", "Kết quả"];

  stepsEl.innerHTML = labels
    .map((label, index) => {
      const number = index + 1;
      const done = number < step;
      const state = done ? "done" : number === step ? "current" : "";
      const dot = done ? "✓" : number;
      return `
        <div class="ord-step ${state}">
          <span class="ord-step-dot">${dot}</span>
          <span class="ord-step-name">${label}</span>
        </div>
        ${number < labels.length ? '<span class="ord-step-bar"></span>' : ""}
      `;
    })
    .join("");
}

function renderPanel() {
  const order = OrdersStore.find(activeCode);
  if (!order) return;

  sheetTitleEl.textContent = `Đơn ${order.code}`;
  sheetSubEl.textContent = `${order.storeName} · ${order.createdAt} · hoá đơn điện tử`;
  renderSteps();

  if (step === 2) renderStepQuestion(order);
  if (step === 3) renderStepResult(order);
}

function renderStepQuestion(order) {
  const lines = answerLines(order);
  const line = lines[qIndex];
  if (!line) return;

  const product = CartStore.productById(line.id);
  const material = materialOf(product);
  const answer = (order.answers || {})[line.id] || null;
  const answered = Boolean(answer);
  const isCorrect = answer === material.correct;
  const isLast = qIndex === lines.length - 1;

  bodyEl.innerHTML = `
    <div class="ord-q-progress">
      <span>Câu ${qIndex + 1}/${lines.length}</span>
      <span>${product.plasticSavedGrams * line.qty} g cho sản phẩm này</span>
    </div>

    <div class="ord-q-product">
      <span class="ord-q-icon" aria-hidden="true">${product.icon}</span>
      <div>
        <div class="ord-q-name">${product.name}</div>
        <div class="ord-q-meta">SL ${line.qty} · ${material.label}</div>
      </div>
    </div>

    <div class="ord-q-text">${material.question}</div>

    <div class="ord-options">
      ${material.routes
        .map((route) => {
          let cls = "";
          let mark = "";
          let tag = "";
          if (answered) {
            if (route.id === material.correct) {
              cls = "is-correct";
              mark = "✓";
              tag = "Đáp án đúng";
            } else if (route.id === answer) {
              cls = "is-wrong";
              mark = "✕";
              tag = "Bạn chọn";
            } else {
              cls = "is-muted";
            }
          }
          return `
            <button type="button" class="ord-option ${cls}" data-option="${route.id}" ${answered ? "disabled" : ""}>
              <span class="ord-option-mark">${mark}</span>
              <span>${route.label}</span>
              <span class="ord-option-tag">${tag}</span>
            </button>`;
        })
        .join("")}
    </div>

    ${
      answered
        ? `<div class="ord-feedback ${isCorrect ? "ok" : "bad"}">
             <div class="ord-feedback-title">${isCorrect ? "✓ Chính xác · tính 100% gram" : "✕ Chưa đúng · chỉ tính 30% gram"}</div>
             <div class="ord-feedback-body">${material.evidence}</div>
           </div>`
        : ""
    }
  `;

  bodyEl.querySelectorAll("[data-option]").forEach((button) => {
    button.addEventListener("click", () => {
      OrdersStore.saveAnswer(order.code, line.id, button.dataset.option);
      renderPanel();
    });
  });

  footEl.innerHTML = `
    <span class="ord-foot-hint">${answered ? "Đúng 100% · sai 30% số gram" : "Chọn một cách xử lý"}</span>
    <button type="button" class="btn btn-primary" id="ord-btn-next" ${answered ? "" : "disabled"}>
      ${isLast ? "Xem kết quả" : "Câu tiếp theo"}
    </button>
  `;

  document.getElementById("ord-btn-next").addEventListener("click", () => {
    if (isLast) {
      step = 3;
    } else {
      qIndex += 1;
    }
    renderPanel();
  });
}

function renderStepResult(order) {
  const result = scoreOrder(order);
  const before = trackerGrams();
  const after = before + result.grams;
  const pct = Math.min(100, Math.round((after / WEEKLY_GOAL_GRAMS) * 100));

  bodyEl.innerHTML = `
    <div class="ord-result-hero">
      <div class="ord-result-score">${result.correctCount}<small>/${result.total} câu đúng</small></div>
      <div class="ord-result-grams"><b>+${result.grams} g</b> sẽ ghi vào Green Tracker</div>
    </div>

    <div class="ord-result-bar">
      <div class="ord-result-bar-labels">
        <span>Trước: ${before} g</span>
        <span>Sau: ${after} / ${WEEKLY_GOAL_GRAMS} g · ${pct}%</span>
      </div>
      <div class="ord-result-track"><div class="ord-result-fill" style="width:${pct}%"></div></div>
    </div>

    <div class="ord-result-table">
      <div class="ord-result-row head">
        <span>Sản phẩm</span>
        <span>Bạn chọn</span>
        <span>Đáp án đúng</span>
        <span style="text-align:right">Được tính</span>
      </div>
      ${result.rows
        .map(
          (row) => `
        <div class="ord-result-row">
          <div>
            <div class="ord-result-name">${row.product.name}</div>
            <div class="ord-result-material">${row.material.label}</div>
          </div>
          <div class="ord-result-choice">${row.route ? row.route.label : "—"}</div>
          <div class="ord-result-choice">${row.correctRoute ? row.correctRoute.label : "—"}</div>
          <div class="ord-result-verdict ${row.isCorrect ? "ok" : "bad"}">
            <span aria-hidden="true">${row.isCorrect ? "✓" : "✕"}</span>${row.counted} g
          </div>
        </div>`
        )
        .join("")}
    </div>
  `;

  footEl.innerHTML = `
    <span class="ord-foot-hint">${result.correctCount}/${result.total} câu đúng · ${result.grams} g</span>
    <button type="button" class="btn btn-primary" id="ord-btn-finish">Ghi vào tracker</button>
  `;

  document.getElementById("ord-btn-finish").addEventListener("click", () => {
    const finished = OrdersStore.complete(order.code);
    if (finished) {
      showOrdersToast(
        "Đã ghi nhận đơn",
        `${order.code} · +${finished.grams} g vào Green Tracker.`
      );
    }
    closePanel();
  });
}

// ---------------------------------------------------------
// Sự kiện
// ---------------------------------------------------------
pendingListEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-open]");
  if (button) openPanel(button.dataset.open);
});

document.getElementById("ord-btn-close").addEventListener("click", closePanel);

backdropEl.addEventListener("click", (event) => {
  if (event.target === backdropEl) closePanel();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && backdropEl.classList.contains("open")) closePanel();
});

document.getElementById("btn-reset-orders").addEventListener("click", () => {
  OrdersStore.reset();
  renderList();
  showOrdersToast("Đã đặt lại dữ liệu mẫu", "Danh sách đơn trở về trạng thái ban đầu của bản demo.");
});

renderList();

// Từ giỏ hàng chuyển sang dạng orders.html#mo=<mã đơn>: mở thẳng đơn đó
const autoOpenCode = (window.location.hash.match(/mo=([A-Za-z0-9-]+)/) || [])[1] || "";
if (autoOpenCode) {
  window.setTimeout(() => openPanel(autoOpenCode), 50);
}
