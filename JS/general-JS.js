
// 1. DỮ LIỆU SẢN PHẨM & GIAN HÀNG
// Nằm trong JS/app-data.js để cart.html dùng chung một nguồn dữ liệu
// (nạp trước file này: <script src="JS/app-data.js">)




// 2. QUẢN LÝ TRẠNG THÁI & GREEN TRACKER (dùng PointsStore)

const WEEKLY_GOAL_GRAMS = 500;

const state = {
  selectedStore: "all",
  selectedFilter: "all",
  selectedCategoryGroup: "all",
  selectedSubCategories: new Set(),
  searchQuery: ""
};

function getTrackerState() {
  if (typeof PointsStore !== "undefined") {
    return PointsStore.summary();
  }
  return { grams: 0, count: 0, mode: "guest" };
}

function formatVND(num) {
  return num.toLocaleString("vi-VN") + " đ";
}

function showToast(title, message) {
  const stack = document.getElementById("toast-stack");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<div class="toast-title">${title}</div><div>${message}</div>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3600);
}

 
// 3. RENDER GIAO DIỆN
 
function renderTracker() {
  const { grams, count, mode } = getTrackerState();
  const isLoading = mode === "loading";
  const pct = isLoading ? 0 : Math.min(100, Math.round((grams / WEEKLY_GOAL_GRAMS) * 100));

  document.getElementById("tracker-grams").textContent = isLoading ? "…" : `${grams}g`;
  document.getElementById("tracker-count").textContent = isLoading ? "…" : count;
  document.getElementById("tracker-percent").textContent = isLoading
    ? "Đang đồng bộ…"
    : `${pct}% (${grams} / ${WEEKLY_GOAL_GRAMS}g)`;
  document.getElementById("tracker-bar").style.width = `${pct}%`;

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
}

function updateActiveStoreTab() {
  document.querySelectorAll("#store-tabs .store-tab").forEach((btn) => {
    const active = btn.dataset.storeId === state.selectedStore;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  const store = SAMPLE_DATA.stores.find((s) => s.id === state.selectedStore);
  const caption = document.getElementById("store-caption");
  if (caption && store) {
    caption.innerHTML = `<b>${store.name}</b> · ${store.meta}`;
  }
}

function renderStoreTabs() {
  const container = document.getElementById("store-tabs");
  if (container.children.length === 0) {
    const listedProducts = SAMPLE_DATA.products.filter((p) => TrustScore.isListed(p));
    SAMPLE_DATA.stores.forEach((store) => {
      const count = store.id === "all"
        ? listedProducts.length
        : listedProducts.filter((p) => p.storeId === store.id).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "store-tab";
      btn.dataset.storeId = store.id;
      btn.title = `${store.meta} · Nhấp để lọc, nháy đúp để xem lượt ghé hôm nay`;
      btn.innerHTML = `
        <span class="store-tab-name">${store.name}</span>
        <span class="store-count">${count}</span>
      `;

      btn.addEventListener("click", () => {
        state.selectedStore = store.id;
        if (store.id !== "all") recordStoreVisitOnce(store.id);
        updateActiveStoreTab();
        renderProducts();
      });

      btn.addEventListener("dblclick", () => {
        openStoreStatsModal(store.id);
      });

      container.appendChild(btn);
    });
  }
  updateActiveStoreTab();
}

function getAvailableSubCategories(groupId) {
  const listedProducts = SAMPLE_DATA.products.filter((p) => {
    if (!TrustScore.isListed(p)) return false;
    return groupId === "all" || getCategoryGroup(p) === groupId;
  });

  const counts = new Map();
  listedProducts.forEach((p) => {
    getSubCategories(p).forEach((tag) => {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    });
  });

  const knownOrder = Object.keys(SUBCATEGORY_LABELS);
  return Array.from(counts.entries())
    .sort(([a], [b]) => {
      const ia = knownOrder.indexOf(a);
      const ib = knownOrder.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b, "vi");
    })
    .map(([id, count]) => ({
      id,
      label: SUBCATEGORY_LABELS[id] || id,
      count
    }));
}

function renderCategoryGroupPills() {
  const container = document.getElementById("category-group-pills");
  if (!container) return;

  const listedProducts = SAMPLE_DATA.products.filter((p) => TrustScore.isListed(p));
  container.innerHTML = "";

  CATEGORY_GROUPS.forEach((group) => {
    const count = group.id === "all"
      ? listedProducts.length
      : listedProducts.filter((p) => getCategoryGroup(p) === group.id).length;
    const isActive = state.selectedCategoryGroup === group.id;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill cat-group-pill${isActive ? " active" : ""}`;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(isActive));
    btn.dataset.group = group.id;
    btn.innerHTML = `
      <span>${group.label}</span>
      <span class="pill-count">${count}</span>
    `;

    btn.addEventListener("click", () => {
      if (state.selectedCategoryGroup === group.id) return;
      state.selectedCategoryGroup = group.id;

      // Bỏ những tag con không còn thuộc nhóm vừa chọn
      const validSubIds = new Set(getAvailableSubCategories(group.id).map((s) => s.id));
      state.selectedSubCategories.forEach((tag) => {
        if (!validSubIds.has(tag)) state.selectedSubCategories.delete(tag);
      });

      renderCategoryGroupPills();
      renderSubCategoryPills(true);
      renderProducts();
    });

    container.appendChild(btn);
  });
}

function updateSubCategoryScrollNav() {
  const container = document.getElementById("subcategory-pills");
  const nav = document.getElementById("subcategory-scroll-nav");
  const prevBtn = document.getElementById("btn-sub-prev");
  const nextBtn = document.getElementById("btn-sub-next");
  if (!container || !nav || !prevBtn || !nextBtn) return;

  const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
  const canScroll = maxScroll > 4;
  nav.hidden = !canScroll;
  if (!canScroll) return;

  prevBtn.disabled = container.scrollLeft <= 2;
  nextBtn.disabled = container.scrollLeft >= maxScroll - 2;
}

function renderSubCategoryPills(resetScroll = false) {
  const container = document.getElementById("subcategory-pills");
  if (!container) return;

  const prevScrollLeft = resetScroll ? 0 : container.scrollLeft;
  const items = getAvailableSubCategories(state.selectedCategoryGroup);
  const noteEl = document.getElementById("subcategory-note");
  const clearBtn = document.getElementById("btn-clear-subcategories");
  const countEl = document.getElementById("subcategory-selected-count");

  if (noteEl) {
    const groupName = CATEGORY_GROUP_LABELS[state.selectedCategoryGroup] || "Tất cả khu vực";
    noteEl.textContent = state.selectedCategoryGroup === "all"
      ? "Chọn nhiều mục"
      : `Chọn nhiều mục · Nhóm ${groupName}`;
  }

  if (clearBtn && countEl) {
    const selectedCount = state.selectedSubCategories.size;
    countEl.textContent = selectedCount;
    clearBtn.hidden = selectedCount === 0;
  }

  container.innerHTML = "";
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)].filter((row) => row.length > 0);

  rows.forEach((rowItems) => {
    const rowEl = document.createElement("div");
    rowEl.className = "cat-sub-row";

    rowItems.forEach((item) => {
      const isActive = state.selectedSubCategories.has(item.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill pill-check${isActive ? " active" : ""}`;
      btn.setAttribute("aria-pressed", String(isActive));
      btn.dataset.subcategory = item.id;
      btn.innerHTML = `
        <span class="pill-check-box" aria-hidden="true">
          <svg class="ico"><use href="#i-check"></use></svg>
        </span>
        <span>${item.label}</span>
        <span class="pill-count">${item.count}</span>
      `;

      btn.addEventListener("click", () => {
        if (state.selectedSubCategories.has(item.id)) {
          state.selectedSubCategories.delete(item.id);
        } else {
          state.selectedSubCategories.add(item.id);
        }
        renderSubCategoryPills(false);
        renderProducts();
      });

      rowEl.appendChild(btn);
    });

    container.appendChild(rowEl);
  });

  container.scrollLeft = prevScrollLeft;
  requestAnimationFrame(updateSubCategoryScrollNav);
}

