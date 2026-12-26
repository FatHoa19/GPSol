// TRANG CHI TIẾT SẢN PHẨM (product.html) — Bố cục tham khảo TMĐT Shopee + Kiểm chứng xanh GPSol

const WEEKLY_GOAL_GRAMS = 500;
const PLASTIC_WEEKLY_PER_PERSON_G = 744;
const GRAMS_PER_PLASTIC_BAG = 5.4;
const CO2E_G_PER_G_PLASTIC = 2;
const LIKED_KEY = "gpsol_liked_products_v1";

const pdpState = {
  product: null,
  selectedVariantIdx: 0,
  qty: 1,
  activeDetailTab: "verify",
  expandedCartStore: null
};

const claimFeedbackState = {};

function formatVND(num) {
  return Math.round(Number(num) || 0).toLocaleString("vi-VN") + " đ";
}

function formatSoldCount(count) {
  const n = Number(count) || 0;
  if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, "").replace(".", ",") + "k";
  }
  return String(n);
}

function formatPublishedDate(iso) {
  if (!iso) return "";
  const parts = String(iso).split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function showToast(title, message) {
  const stack = document.getElementById("toast-stack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<div class="toast-title">${title}</div><div>${message}</div>`;
  stack.appendChild(toast);
  setTimeout(() => toast.remove(), 3600);
}

function getLikedSet() {
  try {
    const raw = localStorage.getItem(LIKED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (e) {
    return new Set();
  }
}

function toggleLiked(productId) {
  const set = getLikedSet();
  let liked = false;
  if (set.has(productId)) {
    set.delete(productId);
  } else {
    set.add(productId);
    liked = true;
  }
  try {
    localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(set)));
  } catch (e) {}
  return liked;
}

// =========================================================================
// 1. GREEN TRACKER POPUP
// =========================================================================

function getTrackerState() {
  if (typeof PointsStore !== "undefined") {
    return PointsStore.summary();
  }
  return { grams: 0, count: 0, mode: "guest" };
}

function renderTracker() {
  const { grams, count, mode } = getTrackerState();
  const isLoading = mode === "loading";
  const pct = isLoading ? 0 : Math.min(100, Math.round((grams / WEEKLY_GOAL_GRAMS) * 100));

  const gramsEl = document.getElementById("tracker-grams");
  const countEl = document.getElementById("tracker-count");
  const pctEl = document.getElementById("tracker-percent");
  const barEl = document.getElementById("tracker-bar");
  if (gramsEl) gramsEl.textContent = isLoading ? "…" : `${grams}g`;
  if (countEl) countEl.textContent = isLoading ? "…" : count;
  if (pctEl) pctEl.textContent = isLoading ? "Đang đồng bộ…" : `${pct}% (${grams} / ${WEEKLY_GOAL_GRAMS}g)`;
  if (barEl) barEl.style.width = `${pct}%`;

  const ring = document.getElementById("tracker-ring");
  const ringValue = document.getElementById("tracker-ring-value");
  if (ring) ring.style.setProperty("--pct", pct);
  if (ringValue) ringValue.textContent = isLoading ? "…" : `${pct}%`;

  const noteEl = document.getElementById("tracker-note");
  if (noteEl) {
    if (mode === "account") noteEl.textContent = "Đồng bộ tài khoản";
    else if (mode === "loading") noteEl.textContent = "Đang tải…";
    else noteEl.textContent = "Lưu trên máy này";
  }

  const resetBtn = document.getElementById("btn-reset-tracker");
  const historyLink = document.getElementById("link-tracker-history");
  if (resetBtn) resetBtn.hidden = mode !== "guest";
  if (historyLink) historyLink.hidden = mode !== "account";

  const btnGrams = document.getElementById("tracker-btn-grams");
  const toggleBtn = document.getElementById("btn-toggle-tracker");
  if (btnGrams) btnGrams.textContent = isLoading ? "…" : `${grams}g`;
  if (toggleBtn) toggleBtn.classList.toggle("has-progress", !isLoading && grams > 0);
}

function isTrackerPopupOpen() {
  const popup = document.getElementById("tracker-popup");
  return !!(popup && popup.classList.contains("open"));
}

function openTrackerPopup() {
  const popup = document.getElementById("tracker-popup");
  const scrim = document.getElementById("tracker-popup-scrim");
  const toggleBtn = document.getElementById("btn-toggle-tracker");
  if (!popup) return;
  renderTracker();
  popup.classList.add("open");
  popup.setAttribute("aria-hidden", "false");
  if (scrim) {
    scrim.classList.add("open");
    scrim.setAttribute("aria-hidden", "false");
  }
  if (toggleBtn) {
    toggleBtn.classList.add("is-open");
    toggleBtn.setAttribute("aria-expanded", "true");
  }
}

function closeTrackerPopup(restoreFocus = false) {
  const popup = document.getElementById("tracker-popup");
  const scrim = document.getElementById("tracker-popup-scrim");
  const toggleBtn = document.getElementById("btn-toggle-tracker");
  if (!popup) return;
  popup.classList.remove("open");
  popup.setAttribute("aria-hidden", "true");
  if (scrim) {
    scrim.classList.remove("open");
    scrim.setAttribute("aria-hidden", "true");
  }
  if (toggleBtn) {
    toggleBtn.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggleBtn.focus();
  }
}

// =========================================================================
// 2. MINI CART DRAWER
// =========================================================================

function renderCartBadge() {
  const units = CartStore.count();
  const countEl = document.getElementById("cart-count");
  const openBtn = document.getElementById("btn-open-cart");
  if (countEl) {
    countEl.textContent = units;
    countEl.hidden = units === 0;
  }
  if (openBtn) {
    openBtn.classList.toggle("is-active", units > 0);
    openBtn.setAttribute("aria-label", `Giỏ hàng, ${units} sản phẩm`);
  }
}

function miniCartRowHtml(row) {
  const p = row.product;
  const variantLine = row.variantLabel ? `<div class="mini-variant">${row.variantLabel}</div>` : "";
  return `
    <div class="mini-row" data-id="${row.key}">
      <span class="mini-icon" aria-hidden="true">${p.icon}</span>
      <div>
        <div class="mini-name">${p.name}</div>
        ${variantLine}
        <div class="mini-note">${formatVND(row.unitPrice)} · ${row.unitGrams} g</div>
      </div>
      <div class="mini-right">
        <div class="qty-stepper">
          <button type="button" data-act="dec" aria-label="Giảm số lượng ${p.name}"${row.qty <= 1 ? " disabled" : ""}><svg class="ico" aria-hidden="true"><use href="#i-minus"></use></svg></button>
          <span class="qty-value">${row.qty}</span>
          <button type="button" data-act="inc" aria-label="Tăng số lượng ${p.name}"><svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg></button>
        </div>
        <button type="button" class="mini-remove" data-act="remove" aria-label="Xóa ${p.name}"><svg class="ico" aria-hidden="true"><use href="#i-trash"></use></svg></button>
      </div>
    </div>
  `;
}

function renderMiniCart() {
  const body = document.getElementById("cart-drawer-body");
  const foot = document.getElementById("cart-drawer-foot");
  const sub = document.getElementById("cart-drawer-sub");
  if (!body || !foot || !sub) return;

  const groups = CartStore.grouped();
  const totals = CartStore.totals();

  sub.textContent = groups.length
    ? `${totals.units} sản phẩm · ${groups.length} gian hàng`
    : "Chưa có sản phẩm";

  if (!groups.length) {
    body.innerHTML = `
      <div class="cart-drawer-empty">
        Giỏ hàng trống.
        <a class="btn btn-outline" href="index.html">Tiếp tục mua sắm</a>
      </div>
    `;
    foot.innerHTML = "";
    return;
  }

  if (!pdpState.expandedCartStore || !groups.some((g) => g.store.id === pdpState.expandedCartStore)) {
    pdpState.expandedCartStore = groups[0].store.id;
  }

  body.innerHTML = groups
    .map((group) => {
      const isOpen = group.store.id === pdpState.expandedCartStore;
      return `
        <div class="mini-store${isOpen ? " open" : ""}">
          <button type="button" class="mini-store-head" data-toggle="${group.store.id}" aria-expanded="${isOpen}">
            <span class="mini-store-icon" aria-hidden="true"><svg class="ico"><use href="#i-bag"></use></svg></span>
            <span class="mini-store-text">
              <span class="mini-store-name">${group.store.name}</span>
              <span class="mini-store-mode">Mở trên sàn</span>
            </span>
            <span class="mini-store-right">
              <span class="mini-store-amt">${formatVND(group.totals.subtotal)}</span>
              <span class="mini-store-units">${group.totals.units} sản phẩm</span>
            </span>
            <svg class="ico mini-store-chev" aria-hidden="true"><use href="#${isOpen ? "i-chev-up" : "i-chev-down"}"></use></svg>
          </button>
          ${isOpen ? group.rows.map(miniCartRowHtml).join("") : ""}
        </div>
      `;
    })
    .join("");

  foot.innerHTML = `
    <div class="mini-foot-row mini-foot-total"><span>Tạm tính</span><b>${formatVND(totals.subtotal)}</b></div>
    <div class="mini-foot-row"><span>Chênh lệch so với đồ thường</span><b>${CartStore.signedMoney(totals.delta)}</b></div>
    <div class="mini-foot-row"><span>Phí giao / điểm lấy hàng</span><b>Chọn trong giỏ hàng</b></div>
    <div class="mini-foot-grams"><span>Nhựa dự kiến giảm · ${totals.grams} g</span><em>Chưa ghi nhận</em></div>
    <a class="btn btn-primary btn-block" href="cart.html">Xem giỏ hàng</a>
  `;
}

function openCartDrawer() {
  closeTrackerPopup(false);
  const drawer = document.getElementById("cart-drawer");
  const scrim = document.getElementById("cart-scrim");
  const openBtn = document.getElementById("btn-open-cart");
  if (!drawer || !scrim) return;
  renderMiniCart();
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  scrim.classList.add("open");
  document.body.classList.add("cart-drawer-open");
  if (openBtn) openBtn.setAttribute("aria-expanded", "true");
}

function closeCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const scrim = document.getElementById("cart-scrim");
  const openBtn = document.getElementById("btn-open-cart");
  if (!drawer || !scrim) return;
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
  scrim.classList.remove("open");
  document.body.classList.remove("cart-drawer-open");
  if (openBtn) openBtn.setAttribute("aria-expanded", "false");
}

// =========================================================================
// 3. CHỨNG NHẬN & LỢI ÍCH MÔI TRƯỜNG (GIỐNG MODAL KIỂM CHỨNG XANH)
// =========================================================================

function getProductClaims(product) {
  if (typeof GreenClaims === "undefined" || !product) return [];
  return GreenClaims.getForProduct(product);
}

function claimStatusBadgeHtml(claim) {
  const isVerified = claim.status === "verified";
  const iconHtml = isVerified
    ? '<svg class="ico" aria-hidden="true"><use href="#i-check"></use></svg>'
    : '<span class="claim-status-letter" aria-hidden="true">D</span>';
  return `
    <span class="claim-status claim-status--${claim.status}">
      <span class="claim-status-dot">${iconHtml}</span>
      <span>${claim.statusLabel}</span>
    </span>
  `;
}

function renderGreenClaimsStrip(product) {
  const claims = getProductClaims(product);
  if (!claims.length) return "";

  const navHtml = claims.length > 1
    ? `<div class="claim-scroll-nav" aria-label="Cuộn danh sách chứng nhận">
        <button type="button" class="cat-scroll-btn claim-scroll-btn" data-act="claim-prev" aria-label="Xem chứng nhận trước" title="Cuộn trái">
          <svg class="ico" aria-hidden="true"><use href="#i-chev-down"></use></svg>
        </button>
        <button type="button" class="cat-scroll-btn claim-scroll-btn" data-act="claim-next" aria-label="Xem chứng nhận tiếp theo" title="Cuộn phải">
          <svg class="ico" aria-hidden="true"><use href="#i-chev-down"></use></svg>
        </button>
      </div>`
    : "";

  const cardsHtml = claims.map((c) => `
    <button
      type="button"
      class="claim-card"
      data-act="open-claim"
      data-product-id="${product.id}"
      data-claim-id="${c.id}"
      aria-label="Xem chi tiết ${c.typeLabel.toLowerCase()} ${c.title}"
    >
      <span class="claim-card-banner">${c.bannerSvg}</span>
      <span class="claim-card-body">
        <span class="claim-card-head">
          <span class="claim-card-heading">
            <span class="claim-card-title">${c.title}</span>
            ${claimStatusBadgeHtml(c)}
          </span>
          ${c.emblemHtml}
        </span>
        <span class="claim-card-summary">${c.summary}</span>
        <span class="claim-card-foot">
          <span class="claim-tag-pill" style="background:${c.themeObj.pillBg}; color:${c.themeObj.pillText};">
            <svg class="ico" aria-hidden="true"><use href="#i-check"></use></svg>
            <span>${c.tagLabel}</span>
          </span>
          <span class="claim-card-more">
            <span>Chi tiết</span>
            <svg class="ico" aria-hidden="true"><use href="#i-chev-right"></use></svg>
          </span>
        </span>
      </span>
    </button>
  `).join("");

  return `
    <div class="green-claims-section green-claims-section--modal">
      <div class="green-claims-head">
        <span class="green-claims-label">Chứng nhận quốc tế &amp; minh chứng (${claims.length})</span>
        ${navHtml}
      </div>
      <div class="claim-cards-track" role="list" aria-label="Danh sách chứng nhận và cam kết cho ${product.name}">
        ${cardsHtml}
      </div>
    </div>
  `;
}

function openClaimModal(product, claimId) {
  if (!product || typeof GreenClaims === "undefined") return;
  const claims = getProductClaims(product);
  const claim = claims.find((c) => c.id === claimId) || claims[0];
  if (!claim) return;

  const modalEl = document.getElementById("claim-detail-modal");
  const contentEl = document.getElementById("claim-modal-content");
  if (!modalEl || !contentEl) return;

  const feedbackKey = `${product.id}:${claim.id}`;
  const currentFeedback = claimFeedbackState[feedbackKey] || null;
  const isCert = claim.type === "certification";

  const criteriaHtml = (claim.scheme.criteria || []).map((item) => `<li>${item}</li>`).join("");
  const initiativesHtml = (claim.initiatives || []).map((item) => `<li>${item}</li>`).join("");

  const switcherHtml = claims.length > 1
    ? `
      <div class="claim-switcher">
        <div class="claim-switcher-label">Minh chứng khác của sản phẩm này</div>
        <div class="claim-switcher-pills">
          ${claims.map((item) => `
            <button
              type="button"
              class="claim-switch-pill${item.id === claim.id ? " is-active" : ""}"
              data-switch-claim="${item.id}"
            >
              <span class="claim-switch-dot claim-switch-dot--${item.status}" aria-hidden="true"></span>
              <span>${item.title}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `
    : "";

  contentEl.innerHTML = `
    <div class="claim-modal-banner">${claim.bannerSvg}</div>
    <div class="claim-modal-scroll">
      <div class="claim-modal-header">
        <div class="claim-modal-emblem">${claim.emblemHtml}</div>
        <div class="claim-modal-title-wrap">
          <div class="claim-modal-overline">${claim.typeLabel}</div>
          <h3 id="claim-modal-title" class="claim-modal-title">${claim.title}</h3>
          <div class="claim-modal-status-row">
            ${claimStatusBadgeHtml(claim)}
            <span class="claim-modal-code">${claim.refCode}</span>
          </div>
        </div>
      </div>

      <div class="claim-proof-bar">
        <div class="claim-proof-product">
          <span class="claim-proof-icon" aria-hidden="true">${product.icon}</span>
          <span class="claim-proof-name">${product.name}</span>
        </div>
        <div class="claim-proof-tag-row">
          <span class="claim-tag-pill claim-tag-pill--lg" style="background:${claim.themeObj.pillBg}; color:${claim.themeObj.pillText};">
            <svg class="ico" aria-hidden="true"><use href="#i-shield"></use></svg>
            <span>${claim.tagLabel}</span>
          </span>
        </div>
      </div>

      <section class="claim-section">
        <div class="claim-scheme-head">
          <div>
            <h4 class="claim-section-title">${isCert ? claim.scheme.name : `Tiêu chí "${claim.title}" có ý nghĩa gì?`}</h4>
            <div class="claim-scheme-org">${claim.scheme.org} · <span>${claim.scheme.standardCode}</span></div>
          </div>
        </div>
        <p class="claim-body-text">${claim.scheme.definition}</p>
        <ul class="claim-bullet-list claim-bullet-list--check">${criteriaHtml}</ul>
        <div class="claim-validity-row">
          <span>Hiệu lực / Chu kỳ rà soát:</span>
          <strong>${claim.scheme.validUntil}</strong>
        </div>
        ${typeof GreenClaims.renderOfficialLinksHtml === "function" ? GreenClaims.renderOfficialLinksHtml(claim) : ""}
      </section>

      <section class="claim-section claim-section--ugc">
        <h4 class="claim-section-title">Nội dung áp dụng cho sản phẩm này</h4>
        <p class="claim-statement">${claim.statement}</p>
        <div class="claim-subhead">Cách sản phẩm đáp ứng tiêu chí</div>
        <ul class="claim-bullet-list">${initiativesHtml}</ul>
        <div class="claim-issuer">
          <span class="claim-issuer-avatar" aria-hidden="true">${product.storeName.charAt(0).toUpperCase()}</span>
          <span>Cung cấp bởi <strong>${product.storeName}</strong></span>
        </div>
      </section>

      ${switcherHtml}

      <footer class="claim-modal-footer">
        <div class="claim-feedback-prompt">
          ${currentFeedback
            ? "Cảm ơn đánh giá của bạn! Phản hồi giúp GPSol nâng cao độ minh bạch."
            : "Thông tin minh chứng này có giúp bạn yên tâm chọn sản phẩm xanh hơn không?"}
        </div>
        <div class="claim-feedback-actions">
          <button type="button" class="claim-fb-btn${currentFeedback === "yes" ? " is-selected" : ""}" data-claim-feedback="yes" aria-pressed="${currentFeedback === "yes"}">
            <svg class="ico" aria-hidden="true"><use href="#i-thumb-up"></use></svg>
            <span>Có ích</span>
          </button>
          <button type="button" class="claim-fb-btn${currentFeedback === "no" ? " is-selected" : ""}" data-claim-feedback="no" aria-pressed="${currentFeedback === "no"}">
            <svg class="ico" aria-hidden="true"><use href="#i-thumb-down"></use></svg>
            <span>Cần rõ hơn</span>
          </button>
        </div>
        <div class="claim-powered">
          <svg class="ico" aria-hidden="true"><use href="#i-leaf"></use></svg>
          <span>GPSOL GREEN ID · MINH BẠCH THẺ XANH</span>
        </div>
      </footer>
    </div>
  `;

  contentEl.querySelectorAll("[data-switch-claim]").forEach((btn) => {
    btn.addEventListener("click", () => openClaimModal(product, btn.dataset.switchClaim));
  });
  contentEl.querySelectorAll("[data-claim-feedback]").forEach((btn) => {
    btn.addEventListener("click", () => {
      claimFeedbackState[feedbackKey] = btn.dataset.claimFeedback;
      openClaimModal(product, claim.id);
    });
  });

  modalEl.classList.add("open");
  const scrollEl = contentEl.querySelector(".claim-modal-scroll");
  if (scrollEl) scrollEl.scrollTop = 0;
}

function impactBubble(grams, imgSrc, caption, variant) {
  const size = Math.min(150, Math.max(40, Math.round(150 * Math.sqrt(grams / PLASTIC_WEEKLY_PER_PERSON_G))));
  return `
    <div class="impact-bubble-col">
      <div class="impact-bubble ${variant}" style="width:${size}px; height:${size}px;">
        <img class="impact-bubble-img" src="${imgSrc}" alt="">
      </div>
      <div class="impact-bubble-value">${grams} g</div>
      <div class="impact-bubble-caption">${caption}</div>
    </div>
  `;
}

function renderImpactPlastic(grams) {
  const pct = Math.round((grams / PLASTIC_WEEKLY_PER_PERSON_G) * 100);
  const bags = Math.max(1, Math.round(grams / GRAMS_PER_PLASTIC_BAG));
  return `
    <section class="impact-section">
      <h4>Lượng nhựa bạn giảm được</h4>
      <div class="impact-bubbles">
        ${impactBubble(grams, "assets/impact-bottle.png", "Giảm được khi mua lựa chọn này", "saved")}
        ${impactBubble(PLASTIC_WEEKLY_PER_PERSON_G, "assets/impact-bottles-pile.png", "Một người Việt thải ra trong 1 tuần", "weekly")}
      </div>
      <p class="impact-text">
        Bằng khoảng <strong>${pct}%</strong> lượng nhựa một người thải ra trong 1 tuần,
        tương đương khoảng <strong>${bags} túi nilon</strong> dùng một lần.
      </p>
    </section>
  `;
}

function renderImpactCarbon(grams, co2Obj) {
  if (co2Obj && co2Obj.green != null && co2Obj.conventional != null) {
    const max = Math.max(co2Obj.green, co2Obj.conventional);
    const cut = Math.round((1 - co2Obj.green / co2Obj.conventional) * 100);
    return `
      <section class="impact-section">
        <h4>Khí thải để sản xuất (g CO₂e)</h4>
        <div class="impact-bar-row">
          Sản phẩm này: <strong>${co2Obj.green} g</strong>
          <div class="impact-bar-track"><div class="impact-bar green" style="width:${(co2Obj.green / max) * 100}%"></div></div>
        </div>
        <div class="impact-bar-row">
          Sản phẩm truyền thống: <strong>${co2Obj.conventional} g</strong>
          <div class="impact-bar-track"><div class="impact-bar conventional" style="width:${(co2Obj.conventional / max) * 100}%"></div></div>
        </div>
        <p class="impact-text">${cut >= 0 ? `Thấp hơn khoảng <strong>${cut}%</strong>.` : `Cao hơn khoảng <strong>${-cut}%</strong>.`}</p>
      </section>
    `;
  }
  const co2 = Math.round(grams * CO2E_G_PER_G_PLASTIC);
  return `
    <section class="impact-section">
      <h4>Khí thải nhà kính tránh được (ước tính)</h4>
      <div class="impact-stat">≈ ${co2} g CO₂e</div>
      <p class="impact-text">
        Là lượng khí thải từ việc sản xuất ${grams} g nhựa mà bạn không cần dùng đến.
      </p>
    </section>
  `;
}

function getRelatedProducts(product) {
  const group = getCategoryGroup(product);
  const primary = getPrimaryCategory(product);
  const samePrimary = SAMPLE_DATA.products.filter(
    (p) => p.id !== product.id && getPrimaryCategory(p) === primary
  );
  const sameGroup = SAMPLE_DATA.products.filter(
    (p) => p.id !== product.id && getCategoryGroup(p) === group && getPrimaryCategory(p) !== primary
  );
  return [...samePrimary, ...sameGroup].slice(0, 5);
}

// =========================================================================
// 4. RENDER TRANG CHI TIẾT SẢN PHẨM (KIỂU SHOPEE)
// =========================================================================

function getCurrentVariant() {
  const variants = getProductVariants(pdpState.product);
  return variants[pdpState.selectedVariantIdx] || variants[0];
}

function getLeafRatingImage(rating) {
  const clamped = Math.max(0, Math.min(5, Math.round(rating * 10) / 10));
  const slug = clamped.toFixed(1).replace(".", "-");
  return `assets/Leaf-ratings/${slug}.png`;
}

function renderStarsHtml(rating) {
  if (typeof rating !== "number") {
    return `<span class="pdp-rating-empty">Chưa có đánh giá</span>`;
  }
  const score = rating.toFixed(1);
  return `
    <span class="pdp-rating-score">${score}</span>
    <img src="${getLeafRatingImage(rating)}" alt="Đánh giá ${score} trên 5 lá" class="pdp-rating-leaves" />
  `;
}

function renderGalleryStageHtml(product, variant) {
  const grams = typeof variant.plasticSavedGrams === "number" ? variant.plasticSavedGrams : product.plasticSavedGrams;
  return `
    <div class="pdp-stage-main">
      <span class="pdp-stage-demo-tag">Ảnh minh họa demo</span>
      <span class="pdp-stage-icon" aria-hidden="true">${product.icon}</span>
      <span class="media-grams pdp-stage-grams">−${grams}g nhựa</span>
    </div>
  `;
}

function renderBreadcrumb(product) {
  const nav = document.getElementById("pdp-breadcrumb");
  if (!nav) return;
  const sectionId = getCategorySection(product);
  const groupId = getCategoryGroup(product);
  const sectionLabel = CATEGORY_GROUP_LABELS[sectionId] || "";
  const groupLabel = CATEGORY_GROUP_LABELS[groupId] || "";

  nav.innerHTML = `
    <a href="index.html">Trang chủ</a>
    ${sectionLabel ? `<span aria-hidden="true">›</span><a href="index.html?cat=${encodeURIComponent(sectionId)}">${sectionLabel}</a>` : ""}
    ${groupLabel ? `<span aria-hidden="true">›</span><a href="index.html?cat=${encodeURIComponent(groupId)}">${groupLabel}</a>` : ""}
    <span aria-hidden="true">›</span>
    <span class="pdp-crumb-current">${product.name}</span>
  `;
}

function renderProductPage() {
  const root = document.getElementById("pdp-root");
  const product = pdpState.product;

  if (!product) {
    root.innerHTML = `
      <section class="pdp-not-found">
        <h2>Không tìm thấy sản phẩm</h2>
        <p>Sản phẩm bạn tìm không còn trong danh mục hoặc đường dẫn chưa chính xác.</p>
        <a href="index.html" class="btn btn-primary">Quay về trang chủ</a>
      </section>
    `;
    return;
  }

  document.title = `${product.name} · GPSol`;
  renderBreadcrumb(product);

  const variants = getProductVariants(product);
  const variant = getCurrentVariant();
  const store = CartStore.storeById(product.storeId) || {};
  const delivery = store.delivery || { fee: 22000, freeFrom: 250000, eta: "Giao 1–2 ngày" };

  const unitPrice = variant.price;
  const unitConv = typeof variant.conventionalPrice === "number" ? variant.conventionalPrice : product.conventionalPrice;
  const unitGrams = typeof variant.plasticSavedGrams === "number" ? variant.plasticSavedGrams : product.plasticSavedGrams;
  const diff = unitPrice - unitConv;
  const compareText = diff <= 0
    ? "Bằng giá đồ thường"
    : `+${formatVND(diff)} so với đồ thường (~${formatVND(unitConv)})`;

  const liked = getLikedSet().has(product.id);
  const claims = getProductClaims(product);
  const claimsCount = claims.length || product.filters.length;
  const shortStore = product.storeName.replace(/\s*Demo$/i, "");

  const related = getRelatedProducts(product);

  root.innerHTML = `
    <!-- PHẦN 1: KHỐI MUA HÀNG CHÍNH (KIỂU SHOPEE 2 CỘT) -->
    <section class="pdp-hero" data-category="${getPrimaryCategory(product)}">
      <div class="pdp-gallery">
        <div class="pdp-stage" id="pdp-stage" data-category="${getPrimaryCategory(product)}">
          ${renderGalleryStageHtml(product, variant)}
        </div>

        <div class="pdp-social-row">
          <button type="button" class="pdp-social-btn" id="pdp-btn-share">
            <svg class="ico" aria-hidden="true"><use href="#i-share"></use></svg>
            <span>Chia sẻ</span>
          </button>
          <span class="pdp-social-divider" aria-hidden="true"></span>
          <button type="button" class="pdp-social-btn${liked ? " is-liked" : ""}" id="pdp-btn-like" aria-pressed="${liked}">
            <svg class="ico" aria-hidden="true"><use href="#i-heart"></use></svg>
            <span>${liked ? "Đã thích" : "Yêu thích"}</span>
          </button>
        </div>
      </div>

      <div class="pdp-info">
        <div class="pdp-title-wrap">
          <div class="pdp-store-badges">
            <span class="pdp-store-pill">${shortStore}</span>
          </div>
          <h1 class="pdp-title">${product.name}</h1>
        </div>

        <div class="pdp-meta-bar">
          <div class="pdp-meta-item pdp-meta-rating">${renderStarsHtml(product.rating)}</div>
          <span class="pdp-meta-sep" aria-hidden="true"></span>
          <div class="pdp-meta-item"><strong>${formatSoldCount(product.soldCount)}</strong> <span>Đã bán</span></div>
          ${product.publishedDate ? `
            <span class="pdp-meta-sep" aria-hidden="true"></span>
            <div class="pdp-meta-item"><span>Ngày đăng:</span> <strong>${formatPublishedDate(product.publishedDate)}</strong></div>
          ` : ""}
        </div>

        <div class="pdp-price-panel">
          <div class="pdp-price-main-row">
            <span class="pdp-price-current" id="pdp-price-current">${formatVND(unitPrice)}</span>
            ${variant.priceRange ? `<span class="pdp-price-range">Khoảng giá thị trường: ${variant.priceRange}</span>` : ""}
          </div>
          <div class="pdp-price-sub-row">
            <span class="pdp-price-compare">${compareText}</span>
            <span class="pdp-price-grams">🌿 Giảm ${unitGrams}g nhựa / sản phẩm</span>
          </div>
          ${variant.note ? `<div class="pdp-variant-note">Lưu ý phân loại: ${variant.note}</div>` : ""}
        </div>

        <div class="pdp-spec-rows">
          <div class="pdp-spec-row">
            <div class="pdp-spec-label">Chứng nhận</div>
            <div class="pdp-spec-val">
              <div class="pdp-cert-pills" id="pdp-hero-certs">
                ${claims.map((c) => `<button type="button" class="pdp-cert-tag" data-open-claim="${c.id}"><svg class="ico" aria-hidden="true"><use href="#i-shield"></use></svg>${c.title}</button>`).join("")}
              </div>
              <a href="#section-verify" class="pdp-jump-link">Xem hồ sơ kiểm chứng xanh ↓</a>
            </div>
          </div>

          <div class="pdp-spec-row">
            <div class="pdp-spec-label">Vận chuyển</div>
            <div class="pdp-spec-val pdp-ship-val">
              <div class="pdp-ship-line">
                <svg class="ico" aria-hidden="true"><use href="#i-truck"></use></svg>
                <span><strong>${delivery.eta}</strong> · Phí ship ${formatVND(delivery.fee)} (Miễn phí từ ${formatVND(delivery.freeFrom)})</span>
              </div>
              <div class="pdp-ship-line pdp-ship-sub">
                <svg class="ico" aria-hidden="true"><use href="#i-pin"></use></svg>
                <span>Hoặc tự nhận tại điểm lấy hàng GPSol · <strong>Phí 0 đ</strong> &amp; giảm phát thải giao hàng</span>
              </div>
            </div>
          </div>

          <div class="pdp-spec-row">
            <div class="pdp-spec-label">${product.variantTitle || "Phân loại"}</div>
            <div class="pdp-spec-val">
              <div class="pdp-variants" id="pdp-variants" role="radiogroup" aria-label="${product.variantTitle || "Chọn phân loại sản phẩm"}">
                ${variants.map((v, idx) => `
                  <button
                    type="button"
                    class="pdp-variant-btn${idx === pdpState.selectedVariantIdx ? " is-selected" : ""}"
                    role="radio"
                    aria-checked="${idx === pdpState.selectedVariantIdx}"
                    data-variant-idx="${idx}"
                  >
                    <span class="pdp-variant-name">${v.label}</span>
                    <span class="pdp-variant-price">${formatVND(v.price)}</span>
                  </button>
                `).join("")}
              </div>
            </div>
          </div>

          <div class="pdp-spec-row">
            <div class="pdp-spec-label">Số lượng</div>
            <div class="pdp-spec-val pdp-qty-row">
              <div class="qty-stepper pdp-qty-stepper">
                <button type="button" id="pdp-qty-dec" aria-label="Giảm số lượng"${pdpState.qty <= 1 ? " disabled" : ""}>
                  <svg class="ico" aria-hidden="true"><use href="#i-minus"></use></svg>
                </button>
                <span class="qty-value" id="pdp-qty-val">${pdpState.qty}</span>
                <button type="button" id="pdp-qty-inc" aria-label="Tăng số lượng">
                  <svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg>
                </button>
              </div>
              <span class="pdp-stock-note">Còn hàng · Tạm tính <strong>${formatVND(unitPrice * pdpState.qty)}</strong></span>
            </div>
          </div>
        </div>

        <div class="pdp-cta-row">
          <button type="button" class="btn pdp-btn-cart" id="pdp-btn-add-cart">
            <svg class="ico" aria-hidden="true"><use href="#i-cart"></use></svg>
            <span>Thêm vào giỏ hàng</span>
          </button>
          <button type="button" class="btn btn-primary pdp-btn-buy" id="pdp-btn-buy-now">
            <span>Mua ngay · ${formatVND(unitPrice * pdpState.qty)}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- PHẦN 2: TOÀN BỘ THÔNG TIN KIỂM CHỨNG XANH & LỢI ÍCH MÔI TRƯỜNG (CHUYỂN TAB TẠI CHỖ) -->
    <section class="pdp-details-wrap" id="pdp-details-wrap">
      <div class="pdp-section-nav" id="pdp-detail-tabs" role="tablist" aria-label="Mục thông tin sản phẩm">
        <button
          type="button"
          class="pdp-section-pill${pdpState.activeDetailTab === "verify" ? " is-active" : ""}"
          role="tab"
          aria-selected="${pdpState.activeDetailTab === "verify"}"
          aria-controls="section-verify"
          data-detail-tab="verify"
        >
          <svg class="ico" aria-hidden="true"><use href="#i-shield"></use></svg>
          <span>Kiểm chứng xanh</span>
        </button>
        <button
          type="button"
          class="pdp-section-pill${pdpState.activeDetailTab === "impact" ? " is-active" : ""}"
          role="tab"
          aria-selected="${pdpState.activeDetailTab === "impact"}"
          aria-controls="section-impact"
          data-detail-tab="impact"
        >
          <svg class="ico" aria-hidden="true"><use href="#i-leaf"></use></svg>
          <span>Lợi ích môi trường</span>
        </button>
      </div>

      <!-- 2A. KIỂM CHỨNG XANH & THẺ CĂN CƯỚC XANH -->
      <article class="pdp-detail-card" id="section-verify" role="tabpanel"${pdpState.activeDetailTab !== "verify" ? " hidden" : ""}>
        <div class="pdp-detail-head">
          <h2>Kiểm chứng xanh &amp; Thông tin sản phẩm</h2>
          <span class="pdp-detail-badge">Thẻ căn cước xanh · ${claimsCount} minh chứng</span>
        </div>

        <div class="green-id-box pdp-green-id-box" id="pdp-green-id">
          <div class="verify-summary-top">
            <div class="green-id-title">
              Thẻ căn cước xanh · ${claimsCount} minh chứng · Giảm ${unitGrams}g nhựa (${variant.label})
            </div>
          </div>
          <div class="badge-row" style="margin: 8px 0 12px;">
            ${product.filters.map((f) => `<span class="eco-badge">${FILTER_LABELS[f] || f}</span>`).join("")}
          </div>
          <p class="eco-reason">${product.ecoReason}</p>
          ${product.note ? `<p class="pdp-extra-note"><strong>Ghi chú sản phẩm:</strong> ${product.note}</p>` : ""}

          ${renderGreenClaimsStrip(product)}
        </div>
      </article>

      <!-- 2B. LỢI ÍCH MÔI TRƯỜNG -->
      <article class="pdp-detail-card" id="section-impact" role="tabpanel"${pdpState.activeDetailTab !== "impact" ? " hidden" : ""}>
        <div class="pdp-detail-head">
          <h2>Lợi ích môi trường</h2>
          <span class="pdp-detail-badge">Định lượng: ${variant.label} · −${unitGrams}g nhựa</span>
        </div>
        <div class="pdp-impact-grid">
          ${renderImpactPlastic(unitGrams)}
          ${renderImpactCarbon(unitGrams, product.co2)}
        </div>
        <p class="impact-foot">
          Số liệu ước tính phục vụ minh họa. Lượng nhựa một người thải ra mỗi tuần quy đổi từ khoảng 38,7 kg/người/năm
          (Việt Nam, 2023); hệ số khí thải lấy mức giữa trong khoảng 1,5–3,6 kg CO₂e cho mỗi kg nhựa.
        </p>
      </article>
    </section>

    <!-- PHẦN 3: SẢN PHẨM TƯƠNG TỰ -->
    ${related.length ? `
      <section class="pdp-related">
        <div class="pdp-related-head">
          <h2>Sản phẩm xanh tương tự</h2>
          <a href="index.html?cat=${encodeURIComponent(getCategoryGroup(product))}" class="link-btn">Xem tất cả →</a>
        </div>
        <div class="product-grid pdp-related-grid">
          ${related.map((p) => {
            const rShortStore = p.storeName.replace(/\s*Demo$/i, "");
            const rAllGreenLabels = p.filters.map((f) => FILTER_LABELS[f] || f);
            const rShortTags = typeof getProductShortTags === "function" ? getProductShortTags(p) : [];
            const esc = typeof escapeCardHtml === "function" ? escapeCardHtml : (s) => String(s || "");
            const rCheapest = typeof getCheapestVariant === "function" ? getCheapestVariant(p) : null;
            const rDisplayPrice = rCheapest ? rCheapest.price : p.price;
            const rRating = typeof p.rating === "number"
              ? `<span class="card-rating" aria-label="Đánh giá ${p.rating.toFixed(1)} trên 5 lá"><img src="assets/Leaf-ratings/leaf.png" alt="" class="card-leaf-icon" aria-hidden="true" />${p.rating.toFixed(1)}</span>`
              : "";
            return `
              <a href="product.html?id=${encodeURIComponent(p.id)}" class="product-card product-card--link" data-category="${getPrimaryCategory(p)}">
                <div class="card-media">
                  <span class="product-icon" aria-hidden="true">${p.icon}</span>
                  <span class="media-grams">−${p.plasticSavedGrams}g nhựa</span>
                </div>
                <div class="card-body-clean">
                  <div class="card-store-row">
                    <span class="card-store-line">${rShortStore}</span>
                    <span class="card-sold">Đã bán ${formatSoldCount(p.soldCount)}</span>
                  </div>
                  <h3 class="product-name">${p.name}</h3>
                  <div class="card-tags-stack">
                    <div class="badge-row badge-row--clean" title="${esc(rAllGreenLabels.join(" · "))}">
                      ${p.filters.map((f) => `<span class="eco-badge" data-tag-item>${esc(FILTER_LABELS[f] || f)}</span>`).join("")}
                      <span class="eco-badge eco-badge--more" data-tag-more hidden></span>
                    </div>
                    ${rShortTags.length ? `
                      <div class="short-tags-row" title="${esc(rShortTags.join(" · "))}">
                        ${rShortTags.map((tag) => `<span class="short-tag" data-short-tag>${esc(tag)}</span>`).join("")}
                      </div>
                    ` : ""}
                  </div>
                  ${rRating ? `<div class="card-meta-sub">${rRating}</div>` : ""}
                  <div class="price-row">
                    <span class="price-main">${formatVND(rDisplayPrice)}</span>
                  </div>
                </div>
              </a>
            `;
          }).join("")}
        </div>
      </section>
    ` : ""}
  `;

  if (typeof fitSingleLineTagRows === "function") {
    const relatedGrid = document.querySelector(".pdp-related-grid");
    if (relatedGrid) {
      fitSingleLineTagRows(relatedGrid);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => fitSingleLineTagRows(relatedGrid));
      }
      if (!window.__pdpTagFitResizeBound) {
        window.__pdpTagFitResizeBound = true;
        window.addEventListener("resize", () => {
          fitSingleLineTagRows(document.querySelector(".pdp-related-grid"));
        });
      }
    }
  }

  bindProductEvents();
}

function switchDetailTab(tabKey) {
  pdpState.activeDetailTab = tabKey;
  document.querySelectorAll("#pdp-detail-tabs [data-detail-tab]").forEach((btn) => {
    const active = btn.dataset.detailTab === tabKey;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  const verifyPanel = document.getElementById("section-verify");
  const impactPanel = document.getElementById("section-impact");
  if (verifyPanel) verifyPanel.hidden = tabKey !== "verify";
  if (impactPanel) impactPanel.hidden = tabKey !== "impact";
}

function bindProductEvents() {
  const product = pdpState.product;
  if (!product) return;

  // Chuyển tab tại chỗ giữa Kiểm chứng xanh & Lợi ích môi trường (không cuộn trang)
  document.querySelectorAll("#pdp-detail-tabs [data-detail-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      switchDetailTab(btn.dataset.detailTab);
    });
  });

  // Liên kết "Xem hồ sơ kiểm chứng xanh" ở khối đầu trang -> mở đúng tab Kiểm chứng xanh
  const jumpVerifyLink = document.querySelector(".pdp-jump-link");
  if (jumpVerifyLink) {
    jumpVerifyLink.addEventListener("click", () => {
      switchDetailTab("verify");
    });
  }

  // Chọn kích cỡ / phiên bản
  document.querySelectorAll("#pdp-variants .pdp-variant-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      pdpState.selectedVariantIdx = Number(btn.dataset.variantIdx) || 0;
      renderProductPage();
    });
  });

  // Số lượng
  const decBtn = document.getElementById("pdp-qty-dec");
  const incBtn = document.getElementById("pdp-qty-inc");
  if (decBtn) {
    decBtn.addEventListener("click", () => {
      if (pdpState.qty > 1) {
        pdpState.qty -= 1;
        renderProductPage();
      }
    });
  }
  if (incBtn) {
    incBtn.addEventListener("click", () => {
      pdpState.qty += 1;
      renderProductPage();
    });
  }

  // Thêm vào giỏ hàng
  const addBtn = document.getElementById("pdp-btn-add-cart");
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const v = getCurrentVariant();
      CartStore.add(product.id, pdpState.qty, v.label);
      pdpState.expandedCartStore = product.storeId;
      showToast(
        "Đã thêm vào giỏ hàng",
        `${product.name} (${v.label}) × ${pdpState.qty} · ${formatVND(v.price * pdpState.qty)}`
      );
    });
  }

  // Mua ngay -> thêm vào giỏ và sang trang giỏ hàng
  const buyBtn = document.getElementById("pdp-btn-buy-now");
  if (buyBtn) {
    buyBtn.addEventListener("click", () => {
      const v = getCurrentVariant();
      CartStore.add(product.id, pdpState.qty, v.label);
      window.location.href = "cart.html";
    });
  }

  // Chia sẻ & Yêu thích
  const shareBtn = document.getElementById("pdp-btn-share");
  if (shareBtn) {
    shareBtn.addEventListener("click", () => {
      const url = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      showToast("Đã sao chép liên kết", `Chia sẻ "${product.name}" tới bạn bè sống xanh!`);
    });
  }

  const likeBtn = document.getElementById("pdp-btn-like");
  if (likeBtn) {
    likeBtn.addEventListener("click", () => {
      const isNowLiked = toggleLiked(product.id);
      showToast(
        isNowLiked ? "Đã lưu vào yêu thích" : "Đã bỏ khỏi yêu thích",
        product.name
      );
      renderProductPage();
    });
  }

  // Bấm vào tag chứng nhận ở khối hero -> mở luôn chi tiết chứng nhận
  const heroCerts = document.getElementById("pdp-hero-certs");
  if (heroCerts) {
    heroCerts.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-open-claim]");
      if (btn) openClaimModal(product, btn.dataset.openClaim);
    });
  }

  // Tương tác dải thẻ chứng nhận
  const greenIdBox = document.getElementById("pdp-green-id");
  if (greenIdBox) {
    greenIdBox.addEventListener("click", (event) => {
      const actionEl = event.target.closest("[data-act]");
      if (!actionEl) return;
      const act = actionEl.dataset.act;
      if (act === "open-claim") {
        openClaimModal(product, actionEl.dataset.claimId);
      } else if (act === "claim-prev" || act === "claim-next") {
        const track = greenIdBox.querySelector(".claim-cards-track");
        if (track) track.scrollBy({ left: act === "claim-prev" ? -240 : 240, behavior: "smooth" });
      }
    });
  }
}

// =========================================================================
// 5. KHỞI TẠO TRANG
// =========================================================================

(function initProductPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const product = (id && CartStore.productById(id)) || (SAMPLE_DATA.products[0] || null);
  pdpState.product = product;

  if (product) {
    const variants = getProductVariants(product);
    const defaultIdx = variants.findIndex((v) => v.isDefault);
    pdpState.selectedVariantIdx = defaultIdx >= 0 ? defaultIdx : 0;
  }

  // Thanh tìm kiếm trên header -> chuyển về trang chủ với từ khóa
  const searchForm = document.getElementById("pdp-search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = (document.getElementById("pdp-search-input")?.value || "").trim();
      window.location.href = q ? `index.html?q=${encodeURIComponent(q)}` : "index.html";
    });
  }

  // Green Tracker popup controls
  const toggleTrackerBtn = document.getElementById("btn-toggle-tracker");
  if (toggleTrackerBtn) {
    toggleTrackerBtn.addEventListener("click", () => {
      if (isTrackerPopupOpen()) closeTrackerPopup(false);
      else openTrackerPopup();
    });
  }
  const closeTrackerBtn = document.getElementById("btn-close-tracker");
  if (closeTrackerBtn) closeTrackerBtn.addEventListener("click", () => closeTrackerPopup(true));
  const trackerScrim = document.getElementById("tracker-popup-scrim");
  if (trackerScrim) trackerScrim.addEventListener("click", () => closeTrackerPopup(false));

  const resetTrackerBtn = document.getElementById("btn-reset-tracker");
  if (resetTrackerBtn) {
    resetTrackerBtn.addEventListener("click", () => {
      if (typeof PointsStore !== "undefined") PointsStore.resetGuest();
      renderTracker();
      showToast("Đã đặt lại Green Tracker", "Bộ đếm điểm khách trên máy đã về 0g.");
    });
  }

  const notifyBtn = document.getElementById("btn-notify");
  if (notifyBtn) {
    notifyBtn.addEventListener("click", () => {
      showToast(
        "Nhắc nhở sống xanh từ GPSol",
        "Đừng quên chọn sản phẩm có túi refill hoặc bao bì tự hủy để giảm rác thải nhựa nhé!"
      );
    });
  }

  // Cart drawer controls
  const openCartBtn = document.getElementById("btn-open-cart");
  const closeCartBtn = document.getElementById("btn-close-cart");
  const cartScrim = document.getElementById("cart-scrim");
  const drawerBody = document.getElementById("cart-drawer-body");
  if (openCartBtn) openCartBtn.addEventListener("click", openCartDrawer);
  if (closeCartBtn) closeCartBtn.addEventListener("click", closeCartDrawer);
  if (cartScrim) cartScrim.addEventListener("click", closeCartDrawer);
  if (drawerBody) {
    drawerBody.addEventListener("click", (event) => {
      const toggle = event.target.closest("[data-toggle]");
      if (toggle) {
        const sid = toggle.dataset.toggle;
        pdpState.expandedCartStore = pdpState.expandedCartStore === sid ? null : sid;
        renderMiniCart();
        return;
      }
      const actionEl = event.target.closest("[data-act]");
      const row = event.target.closest(".mini-row");
      if (!actionEl || !row) return;
      const key = row.dataset.id;
      const act = actionEl.dataset.act;
      if (act === "inc") CartStore.setQty(key, CartStore.qtyOf(key) + 1);
      if (act === "dec") CartStore.setQty(key, CartStore.qtyOf(key) - 1);
      if (act === "remove") CartStore.remove(key);
    });
  }

  // Modal chi tiết chứng nhận
  const closeClaimBtn = document.getElementById("btn-close-claim");
  const claimModal = document.getElementById("claim-detail-modal");
  if (closeClaimBtn && claimModal) {
    closeClaimBtn.addEventListener("click", () => claimModal.classList.remove("open"));
    claimModal.addEventListener("click", (e) => {
      if (e.target.id === "claim-detail-modal") claimModal.classList.remove("open");
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (document.getElementById("cart-drawer")?.classList.contains("open")) {
      closeCartDrawer();
      return;
    }
    if (isTrackerPopupOpen()) {
      closeTrackerPopup(true);
      return;
    }
    const openModals = document.querySelectorAll(".modal-backdrop.open");
    if (openModals.length) openModals[openModals.length - 1].classList.remove("open");
  });

  window.addEventListener("points:change", renderTracker);
  window.addEventListener("auth:change", renderTracker);
  window.addEventListener("cart:change", () => {
    renderCartBadge();
    renderMiniCart();
  });

  renderTracker();
  renderCartBadge();
  renderMiniCart();
  renderProductPage();
})();
