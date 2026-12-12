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
    { id: "mart_xanh", name: "Siêu thị Xanh Demo", type: "supermarket", meta: "Gian hàng siêu thị · Có mã QR quầy" },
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

function renderStoreTabs() {
  const container = document.getElementById("store-tabs");
  container.innerHTML = "";
  SAMPLE_DATA.stores.forEach((store) => {
    const count = store.id === "all"
      ? SAMPLE_DATA.products.length
      : SAMPLE_DATA.products.filter((p) => p.storeId === store.id).length;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `store-tab ${state.selectedStore === store.id ? "active" : ""}`;
    btn.innerHTML = `
      <div>
        <div class="store-tab-name">${store.name}</div>
        <div class="store-tab-meta">${store.meta}</div>
      </div>
      <span class="store-count">${count} món</span>
    `;
    btn.addEventListener("click", () => {
      state.selectedStore = store.id;
      renderStoreTabs();
      renderProducts();
    });
    container.appendChild(btn);
  });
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
    card.querySelector(".btn-track").addEventListener("click", () => recordGreenChoice(p));
    grid.appendChild(card);
  });
}

function recordGreenChoice(product) {
  state.tracker.grams += product.plasticSavedGrams;
  state.tracker.count += 1;
  saveTracker();
  renderTracker();
  showToast(
    "Đã ghi nhận Green Tracker!",
    `+${product.plasticSavedGrams}g nhựa được giảm từ "${product.name}".`
  );
}

// =========================================================
// 4. MODAL SO SÁNH CHÉO & MÃ QR / LINK CHUYỂN HƯỚNG
// =========================================================
function openCompareModal(product) {
  document.getElementById("modal-product-title").textContent = `${product.icon} ${product.name}`;
  document.getElementById("modal-product-sub").textContent =
    `Giá đồ thường tham chiếu: ${formatVND(product.conventionalPrice)}`;
  document.getElementById("modal-green-id").innerHTML = `
    <div class="green-id-title">Chứng nhận &amp; Tác động: Giảm ${product.plasticSavedGrams}g nhựa</div>
    <p class="eco-reason">${product.ecoReason}</p>
  `;

  const qrBox = document.getElementById("modal-qr-box");
  qrBox.classList.remove("visible");

  const items = [product, ...getSimilarProducts(product)].sort((a, b) => a.price - b.price);
  const minPrice = items[0].price;
  const offerList = document.getElementById("modal-offer-list");
  offerList.innerHTML = "";

  items.forEach((item) => {
    const isBest = item.price === minPrice;
    const store = SAMPLE_DATA.stores.find((s) => s.id === item.storeId);
    const row = document.createElement("div");
    row.className = `offer-item ${isBest ? "offer-best" : ""}`;
    const actionText = store.type === "supermarket" ? "Hiện mã QR quầy" : "Đến nơi bán";
    const viewingText = item.id === product.id ? " (đang xem)" : "";

    row.innerHTML = `
      <div>
        <div style="font-weight:700; font-size:14.5px;">
          ${item.storeName} ${isBest ? '<span class="eco-badge">Giá tốt nhất</span>' : ""}
        </div>
        <div style="font-size:12.5px; color:var(--muted);">${item.name}${viewingText} · ${item.note}</div>
      </div>
      <div style="display:flex; align-items:center; gap:10px;">
        <strong style="color:var(--primary-dark);">${formatVND(item.price)}</strong>
        <button type="button" class="btn btn-primary btn-offer-action">${actionText}</button>
      </div>
    `;

    row.querySelector(".btn-offer-action").addEventListener("click", () => {
      recordGreenChoice(item);
      if (store.type === "supermarket") {
        document.getElementById("qr-title").textContent = `Mã QR tại ${item.storeName}`;
        document.getElementById("qr-desc").textContent =
          `Vị trí: ${item.note}. Đưa mã này tại quầy để tích điểm Green Hub.`;
        qrBox.classList.add("visible");
      } else {
        showToast(
          "Chuyển hướng sang sàn TMĐT (Demo)",
          `Đang mở trang "${item.name}" tại ${item.storeName} với giá ${formatVND(item.price)}.`
        );
      }
    });

    offerList.appendChild(row);
  });

  document.getElementById("compare-modal").classList.add("open");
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
    "Nhắc nhở sống xanh từ Green Hub",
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