function resetAllFilters() {
  state.searchQuery = "";
  state.selectedFilter = "all";
  state.selectedStore = "all";
  state.selectedCategoryGroup = "all";
  state.selectedSubCategories.clear();

  const searchInput = document.getElementById("search-input");
  if (searchInput) searchInput.value = "";

  document.querySelectorAll("#filter-pills .pill").forEach((el) => {
    el.classList.toggle("active", el.dataset.filter === "all");
  });

  renderCategoryGroupPills();
  renderSubCategoryPills(true);
  renderStoreTabs();
  renderProducts();
}

// Sản phẩm cùng loại sản phẩm chính (category[1], chỉ lấy từ catalog thật), trừ chính nó
function getSimilarProducts(product) {
  const primaryCat = getPrimaryCategory(product);
  return SAMPLE_DATA.products.filter(
    (p) => getPrimaryCategory(p) === primaryCat && p.id !== product.id && TrustScore.isListed(p)
  );
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  return SAMPLE_DATA.products.filter((p) => {
    if (!TrustScore.isListed(p)) return false;
    const matchStore = state.selectedStore === "all" || p.storeId === state.selectedStore;
    const matchFilter = state.selectedFilter === "all" || p.filters.includes(state.selectedFilter);
    const matchCategoryGroup =
      state.selectedCategoryGroup === "all" || getCategoryGroup(p) === state.selectedCategoryGroup;
    const subCats = getSubCategories(p);
    const matchSubCategories =
      state.selectedSubCategories.size === 0 ||
      subCats.some((tag) => state.selectedSubCategories.has(tag));
    const groupLabel = (CATEGORY_GROUP_LABELS[getCategoryGroup(p)] || "").toLowerCase();
    const matchQuery = !q ||
      p.name.toLowerCase().includes(q) ||
      p.ecoReason.toLowerCase().includes(q) ||
      groupLabel.includes(q) ||
      subCats.some((tag) => (SUBCATEGORY_LABELS[tag] || tag).toLowerCase().includes(q)) ||
      p.filters.some((f) => (FILTER_LABELS[f] || f).toLowerCase().includes(q));
    return matchStore && matchFilter && matchCategoryGroup && matchSubCategories && matchQuery;
  });
}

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

