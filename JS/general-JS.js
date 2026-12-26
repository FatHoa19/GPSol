
// 1. DỮ LIỆU SẢN PHẨM & GIAN HÀNG
// Nằm trong JS/app-data.js để cart.html dùng chung một nguồn dữ liệu
// (nạp trước file này: <script src="JS/app-data.js">)




// 2. QUẢN LÝ TRẠNG THÁI & GREEN TRACKER (dùng PointsStore)

const WEEKLY_GOAL_GRAMS = 500;

const state = {
  selectedStore: "all",
  selectedFilters: new Set(),
  selectedCategoryGroup: "all",
  expandedCategorySections: new Set(
    typeof CATEGORY_SECTIONS !== "undefined" ? CATEGORY_SECTIONS.map((s) => s.id) : []
  ),
  selectedSubCategories: new Set(),
  sortBy: "popular",
  showAllSubcats: false,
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

function formatSoldCount(count) {
  const n = Number(count) || 0;
  if (n >= 1000) {
    return (n / 1000).toFixed(1).replace(/\.0$/, "").replace(".", ",") + "k";
  }
  return String(n);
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

  const btnGrams = document.getElementById("tracker-btn-grams");
  const toggleBtn = document.getElementById("btn-toggle-tracker");
  if (btnGrams) btnGrams.textContent = isLoading ? "…" : `${grams}g`;
  if (toggleBtn) {
    toggleBtn.classList.toggle("has-progress", !isLoading && grams > 0);
  }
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
    toggleBtn.setAttribute("aria-label", "Thu gọn Green Tracker");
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
    toggleBtn.setAttribute("aria-label", "Mở Green Tracker");
    if (restoreFocus) toggleBtn.focus();
  }
}

function toggleTrackerPopup() {
  if (isTrackerPopupOpen()) {
    closeTrackerPopup(false);
  } else {
    openTrackerPopup();
  }
}

