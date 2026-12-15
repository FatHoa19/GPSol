// =========================================================
// 1. DỮ LIỆU JSON MẪU (ĐỐI TÁC GIẢ LẬP + THẺ CĂN CƯỚC XANH)
// =========================================================
// Nhãn hiển thị cho từng filter (dùng để render thẻ xanh và tìm kiếm)
const FILTER_LABELS = {
  "biodegradable": "Tự hủy sinh học",
  "plastic-free": "Không nhựa",
  "fair-price": "Giá tương đương",
  "plant-based": "Gốc thực vật",
  "water-safe": "An toàn nguồn nước",
  "durable": "Dùng 5+ năm"
};

const SAMPLE_DATA = {
  stores: [
    { id: "all", name: "Tất cả gian hàng", meta: "Xem tổng hợp toàn hệ thống" },
    { id: "mart_xanh", name: "Siêu thị Xanh Demo", type: "supermarket", meta: "Gian hàng siêu thị · Mua trực tiếp tại quầy" },
    { id: "san_eco", name: "Sàn Eco Demo", type: "ecommerce", meta: "Gian hàng TMĐT · Chuyển link mua" }
  ],
  products: [
    {
      id: "p1",
      name: "Túi rác tự hủy sinh học (30 túi)",
      category: "trash-bag",
      icon: "🌿",
      storeId: "mart_xanh",
      storeName: "Siêu thị Xanh Demo",
      filters: ["biodegradable", "fair-price"],
      ecoReason: "Làm từ tinh bột ngô PLA, phân hủy hoàn toàn sau 6–12 tháng thay vì nhựa PE.",
      plasticSavedGrams: 120,
      price: 39000,
      conventionalPrice: 35000,
      note: "Kệ B2 - Tầng 1"
    },
    {
      id: "p2",
      name: "Bàn chải đánh răng thân tre",
      category: "toothbrush",
      icon: "🎋",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable", "fair-price"],
      ecoReason: "Cán tre tự nhiên xử lý nhiệt, thay thế hoàn toàn cán nhựa PP khó tái chế.",
      plasticSavedGrams: 45,
      price: 25000,
      conventionalPrice: 24000,
      note: "Freeship đơn từ 99k"
    },
    {
      id: "p3",
      name: "Nước rửa chén sinh học bồ hòn 500ml",
      category: "dish-soap",
      icon: "🫧",
      storeId: "mart_xanh",
      storeName: "Siêu thị Xanh Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Chiết xuất saponin từ quả bồ hòn, không chất tẩy SLS/SLES gây hại thủy sinh.",
      plasticSavedGrams: 95,
      price: 68000,
      conventionalPrice: 52000,
      note: "Có trạm refill giảm 10%"
    },
    {
      id: "p4",
      name: "Bộ 4 ống hút inox kèm cọ rửa",
      category: "straw",
      icon: "🥤",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "fair-price", "durable"],
      ecoReason: "Inox 304 an toàn thực phẩm, thay thế hàng trăm ống hút nhựa dùng một lần.",
      plasticSavedGrams: 150,
      price: 49000,
      conventionalPrice: 45000,
      note: "Tặng túi vải đựng"
    },
    {
      id: "p5",
      name: "Hộp cơm bã mía 1 ngăn (20 hộp)",
      category: "food-box",
      icon: "🥡",
      storeId: "mart_xanh",
      storeName: "Siêu thị Xanh Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Ép từ sợi bã mía tự nhiên, chịu nhiệt tới 100°C và không sinh độc tố như hộp xốp.",
      plasticSavedGrams: 200,
      price: 54000,
      conventionalPrice: 36000,
      note: "Kệ C1 - Đồ dùng 1 lần"
    },
    {
      id: "p6",
      name: "Túi vải canvas đi chợ gấp gọn",
      category: "shopping-bag",
      icon: "🛍️",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "fair-price"],
      ecoReason: "Vải cotton thô chịu tải 10kg, giúp từ chối trung bình 3–5 túi nilon mỗi lần đi chợ.",
      plasticSavedGrams: 80,
      price: 35000,
      conventionalPrice: 35000,
      note: "Nhiều màu lựa chọn"
    },
    {
      id: "p7",
      name: "Túi rác phân hủy sinh học PLA (30 túi)",
      icon: "🌱",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      category: "trash-bag",
      filters: ["biodegradable"],
      ecoReason: "Sản xuất từ bột ngô, phân hủy trong môi trường ủ compost, không chứa hạt vi nhựa.",
      plasticSavedGrams: 120,
      price: 42000,
      conventionalPrice: 35000,
      note: "Giao nhanh 2h"
    },
    {
      id: "p8",
      name: "Bàn chải tre than hoạt tính",
      icon: "🎋",
      storeId: "mart_xanh",
      storeName: "Siêu thị Xanh Demo",
      category: "toothbrush",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Cán tre mộc, lông chải sợi than hoạt tính, phần cán phân hủy hoàn toàn sau khi bỏ.",
      plasticSavedGrams: 45,
      price: 28000,
      conventionalPrice: 24000,
      note: "Kệ Chăm sóc cá nhân"
    },
    {
      id: "p9",
      name: "Nước rửa chén enzyme vỏ cam 500ml",
      icon: "🫧",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      category: "dish-soap",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Enzyme từ vỏ cam chanh, không chứa SLS/SLES và an toàn cho hệ sinh vật thủy sinh.",
      plasticSavedGrams: 95,
      price: 72000,
      conventionalPrice: 52000,
      note: "Gian hàng chính hãng"
    },
    {
      id: "p10",
      name: "Bộ 4 ống hút inox cong kèm cọ rửa",
      icon: "🥤",
      storeId: "mart_xanh",
      storeName: "Siêu thị Xanh Demo",
      category: "straw",
      filters: ["plastic-free", "durable"],
      ecoReason: "Inox 304 dùng được nhiều năm, thay thế hàng trăm ống hút nhựa dùng một lần.",
      plasticSavedGrams: 150,
      price: 55000,
      conventionalPrice: 45000,
      note: "Kệ Gia dụng xanh"
    },
    {
      id: "p11",
      name: "Hộp cơm giấy bã mía 2 ngăn (20 hộp)",
      icon: "🥡",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      category: "food-box",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Ép từ sợi bã mía, chịu nhiệt và dầu mỡ tốt, thay thế hộp xốp dùng một lần.",
      plasticSavedGrams: 200,
      price: 58000,
      conventionalPrice: 36000,
      note: "Giao trong ngày"
    },
    {
      id: "p12",
      name: "Túi vải bố đi chợ quai dài",
      icon: "🛍️",
      storeId: "mart_xanh",
      storeName: "Siêu thị Xanh Demo",
      category: "shopping-bag",
      filters: ["plastic-free", "fair-price"],
      ecoReason: "Vải bố dày chịu tải tốt, dùng lại nhiều lần thay cho túi nilon đi chợ.",
      plasticSavedGrams: 80,
      price: 39000,
      conventionalPrice: 35000,
      note: "Ngay quầy thu ngân"
    }
  ]
};