function renderGreenClaimsStrip(product, variant = "card") {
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
      aria-label="Xem chi tiết ${c.typeLabel.toLowerCase()} ${c.title} cho thẻ ${c.tagLabel}"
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
    <div class="green-claims-section green-claims-section--${variant}">
      <div class="green-claims-head">
        <span class="green-claims-label">Chứng nhận &amp; minh chứng (${claims.length})</span>
        ${navHtml}
      </div>
      <div class="claim-cards-track" role="list" aria-label="Danh sách chứng nhận và cam kết cho ${product.name}">
        ${cardsHtml}
      </div>
    </div>
  `;
}

function renderProducts() {
  const grid = document.getElementById("product-grid");
  const items = getFilteredProducts();
  const activeStore = SAMPLE_DATA.stores.find((s) => s.id === state.selectedStore);

  document.getElementById("catalog-heading").textContent =
    state.selectedStore === "all" ? "Tất cả sản phẩm đã kiểm định" : `Gian hàng: ${activeStore.name}`;
  document.getElementById("result-count").textContent = `${items.length} sản phẩm`;

  grid.innerHTML = "";
  if (items.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <p>Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại. Hãy thử bỏ bớt tiêu chí hoặc đặt lại bộ lọc.</p>
        <button type="button" class="btn btn-outline empty-reset-btn">Đặt lại tất cả bộ lọc</button>
      </div>
    `;
    const resetBtn = grid.querySelector(".empty-reset-btn");
    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    return;
  }

  items.forEach((p) => {
    const diff = p.price - p.conventionalPrice;
    const compareText = diff <= 0
      ? "Bằng giá đồ thường"
      : `+${formatVND(diff)} so với đồ thường`;
    const qtyInCart = CartStore.qtyOf(p.id);

    const card = document.createElement("article");
    card.className = qtyInCart > 0 ? "product-card in-cart" : "product-card";
    card.dataset.productId = p.id;
    card.dataset.category = getPrimaryCategory(p);
    card.innerHTML = `
      <div class="card-media">
        <span class="product-icon" aria-hidden="true">${p.icon}</span>
        <span class="media-grams">−${p.plasticSavedGrams} g nhựa</span>
      </div>
      <div class="card-meta">
        <span class="store-chip">${p.storeName}</span>
        <span class="trust-row">${TrustScore.chipHtml(p)}</span>
      </div>
      <h3 class="product-name">${p.name}</h3>
      <div class="eco-tags-wrap">
        <div class="badge-row">
          ${p.filters.map((f) => `<span class="eco-badge">${FILTER_LABELS[f] || f}</span>`).join("")}
        </div>
        <button type="button" class="btn btn-soft btn-impact">
          <svg class="ico" aria-hidden="true"><use href="#i-leaf"></use></svg>
          <span>Lợi ích môi trường</span>
        </button>
      </div>
      <div class="price-row">
        <span class="price-main">${formatVND(p.price)}</span>
        <span class="price-compare">${compareText}</span>
      </div>
      ${qtyInCart > 0
        ? `<div class="card-incart">
        <span class="incart-label"><svg class="ico" aria-hidden="true"><use href="#i-check"></use></svg>Trong giỏ</span>
        <div class="qty-stepper">
          <button type="button" data-act="dec" aria-label="Giảm số lượng ${p.name}"${qtyInCart <= 1 ? " disabled" : ""}><svg class="ico" aria-hidden="true"><use href="#i-minus"></use></svg></button>
          <span class="qty-value">${qtyInCart}</span>
          <button type="button" data-act="inc" aria-label="Tăng số lượng ${p.name}"><svg class="ico" aria-hidden="true"><use href="#i-plus"></use></svg></button>
        </div>
      </div>`
        : `<div class="card-actions">
        <button type="button" class="btn btn-primary" data-act="add">
          <svg class="ico" aria-hidden="true"><use href="#i-cart"></use></svg>
          Thêm vào giỏ
        </button>
        <button type="button" class="btn btn-outline" data-act="compare">So sánh giá</button>
      </div>`}
      <details class="green-id-box">
        <summary>
          <span>Thẻ căn cước xanh · ${getProductClaims(p).length || p.filters.length} minh chứng</span>
          <svg class="ico" aria-hidden="true"><use href="#i-chev-down"></use></svg>
        </summary>
        <div class="green-id-body">
          <p class="eco-reason">${p.ecoReason}</p>
          ${renderGreenClaimsStrip(p, "card")}
        </div>
      </details>
    `;

    card.querySelector(".btn-impact").addEventListener("click", () => openImpactModal(p));
    grid.appendChild(card);
  });
}

function recordGreenChoice(product) {
  if (typeof PointsStore !== "undefined") {
    PointsStore.add({
      grams: product.plasticSavedGrams,
      choices: 1,
      source: "choice",
      storeId: product.storeId
    });
  }
  renderTracker();

  if (dailyStoreStats.statsByStore[product.storeId]) {
    dailyStoreStats.statsByStore[product.storeId].gramsSaved += product.plasticSavedGrams;
    saveDailyStoreStats();
  }

  const linked =
    typeof LinkStore !== "undefined" && LinkStore.getByStore(product.storeId);
  const linkHint = linked
    ? ` (qua tài khoản ${linked.externalName} trên ${product.storeName})`
    : "";

  showToast(
    "Đã ghi nhận Green Tracker!",
    `+${product.plasticSavedGrams}g nhựa được giảm từ "${product.name}"${linkHint}.`
  );
}

 
// 4. MODAL SO SÁNH GIÁ GIỮA CÁC SẢN PHẨM CÙNG LOẠI
 