function updateActiveStoreTab() {
  document.querySelectorAll("#store-tabs .store-tab").forEach((btn) => {
    const active = btn.dataset.storeId === state.selectedStore;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

function renderStoreTabs() {
  const container = document.getElementById("store-tabs");
  if (!container) return;
  if (container.children.length === 0) {
    SAMPLE_DATA.stores.forEach((store) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "store-tab";
      btn.dataset.storeId = store.id;
      btn.title = store.meta
        ? `${store.meta} · Nhấp để lọc, nháy đúp để xem lượt ghé hôm nay`
        : "Nhấp để lọc, nháy đúp để xem lượt ghé hôm nay";
      const shortName = store.id === "all" ? "Tất cả" : store.name.replace(/\s*Demo$/i, "");
      btn.innerHTML = `<span class="store-tab-name">${shortName}</span>`;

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

function getCategoryGroupCount(groupId) {
  return SAMPLE_DATA.products.filter((p) => matchesCategorySelection(p, groupId)).length;
}

function getAvailableSubCategories(groupId) {
  const listedProducts = SAMPLE_DATA.products.filter((p) => matchesCategorySelection(p, groupId));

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

function selectCategoryGroup(groupId) {
  if (state.selectedCategoryGroup === groupId) return;
  state.selectedCategoryGroup = groupId;
  state.showAllSubcats = false;

  // Nếu chọn một ngành lớn hoặc mục con, đảm bảo ngành lớn đó đang mở
  if (typeof CATEGORY_SECTIONS !== "undefined") {
    const parentSection = CATEGORY_SECTIONS.find(
      (s) => s.id === groupId || s.children.some((c) => c.id === groupId)
    );
    if (parentSection) state.expandedCategorySections.add(parentSection.id);
  }

  const validSubIds = new Set(getAvailableSubCategories(groupId).map((s) => s.id));
  state.selectedSubCategories.forEach((tag) => {
    if (!validSubIds.has(tag)) state.selectedSubCategories.delete(tag);
  });

  renderCategoryGroupPills();
  renderSubCategoryPills();
  renderProducts();
}

function renderCategoryGroupPills() {
  const container = document.getElementById("category-group-pills");
  if (!container) return;

  container.innerHTML = "";

  // 1. Nút "Tất cả" trên cùng
  const isAllActive = state.selectedCategoryGroup === "all";
  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = `cat-list-item cat-all-item${isAllActive ? " active" : ""}`;
  allBtn.setAttribute("role", "radio");
  allBtn.setAttribute("aria-checked", String(isAllActive));
  allBtn.dataset.group = "all";
  allBtn.innerHTML = `
    <span class="cat-list-label">Tất cả</span>
    <span class="cat-list-count">${getCategoryGroupCount("all")}</span>
  `;
  allBtn.addEventListener("click", () => selectCategoryGroup("all"));
  container.appendChild(allBtn);

  // 2. Cây 2 cấp: Ngành lớn có thể thu gọn/mở rộng -> Nhóm con đồng đều
  CATEGORY_SECTIONS.forEach((section) => {
    const isSectionActive = state.selectedCategoryGroup === section.id;
    const hasActiveChild = section.children.some((c) => c.id === state.selectedCategoryGroup);
    const isExpanded = state.expandedCategorySections.has(section.id);

    const sectionEl = document.createElement("div");
    sectionEl.className = `cat-section${isExpanded ? " is-expanded" : ""}${isSectionActive || hasActiveChild ? " has-active" : ""}`;
    sectionEl.dataset.section = section.id;

    const parentRow = document.createElement("div");
    parentRow.className = `cat-parent-row${isSectionActive ? " active" : ""}`;

    const parentBtn = document.createElement("button");
    parentBtn.type = "button";
    parentBtn.className = `cat-parent-btn${isSectionActive ? " active" : ""}`;
    parentBtn.setAttribute("role", "radio");
    parentBtn.setAttribute("aria-checked", String(isSectionActive));
    parentBtn.dataset.group = section.id;
    parentBtn.innerHTML = `
      <span class="cat-list-label">${section.label}</span>
      <span class="cat-list-count">${getCategoryGroupCount(section.id)}</span>
    `;
    parentBtn.addEventListener("click", () => {
      if (state.selectedCategoryGroup === section.id) {
        // Nhấn lại vào ngành đang chọn sẽ bật/tắt xổ xuống tiện tay
        if (state.expandedCategorySections.has(section.id)) {
          state.expandedCategorySections.delete(section.id);
        } else {
          state.expandedCategorySections.add(section.id);
        }
        renderCategoryGroupPills();
        return;
      }
      selectCategoryGroup(section.id);
    });

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "cat-toggle-btn";
    toggleBtn.setAttribute("aria-expanded", String(isExpanded));
    toggleBtn.setAttribute("aria-label", `${isExpanded ? "Thu gọn" : "Mở rộng"} ${section.label}`);
    toggleBtn.innerHTML = `<svg class="ico" aria-hidden="true"><use href="#i-chev-down"></use></svg>`;
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (state.expandedCategorySections.has(section.id)) {
        state.expandedCategorySections.delete(section.id);
      } else {
        state.expandedCategorySections.add(section.id);
      }
      renderCategoryGroupPills();
    });

    parentRow.appendChild(parentBtn);
    parentRow.appendChild(toggleBtn);
    sectionEl.appendChild(parentRow);

    const childrenWrap = document.createElement("div");
    childrenWrap.className = "cat-children";
    childrenWrap.hidden = !isExpanded;

    section.children.forEach((child) => {
      const isChildActive = state.selectedCategoryGroup === child.id;
      const childBtn = document.createElement("button");
      childBtn.type = "button";
      childBtn.className = `cat-list-item cat-child-item${isChildActive ? " active" : ""}`;
      childBtn.setAttribute("role", "radio");
      childBtn.setAttribute("aria-checked", String(isChildActive));
      childBtn.dataset.group = child.id;
      childBtn.innerHTML = `
        <span class="cat-list-label">${child.label}</span>
        <span class="cat-list-count">${getCategoryGroupCount(child.id)}</span>
      `;
      childBtn.addEventListener("click", () => selectCategoryGroup(child.id));
      childrenWrap.appendChild(childBtn);
    });

    sectionEl.appendChild(childrenWrap);
    container.appendChild(sectionEl);
  });
}

function renderSubCategoryPills() {
  const container = document.getElementById("subcategory-pills");
  if (!container) return;

  const items = getAvailableSubCategories(state.selectedCategoryGroup);
  const noteEl = document.getElementById("subcategory-note");
  const clearBtn = document.getElementById("btn-clear-subcategories");
  const countEl = document.getElementById("subcategory-selected-count");
  const moreBtn = document.getElementById("btn-toggle-more-subcats");

  if (noteEl) {
    const groupName = CATEGORY_GROUP_LABELS[state.selectedCategoryGroup];
    noteEl.textContent = state.selectedCategoryGroup === "all"
      ? "Công dụng cụ thể"
      : `Mục con · ${groupName}`;
  }

  if (clearBtn && countEl) {
    const selectedCount = state.selectedSubCategories.size;
    countEl.textContent = selectedCount;
    clearBtn.hidden = selectedCount === 0;
  }

  const COLLAPSE_LIMIT = state.selectedCategoryGroup === "all" ? 0 : 5;
  const visibleItems = state.showAllSubcats
    ? items
    : items.filter((item, idx) => idx < COLLAPSE_LIMIT || state.selectedSubCategories.has(item.id));

  container.innerHTML = "";

  visibleItems.forEach((item) => {
    const isActive = state.selectedSubCategories.has(item.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `check-item${isActive ? " active" : ""}`;
    btn.setAttribute("aria-pressed", String(isActive));
    btn.dataset.subcategory = item.id;
    btn.innerHTML = `
      <span class="check-box" aria-hidden="true">
        <svg class="ico"><use href="#i-check"></use></svg>
      </span>
      <span class="check-label">${item.label}</span>
      <span class="check-count">${item.count}</span>
    `;

    btn.addEventListener("click", () => {
      if (state.selectedSubCategories.has(item.id)) {
        state.selectedSubCategories.delete(item.id);
      } else {
        state.selectedSubCategories.add(item.id);
      }
      renderSubCategoryPills();
      renderProducts();
    });

    container.appendChild(btn);
  });

  if (moreBtn) {
    const hiddenCount = items.length - visibleItems.length;
    if (items.length <= COLLAPSE_LIMIT) {
      moreBtn.hidden = true;
    } else {
      moreBtn.hidden = false;
      moreBtn.textContent = state.showAllSubcats
        ? "Thu gọn"
        : (visibleItems.length === 0 ? `Chọn công dụng cụ thể (${hiddenCount})` : `Xem thêm (${hiddenCount})`);
    }
  }
}

function syncGreenFilterUI() {
  document.querySelectorAll("#filter-pills .check-item").forEach((el) => {
    const active = state.selectedFilters.has(el.dataset.filter);
    el.classList.toggle("active", active);
    el.setAttribute("aria-pressed", String(active));
  });
}

function syncSortUI() {
  const isPriceSort = state.sortBy === "price-asc" || state.sortBy === "price-desc";
  document.querySelectorAll("#sort-options .sort-btn").forEach((btn) => {
    const active = !isPriceSort && btn.dataset.sort === state.sortBy;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  const select = document.getElementById("sort-price-select");
  if (select) {
    select.value = isPriceSort ? state.sortBy : "";
    select.classList.toggle("active", isPriceSort);
  }
}

function countActiveFilters() {
  let count = 0;
  if (state.selectedCategoryGroup !== "all") count += 1;
  count += state.selectedSubCategories.size;
  count += state.selectedFilters.size;
  if (state.selectedStore !== "all") count += 1;
  if (state.searchQuery.trim()) count += 1;
  return count;
}

function updateFilterIndicators(resultCount) {
  const activeCount = countActiveFilters();
  const badge = document.getElementById("filter-active-badge");
  const sidebarReset = document.getElementById("btn-reset-sidebar");
  const inlineReset = document.getElementById("btn-inline-reset");
  const applyBtn = document.getElementById("btn-apply-filter");

  if (badge) {
    badge.textContent = activeCount;
    badge.hidden = activeCount === 0;
  }
  if (sidebarReset) sidebarReset.hidden = activeCount === 0;
  if (inlineReset) inlineReset.hidden = activeCount === 0;
  if (applyBtn && typeof resultCount === "number") {
    applyBtn.textContent = `Xem ${resultCount} sản phẩm`;
  }
}

function resetAllFilters() {
  state.searchQuery = "";
  state.selectedFilters.clear();
  state.selectedStore = "all";
  state.selectedCategoryGroup = "all";
  state.selectedSubCategories.clear();
  state.showAllSubcats = false;

  const searchInput = document.getElementById("search-input");
  if (searchInput) searchInput.value = "";

  syncGreenFilterUI();
  renderCategoryGroupPills();
  renderSubCategoryPills();
  renderStoreTabs();
  renderProducts();
}

// Sản phẩm cùng loại sản phẩm chính (category[1], chỉ lấy từ catalog thật), trừ chính nó
function getSimilarProducts(product) {
  const primaryCat = getPrimaryCategory(product);
  return SAMPLE_DATA.products.filter(
    (p) => getPrimaryCategory(p) === primaryCat && p.id !== product.id
  );
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  const list = SAMPLE_DATA.products.filter((p) => {
    const matchStore = state.selectedStore === "all" || p.storeId === state.selectedStore;
    const matchFilter =
      state.selectedFilters.size === 0 ||
      Array.from(state.selectedFilters).every((f) => p.filters.includes(f));
    const matchCategoryGroup = matchesCategorySelection(p, state.selectedCategoryGroup);
    const subCats = getSubCategories(p);
    const matchSubCategories =
      state.selectedSubCategories.size === 0 ||
      subCats.some((tag) => state.selectedSubCategories.has(tag));

    const groupLabel = (CATEGORY_GROUP_LABELS[getCategoryGroup(p)] || "").toLowerCase();
    const sectionLabel = (CATEGORY_GROUP_LABELS[getCategorySection(p)] || "").toLowerCase();
    const shortTags = typeof getProductShortTags === "function" ? getProductShortTags(p) : [];
    const matchQuery = !q ||
      p.name.toLowerCase().includes(q) ||
      p.ecoReason.toLowerCase().includes(q) ||
      p.storeName.toLowerCase().includes(q) ||
      groupLabel.includes(q) ||
      sectionLabel.includes(q) ||
      subCats.some((tag) => (SUBCATEGORY_LABELS[tag] || tag).toLowerCase().includes(q)) ||
      shortTags.some((tag) => tag.toLowerCase().includes(q)) ||
      p.filters.some((f) => (FILTER_LABELS[f] || f).toLowerCase().includes(q));
    return matchStore && matchFilter && matchCategoryGroup && matchSubCategories && matchQuery;
  });

  const getDisplayPrice = (p) => {
    const cheapest = typeof getCheapestVariant === "function" ? getCheapestVariant(p) : null;
    return cheapest ? cheapest.price : p.price;
  };

  if (state.sortBy === "price-asc") {
    return list.slice().sort((a, b) => getDisplayPrice(a) - getDisplayPrice(b));
  }
  if (state.sortBy === "price-desc") {
    return list.slice().sort((a, b) => getDisplayPrice(b) - getDisplayPrice(a));
  }
  if (state.sortBy === "newest") {
    return list.slice().sort((a, b) => {
      const da = String(a.publishedDate || a.pulishedDate || "");
      const db = String(b.publishedDate || b.pulishedDate || "");
      const dateCmp = db.localeCompare(da);
      if (dateCmp !== 0) return dateCmp;
      const na = parseInt(String(a.id).replace(/\D/g, ""), 10) || 0;
      const nb = parseInt(String(b.id).replace(/\D/g, ""), 10) || 0;
      return nb - na;
    });
  }
  if (state.sortBy === "bestseller") {
    return list.slice().sort((a, b) => {
      const diff = (b.soldCount || 0) - (a.soldCount || 0);
      if (diff !== 0) return diff;
      return getDisplayPrice(a) - getDisplayPrice(b);
    });
  }
  return list;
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

  const headingEl = document.getElementById("catalog-heading");
  if (headingEl) {
    headingEl.textContent =
      state.selectedStore === "all" ? "Tất cả sản phẩm đã kiểm định" : `Gian hàng: ${activeStore.name}`;
  }
  const countEl = document.getElementById("result-count");
  if (countEl) countEl.textContent = `${items.length} sản phẩm`;
  updateFilterIndicators(items.length);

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
    const cheapest = typeof getCheapestVariant === "function" ? getCheapestVariant(p) : null;
    const displayPrice = cheapest ? cheapest.price : p.price;
    const displayConv = cheapest && typeof cheapest.conventionalPrice === "number"
      ? cheapest.conventionalPrice
      : p.conventionalPrice;
    const diff = displayPrice - displayConv;
    const compareText = diff <= 0
      ? "Bằng giá thường"
      : `+${formatVND(diff)}`;
    const orderedFilters = p.filters.slice().sort((a, b) => {
      const aSel = state.selectedFilters.has(a) ? 0 : 1;
      const bSel = state.selectedFilters.has(b) ? 0 : 1;
      return aSel - bSel;
    });
    const allGreenLabels = orderedFilters.map((f) => FILTER_LABELS[f] || f);
    const shortTags = typeof getProductShortTags === "function" ? getProductShortTags(p) : [];
    const esc = typeof escapeCardHtml === "function" ? escapeCardHtml : (s) => String(s || "");
    const shortStore = p.storeName.replace(/\s*Demo$/i, "");
    const ratingHtml = typeof p.rating === "number"
      ? `<span class="card-rating" aria-label="Đánh giá ${p.rating.toFixed(1)} trên 5 lá"><img src="assets/Leaf-ratings/leaf.png" alt="" class="card-leaf-icon" aria-hidden="true" />${p.rating.toFixed(1)}</span>`
      : "";

    const card = document.createElement("a");
    card.className = "product-card product-card--link";
    card.href = `product.html?id=${encodeURIComponent(p.id)}`;
    card.dataset.productId = p.id;
    card.dataset.category = getPrimaryCategory(p);
    card.innerHTML = `
      <div class="card-media">
        <span class="product-icon" aria-hidden="true">${p.icon}</span>
        <span class="media-grams">−${p.plasticSavedGrams}g nhựa</span>
      </div>
      <div class="card-body-clean">
        <div class="card-store-row">
          <span class="card-store-line">${shortStore}</span>
          <span class="card-sold">Đã bán ${formatSoldCount(p.soldCount)}</span>
        </div>
        <h3 class="product-name">${p.name}</h3>
        <div class="card-tags-stack">
          <div class="badge-row badge-row--clean" title="${esc(allGreenLabels.join(" · "))}">
            ${orderedFilters.map((f) => `<span class="eco-badge" data-tag-item>${esc(FILTER_LABELS[f] || f)}</span>`).join("")}
            <span class="eco-badge eco-badge--more" data-tag-more hidden></span>
          </div>
          ${shortTags.length ? `
            <div class="short-tags-row" title="${esc(shortTags.join(" · "))}">
              ${shortTags.map((tag) => `<span class="short-tag" data-short-tag>${esc(tag)}</span>`).join("")}
            </div>
          ` : ""}
        </div>
        ${ratingHtml ? `<div class="card-meta-sub">${ratingHtml}</div>` : ""}
        <div class="price-row">
          <span class="price-main">${formatVND(displayPrice)}</span>
          <span class="price-compare" title="So với sản phẩm thường">${compareText}</span>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });

  if (typeof fitSingleLineTagRows === "function") {
    fitSingleLineTagRows(grid);
  }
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

 
// 4. MODAL KIỂM CHỨNG XANH (GỒM MINH CHỨNG XANH + LỢI ÍCH MÔI TRƯỜNG + SO SÁNH GIÁ)

function switchVerifyModalTab(tabKey) {
  document.querySelectorAll("#verify-modal-tabs .modal-tab").forEach((btn) => {
    const active = btn.dataset.modalTab === tabKey;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });
  const panels = {
    verify: document.getElementById("modal-panel-verify"),
    impact: document.getElementById("modal-panel-impact"),
    compare: document.getElementById("modal-panel-compare")
  };
  Object.entries(panels).forEach(([key, el]) => {
    if (el) el.hidden = key !== tabKey;
  });
}

function openCompareModal(product, initialTab = "verify") {
  document.getElementById("modal-product-title").textContent = `${product.icon} ${product.name}`;
  document.getElementById("modal-product-sub").textContent =
    `${product.storeName} · Giá bán ${formatVND(product.price)} (đồ thường ~${formatVND(product.conventionalPrice)})`;

  const claimsCount = getProductClaims(product).length || product.filters.length;
  document.getElementById("modal-green-id").innerHTML = `
    <div class="verify-summary-top">
      <div class="green-id-title">Thẻ căn cước xanh · ${claimsCount} minh chứng · Giảm ${product.plasticSavedGrams}g nhựa</div>
    </div>
    <div class="badge-row" style="margin: 8px 0 10px;">
      ${product.filters.map((f) => `<span class="eco-badge">${FILTER_LABELS[f] || f}</span>`).join("")}
    </div>
    <p class="eco-reason">${product.ecoReason}</p>
    ${renderGreenClaimsStrip(product, "modal")}
  `;

  const inlineImpact = document.getElementById("modal-impact-inline");
  if (inlineImpact) {
    inlineImpact.innerHTML = `
      ${renderImpactPlastic(product)}
      ${renderImpactCarbon(product)}
      <p class="impact-foot">
        Số liệu ước tính phục vụ minh họa. Lượng nhựa một người thải ra mỗi tuần quy đổi từ khoảng 38,7 kg/người/năm
        (Việt Nam, 2023); hệ số khí thải lấy mức giữa trong khoảng 1,5–3,6 kg CO₂e cho mỗi kg nhựa.
      </p>
    `;
  }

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
          ${item.storeName} ${isBest ? '<span class="eco-badge">Giá tốt nhất</span>' : ""}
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
        showToast(
          "Chuyển hướng sang sàn TMĐT (Demo)",
          `Đang mở trang "${item.name}" tại ${item.storeName} với giá ${formatVND(item.price)}.`
        );
      });
    }

    offerList.appendChild(row);
  });

  switchVerifyModalTab(initialTab);
  document.getElementById("compare-modal").classList.add("open");
}

 
// 4b. POPUP "LỢI ÍCH MÔI TRƯỜNG" (đồ họa so sánh tác động)
 
// Các hằng số dưới đây là số liệu ước tính phục vụ demo, nên kiểm tra lại nguồn trước khi công bố.
const PLASTIC_WEEKLY_PER_PERSON_G = 744; // ≈ 38,7 kg nhựa/người/năm (Việt Nam, 2023) chia 52 tuần
const GRAMS_PER_PLASTIC_BAG = 5.4;       // ≈ 41,3 kg nhựa ≈ 7.600 túi nilon (World Bank)
const CO2E_G_PER_G_PLASTIC = 2;          // nhựa phổ biến ≈ 1,5–3,6 kg CO2e/kg; lấy mức giữa là 2

// Hình tròn có diện tích tỉ lệ với số gram nhựa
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

function renderImpactPlastic(p) {
  const pct = Math.round((p.plasticSavedGrams / PLASTIC_WEEKLY_PER_PERSON_G) * 100);
  const bags = Math.max(1, Math.round(p.plasticSavedGrams / GRAMS_PER_PLASTIC_BAG));
  return `
    <section class="impact-section">
      <h4>Lượng nhựa bạn giảm được</h4>
      <div class="impact-bubbles">
        ${impactBubble(p.plasticSavedGrams, "assets/impact-bottle.png", "Giảm được khi mua sản phẩm này", "saved")}
        ${impactBubble(PLASTIC_WEEKLY_PER_PERSON_G, "assets/impact-bottles-pile.png", "Một người Việt thải ra trong 1 tuần", "weekly")}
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
      visits: 10 + idx * 5, // số liệu giả lập đầu ngày cho demo
      gramsSaved: 900 + idx * 320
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
            visits: 10 + idx * 5,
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
      : `Cập nhật hôm nay (${dailyStoreStats.date})`;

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
    renderSubCategoryPills();
    renderProducts();
  });
}

const moreSubBtn = document.getElementById("btn-toggle-more-subcats");
if (moreSubBtn) {
  moreSubBtn.addEventListener("click", () => {
    state.showAllSubcats = !state.showAllSubcats;
    renderSubCategoryPills();
  });
}

document.querySelectorAll("#filter-pills .check-item").forEach((item) => {
  item.addEventListener("click", () => {
    const key = item.dataset.filter;
    if (state.selectedFilters.has(key)) {
      state.selectedFilters.delete(key);
    } else {
      state.selectedFilters.add(key);
    }
    syncGreenFilterUI();
    renderProducts();
  });
});

const openStatsBtn = document.getElementById("btn-open-store-stats");
if (openStatsBtn) {
  openStatsBtn.addEventListener("click", () => openStoreStatsModal("all"));
}

document.querySelectorAll("#sort-options .sort-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.sortBy = btn.dataset.sort;
    syncSortUI();
    renderProducts();
  });
});

const sortPriceSelect = document.getElementById("sort-price-select");
if (sortPriceSelect) {
  sortPriceSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value || "popular";
    syncSortUI();
    renderProducts();
  });
}

document.querySelectorAll("#verify-modal-tabs .modal-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    switchVerifyModalTab(btn.dataset.modalTab);
  });
});