// =========================================================
// 2. QUẢN LÝ TRẠNG THÁI & LOCALSTORAGE (GREEN TRACKER)
// =========================================================
const STORAGE_KEY = "greenhub_tracker_v1";
const WEEKLY_GOAL_GRAMS = 500;

const state = {
  selectedStore: "all",
  selectedFilter: "all",
  searchQuery: "",
  tracker: loadTracker()
};

function loadTracker() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        grams: Number(parsed.grams) || 0,
        count: Number(parsed.count) || 0
      };
    }
  } catch (e) {
    // An toàn nếu trình duyệt chặn localStorage
  }
  return { grams: 0, count: 0 };
}

function saveTracker() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tracker));
  } catch (e) {
    // Bỏ qua nếu không ghi được
  }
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

// =========================================================
// 3. RENDER GIAO DIỆN
// =========================================================
function renderTracker() {
  const { grams, count } = state.tracker;
  const pct = Math.min(100, Math.round((grams / WEEKLY_GOAL_GRAMS) * 100));
  document.getElementById("tracker-grams").textContent = `${grams}g`;
  document.getElementById("tracker-count").textContent = count;
  document.getElementById("tracker-percent").textContent = `${pct}% (${grams} / ${WEEKLY_GOAL_GRAMS}g)`;
  document.getElementById("tracker-bar").style.width = `${pct}%`;
}

function updateActiveStoreTab() {
  document.querySelectorAll("#store-tabs .store-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.storeId === state.selectedStore);
  });
}