function openCompareModal(product) {
  document.getElementById("modal-product-title").textContent = `${product.icon} ${product.name}`;
  document.getElementById("modal-product-sub").textContent =
    `Giá đồ thường tham chiếu: ${formatVND(product.conventionalPrice)}`;
  document.getElementById("modal-green-id").innerHTML = `
    <div class="green-id-title">Chứng nhận &amp; Tác động: Giảm ${product.plasticSavedGrams}g nhựa</div>
    <p class="eco-reason">${product.ecoReason}</p>
    ${renderGreenClaimsStrip(product, "modal")}
  `;

  const items = [product, ...getSimilarProducts(product)].sort((a, b) => a.price - b.price);
  const minPrice = items[0].price;
  const offerList = document.getElementById("modal-offer-list");
  offerList.innerHTML = "";

  items.forEach((item) => {
    const isBest = item.price === minPrice;
    const row = document.createElement("div");
    row.className = `offer-item ${isBest ? "offer-best" : ""}`;
    const actionButton = '<button type="button" class="btn btn-primary btn-offer-action">Đến nơi bán</button>';
    const viewingText = item.id === product.id ? " (đang xem)" : "";

    row.innerHTML = `
      <div>
        <div style="font-weight:700; font-size:14.5px;">
          ${item.storeName} ${TrustScore.chipHtml(item, true)} ${isBest ? '<span class="eco-badge">Giá tốt nhất</span>' : ""}
        </div>
        <div style="font-size:12.5px; color:var(--muted);">${item.name}${viewingText} · ${item.note}</div>
      </div>
      <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
        <strong style="color:var(--primary-dark);">${formatVND(item.price)}</strong>
        <button type="button" class="btn btn-soft btn-impact-row">Lợi ích môi trường</button>
        ${actionButton}
      </div>
    `;

    row.querySelector(".btn-impact-row").addEventListener("click", () => openImpactModal(item));

    const actionBtn = row.querySelector(".btn-offer-action");
    if (actionBtn) {
      actionBtn.addEventListener("click", () => {
        recordGreenChoice(item);
        showToast(
          "Chuyển hướng sang sàn TMĐT (Demo)",
          `Đang mở trang "${item.name}" tại ${item.storeName} với giá ${formatVND(item.price)}.`
        );
      });
    }

    offerList.appendChild(row);
  });

  document.getElementById("compare-modal").classList.add("open");
}

 
// 4b. POPUP "LỢI ÍCH MÔI TRƯỜNG" (đồ họa so sánh tác động)
 
// Các hằng số dưới đây là số liệu ước tính phục vụ demo, nên kiểm tra lại nguồn trước khi công bố.
const PLASTIC_WEEKLY_PER_PERSON_G = 744; // ≈ 38,7 kg nhựa/người/năm (Việt Nam, 2023) chia 52 tuần
const GRAMS_PER_PLASTIC_BAG = 5.4;       // ≈ 41,3 kg nhựa ≈ 7.600 túi nilon (World Bank)
const CO2E_G_PER_G_PLASTIC = 2;          // nhựa phổ biến ≈ 1,5–3,6 kg CO2e/kg; lấy mức giữa là 2

// Hình tròn có diện tích tỉ lệ với số gram nhựa
function impactBubble(grams, icon, caption, variant) {
  const size = Math.min(150, Math.max(40, Math.round(150 * Math.sqrt(grams / PLASTIC_WEEKLY_PER_PERSON_G))));
  return `
    <div class="impact-bubble-col">
      <div class="impact-bubble ${variant}" style="width:${size}px; height:${size}px;">
        <span style="font-size:${Math.round(size * 0.45)}px;">${icon}</span>
      </div>
      <div class="impact-bubble-value">${grams} g</div>
      <div class="impact-bubble-caption">${caption}</div>
    </div>
  `;
}

function renderImpactPlastic(p) {
  const pct = Math.round((p.plasticSavedGrams / PLASTIC_WEEKLY_PER_PERSON_G) * 100);
  const bags = Math.max(1, Math.round(p.plasticSavedGrams / GRAMS_PER_PLASTIC_BAG));
  return `
    <section class="impact-section">
      <h4>Lượng nhựa bạn giảm được</h4>
      <div class="impact-bubbles">
        ${impactBubble(p.plasticSavedGrams, "♻️", "Giảm được khi mua sản phẩm này", "saved")}
        ${impactBubble(PLASTIC_WEEKLY_PER_PERSON_G, "🗑️", "Một người Việt thải ra trong 1 tuần", "weekly")}
      </div>
      <p class="impact-text">
        Bằng khoảng <strong>${pct}%</strong> lượng nhựa một người thải ra trong 1 tuần,
        tương đương khoảng <strong>${bags} túi nilon</strong> dùng một lần.
      </p>
    </section>
  `;
}