const sidebarResetBtn = document.getElementById("btn-reset-sidebar");
if (sidebarResetBtn) sidebarResetBtn.addEventListener("click", resetAllFilters);

const inlineResetBtn = document.getElementById("btn-inline-reset");
if (inlineResetBtn) inlineResetBtn.addEventListener("click", resetAllFilters);

// Mobile Filter Drawer
function openFilterDrawer() {
  closeTrackerPopup(false);
  const sidebar = document.getElementById("filter-sidebar");
  const scrim = document.getElementById("filter-scrim");
  const btn = document.getElementById("btn-open-filter");
  if (!sidebar || !scrim) return;
  sidebar.classList.add("open");
  scrim.classList.add("open");
  document.body.classList.add("filter-drawer-open");
  if (btn) btn.setAttribute("aria-expanded", "true");
}

function closeFilterDrawer() {
  const sidebar = document.getElementById("filter-sidebar");
  const scrim = document.getElementById("filter-scrim");
  const btn = document.getElementById("btn-open-filter");
  if (!sidebar || !scrim) return;
  sidebar.classList.remove("open");
  scrim.classList.remove("open");
  document.body.classList.remove("filter-drawer-open");
  if (btn) btn.setAttribute("aria-expanded", "false");
}

const openFilterBtn = document.getElementById("btn-open-filter");
if (openFilterBtn) openFilterBtn.addEventListener("click", openFilterDrawer);
const closeFilterBtn = document.getElementById("btn-close-filter");
if (closeFilterBtn) closeFilterBtn.addEventListener("click", closeFilterDrawer);
const filterScrim = document.getElementById("filter-scrim");
if (filterScrim) filterScrim.addEventListener("click", closeFilterDrawer);
const applyFilterBtn = document.getElementById("btn-apply-filter");
if (applyFilterBtn) applyFilterBtn.addEventListener("click", closeFilterDrawer);