function renderStoreTabs() {
  const container = document.getElementById("store-tabs");
  if (container.children.length === 0) {
    SAMPLE_DATA.stores.forEach((store) => {
      const count = store.id === "all"
        ? SAMPLE_DATA.products.length
        : SAMPLE_DATA.products.filter((p) => p.storeId === store.id).length;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "store-tab";
      btn.dataset.storeId = store.id;
      btn.title = "Nhấp để xem sản phẩm · Nháy đúp để xem lượt ghé hôm nay";
      btn.innerHTML = `
        <div>
          <div class="store-tab-name">${store.name}</div>
          <div class="store-tab-meta">${store.meta}</div>
        </div>
        <span class="store-count">${count} món</span>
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

// Sản phẩm cùng category (chỉ lấy từ catalog thật), trừ chính nó
function getSimilarProducts(product) {
  return SAMPLE_DATA.products.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
}

function getFilteredProducts() {
  const q = state.searchQuery.trim().toLowerCase();
  return SAMPLE_DATA.products.filter((p) => {
    const matchStore = state.selectedStore === "all" || p.storeId === state.selectedStore;
    const matchFilter = state.selectedFilter === "all" || p.filters.includes(state.selectedFilter);
    const matchQuery = !q ||
      p.name.toLowerCase().includes(q) ||
      p.ecoReason.toLowerCase().includes(q) ||
      p.filters.some((f) => (FILTER_LABELS[f] || f).toLowerCase().includes(q));
    return matchStore && matchFilter && matchQuery;
  });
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
        Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại. Hãy thử xóa từ khóa hoặc chọn "Tất cả gian hàng".
      </div>
    `;
    return;
  }

  items.forEach((p) => {
    const diff = p.price - p.conventionalPrice;
    const compareText = diff <= 0
      ? "Bằng giá đồ thường"
      : `+${formatVND(diff)} so với đồ thường`;

    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="card-top">
        <div class="product-icon" aria-hidden="true">${p.icon}</div>
        <span class="store-chip">${p.storeName}</span>
      </div>
      <h3 class="product-name">${p.name}</h3>
      <div class="green-id-box">
        <div class="green-id-title">Thẻ căn cước xanh · Giảm ${p.plasticSavedGrams}g nhựa</div>
        <div class="badge-row">
          ${p.filters.map((f) => `<span class="eco-badge">${FILTER_LABELS[f] || f}</span>`).join("")}
        </div>
        <p class="eco-reason">${p.ecoReason}</p>
        <button type="button" class="btn btn-soft btn-impact">🌍 Lợi ích môi trường</button>
      </div>
      <div class="price-row">
        <span class="price-main">${formatVND(p.price)}</span>
        <span class="price-compare">${compareText}</span>
      </div>
      <div class="card-actions">
        <button type="button" class="btn btn-outline btn-compare">So sánh giá</button>
        <button type="button" class="btn btn-primary btn-track">Chọn (+${p.plasticSavedGrams}g)</button>
      </div>
    `;

    card.querySelector(".btn-compare").addEventListener("click", () => openCompareModal(p));
    card.querySelector(".btn-impact").addEventListener("click", () => openImpactModal(p));
    card.querySelector(".btn-track").addEventListener("click", () => recordGreenChoice(p));
    grid.appendChild(card);
  });
}

function recordGreenChoice(product) {
  state.tracker.grams += product.plasticSavedGrams;
  state.tracker.count += 1;
  saveTracker();
  renderTracker();

  if (dailyStoreStats.statsByStore[product.storeId]) {
    dailyStoreStats.statsByStore[product.storeId].gramsSaved += product.plasticSavedGrams;
    saveDailyStoreStats();
  }

  showToast(
    "Đã ghi nhận Green Tracker!",
    `+${product.plasticSavedGrams}g nhựa được giảm từ "${product.name}".`
  );
}

// =========================================================
// 4. MODAL SO SÁNH GIÁ GIỮA CÁC SẢN PHẨM CÙNG LOẠI
// =========================================================
function openCompareModal(product) {
  document.getElementById("modal-product-title").textContent = `${product.icon} ${product.name}`;
  document.getElementById("modal-product-sub").textContent =
    `Giá đồ thường tham chiếu: ${formatVND(product.conventionalPrice)}`;
  document.getElementById("modal-green-id").innerHTML = `
    <div class="green-id-title">Chứng nhận &amp; Tác động: Giảm ${product.plasticSavedGrams}g nhựa</div>
    <p class="eco-reason">${product.ecoReason}</p>
  `;

  const items = [product, ...getSimilarProducts(product)].sort((a, b) => a.price - b.price);
  const minPrice = items[0].price;
  const offerList = document.getElementById("modal-offer-list");
  offerList.innerHTML = "";

  items.forEach((item) => {
    const isBest = item.price === minPrice;
    const store = SAMPLE_DATA.stores.find((s) => s.id === item.storeId);
    const row = document.createElement("div");
    row.className = `offer-item ${isBest ? "offer-best" : ""}`;
    const actionButton = store.type === "supermarket"
      ? ""
      : '<button type="button" class="btn btn-primary btn-offer-action">Đến nơi bán</button>';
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
        <button type="button" class="btn btn-soft btn-impact-row">🌍 Lợi ích môi trường</button>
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

// =========================================================
// 4b. POPUP "LỢI ÍCH MÔI TRƯỜNG" (đồ họa so sánh tác động)
// =========================================================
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

// =========================================================
// 4c. THỐNG KÊ LƯỢT GHÉ GIAN HÀNG THEO NGÀY (AUTO 1 LẦN/NGÀY hoặc DBLCLICK)
// =========================================================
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
      visits: 160 + idx * 55, // Số liệu giả lập đầu ngày cho demo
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
  try {
    const raw = localStorage.getItem(STORE_STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.date === today && parsed.statsByStore) {
        return parsed;
      }
      // Sang ngày mới: reset số liệu ngày mới nhưng giữ nguyên danh sách đang theo dõi
      return createInitialDailyStats(today, parsed.followedStores);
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
      <p class="impact-foot">
        Mẹo: Nháy đúp vào từng gian hàng bên dưới để xem riêng hoặc tắt/bật theo dõi.
      </p>
    `;
  } else {
    const store = partnerStores.find((s) => s.id === storeId);
    const st = dailyStoreStats.statsByStore[storeId];
    const isFollowed = dailyStoreStats.followedStores.includes(storeId);

    titleEl.textContent = `🏪 ${store.name}`;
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
      <p class="impact-foot">Popup gian hàng lẻ chỉ mở khi bạn nháy đúp để tránh làm phiền.</p>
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

// =========================================================
// 5. GẮN SỰ KIỆN ĐIỀU KHIỂN
// =========================================================
document.getElementById("search-input").addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderProducts();
});

document.getElementById("btn-clear-search").addEventListener("click", () => {
  state.searchQuery = "";
  state.selectedFilter = "all";
  state.selectedStore = "all";
  document.getElementById("search-input").value = "";
  document.querySelectorAll("#filter-pills .pill").forEach((el) => {
    el.classList.toggle("active", el.dataset.filter === "all");
  });
  renderStoreTabs();
  renderProducts();
});

document.querySelectorAll("#filter-pills .pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    state.selectedFilter = pill.dataset.filter;
    document.querySelectorAll("#filter-pills .pill").forEach((el) => el.classList.remove("active"));
    pill.classList.add("active");
    renderProducts();
  });
});