function renderImpactCarbon(p) {
  // Nếu sản phẩm có số liệu thật (p.co2 = { green, conventional } tính bằng g CO2e) thì vẽ biểu đồ so sánh
  if (p.co2 && p.co2.green != null && p.co2.conventional != null) {
    const max = Math.max(p.co2.green, p.co2.conventional);
    const cut = Math.round((1 - p.co2.green / p.co2.conventional) * 100);
    return `
      <section class="impact-section">
        <h4>Khí thải để sản xuất (g CO₂e)</h4>
        <div class="impact-bar-row">
          Sản phẩm này: <strong>${p.co2.green} g</strong>
          <div class="impact-bar-track"><div class="impact-bar green" style="width:${(p.co2.green / max) * 100}%"></div></div>
        </div>
        <div class="impact-bar-row">
          Sản phẩm truyền thống: <strong>${p.co2.conventional} g</strong>
          <div class="impact-bar-track"><div class="impact-bar conventional" style="width:${(p.co2.conventional / max) * 100}%"></div></div>
        </div>
        <p class="impact-text">${cut >= 0 ? `Thấp hơn khoảng <strong>${cut}%</strong>.` : `Cao hơn khoảng <strong>${-cut}%</strong>.`}</p>
      </section>
    `;
  }

  // Chưa có số liệu riêng: ước tính khí thải của việc sản xuất lượng nhựa không phải dùng
  const co2 = Math.round(p.plasticSavedGrams * CO2E_G_PER_G_PLASTIC);
  return `
    <section class="impact-section">
      <h4>Khí thải nhà kính tránh được (ước tính)</h4>
      <div class="impact-stat">≈ ${co2} g CO₂e</div>
      <p class="impact-text">
        Là lượng khí thải từ việc sản xuất ${p.plasticSavedGrams} g nhựa mà bạn không cần dùng đến.
      </p>
    </section>
  `;
}

function openImpactModal(p) {
  document.getElementById("impact-product-sub").textContent = `${p.icon} ${p.name}`;
  document.getElementById("impact-body").innerHTML = `
    ${renderImpactPlastic(p)}
    ${renderImpactCarbon(p)}
    <p class="impact-foot">
      Số liệu ước tính phục vụ minh họa. Lượng nhựa một người thải ra mỗi tuần quy đổi từ khoảng 38,7 kg/người/năm
      (Việt Nam, 2023); hệ số khí thải lấy mức giữa trong khoảng 1,5–3,6 kg CO₂e cho mỗi kg nhựa.
    </p>
  `;
  document.getElementById("impact-modal").classList.add("open");
}

 
// 4c. THỐNG KÊ LƯỢT GHÉ GIAN HÀNG THEO NGÀY (AUTO 1 LẦN/NGÀY hoặc DBLCLICK)
 
const STORE_STATS_KEY = "gpsol_store_stats_v1";
const sessionVisitedStores = new Set();

function getTodayKey() {
  return new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD theo giờ máy
}

function createInitialDailyStats(today, prevFollowed) {
  const partnerStores = SAMPLE_DATA.stores.filter((s) => s.id !== "all");
  const followedStores = Array.isArray(prevFollowed)
    ? prevFollowed
    : partnerStores.map((s) => s.id); // Mặc định theo dõi tất cả đối tác

  const statsByStore = {};
  partnerStores.forEach((s, idx) => {
    statsByStore[s.id] = {
      visits: 160 + idx * 55, // 160 là số liệu giả lập đầu ngày cho demo
      gramsSaved: 9500 + idx * 3200
    };
  });

  return {
    date: today,
    lastAutoPopupDate: "",
    followedStores,
    statsByStore
  };
}

function loadDailyStoreStats() {
  const today = getTodayKey();
  const partnerStores = SAMPLE_DATA.stores.filter((s) => s.id !== "all");
  const validIds = new Set(partnerStores.map((s) => s.id));

  try {
    const raw = localStorage.getItem(STORE_STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.date === today && parsed.statsByStore) {
        const statsByStore = {};
        partnerStores.forEach((s, idx) => {
          statsByStore[s.id] = parsed.statsByStore[s.id] || {
            visits: 160 + idx * 55,
            gramsSaved: 9500 + idx * 3200
          };
        });
        const prevFollowed = Array.isArray(parsed.followedStores)
          ? parsed.followedStores.filter((id) => validIds.has(id))
          : [];
        const followedStores = [...prevFollowed];
        partnerStores.forEach((s) => {
          if (!parsed.statsByStore[s.id] && !followedStores.includes(s.id)) {
            followedStores.push(s.id);
          }
        });
        return {
          ...parsed,
          followedStores,
          statsByStore
        };
      }
      // Sang ngày mới: reset số liệu ngày mới nhưng giữ nguyên các sàn đang theo dõi hợp lệ
      const prevFollowed = Array.isArray(parsed.followedStores)
        ? parsed.followedStores.filter((id) => validIds.has(id))
        : undefined;
      return createInitialDailyStats(today, prevFollowed);
    }
  } catch (e) {}
  return createInitialDailyStats(today);
}

let dailyStoreStats = loadDailyStoreStats();

function saveDailyStoreStats() {
  try {
    localStorage.setItem(STORE_STATS_KEY, JSON.stringify(dailyStoreStats));
  } catch (e) {}
}

function recordStoreVisitOnce(storeId) {
  if (sessionVisitedStores.has(storeId) || !dailyStoreStats.statsByStore[storeId]) return;
  sessionVisitedStores.add(storeId);
  dailyStoreStats.statsByStore[storeId].visits += 1;
  saveDailyStoreStats();
}

function toggleFollowStore(storeId) {
  const idx = dailyStoreStats.followedStores.indexOf(storeId);
  if (idx >= 0) {
    dailyStoreStats.followedStores.splice(idx, 1);
  } else {
    dailyStoreStats.followedStores.push(storeId);
  }
  saveDailyStoreStats();
}