const toggleTrackerBtn = document.getElementById("btn-toggle-tracker");
if (toggleTrackerBtn) toggleTrackerBtn.addEventListener("click", toggleTrackerPopup);
const closeTrackerBtn = document.getElementById("btn-close-tracker");
if (closeTrackerBtn) closeTrackerBtn.addEventListener("click", () => closeTrackerPopup(true));
const trackerPopupScrim = document.getElementById("tracker-popup-scrim");
if (trackerPopupScrim) trackerPopupScrim.addEventListener("click", () => closeTrackerPopup(false));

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

// Đọc từ khóa tìm kiếm trên URL (?q=...) nếu điều hướng từ trang chi tiết sản phẩm
(function hydrateQueryFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    if (q) {
      state.searchQuery = q;
      const input = document.getElementById("search-input");
      if (input) input.value = q;
    }
    const cat = params.get("cat");
    if (cat && CATEGORY_GROUP_LABELS[cat]) {
      state.selectedCategoryGroup = cat;
    }
  } catch (e) {}
})();

// Khởi tạo giao diện ban đầu
renderTracker();
renderCategoryGroupPills();
renderSubCategoryPills();
renderStoreTabs();
renderProducts();
initCartUi();
autoOpenDailyStorePopup();

if (typeof fitSingleLineTagRows === "function") {
  let tagFitRaf = 0;
  const scheduleTagFit = () => {
    if (tagFitRaf) cancelAnimationFrame(tagFitRaf);
    tagFitRaf = requestAnimationFrame(() => {
      tagFitRaf = 0;
      fitSingleLineTagRows(document.getElementById("product-grid"));
    });
  };
  window.addEventListener("resize", scheduleTagFit);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleTagFit);
  }
}

 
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
  if (action === "compare" || action === "verify") {
    const product = CartStore.productById(productId);
    if (product) openCompareModal(product, action === "compare" ? "compare" : "verify");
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
    const filterSidebar = document.getElementById("filter-sidebar");
    if (filterSidebar && filterSidebar.classList.contains("open")) {
      closeFilterDrawer();
      return;
    }
    const drawer = document.getElementById("cart-drawer");
    if (drawer && drawer.classList.contains("open")) {
      closeCartDrawer();
      return;
    }
    if (isTrackerPopupOpen()) {
      closeTrackerPopup(true);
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