document.getElementById("btn-reset-tracker").addEventListener("click", () => {
  state.tracker = { grams: 0, count: 0 };
  saveTracker();
  renderTracker();
  showToast("Đã đặt lại Green Tracker", "Bộ đếm tác động xanh đã về 0g để bạn test lại.");
});

document.getElementById("btn-notify").addEventListener("click", () => {
  showToast(
    "Nhắc nhở sống xanh từ GPSol",
    "Hôm nay đi siêu thị? Đừng quên chọn Túi rác tự hủy hoặc mang túi vải để giảm thêm 80g nhựa nhé!"
  );
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Green Hub", {
      body: "Gợi ý hôm nay: Túi rác tự hủy sinh học đang có giá tốt tại Siêu thị Xanh Demo!"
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

document.getElementById("btn-view-json").addEventListener("click", () => {
  document.getElementById("json-preview").textContent = JSON.stringify(SAMPLE_DATA, null, 2);
  document.getElementById("json-modal").classList.add("open");
});

document.getElementById("btn-close-json").addEventListener("click", () => {
  document.getElementById("json-modal").classList.remove("open");
});

document.getElementById("json-modal").addEventListener("click", (e) => {
  if (e.target.id === "json-modal") {
    e.currentTarget.classList.remove("open");
  }
});

// Khởi tạo giao diện ban đầu
renderTracker();
renderStoreTabs();
renderProducts();
autoOpenDailyStorePopup();