function openStoreStatsModal(storeId, isAuto = false) {
  const titleEl = document.getElementById("store-stats-title");
  const subEl = document.getElementById("store-stats-sub");
  const bodyEl = document.getElementById("store-stats-body");
  const partnerStores = SAMPLE_DATA.stores.filter((s) => s.id !== "all");

  if (storeId === "all") {
    const followed = partnerStores.filter((s) => dailyStoreStats.followedStores.includes(s.id));
    const totalVisits = followed.reduce((sum, s) => sum + (dailyStoreStats.statsByStore[s.id]?.visits || 0), 0);
    const totalGrams = followed.reduce((sum, s) => sum + (dailyStoreStats.statsByStore[s.id]?.gramsSaved || 0), 0);

    titleEl.textContent = "📊 Lượt ghé các gian hàng bạn đang theo dõi";
    subEl.textContent = isAuto
      ? `Chào ngày mới (${dailyStoreStats.date}) · Tự động hiển thị 1 lần/ngày`
      : `Cập nhật hôm nay (${dailyStoreStats.date}) · Nháy đúp "Tất cả gian hàng" để xem lại`;

    const rowsHtml = followed.length
      ? followed.map((s) => {
          const st = dailyStoreStats.statsByStore[s.id];
          return `
            <div class="store-stat-row">
              <div>
                <strong>${s.name}</strong>
                <div style="font-size:12px; color:var(--muted);">${s.meta}</div>
              </div>
              <div style="text-align:right;">
                <strong>${st.visits.toLocaleString("vi-VN")} lượt</strong>
                <div style="font-size:12px; color:var(--primary-dark);">-${(st.gramsSaved / 1000).toFixed(1)} kg nhựa</div>
              </div>
            </div>
          `;
        }).join("")
      : `<p class="impact-text">Bạn chưa theo dõi gian hàng nào. Hãy nháy đúp vào một gian hàng cụ thể để bật theo dõi.</p>`;

    bodyEl.innerHTML = `
      <div class="store-stat-hero">
        <div>
          <div style="font-size:13px; color:var(--primary-dark); font-weight:600;">
            Tổng lượt vào ${followed.length} gian hàng đang theo dõi hôm nay
          </div>
          <div class="impact-stat">${totalVisits.toLocaleString("vi-VN")} lượt</div>
        </div>
        <span class="eco-badge">Cộng đồng giảm ${(totalGrams / 1000).toFixed(1)} kg nhựa</span>
      </div>
      <div class="store-stat-list">${rowsHtml}</div>
    `;
  } else {
    const store = partnerStores.find((s) => s.id === storeId);
    const st = dailyStoreStats.statsByStore[storeId];
    const isFollowed = dailyStoreStats.followedStores.includes(storeId);

    titleEl.textContent = `🛍️ ${store.name}`;
    subEl.textContent = `${store.meta} · Thống kê hôm nay (${dailyStoreStats.date})`;

    bodyEl.innerHTML = `
      <div class="store-stat-hero">
        <div>
          <div style="font-size:13px; color:var(--primary-dark); font-weight:600;">Lượt khách vào gian hàng hôm nay</div>
          <div class="impact-stat">${st.visits.toLocaleString("vi-VN")} lượt</div>
        </div>
        <button type="button" id="btn-toggle-follow" class="btn ${isFollowed ? "btn-primary" : "btn-outline"}">
          ${isFollowed ? "★ Đang theo dõi" : "☆ Theo dõi gian hàng"}
        </button>
      </div>
      <section class="impact-section">
        <h4>Tác động xanh tập thể tại gian hàng hôm nay</h4>
        <p class="impact-text">
          Khách hàng tại <strong>${store.name}</strong> đã cùng giảm được
          <strong>${(st.gramsSaved / 1000).toFixed(2)} kg nhựa</strong> trong ngày hôm nay.
        </p>
      </section>
    `;

    document.getElementById("btn-toggle-follow").addEventListener("click", () => {
      toggleFollowStore(storeId);
      openStoreStatsModal(storeId, false);
    });
  }

  document.getElementById("store-stats-modal").classList.add("open");
}

function autoOpenDailyStorePopup() {
  const today = getTodayKey();
  if (dailyStoreStats.lastAutoPopupDate !== today) {
    dailyStoreStats.lastAutoPopupDate = today;
    saveDailyStoreStats();
    openStoreStatsModal("all", true);
  }
}

 
// 4d. MODAL CHI TIẾT CHỨNG NHẬN & CAM KẾT MINH CHỨNG (PROVENANCE-STYLE)

const claimFeedbackState = {};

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

  const criteriaHtml = (claim.scheme.criteria || [])
    .map((item) => `<li>${item}</li>`)
    .join("");

  const initiativesHtml = (claim.initiatives || [])
    .map((item) => `<li>${item}</li>`)
    .join("");

  const switcherHtml = claims.length > 1
    ? `
      <div class="claim-switcher">
        <div class="claim-switcher-label">Minh chứng cho các thẻ xanh khác của sản phẩm này</div>
        <div class="claim-switcher-pills">
          ${claims.map((item) => `
            <button
              type="button"
              class="claim-switch-pill${item.id === claim.id ? " is-active" : ""}"
              data-switch-claim="${item.id}"
            >
              <span class="claim-switch-dot claim-switch-dot--${item.status}" aria-hidden="true"></span>
              <span>${item.tagLabel}</span>
            </button>
          `).join("")}
        </div>
      </div>
    `
    : "";

  contentEl.innerHTML = `
    <div class="claim-modal-banner">
      ${claim.bannerSvg}
    </div>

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
      </section>

      ${switcherHtml}

      <footer class="claim-modal-footer">
        <div class="claim-feedback-prompt">
          ${currentFeedback
            ? "Cảm ơn đánh giá của bạn! Phản hồi giúp GPSol nâng cao độ minh bạch."
            : "Thông tin minh chứng này có giúp bạn yên tâm chọn sản phẩm xanh hơn không?"}
        </div>
        <div class="claim-feedback-actions">
          <button
            type="button"
            class="claim-fb-btn${currentFeedback === "yes" ? " is-selected" : ""}"
            data-claim-feedback="yes"
            aria-pressed="${currentFeedback === "yes"}"
            aria-label="Hữu ích"
            title="Hữu ích"
          >
            <svg class="ico" aria-hidden="true"><use href="#i-thumb-up"></use></svg>
            <span>Có ích</span>
          </button>
          <button
            type="button"
            class="claim-fb-btn${currentFeedback === "no" ? " is-selected" : ""}"
            data-claim-feedback="no"
            aria-pressed="${currentFeedback === "no"}"
            aria-label="Cần rõ hơn"
            title="Cần rõ hơn"
          >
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
    btn.addEventListener("click", () => {
      openClaimModal(product, btn.dataset.switchClaim);
    });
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

function handleClaimSectionInteraction(event) {
  const actionEl = event.target.closest("[data-act]");
  if (!actionEl) return false;
  const act = actionEl.dataset.act;

  if (act === "open-claim") {
    const product = CartStore.productById(actionEl.dataset.productId);
    if (product) openClaimModal(product, actionEl.dataset.claimId);
    return true;
  }

  if (act === "claim-prev" || act === "claim-next") {
    const section = actionEl.closest(".green-claims-section");
    const track = section && section.querySelector(".claim-cards-track");
    if (track) {
      const delta = act === "claim-prev" ? -236 : 236;
      track.scrollBy({ left: delta, behavior: "smooth" });
    }
    return true;
  }

  return false;
}

// 5. GẮN SỰ KIỆN ĐIỀU KHIỂN
 
document.getElementById("search-input").addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderProducts();
});

document.getElementById("btn-clear-search").addEventListener("click", resetAllFilters);

const clearSubBtn = document.getElementById("btn-clear-subcategories");
if (clearSubBtn) {
  clearSubBtn.addEventListener("click", () => {
    state.selectedSubCategories.clear();
    renderSubCategoryPills(false);
    renderProducts();
  });
}

const subPillsEl = document.getElementById("subcategory-pills");
const subPrevBtn = document.getElementById("btn-sub-prev");
const subNextBtn = document.getElementById("btn-sub-next");
if (subPillsEl) {
  subPillsEl.addEventListener("scroll", updateSubCategoryScrollNav, { passive: true });
  window.addEventListener("resize", updateSubCategoryScrollNav);
  if (subPrevBtn) {
    subPrevBtn.addEventListener("click", () => {
      subPillsEl.scrollBy({ left: -260, behavior: "smooth" });
    });
  }
  if (subNextBtn) {
    subNextBtn.addEventListener("click", () => {
      subPillsEl.scrollBy({ left: 260, behavior: "smooth" });
    });
  }
}

document.querySelectorAll("#filter-pills .pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    state.selectedFilter = pill.dataset.filter;
    document.querySelectorAll("#filter-pills .pill").forEach((el) => el.classList.remove("active"));
    pill.classList.add("active");
    renderProducts();
  });
});

document.getElementById("btn-reset-tracker").addEventListener("click", () => {
  if (typeof PointsStore !== "undefined") {
    PointsStore.resetGuest();
  }
  renderTracker();
  showToast("Đã đặt lại Green Tracker", "Bộ đếm điểm khách trên máy đã về 0g để bạn test lại.");
});

window.addEventListener("points:change", renderTracker);
window.addEventListener("auth:change", renderTracker);

document.getElementById("btn-notify").addEventListener("click", () => {
  showToast(
    "Nhắc nhở sống xanh từ GPSol",
    "Hôm nay mua sắm online? Đừng quên chọn Túi rác tự hủy hoặc bình nước tái sử dụng để giảm thêm rác thải nhựa nhé!"
  );
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Green Hub", {
      body: "Gợi ý hôm nay: Túi rác tự hủy sinh học đang có giá tốt trên Sàn Xanh Mall Demo!"
    });
  } else if ("Notification" in window && Notification.permission !== "denied") {
    Notification.requestPermission().catch(() => {});
  }
});

document.getElementById("btn-close-compare").addEventListener("click", () => {
  document.getElementById("compare-modal").classList.remove("open");
});

document.getElementById("compare-modal").addEventListener("click", (e) => {
  if (e.target.id === "compare-modal") {
    e.currentTarget.classList.remove("open");
  }
});

document.getElementById("btn-close-impact").addEventListener("click", () => {
  document.getElementById("impact-modal").classList.remove("open");
});

document.getElementById("impact-modal").addEventListener("click", (e) => {
  if (e.target.id === "impact-modal") {
    e.currentTarget.classList.remove("open");
  }
});

document.getElementById("btn-close-store-stats").addEventListener("click", () => {
  document.getElementById("store-stats-modal").classList.remove("open");
});

document.getElementById("store-stats-modal").addEventListener("click", (e) => {
  if (e.target.id === "store-stats-modal") {
    e.currentTarget.classList.remove("open");
  }
});

document.getElementById("btn-close-claim").addEventListener("click", () => {
  document.getElementById("claim-detail-modal").classList.remove("open");
});

document.getElementById("claim-detail-modal").addEventListener("click", (e) => {
  if (e.target.id === "claim-detail-modal") {
    e.currentTarget.classList.remove("open");
  }
});

document.getElementById("modal-green-id").addEventListener("click", (e) => {
  handleClaimSectionInteraction(e);
});

// Gian hàng đang mở rộng trong mini cart (gian hàng vừa thêm sản phẩm)
let expandedCartStore = null;

// Khởi tạo giao diện ban đầu
renderTracker();
renderCategoryGroupPills();
renderSubCategoryPills();
renderStoreTabs();
renderProducts();
initCartUi();
autoOpenDailyStorePopup();

 
// 6. GIỎ HÀNG — thao tác trên thẻ sản phẩm, nút header, drawer mini cart
 
function cartModeInfo() {
  return {
    chip: "Mở trên sàn",
    icon: "i-bag"
  };
}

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
  return `
    <div class="mini-row" data-id="${p.id}">
      <span class="mini-icon" aria-hidden="true">${p.icon}</span>
      <div>
        <div class="mini-name">${p.name}</div>
        <div class="mini-note">${formatVND(p.price)} · ${p.plasticSavedGrams} g</div>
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
        <a class="btn btn-outline" href="cart.html">Xem sản phẩm</a>
      </div>
    `;
    foot.innerHTML = "";
    return;
  }

  if (!expandedCartStore || !groups.some((group) => group.store.id === expandedCartStore)) {
    expandedCartStore = groups[0].store.id;
  }

  body.innerHTML = groups
    .map((group) => {
      const mode = cartModeInfo(group.store);
      const isOpen = group.store.id === expandedCartStore;
      return `
        <div class="mini-store${isOpen ? " open" : ""}">
          <button type="button" class="mini-store-head" data-toggle="${group.store.id}" aria-expanded="${isOpen}">
            <span class="mini-store-icon" aria-hidden="true"><svg class="ico"><use href="#${mode.icon}"></use></svg></span>
            <span class="mini-store-text">
              <span class="mini-store-name">${group.store.name}</span>
              <span class="mini-store-mode">${mode.chip}</span>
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

  const closeBtn = document.getElementById("btn-close-cart");
  if (closeBtn) closeBtn.focus();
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
  if (openBtn) {
    openBtn.setAttribute("aria-expanded", "false");
    openBtn.focus();
  }
}

function addProductToCart(productId) {
  const product = CartStore.productById(productId);
  if (!product) return;

  CartStore.add(productId, 1);
  expandedCartStore = product.storeId;
  showToast("Đã thêm vào giỏ", `${product.name} · ${formatVND(product.price)}`);
}

function handleProductGridClick(event) {
  if (handleClaimSectionInteraction(event)) return;

  const card = event.target.closest(".product-card");
  if (!card) return;

  const actionEl = event.target.closest("[data-act]");
  if (!actionEl) return;

  const productId = card.dataset.productId;
  const action = actionEl.dataset.act;

  if (action === "add") {
    addProductToCart(productId);
    return;
  }
  if (action === "inc") {
    CartStore.setQty(productId, CartStore.qtyOf(productId) + 1);
    return;
  }
  if (action === "dec") {
    CartStore.setQty(productId, CartStore.qtyOf(productId) - 1);
    return;
  }
  if (action === "compare") {
    const product = CartStore.productById(productId);
    if (product) openCompareModal(product);
  }
}

function handleCartDrawerClick(event) {
  const toggle = event.target.closest("[data-toggle]");
  if (toggle) {
    const storeId = toggle.dataset.toggle;
    expandedCartStore = expandedCartStore === storeId ? null : storeId;
    renderMiniCart();
    return;
  }

  const actionEl = event.target.closest("[data-act]");
  if (!actionEl) return;

  const row = event.target.closest(".mini-row");
  if (!row) return;

  const productId = row.dataset.id;
  const action = actionEl.dataset.act;

  if (action === "inc") CartStore.setQty(productId, CartStore.qtyOf(productId) + 1);
  if (action === "dec") CartStore.setQty(productId, CartStore.qtyOf(productId) - 1);
  if (action === "remove") CartStore.remove(productId);
}

function initCartUi() {
  const openBtn = document.getElementById("btn-open-cart");
  if (!openBtn) return;

  const closeBtn = document.getElementById("btn-close-cart");
  const scrim = document.getElementById("cart-scrim");
  const drawerBody = document.getElementById("cart-drawer-body");
  const productGrid = document.getElementById("product-grid");

  openBtn.addEventListener("click", openCartDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);
  if (scrim) scrim.addEventListener("click", closeCartDrawer);
  if (drawerBody) drawerBody.addEventListener("click", handleCartDrawerClick);
  if (productGrid) productGrid.addEventListener("click", handleProductGridClick);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const drawer = document.getElementById("cart-drawer");
    if (drawer && drawer.classList.contains("open")) {
      closeCartDrawer();
      return;
    }
    const openModals = document.querySelectorAll(".modal-backdrop.open");
    if (openModals.length) {
      openModals[openModals.length - 1].classList.remove("open");
    }
  });

  window.addEventListener("cart:change", () => {
    renderCartBadge();
    renderMiniCart();
    renderProducts();
  });

  renderCartBadge();
  renderMiniCart();
}