// DỮ LIỆU DÙNG CHUNG (index.html + product.html + cart.html + orders.html)
// 56 SẢN PHẨM XANH & THUẦN CHAY (31 Gia dụng hữu cơ & đồ dùng xanh + 25 Mỹ phẩm xanh & thuần chay)
// Nhãn hiển thị cho từng filter (dùng để render thẻ xanh và tìm kiếm)
const FILTER_LABELS = {
  "biodegradable": "Tự hủy sinh học",
  "plastic-free": "Không nhựa",
  "fair-price": "Giá tương đương",
  "plant-based": "Gốc thực vật",
  "water-safe": "An toàn nguồn nước",
  "durable": "Dùng 5+ năm"
};

// Cây danh mục 2 cấp chuẩn TMĐT: 2 ngành lớn -> 6 nhóm con
const CATEGORY_SECTIONS = [
  {
    id: "eco-home",
    label: "Gia dụng xanh",
    children: [
      { id: "kitchen", label: "Nhà bếp" },
      { id: "home", label: "Nhà cửa & Giặt giũ" },
      { id: "on-the-go", label: "Mang đi & Ăn uống" }
    ]
  },
  {
    id: "eco-beauty",
    label: "Mỹ phẩm & Chăm sóc cá nhân",
    children: [
      { id: "skincare", label: "Chăm sóc da mặt" },
      { id: "bath-body", label: "Tắm & gội" },
      { id: "oral-care", label: "Chăm sóc răng miệng" }
    ]
  }
];

const CATEGORY_GROUPS = [
  { id: "all", label: "Tất cả" },
  ...CATEGORY_SECTIONS.flatMap((section) => section.children)
];

const CATEGORY_GROUP_TO_SECTION = CATEGORY_SECTIONS.reduce((acc, section) => {
  section.children.forEach((child) => {
    acc[child.id] = section.id;
  });
  return acc;
}, {});

const CATEGORY_GROUP_LABELS = (() => {
  const map = { all: "Tất cả" };
  CATEGORY_SECTIONS.forEach((section) => {
    map[section.id] = section.label;
    section.children.forEach((child) => {
      map[child.id] = child.label;
    });
  });
  return map;
})();

// Nhãn hiển thị cho các phân loại & công dụng cụ thể (phần tử category[1...])
const SUBCATEGORY_LABELS = {
  // Mỹ phẩm & chăm sóc cá nhân (category[1])
  "micellar-water": "Tẩy trang",
  "face-wash": "Rửa mặt",
  "exfoliator": "Tẩy tế bào chết",
  "toner": "Nước cân bằng (Toner)",
  "face-mask": "Mặt nạ",
  "serum": "Tinh chất (Serum)",
  "moisturizer": "Dưỡng ẩm",
  "sunscreen": "Chống nắng",
  "hair-care": "Chăm sóc tóc",
  "body-care": "Chăm sóc cơ thể",
  "lip-care": "Dưỡng & chăm sóc môi",
  "toothbrush": "Bàn chải tre",

  // Gia dụng xanh (category[1])
  "dish-soap": "Nước rửa chén",
  "dishwasher": "Cho máy rửa chén",
  "food-wash": "Rửa rau củ & thực phẩm",
  "kitchen-spray": "Xịt lau nhà bếp",
  "kitchen-gloves": "Găng tay nhà bếp",
  "loofah": "Xơ mướp & khăn rửa chén",
  "beeswax-wrap": "Bảo quản thực phẩm",
  "laundry-sheet": "Giặt xả sinh học",
  "floor-cleaner": "Lau sàn sinh học",
  "hand-soap": "Nước rửa tay hữu cơ",
  "toilet-cleaner": "Tẩy rửa bồn cầu",
  "trash-bag": "Túi rác sinh học",
  "water-bottle": "Bình giữ nhiệt",
  "straw": "Ống hút xanh",
  "food-box": "Đĩa & đồ bã mía",
  "wooden-cutlery": "Dao thìa dĩa sinh học",
  "shopping-bag": "Túi đi chợ xanh",

  // Công dụng & đối tượng cụ thể (category[2...])
  "sensitive-skin": "Da nhạy cảm",
  "unisex": "Unisex",
  "kids": "Cho bé / Trẻ em",
  "family": "Gia đình",
  "office": "Văn phòng",
  "travel": "Du lịch & Dã ngoại",
  "refill": "Refill / Tiết kiệm",
  "takeaway": "Đồ ăn mang đi",
  "baking": "Sơ chế & Nấu nướng",
  "grocery": "Đi chợ & Thực phẩm"
};

function getProductCategories(product) {
  if (!product || !product.category) return [];
  return Array.isArray(product.category) ? product.category : [product.category];
}

function getCategoryGroup(product) {
  const cats = getProductCategories(product);
  return cats[0] || "";
}

function getCategorySection(product) {
  const groupId = getCategoryGroup(product);
  return CATEGORY_GROUP_TO_SECTION[groupId] || "";
}

function matchesCategorySelection(product, selectionId) {
  if (!selectionId || selectionId === "all") return true;
  if (getCategoryGroup(product) === selectionId) return true;
  return getCategorySection(product) === selectionId;
}

function getPrimaryCategory(product) {
  const cats = getProductCategories(product);
  return cats.length > 1 ? cats[1] : (cats[0] || "");
}

function getSubCategories(product) {
  const cats = getProductCategories(product);
  return cats.length > 1 ? cats.slice(1) : cats;
}

function getProductShortTags(product) {
  if (!product || !Array.isArray(product.shortTags)) return [];
  return product.shortTags.map((s) => String(s || "").trim()).filter(Boolean);
}

function escapeCardHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fitSingleLineTagRows(root) {
  const scope = root || document;
  if (!scope || typeof scope.querySelectorAll !== "function") return;

  scope.querySelectorAll(".badge-row--clean").forEach((row) => {
    const items = Array.from(row.querySelectorAll("[data-tag-item]"));
    const moreEl = row.querySelector("[data-tag-more]");
    if (!items.length) return;

    row.classList.remove("is-single-tag");
    items.forEach((el) => { el.hidden = false; });
    if (moreEl) {
      moreEl.hidden = true;
      moreEl.textContent = "";
    }

    const maxW = row.clientWidth;
    if (!maxW) return;
    if (row.scrollWidth <= maxW + 1) {
      if (items.length === 1) row.classList.add("is-single-tag");
      return;
    }

    if (moreEl) moreEl.hidden = false;
    let hiddenCount = 0;
    for (let i = items.length - 1; i >= 1; i--) {
      items[i].hidden = true;
      hiddenCount += 1;
      if (moreEl) moreEl.textContent = `+${hiddenCount}`;
      if (row.scrollWidth <= maxW + 1) break;
    }
    if (items.length - hiddenCount <= 1) {
      row.classList.add("is-single-tag");
    }
  });

  scope.querySelectorAll(".short-tags-row").forEach((row) => {
    const items = Array.from(row.querySelectorAll("[data-short-tag]"));
    if (!items.length) return;

    row.classList.remove("is-single-tag");
    items.forEach((el) => { el.hidden = false; });

    const maxW = row.clientWidth;
    if (!maxW) return;
    if (row.scrollWidth <= maxW + 1) {
      if (items.length === 1) row.classList.add("is-single-tag");
      return;
    }

    let visibleCount = items.length;
    for (let i = items.length - 1; i >= 1; i--) {
      items[i].hidden = true;
      visibleCount -= 1;
      if (row.scrollWidth <= maxW + 1) break;
    }
    if (visibleCount <= 1) {
      row.classList.add("is-single-tag");
    }
  });
}

function getProductVariants(product) {
  if (!product) return [];
  if (Array.isArray(product.variants) && product.variants.length) {
    return product.variants;
  }
  return [
    {
      label: "Tiêu chuẩn",
      price: product.price,
      conventionalPrice: product.conventionalPrice,
      plasticSavedGrams: product.plasticSavedGrams
    }
  ];
}

function getDefaultVariant(product) {
  const variants = getProductVariants(product);
  return variants.find((v) => v.isDefault) || variants[0] || null;
}

function getCheapestVariant(product) {
  const variants = getProductVariants(product);
  if (!variants.length) return null;
  return variants.reduce((best, v) => {
    const bestPrice = Number(best?.price) || Infinity;
    const vPrice = Number(v?.price) || Infinity;
    return vPrice < bestPrice ? v : best;
  }, variants[0]);
}

function getProductPriceRange(product) {
  const variants = getProductVariants(product);
  const prices = variants.map((v) => Number(v.price) || 0).filter((n) => n > 0);
  if (!prices.length) {
    const p = Number(product?.price) || 0;
    return { min: p, max: p };
  }
  return {
    min: Math.min(...prices),
    max: Math.max(...prices)
  };
}

const SAMPLE_DATA = {
  stores: [
    { id: "all", name: "Tất cả gian hàng", meta: "" },
    {
      id: "san_eco",
      name: "Sàn Eco Demo",
      type: "ecommerce",
      meta: "Sàn TMĐT · Hóa đơn điện tử & chuyển link mua",
      warehouse: { name: "Kho Sàn Eco · Q.11", coords: [10.7620, 106.6520] },
      delivery: { fee: 22000, freeFrom: 250000, eta: "Giao 1–2 ngày" }
    },
    {
      id: "san_xanh_mall",
      name: "Sàn Xanh Mall Demo",
      type: "ecommerce",
      meta: "Sàn TMĐT · Giao nhanh 2h & freeship xanh",
      warehouse: { name: "Kho Xanh Mall · Tân Bình", coords: [10.7985, 106.6495] },
      delivery: { fee: 30000, freeFrom: 300000, eta: "Giao nhanh 2h" }
    },
    {
      id: "san_thuan_tu_nhien",
      name: "Sàn Thuần Tự Nhiên Demo",
      type: "ecommerce",
      meta: "Sàn TMĐT · Gian hàng chính hãng thuần chay",
      warehouse: { name: "Kho Thuần Tự Nhiên · Thủ Đức", coords: [10.8420, 106.7580] },
      delivery: { fee: 18000, freeFrom: 200000, eta: "Giao 2–3 ngày" }
    }
  ],
  pickupPoints: [
    {
      id: "pp_locker_q10",
      name: "Tủ locker Q.10",
      network: "Locker 24/7",
      address: "285 Cách Mạng Tháng 8, P.12, Q.10",
      coords: [10.7760, 106.6680],
      hours: "24/7"
    },
    {
      id: "pp_point_q3",
      name: "GPSol Point Q.3",
      network: "Điểm lấy hàng",
      address: "92 Võ Văn Tần, P.6, Q.3",
      coords: [10.7797, 106.6900],
      hours: "08:00 – 20:00"
    },
    {
      id: "pp_store_ben_thanh",
      name: "Cửa hàng tiện lợi Bến Thành",
      network: "Đối tác bán lẻ",
      address: "38 Lê Lợi, P. Bến Thành, Q.1",
      coords: [10.7712, 106.6980],
      hours: "06:00 – 23:00"
    },
    {
      id: "pp_post_phu_nhuan",
      name: "Bưu cục Phú Nhuận",
      network: "Bưu cục",
      address: "180 Phan Xích Long, P.2, Phú Nhuận",
      coords: [10.7990, 106.6860],
      hours: "07:30 – 19:00"
    },
    {
      id: "pp_point_tan_binh",
      name: "GPSol Point Tân Bình",
      network: "Điểm lấy hàng",
      address: "145 Trường Chinh, P.12, Tân Bình",
      coords: [10.8010, 106.6410],
      hours: "07:00 – 21:00"
    },
    {
      id: "pp_locker_thu_duc",
      name: "Tủ locker Thủ Đức",
      network: "Locker 24/7",
      address: "88 Võ Văn Ngân, P. Bình Thọ, TP. Thủ Đức",
      coords: [10.8505, 106.7719],
      hours: "24/7"
    }
  ],
  origin: { label: "Vị trí giả lập · Q.10", coords: [10.7740, 106.6650] },
  products: [
    // =========================================================================
    // PHẦN A: GIA DỤNG HỮU CƠ & ĐỒ DÙNG XANH (31 SẢN PHẨM)
    // =========================================================================

    // --- 1. Tẩy rửa & chăm sóc nhà cửa (STT 1–14) ---
    {
      id: "p1",
      name: "Nước rửa chén enzyme sinh học từ vỏ dứa",
      category: ["kitchen", "dish-soap", "family", "refill"],
      icon: "🫧",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Không hóa chất công nghiệp, dịu nhẹ da tay, mùi dứa tự nhiên.",
      shortTags: ["Không hóa chất","Dịu nhẹ da tay","Mùi dứa tự nhiên"],
      plasticSavedGrams: 95,
      price: 68000,
      conventionalPrice: 52000,
      note: "Enzyme lên men tự nhiên · Có can refill 3,8L & 10L",
      rating: 4.5,
      soldCount: 1240,
      publishedDate: "2026-12-20",
      claims: ["haccp_iso_quality", "ocop_vn"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml", price: 17000, conventionalPrice: 15000, plasticSavedGrams: 25, note: "Bộ dùng thử 26.000₫" },
        { label: "500ml", price: 68000, conventionalPrice: 52000, plasticSavedGrams: 95, priceRange: "68.000₫ – 83.000₫", isDefault: true },
        { label: "Can 3,8L", price: 325000, conventionalPrice: 260000, plasticSavedGrams: 340, priceRange: "325.000₫ – 450.000₫" },
        { label: "10L (Refill)", price: 750000, conventionalPrice: 620000, plasticSavedGrams: 720, priceRange: "750.000₫ – 900.000₫" }
      ]
    },
    {
      id: "p2",
      name: "Nước rửa chén & rửa bình sữa ăn dặm cho bé",
      category: ["kitchen", "dish-soap", "kids", "family"],
      icon: "🍼",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Chiết xuất bồ hòn và acid hữu cơ dứa, an toàn cho đồ ăn dặm.",
      shortTags: ["An toàn cho bé","Chiết xuất bồ hòn","Chuẩn Ecocert"],
      plasticSavedGrams: 85,
      price: 130000,
      conventionalPrice: 115000,
      note: "An toàn đồ ăn dặm cho bé · Đạt chuẩn Ecocert",
      rating: 4.3,
      soldCount: 890,
      publishedDate: "2026-12-18",
      claims: ["ecocert_ecodetergent"],
      variantTitle: "Dung tích & Combo",
      variants: [
        { label: "100ml (mẫu thử)", price: 29000, conventionalPrice: 26000, plasticSavedGrams: 20 },
        { label: "465ml", price: 130000, conventionalPrice: 115000, plasticSavedGrams: 85, isDefault: true },
        { label: "500ml (Combo 2 chai)", price: 189000, conventionalPrice: 175000, plasticSavedGrams: 165 },
        { label: "3,8L (Can lớn)", price: 640000, conventionalPrice: 540000, plasticSavedGrams: 410 }
      ]
    },
    {
      id: "p3",
      name: "Gel rửa chén chuyên dụng cho máy rửa chén",
      category: ["kitchen", "dishwasher", "family"],
      icon: "✨",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "water-safe"],
      ecoReason: "Khử mùi hôi, hạn chế đóng cặn, không dùng để rửa tay.",
      shortTags: ["Dùng cho máy","Hạn chế đóng cặn","Khử mùi hôi"],
      plasticSavedGrams: 90,
      price: 165000,
      conventionalPrice: 155000,
      note: "Chuyên dụng cho máy rửa chén · Không dùng rửa tay",
      rating: 4.7,
      soldCount: 520,
      publishedDate: "2026-12-14",
      claims: ["haccp_iso_quality"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml", price: 30000, conventionalPrice: 28000, plasticSavedGrams: 25, priceRange: "30.000₫ – 35.000₫" },
        { label: "500ml", price: 165000, conventionalPrice: 155000, plasticSavedGrams: 90, isDefault: true },
        { label: "Can 2L", price: 440000, conventionalPrice: 410000, plasticSavedGrams: 260 }
      ]
    },
    {
      id: "p4",
      name: "Nước hỗ trợ làm bóng bát đĩa cho máy rửa chén",
      category: ["kitchen", "dishwasher", "family"],
      icon: "💧",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "water-safe", "fair-price"],
      ecoReason: "Hỗ trợ làm khô nhanh và tăng độ bóng chén đĩa thủy tinh/sứ.",
      shortTags: ["Khô nhanh","Sáng bóng ly sứ","Chuẩn Ecocert"],
      plasticSavedGrams: 75,
      price: 125000,
      conventionalPrice: 120000,
      note: "Giúp bát đĩa thủy tinh/sứ khô nhanh sáng bóng",
      rating: 4.5,
      soldCount: 240,
      publishedDate: "2026-11-28",
      claims: ["ecocert_ecodetergent", "epa_safer_choice"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml (mẫu thử)", price: 25000, conventionalPrice: 24000, plasticSavedGrams: 20 },
        { label: "500ml", price: 125000, conventionalPrice: 120000, plasticSavedGrams: 75, isDefault: true }
      ]
    },
    {
      id: "p5",
      name: "Muối làm mềm nước cho máy rửa chén",
      category: ["kitchen", "dishwasher", "family"],
      icon: "🧂",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["water-safe", "fair-price"],
      ecoReason: "Giảm độ cứng nước, ngăn cặn vôi bám trong máy rửa chén.",
      shortTags: ["Ngăn cặn vôi","Làm mềm nước","Bảo vệ máy"],
      plasticSavedGrams: 110,
      price: 155000,
      conventionalPrice: 150000,
      note: "Bảo vệ máy rửa chén khỏi cặn vôi",
      rating: 4.7,
      soldCount: 410,
      publishedDate: "2026-12-04",
      claims: ["iso_9001", "eu_ecolabel"],
      variantTitle: "Khối lượng",
      variants: [
        { label: "500g (dùng thử)", price: 39000, conventionalPrice: 38000, plasticSavedGrams: 30 },
        { label: "Túi 2kg", price: 155000, conventionalPrice: 150000, plasticSavedGrams: 110, priceRange: "155.000₫ – 199.000₫", isDefault: true }
      ]
    },
    {
      id: "p6",
      name: "Nước rửa chén thảo mộc / bồ hòn hương quýt & trà xanh",
      category: ["kitchen", "dish-soap", "family", "refill"],
      icon: "🍊",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "97% gốc thực vật (với bản thảo mộc 750ml); không paraben, ít bọt.",
      shortTags: ["Không paraben","Ít bọt dễ xả","97% thực vật"],
      plasticSavedGrams: 105,
      price: 62000,
      conventionalPrice: 58000,
      note: "Nhiều dung tích từ 300ml đến can 5L tiết kiệm",
      rating: 4.8,
      soldCount: 675,
      publishedDate: "2026-12-11",
      claims: ["usda_biobased", "ecocert_ecodetergent", "epa_safer_choice"],
      variantTitle: "Dung tích / Khối lượng",
      variants: [
        { label: "300ml", price: 12500, conventionalPrice: 14000, plasticSavedGrams: 40 },
        { label: "750ml", price: 62000, conventionalPrice: 58000, plasticSavedGrams: 105, priceRange: "62.000₫ – 65.000₫", isDefault: true },
        { label: "800ml", price: 49000, conventionalPrice: 50000, plasticSavedGrams: 110 },
        { label: "Túi 2L", price: 109000, conventionalPrice: 105000, plasticSavedGrams: 220 },
        { label: "Can 3,6L", price: 172900, conventionalPrice: 170000, plasticSavedGrams: 320 },
        { label: "Can 3,8kg", price: 118900, conventionalPrice: 125000, plasticSavedGrams: 340 },
        { label: "Can 4,2L", price: 200000, conventionalPrice: 195000, plasticSavedGrams: 370 },
        { label: "Can 5L", price: 229000, conventionalPrice: 225000, plasticSavedGrams: 430 }
      ]
    },
    {
      id: "p7",
      name: "Nước giặt enzyme sinh học hương cam / bạc hà",
      category: ["home", "laundry-sheet", "sensitive-skin", "kids", "family"],
      icon: "🧺",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Dịu nhẹ cho da nhạy cảm, quần áo em bé và đồ lụa.",
      shortTags: ["Cho da nhạy cảm","An toàn đồ bé","Dùng được đồ lụa"],
      plasticSavedGrams: 190,
      price: 155000,
      conventionalPrice: 140000,
      note: "An toàn đồ em bé & da nhạy cảm · Hương cam / bạc hà",
      rating: 4.2,
      soldCount: 940,
      publishedDate: "2026-12-21",
      claims: ["haccp_iso_quality", "eu_ecolabel"],
      variantTitle: "Dung tích / Phiên bản",
      variants: [
        { label: "100ml", price: 18000, conventionalPrice: 16000, plasticSavedGrams: 25, priceRange: "18.000₫ – 19.000₫" },
        { label: "300ml", price: 15000, conventionalPrice: 18000, plasticSavedGrams: 45 },
        { label: "2L", price: 155000, conventionalPrice: 140000, plasticSavedGrams: 190, isDefault: true },
        { label: "3,5L (Bạc hà)", price: 430000, conventionalPrice: 360000, plasticSavedGrams: 310 },
        { label: "5L", price: 275000, conventionalPrice: 260000, plasticSavedGrams: 420 }
      ]
    },
    {
      id: "p8",
      name: "Nước xả vải hữu cơ hương nhài / hương bưởi",
      category: ["home", "laundry-sheet", "family"],
      icon: "🌸",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Làm mềm vải và giữ màu quần áo bằng tinh dầu thiên nhiên.",
      shortTags: ["Làm mềm vải","Giữ màu quần áo","Tinh dầu tự nhiên"],
      plasticSavedGrams: 180,
      price: 245000,
      conventionalPrice: 195000,
      note: "Giá niêm yết 299.000₫ · Tinh dầu hoa nhài / bưởi",
      rating: 5.0,
      soldCount: 310,
      publishedDate: "2026-11-30",
      claims: ["ecocert_ecodetergent", "usda_biobased"],
      variantTitle: "Dung tích & Mùi hương",
      variants: [
        { label: "200ml (mẫu thử)", price: 25000, conventionalPrice: 20000, plasticSavedGrams: 25 },
        { label: "Can 2L · Hương nhài", price: 245000, conventionalPrice: 195000, plasticSavedGrams: 180, note: "Giá niêm yết 299.000₫", isDefault: true },
        { label: "Can 2L · Hương bưởi", price: 245000, conventionalPrice: 195000, plasticSavedGrams: 180, note: "Giá niêm yết 299.000₫" }
      ]
    },
    {
      id: "p9",
      name: "Nước lau sàn sinh học hương sả chanh / quế",
      category: ["home", "floor-cleaner", "family"],
      icon: "🍋",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Khử mùi, hỗ trợ xua đuổi muỗi kiến bằng tinh dầu sả chanh/quế.",
      shortTags: ["Xua muỗi kiến","Khử mùi tự nhiên","Tinh dầu sả quế"],
      plasticSavedGrams: 120,
      price: 98000,
      conventionalPrice: 88000,
      note: "Tinh dầu sả chanh & quế tự nhiên xua muỗi kiến",
      rating: 4.4,
      soldCount: 780,
      publishedDate: "2026-12-15",
      claims: ["ocop_vn", "haccp_iso_quality"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml", price: 17000, conventionalPrice: 16000, plasticSavedGrams: 25 },
        { label: "300ml", price: 10000, conventionalPrice: 15000, plasticSavedGrams: 45 },
        { label: "1L", price: 98000, conventionalPrice: 88000, plasticSavedGrams: 120, isDefault: true },
        { label: "1,25L", price: 49000, conventionalPrice: 52000, plasticSavedGrams: 140 },
        { label: "Can đậm đặc 2L", price: 270000, conventionalPrice: 220000, plasticSavedGrams: 260 }
      ]
    },
    {
      id: "p10",
      name: "Nước ngâm rửa rau củ & thực phẩm enzyme dứa",
      category: ["kitchen", "food-wash", "grocery", "family"],
      icon: "🥬",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "100% enzyme lên men từ vỏ dứa, làm sạch bụi bẩn và tạp chất.",
      shortTags: ["100% enzyme dứa","An toàn rau sống","Sạch bụi tạp chất"],
      plasticSavedGrams: 85,
      price: 55000,
      conventionalPrice: 52000,
      note: "100% enzyme vỏ dứa · An toàn cho rau quả ăn sống",
      rating: 4.2,
      soldCount: 630,
      publishedDate: "2026-12-13",
      claims: ["haccp_iso_quality"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml", price: 16000, conventionalPrice: 15000, plasticSavedGrams: 25 },
        { label: "500ml", price: 55000, conventionalPrice: 52000, plasticSavedGrams: 85, isDefault: true },
        { label: "1L", price: 76000, conventionalPrice: 75000, plasticSavedGrams: 150, priceRange: "76.000₫ – 94.000₫" }
      ]
    },
    {
      id: "p11",
      name: "Nước xịt lau đa năng nhà bếp (hương nhu / bạc hà)",
      category: ["kitchen", "kitchen-spray", "family"],
      icon: "🌿",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Lau sạch bếp, bàn ăn, mặt kính và các bề mặt gia đình.",
      shortTags: ["Lau bếp & kính","Tinh dầu tự nhiên","Đa bề mặt"],
      plasticSavedGrams: 80,
      price: 95000,
      conventionalPrice: 82000,
      note: "Xịt lau đa năng mặt bếp, bàn ăn & kính",
      rating: 4.9,
      soldCount: 295,
      publishedDate: "2026-12-03",
      claims: ["haccp_iso_quality", "epa_safer_choice"],
      variantTitle: "Dung tích & Mùi hương",
      variants: [
        { label: "100ml (mẫu thử)", price: 19000, conventionalPrice: 17000, plasticSavedGrams: 20 },
        { label: "500ml · Hương nhu", price: 95000, conventionalPrice: 82000, plasticSavedGrams: 80, priceRange: "95.000₫ – 112.000₫", isDefault: true },
        { label: "500ml · Bạc hà", price: 112000, conventionalPrice: 82000, plasticSavedGrams: 80 }
      ]
    },
    {
      id: "p12",
      name: "Nước rửa tay hữu cơ dạng gel hương quýt",
      category: ["home", "hand-soap", "family"],
      icon: "🧴",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Nước rửa tay hữu cơ dạng gel hương quýt dịu nhẹ. Lưu ý: Cần hồ sơ công bố mỹ phẩm hợp lệ khi kinh doanh thực tế.",
      shortTags: ["Dịu nhẹ da tay","Hương quýt tươi","Dạng gel hữu cơ"],
      plasticSavedGrams: 65,
      price: 86000,
      conventionalPrice: 68000,
      note: "Dạng gel hương quýt tự nhiên · Dịu nhẹ da tay",
      rating: 4.5,
      soldCount: 445,
      publishedDate: "2026-12-07",
      claims: ["cosmos_organic", "ecocert_organic", "iso_22716_gmp"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml", price: 19000, conventionalPrice: 18000, plasticSavedGrams: 25 },
        { label: "300ml", price: 86000, conventionalPrice: 68000, plasticSavedGrams: 65, isDefault: true }
      ]
    },
    {
      id: "p13",
      name: "Nước rửa tay hữu cơ dạng bọt dịu nhẹ",
      category: ["home", "hand-soap", "kids", "sensitive-skin"],
      icon: "🫧",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Tạo bọt sẵn giúp tiết kiệm nước, phù hợp cho trẻ em.",
      shortTags: ["Tạo bọt sẵn","Tiết kiệm nước","Dịu nhẹ cho bé"],
      plasticSavedGrams: 70,
      price: 87000,
      conventionalPrice: 72000,
      note: "Vòi tạo bọt tiết kiệm nước · Dịu nhẹ cho bé",
      rating: 4.4,
      soldCount: 260,
      publishedDate: "2026-11-26",
      claims: ["cosmos_organic", "ecocert_organic", "iso_22716_gmp"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml (mẫu thử)", price: 29000, conventionalPrice: 24000, plasticSavedGrams: 25 },
        { label: "300ml", price: 87000, conventionalPrice: 72000, plasticSavedGrams: 70, isDefault: true }
      ]
    },
    {
      id: "p14",
      name: "Nước tẩy rửa bồn cầu sinh học (tinh dầu khuynh diệp)",
      category: ["home", "toilet-cleaner", "family"],
      icon: "🌱",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "water-safe", "fair-price"],
      ecoReason: "Không mùi clo gắt, làm sạch cặn bẩn bằng enzyme sinh học.",
      shortTags: ["Không mùi clo","Tinh dầu khuynh diệp","Sạch cặn enzyme"],
      plasticSavedGrams: 90,
      price: 75000,
      conventionalPrice: 65000,
      note: "Tinh dầu khuynh diệp · Không mùi clo gắt",
      rating: 4.8,
      soldCount: 515,
      publishedDate: "2026-12-09",
      claims: ["epa_safer_choice", "eu_ecolabel"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml", price: 18000, conventionalPrice: 16000, plasticSavedGrams: 25 },
        { label: "500ml", price: 75000, conventionalPrice: 65000, plasticSavedGrams: 90, priceRange: "75.000₫ – 122.000₫", isDefault: true },
        { label: "Chai lớn 1L", price: 149000, conventionalPrice: 125000, plasticSavedGrams: 165 }
      ]
    },

    // --- 2. Bao bì & dùng 1 lần sinh học (STT 15–24) ---
    {
      id: "p15",
      name: "Túi rác phân hủy sinh học hoàn toàn",
      category: ["home", "trash-bag", "family"],
      icon: "♻️",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "water-safe"],
      ecoReason: "Không chứa vi nhựa, phân hủy sinh học hoàn toàn theo chuẩn EU/Mỹ.",
      shortTags: ["Không vi nhựa","Tự hủy hoàn toàn","Chuẩn EU/Mỹ"],
      plasticSavedGrams: 180,
      price: 89250,
      conventionalPrice: 68000,
      note: "Đạt chuẩn TCVN 13114, OK Compost HOME & BPI",
      rating: 4.2,
      soldCount: 1120,
      publishedDate: "2026-12-22",
      claims: ["tcvn_13114", "ok_compost_home", "ok_compost_industrial", "bpi_compostable", "din_certco"],
      variantTitle: "Kích cỡ & Số lượng",
      variants: [
        { label: "10 túi lẻ (6L)", price: 18000, conventionalPrice: 14000, plasticSavedGrams: 36 },
        { label: "Hộp 50 túi (6L)", price: 89250, conventionalPrice: 68000, plasticSavedGrams: 180, isDefault: true },
        { label: "Hộp 30 túi (30L)", price: 127500, conventionalPrice: 95000, plasticSavedGrams: 260 },
        { label: "Cuộn 110 túi (9,8L)", price: 148750, conventionalPrice: 115000, plasticSavedGrams: 340 }
      ]
    },
    {
      id: "p16",
      name: "Găng tay phân hủy sinh học dùng trong bếp",
      category: ["kitchen", "kitchen-gloves", "baking", "family"],
      icon: "🧤",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based"],
      ecoReason: "Dùng sơ chế thực phẩm, vệ sinh nhà bếp.",
      shortTags: ["Sơ chế thực phẩm","Tự hủy hoàn toàn","An toàn nhà bếp"],
      plasticSavedGrams: 130,
      price: 140250,
      conventionalPrice: 105000,
      note: "An toàn sơ chế thực phẩm · Tự hủy hoàn toàn",
      rating: 4.3,
      soldCount: 340,
      publishedDate: "2026-12-01",
      claims: ["tcvn_13114", "ok_compost_home", "bpi_compostable", "din_certco"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "20 chiếc lẻ", price: 28000, conventionalPrice: 21000, plasticSavedGrams: 26 },
        { label: "Hộp 100 chiếc", price: 140250, conventionalPrice: 105000, plasticSavedGrams: 130, isDefault: true }
      ]
    },
    {
      id: "p17",
      name: "Túi Zip đựng thực phẩm phân hủy sinh học",
      category: ["kitchen", "beeswax-wrap", "grocery", "family"],
      icon: "🛍️",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "plant-based"],
      ecoReason: "Bảo quản thực phẩm tươi sống trong tủ lạnh thay túi nhựa PE.",
      shortTags: ["Bảo quản tủ lạnh","Thay túi PE","Thực phẩm tươi"],
      plasticSavedGrams: 115,
      price: 97750,
      conventionalPrice: 75000,
      note: "Thay thế túi zip nhựa PE bảo quản tủ lạnh",
      rating: 5.0,
      soldCount: 410,
      publishedDate: "2026-12-06",
      claims: ["tcvn_13114", "ok_compost_home", "bpi_compostable", "din_certco"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "5 túi lẻ", price: 20000, conventionalPrice: 15000, plasticSavedGrams: 23 },
        { label: "Hộp 25 túi", price: 97750, conventionalPrice: 75000, plasticSavedGrams: 115, isDefault: true }
      ]
    },
    {
      id: "p18",
      name: "Túi có quai mua sắm phân hủy sinh học",
      category: ["on-the-go", "shopping-bag", "grocery"],
      icon: "👜",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "water-safe"],
      ecoReason: "Màu xanh, chịu lực tốt, không để lại vi nhựa.",
      shortTags: ["Chịu lực tốt","Không vi nhựa","Tiện đi chợ"],
      plasticSavedGrams: 160,
      price: 129200,
      conventionalPrice: 95000,
      note: "Chịu lực tốt · Không để lại hạt vi nhựa",
      rating: 4.2,
      soldCount: 365,
      publishedDate: "2026-11-29",
      claims: ["tcvn_13114", "ok_compost_home", "bpi_compostable", "din_certco"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "Gói mini (1/5)", price: 26000, conventionalPrice: 19000, plasticSavedGrams: 32 },
        { label: "Gói tiêu chuẩn", price: 129200, conventionalPrice: 95000, plasticSavedGrams: 160, isDefault: true }
      ]
    },
    {
      id: "p19",
      name: "Đĩa bã mía phân hủy sinh học",
      category: ["on-the-go", "food-box", "takeaway", "travel"],
      icon: "🍽️",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Ép khuôn từ bã mía, thay thế đĩa xốp/nhựa dùng 1 lần.",
      shortTags: ["100% sợi bã mía","Thay đĩa xốp","Dùng tiệc dã ngoại"],
      plasticSavedGrams: 220,
      price: 109650,
      conventionalPrice: 88000,
      note: "100% sợi bã mía ép · Dùng tiệc & dã ngoại",
      rating: 4.6,
      soldCount: 470,
      publishedDate: "2026-12-10",
      claims: ["bpi_compostable", "ok_compost_industrial", "din_certco"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "10 chiếc lẻ", price: 22000, conventionalPrice: 18000, plasticSavedGrams: 44 },
        { label: "Gói 50 chiếc", price: 109650, conventionalPrice: 88000, plasticSavedGrams: 220, isDefault: true }
      ]
    },
    {
      id: "p20",
      name: "Ống hút bã mía (size 6x210mm)",
      category: ["on-the-go", "straw", "takeaway"],
      icon: "🧋",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Không tan trong nước nóng/lạnh; thùng 2.000 ống đạt 5.0/5 sao.",
      shortTags: ["Chịu nóng lạnh","Không rã nước","Từ bã mía"],
      plasticSavedGrams: 95,
      price: 54180,
      conventionalPrice: 42000,
      note: "Size 6x210mm · Không tan trong nước nóng/lạnh",
      rating: 4.8,
      soldCount: 735,
      publishedDate: "2026-12-16",
      claims: ["bpi_compostable", "ok_compost_home", "fda_food_contact"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "10 ống lẻ", price: 11000, conventionalPrice: 8500, plasticSavedGrams: 19 },
        { label: "Hộp 50 ống", price: 54180, conventionalPrice: 42000, plasticSavedGrams: 95, isDefault: true },
        { label: "Thùng 2.000 ống", price: 850000, conventionalPrice: 680000, plasticSavedGrams: 1850, note: "Đạt 5.0/5 sao" }
      ]
    },
    {
      id: "p21",
      name: "Ống hút bã cà phê (size 6x210mm)",
      category: ["on-the-go", "straw", "takeaway"],
      icon: "☕",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Tận dụng phụ phẩm bã cà phê, giữ form tốt khi ngâm nước.",
      shortTags: ["Từ bã cà phê","Giữ form lâu","Không rã nước"],
      plasticSavedGrams: 95,
      price: 54180,
      conventionalPrice: 42000,
      note: "Size 6x210mm · Giữ form lâu trong đồ uống",
      rating: 4.5,
      soldCount: 620,
      publishedDate: "2026-12-19",
      claims: ["ok_compost_industrial", "bpi_compostable", "fda_food_contact"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "10 ống lẻ", price: 11000, conventionalPrice: 8500, plasticSavedGrams: 19 },
        { label: "Hộp 50 ống", price: 54180, conventionalPrice: 42000, plasticSavedGrams: 95, isDefault: true }
      ]
    },
    {
      id: "p22",
      name: "Ống hút cỏ tự nhiên (size 6x200mm)",
      category: ["on-the-go", "straw", "takeaway"],
      icon: "🌾",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "100% nguồn gốc thực vật tự nhiên, phù hợp đồ uống lạnh.",
      shortTags: ["100% cỏ bàng","Đồ uống lạnh","Thuần tự nhiên"],
      plasticSavedGrams: 90,
      price: 59000,
      conventionalPrice: 45000,
      note: "Size 6x200mm · 100% cỏ bàng tự nhiên",
      rating: 4.8,
      soldCount: 380,
      publishedDate: "2026-11-27",
      claims: ["fda_food_contact", "sgs_reach_safe"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "10 ống lẻ", price: 12000, conventionalPrice: 9000, plasticSavedGrams: 18 },
        { label: "Hộp 50 ống", price: 59000, conventionalPrice: 45000, plasticSavedGrams: 90, isDefault: true }
      ]
    },
    {
      id: "p23",
      name: "Bộ dao, muỗng, nĩa bã cà phê dùng 1 lần",
      category: ["on-the-go", "wooden-cutlery", "takeaway", "travel"],
      icon: "🥄",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Thay thế bộ thìa dĩa nhựa dùng 1 lần khi mang đi/dã ngoại.",
      shortTags: ["Từ bã cà phê","Tiện mang đi","Thay thìa nhựa"],
      plasticSavedGrams: 110,
      price: 75000,
      conventionalPrice: 55000,
      note: "Phù hợp mang đi, văn phòng & dã ngoại",
      rating: 4.5,
      soldCount: 330,
      publishedDate: "2026-12-02",
      claims: ["ok_compost_industrial", "bpi_compostable", "din_certco"],
      variantTitle: "Đóng gói",
      variants: [
        { label: "Bộ 6 chiếc", price: 15000, conventionalPrice: 11000, plasticSavedGrams: 22 },
        { label: "Hộp 30 chiếc", price: 75000, conventionalPrice: 55000, plasticSavedGrams: 110, isDefault: true }
      ]
    },
    {
      id: "p24",
      name: "Ống hút giấy kraft / nhựa sinh học PLA",
      category: ["on-the-go", "straw", "takeaway"],
      icon: "🥤",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "plant-based", "fair-price"],
      ecoReason: "Phân hủy sinh học trong 6–12 tháng ở điều kiện phù hợp.",
      shortTags: ["Tự hủy 6–12 tháng","Giấy kraft / PLA","Thay ống nhựa"],
      plasticSavedGrams: 85,
      price: 54000,
      conventionalPrice: 48000,
      note: "Hộp 50–100 ống tùy chọn · Tự hủy 6–12 tháng",
      rating: 4.4,
      soldCount: 415,
      publishedDate: "2026-11-25",
      claims: ["fsc_plastic_free", "bpi_compostable", "din_certco"],
      variantTitle: "Chất liệu & Số lượng",
      variants: [
        { label: "10 ống lẻ", price: 11000, conventionalPrice: 10000, plasticSavedGrams: 17 },
        { label: "Hộp 50 ống (Giấy kraft)", price: 54000, conventionalPrice: 48000, plasticSavedGrams: 85, priceRange: "54.000₫ – 60.000₫", isDefault: true },
        { label: "Hộp 50 ống (Sinh học PLA)", price: 60000, conventionalPrice: 48000, plasticSavedGrams: 85 },
        { label: "Hộp 100 ống", price: 108000, conventionalPrice: 92000, plasticSavedGrams: 170 }
      ]
    },

    // --- 3. Đồ dùng tái sử dụng & cá nhân (STT 25–31) ---
    {
      id: "p25",
      name: "Bình giữ nhiệt cá nhân tái sử dụng",
      category: ["on-the-go", "water-bottle", "office", "travel"],
      icon: "🧊",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "durable", "water-safe"],
      ecoReason: "Phiên bản Trắng đạt 4.9/5; phiên bản Đen đạt 5.0/5 sao.",
      shortTags: ["Inox 304/316","Không BPA","Giữ nhiệt tốt"],
      plasticSavedGrams: 350,
      price: 216750,
      conventionalPrice: 190000,
      note: "Inox 304/316 không BPA · Hai màu Đen / Trắng",
      rating: 4.7,
      soldCount: 1050,
      publishedDate: "2026-12-23",
      claims: ["fda_lfgb_food_contact"],
      variantTitle: "Dung tích & Màu sắc",
      variants: [
        { label: "250ml (mini)", price: 149000, conventionalPrice: 130000, plasticSavedGrams: 200 },
        { label: "500ml · Màu Trắng", price: 216750, conventionalPrice: 190000, plasticSavedGrams: 350, note: "Đạt 4.9/5 sao", isDefault: true },
        { label: "500ml · Màu Đen", price: 216750, conventionalPrice: 190000, plasticSavedGrams: 350, note: "Đạt 5.0/5 sao" }
      ]
    },
    {
      id: "p26",
      name: "Khăn & miếng rửa chén xơ mướp tự nhiên",
      category: ["kitchen", "loofah", "family"],
      icon: "🧽",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "plant-based", "fair-price"],
      ecoReason: "Thấm hút, dễ tách dầu mỡ, phân hủy sinh học sau khi thải bỏ.",
      shortTags: ["Dễ tách dầu mỡ","Không vi nhựa","Không tẩy trắng"],
      plasticSavedGrams: 70,
      price: 30000,
      conventionalPrice: 28000,
      note: "Không hóa chất tẩy trắng · Không rã vi nhựa",
      rating: 4.8,
      soldCount: 910,
      publishedDate: "2026-12-17",
      claims: ["sgs_reach_safe"],
      variantTitle: "Combo / Số lượng",
      variants: [
        { label: "1 miếng lẻ", price: 10000, conventionalPrice: 10000, plasticSavedGrams: 24 },
        { label: "Combo 3 miếng", price: 30000, conventionalPrice: 28000, plasticSavedGrams: 70, isDefault: true },
        { label: "Combo 5 miếng", price: 50000, conventionalPrice: 46000, plasticSavedGrams: 115, priceRange: "50.000₫ – 61.000₫" },
        { label: "Túi 10 khăn", price: 50000, conventionalPrice: 48000, plasticSavedGrams: 140 }
      ]
    },
    {
      id: "p27",
      name: "Bàn chải đánh răng thân tre tự nhiên",
      category: ["oral-care", "toothbrush", "unisex"],
      icon: "🎋",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable", "fair-price"],
      ecoReason: "Cán tre tự nhiên, lông mềm êm nướu, giảm rác thải nhựa.",
      shortTags: ["Cán tre FSC","Lông mềm êm nướu","Giảm rác nhựa"],
      plasticSavedGrams: 45,
      price: 35000,
      conventionalPrice: 32000,
      note: "Cán tre FSC · Lông mềm êm nướu",
      rating: 4.4,
      soldCount: 840,
      publishedDate: "2026-12-12",
      claims: ["fsc_plastic_free", "iso_9001"],
      variantTitle: "Số lượng",
      variants: [
        { label: "1 cây", price: 35000, conventionalPrice: 32000, plasticSavedGrams: 45, isDefault: true }
      ]
    },
    {
      id: "p28",
      name: "Bàn chải đánh răng than tre hoạt tính",
      category: ["oral-care", "toothbrush", "unisex", "family"],
      icon: "🎋",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "fair-price"],
      ecoReason: "Lông mềm hỗ trợ làm sạch nướu nhạy cảm.",
      shortTags: ["Lông than tre","Cho nướu nhạy cảm","Cán tre tự nhiên"],
      plasticSavedGrams: 50,
      price: 40000,
      conventionalPrice: 36000,
      note: "Lông than tre hoạt tính · Có bộ gia đình 4 & 6 cây",
      rating: 4.9,
      soldCount: 790,
      publishedDate: "2026-12-14",
      claims: ["fsc_plastic_free", "iso_9001"],
      variantTitle: "Số lượng / Bộ",
      variants: [
        { label: "1 cây (từ bộ 4)", price: 7000, conventionalPrice: 7500, plasticSavedGrams: 45 },
        { label: "Bộ 4 cây", price: 28000, conventionalPrice: 30000, plasticSavedGrams: 180 },
        { label: "Bộ 6 cây", price: 36000, conventionalPrice: 45000, plasticSavedGrams: 270, priceRange: "36.000₫ – 90.000₫" },
        { label: "1 cây (lẻ cao cấp)", price: 40000, conventionalPrice: 36000, plasticSavedGrams: 50, isDefault: true }
      ]
    },
    {
      id: "p29",
      name: "Bộ ống hút inox tái sử dụng (kèm cọ rửa & túi đựng)",
      category: ["on-the-go", "straw", "office", "travel"],
      icon: "🥢",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "durable", "fair-price"],
      ecoReason: "Bền bỉ, tái sử dụng lâu dài cho đồ uống lạnh.",
      shortTags: ["Inox 304 bền bỉ","Kèm cọ & túi","Tái dùng lâu dài"],
      plasticSavedGrams: 180,
      price: 59000,
      conventionalPrice: 55000,
      note: "Thép không gỉ 304 · Kèm cọ rửa & túi đựng",
      rating: 4.5,
      soldCount: 530,
      publishedDate: "2026-12-05",
      claims: ["fda_lfgb_food_contact"],
      variantTitle: "Bộ sản phẩm",
      variants: [
        { label: "1 ống lẻ", price: 15000, conventionalPrice: 14000, plasticSavedGrams: 45 },
        { label: "1 bộ (kèm cọ & túi đựng)", price: 59000, conventionalPrice: 55000, plasticSavedGrams: 180, isDefault: true }
      ]
    },
    {
      id: "p30",
      name: "Vải bọc thực phẩm phủ sáp ong",
      category: ["kitchen", "beeswax-wrap", "grocery", "family"],
      icon: "🍯",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "plant-based", "fair-price"],
      ecoReason: "Rửa nước mát, tái sử dụng thay màng bọc thực phẩm nhựa.",
      shortTags: ["Rửa nước tái dùng","Vải phủ sáp ong","Thay màng nhựa"],
      plasticSavedGrams: 120,
      price: 35000,
      conventionalPrice: 34000,
      note: "Vải cotton phủ sáp ong · Rửa nước mát tái dùng",
      rating: 4.7,
      soldCount: 460,
      publishedDate: "2026-12-08",
      claims: ["gots_cotton_zero_plastic", "fda_food_contact"],
      variantTitle: "Số lượng",
      variants: [
        { label: "1 tấm", price: 35000, conventionalPrice: 34000, plasticSavedGrams: 120, isDefault: true }
      ]
    },
    {
      id: "p31",
      name: "Túi vải không dệt đi chợ tái sử dụng",
      category: ["on-the-go", "shopping-bag", "grocery"],
      icon: "🛒",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["durable", "fair-price"],
      ecoReason: "Sợi nhẹ, dễ gấp gọn mang theo khi đi siêu thị.",
      shortTags: ["Nhẹ dễ gấp gọn","Tái dùng nhiều lần","Tiện đi siêu thị"],
      plasticSavedGrams: 240,
      price: 19000,
      conventionalPrice: 19000,
      note: "Gấp gọn tiện lợi · Tái sử dụng nhiều lần",
      rating: 5.0,
      soldCount: 690,
      publishedDate: "2026-11-24",
      claims: ["gots_cotton_zero_plastic", "grs_recycled"],
      variantTitle: "Số lượng",
      variants: [
        { label: "1 túi", price: 19000, conventionalPrice: 19000, plasticSavedGrams: 240, isDefault: true }
      ]
    },

    // =========================================================================
    // PHẦN B: MỸ PHẨM XANH & THUẦN CHAY (25 SẢN PHẨM)
    // =========================================================================

    // --- 1. Làm sạch & tẩy da chết mặt (STT 1–7) ---
    {
      id: "p32",
      name: "Nước tẩy trang bí đao cho da dầu mụn",
      category: ["skincare", "micellar-water", "unisex"],
      icon: "💧",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plant-based", "water-safe", "fair-price"],
      ecoReason: "Làm sạch bụi bẩn, lớp trang điểm và hỗ trợ giảm dầu thừa.",
      shortTags: ["Cho da dầu mụn","Giảm dầu thừa","Thuần chay PETA"],
      plasticSavedGrams: 80,
      price: 143000,
      conventionalPrice: 140000,
      note: "Thuần chay · Chứng nhận PETA Cruelty-Free & Vegan",
      rating: 4.7,
      soldCount: 1580,
      publishedDate: "2026-12-25",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "50ml", price: 85000, conventionalPrice: 80000, plasticSavedGrams: 35 },
        { label: "140ml", price: 143000, conventionalPrice: 140000, plasticSavedGrams: 80, priceRange: "143.000₫ – 145.000₫", isDefault: true },
        { label: "500ml", price: 295000, conventionalPrice: 285000, plasticSavedGrams: 190, priceRange: "295.000₫ – 299.000₫" },
        { label: "1.000ml", price: 535000, conventionalPrice: 510000, plasticSavedGrams: 340 }
      ]
    },
    {
      id: "p33",
      name: "Nước tẩy trang hoa hồng hai lớp dịu nhẹ",
      category: ["skincare", "micellar-water", "sensitive-skin"],
      icon: "🌹",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plant-based", "water-safe", "fair-price"],
      ecoReason: "Phù hợp da thường đến da khô, không gây khô căng.",
      shortTags: ["Không khô căng","Cho da khô","Thuần chay"],
      plasticSavedGrams: 75,
      price: 122000,
      conventionalPrice: 125000,
      note: "Dịu nhẹ cho da thường & da khô · Thuần chay",
      rating: 5.0,
      soldCount: 820,
      publishedDate: "2026-12-16",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "50ml (mẫu thử)", price: 45000, conventionalPrice: 46000, plasticSavedGrams: 30 },
        { label: "140ml", price: 122000, conventionalPrice: 125000, plasticSavedGrams: 75, priceRange: "122.000₫ – 153.000₫", isDefault: true }
      ]
    },
    {
      id: "p34",
      name: "Nước tẩy trang dịu nhẹ chiết xuất ô liu",
      category: ["skincare", "micellar-water", "refill", "sensitive-skin"],
      icon: "🫒",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plant-based", "water-safe", "fair-price"],
      ecoReason: "Dịu nhẹ cho mọi loại da, có phiên bản túi châm thêm giảm rác nhựa.",
      shortTags: ["Cho mọi loại da","Có túi Refill","Chiết xuất ô liu"],
      plasticSavedGrams: 135,
      price: 133000,
      conventionalPrice: 135000,
      note: "Có phiên bản túi Refill 480ml giảm rác nhựa",
      rating: 4.5,
      soldCount: 745,
      publishedDate: "2026-12-20",
      claims: ["leaping_bunny", "cosmos_natural", "ewg_verified"],
      variantTitle: "Phiên bản / Dung tích",
      variants: [
        { label: "100ml (mẫu thử)", price: 28000, conventionalPrice: 29000, plasticSavedGrams: 30 },
        { label: "480ml (Túi Refill)", price: 133000, conventionalPrice: 135000, plasticSavedGrams: 135, isDefault: true },
        { label: "500ml (Chai)", price: 145000, conventionalPrice: 145000, plasticSavedGrams: 85, priceRange: "133.000₫ – 160.000₫" }
      ]
    },
    {
      id: "p35",
      name: "Sáp tẩy trang thảo mộc & đất sét",
      category: ["skincare", "micellar-water", "sensitive-skin"],
      icon: "🪴",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "plant-based", "water-safe"],
      ecoReason: "Làm sạch sâu lớp trang điểm, không để lại màng nhờn.",
      shortTags: ["Làm sạch sâu","Không nhờn rít","Thuần chay"],
      plasticSavedGrams: 95,
      price: 216750,
      conventionalPrice: 205000,
      note: "Đánh giá 5.0/5 sao · Không để lại màng nhờn",
      rating: 4.4,
      soldCount: 540,
      publishedDate: "2026-12-24",
      claims: ["vegan_society", "cosmos_organic", "leaping_bunny"],
      variantTitle: "Khối lượng",
      variants: [
        { label: "20g (mẫu thử)", price: 39000, conventionalPrice: 37000, plasticSavedGrams: 20 },
        { label: "110g", price: 216750, conventionalPrice: 205000, plasticSavedGrams: 95, isDefault: true }
      ]
    },
    {
      id: "p36",
      name: "Gel rửa mặt bí đao giảm dầu mụn",
      category: ["skincare", "face-wash", "unisex"],
      icon: "🫧",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Làm sạch dịu nhẹ, không chứa xà phòng mạnh hay hạt vi nhựa.",
      shortTags: ["Không xà phòng","Không vi nhựa","Giảm dầu mụn"],
      plasticSavedGrams: 85,
      price: 154000,
      conventionalPrice: 145000,
      note: "Không xà phòng mạnh · Không hạt vi nhựa",
      rating: 4.3,
      soldCount: 1190,
      publishedDate: "2026-12-22",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml (mẫu thử)", price: 33000, conventionalPrice: 31000, plasticSavedGrams: 20 },
        { label: "140ml", price: 154000, conventionalPrice: 145000, plasticSavedGrams: 85, priceRange: "154.000₫ – 192.000₫", isDefault: true },
        { label: "310ml", price: 299000, conventionalPrice: 275000, plasticSavedGrams: 155 }
      ]
    },
    {
      id: "p37",
      name: "Sữa rửa mặt nghệ sáng da",
      category: ["skincare", "face-wash", "unisex"],
      icon: "✨",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Chiết xuất nghệ tự nhiên giúp làm sạch và hỗ trợ đều màu da.",
      shortTags: ["Sáng đều màu da","Nghệ Hưng Yên","Thuần chay"],
      plasticSavedGrams: 85,
      price: 154000,
      conventionalPrice: 148000,
      note: "Chiết xuất nghệ Hưng Yên tự nhiên · Thuần chay",
      rating: 4.7,
      soldCount: 870,
      publishedDate: "2026-12-18",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml (mẫu thử)", price: 33000, conventionalPrice: 32000, plasticSavedGrams: 20 },
        { label: "140ml", price: 154000, conventionalPrice: 148000, plasticSavedGrams: 85, priceRange: "154.000₫ – 192.000₫", isDefault: true },
        { label: "310ml", price: 239000, conventionalPrice: 235000, plasticSavedGrams: 155, priceRange: "239.000₫ – 299.000₫" }
      ]
    },
    {
      id: "p38",
      name: "Tẩy tế bào chết da mặt hạt cà phê",
      category: ["skincare", "exfoliator", "unisex"],
      icon: "☕",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Bột hạt cà phê xay mịn phân hủy sinh học, thay hạt vi nhựa.",
      shortTags: ["Hạt cà phê mịn","Không vi nhựa","Thuần chay"],
      plasticSavedGrams: 90,
      price: 105000,
      conventionalPrice: 105000,
      note: "Hạt cà phê tự nhiên 100% · Không vi nhựa microbeads",
      rating: 4.5,
      soldCount: 1320,
      publishedDate: "2026-12-23",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml (mẫu thử)", price: 21000, conventionalPrice: 21000, plasticSavedGrams: 20 },
        { label: "150ml", price: 105000, conventionalPrice: 105000, plasticSavedGrams: 90, priceRange: "105.000₫ – 153.000₫", isDefault: true }
      ]
    },

    // --- 2. Dưỡng da, mặt nạ & chống nắng (STT 8–17) ---
    {
      id: "p39",
      name: "Nước cân bằng (Toner) bí đao",
      category: ["skincare", "toner", "unisex"],
      icon: "🍃",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "Cân bằng độ pH, hỗ trợ kiềm dầu và làm dịu da mụn.",
      shortTags: ["Không cồn","Kiềm dầu dịu mụn","Cân bằng pH"],
      plasticSavedGrams: 80,
      price: 154000,
      conventionalPrice: 145000,
      note: "Không cồn · Cân bằng pH và làm dịu da mụn",
      rating: 4.6,
      soldCount: 930,
      publishedDate: "2026-12-19",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml (mẫu thử)", price: 33000, conventionalPrice: 31000, plasticSavedGrams: 20 },
        { label: "140ml", price: 154000, conventionalPrice: 145000, plasticSavedGrams: 80, priceRange: "154.000₫ – 195.000₫", isDefault: true },
        { label: "310ml", price: 239000, conventionalPrice: 230000, plasticSavedGrams: 150, priceRange: "239.000₫ – 299.000₫" }
      ]
    },
    {
      id: "p40",
      name: "Nước cân bằng (Toner) nghệ sáng da",
      category: ["skincare", "toner", "unisex"],
      icon: "🌼",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "Hỗ trợ làm sáng, cải thiện vết thâm và cấp ẩm nhẹ.",
      shortTags: ["Hỗ trợ mờ thâm","Cấp ẩm dịu nhẹ","Sáng da"],
      plasticSavedGrams: 80,
      price: 154000,
      conventionalPrice: 145000,
      note: "Hỗ trợ mờ thâm & cấp ẩm dịu nhẹ",
      rating: 4.8,
      soldCount: 710,
      publishedDate: "2026-12-15",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml (mẫu thử)", price: 33000, conventionalPrice: 31000, plasticSavedGrams: 20 },
        { label: "140ml", price: 154000, conventionalPrice: 145000, plasticSavedGrams: 80, priceRange: "154.000₫ – 195.000₫", isDefault: true },
        { label: "310ml", price: 239000, conventionalPrice: 230000, plasticSavedGrams: 150, priceRange: "239.000₫ – 299.000₫" }
      ]
    },
    {
      id: "p41",
      name: "Nước cân bằng (Toner) hoa hồng cấp ẩm",
      category: ["skincare", "toner", "sensitive-skin"],
      icon: "🌺",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "Cấp ẩm nhanh, làm dịu da sau khi rửa mặt.",
      shortTags: ["Cấp ẩm nhanh","Làm dịu da","Hoa hồng hữu cơ"],
      plasticSavedGrams: 75,
      price: 195000,
      conventionalPrice: 185000,
      note: "Chưng cất cánh hoa hồng hữu cơ · Cấp ẩm nhanh",
      rating: 4.5,
      soldCount: 485,
      publishedDate: "2026-12-08",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml (mẫu thử)", price: 42000, conventionalPrice: 40000, plasticSavedGrams: 20 },
        { label: "140ml", price: 195000, conventionalPrice: 185000, plasticSavedGrams: 75, isDefault: true }
      ]
    },
    {
      id: "p42",
      name: "Mặt nạ bí đao giảm dầu & mụn",
      category: ["skincare", "face-mask", "unisex"],
      icon: "🥒",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "plant-based", "water-safe"],
      ecoReason: "Kết hợp bí đao, rau má và tràm trà giúp thông thoáng lỗ chân lông.",
      shortTags: ["Thoáng lỗ chân lông","Bí đao rau má","Giảm dầu mụn"],
      plasticSavedGrams: 110,
      price: 145000,
      conventionalPrice: 140000,
      note: "Bí đao, rau má & tràm trà · Thay mặt nạ giấy dùng 1 lần",
      rating: 4.8,
      soldCount: 860,
      publishedDate: "2026-12-17",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml", price: 145000, conventionalPrice: 140000, plasticSavedGrams: 110, priceRange: "145.000₫ – 152.000₫", isDefault: true },
        { label: "100ml", price: 295000, conventionalPrice: 280000, plasticSavedGrams: 220 }
      ]
    },
    {
      id: "p43",
      name: "Mặt nạ nghệ sáng da mờ thâm",
      category: ["skincare", "face-mask", "unisex"],
      icon: "🍯",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Làm sáng và cải thiện độ mịn màng của bề mặt da.",
      shortTags: ["Sáng da mờ thâm","Không vi nhựa","Nghệ & yến mạch"],
      plasticSavedGrams: 110,
      price: 122000,
      conventionalPrice: 125000,
      note: "Tinh bột nghệ & yến mạch · Không hạt vi nhựa",
      rating: 4.9,
      soldCount: 995,
      publishedDate: "2026-12-21",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml", price: 122000, conventionalPrice: 125000, plasticSavedGrams: 110, priceRange: "122.000₫ – 152.000₫", isDefault: true },
        { label: "100ml", price: 345000, conventionalPrice: 320000, plasticSavedGrams: 220 }
      ]
    },
    {
      id: "p44",
      name: "Mặt nạ hoa hồng dưỡng ẩm làm dịu",
      category: ["skincare", "face-mask", "sensitive-skin"],
      icon: "🌷",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "plant-based", "water-safe"],
      ecoReason: "Bổ sung độ ẩm chuyên sâu cho làn da khô, thiếu nước.",
      shortTags: ["Cấp ẩm sâu","Cho da khô","Cánh hoa hồng"],
      plasticSavedGrams: 110,
      price: 145000,
      conventionalPrice: 140000,
      note: "Cánh hoa hồng thật nghiền mịn · Cấp ẩm sâu",
      rating: 4.8,
      soldCount: 640,
      publishedDate: "2026-12-13",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml", price: 145000, conventionalPrice: 140000, plasticSavedGrams: 110, isDefault: true },
        { label: "100ml", price: 325000, conventionalPrice: 310000, plasticSavedGrams: 220 }
      ]
    },
    {
      id: "p45",
      name: "Tinh chất (Serum) bí đao kiềm dầu giảm mụn",
      category: ["skincare", "serum", "unisex"],
      icon: "🧪",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "Hỗ trợ giảm bóng nhờn, làm dịu nốt mụn và mờ vết thâm.",
      shortTags: ["Kiềm dầu thừa","Dịu mụn mờ thâm","Thuần chay"],
      plasticSavedGrams: 75,
      price: 239000,
      conventionalPrice: 230000,
      note: "Hai phiên bản: Tiêu chuẩn & Đậm đặc N15",
      rating: 4.6,
      soldCount: 915,
      publishedDate: "2026-12-24",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích & Phiên bản",
      variants: [
        { label: "10ml (mẫu thử)", price: 34000, conventionalPrice: 33000, plasticSavedGrams: 15 },
        { label: "70ml · Bản tiêu chuẩn", price: 239000, conventionalPrice: 230000, plasticSavedGrams: 75, priceRange: "239.000₫ – 299.000₫", isDefault: true },
        { label: "70ml · Bản đậm đặc N15", price: 389000, conventionalPrice: 375000, plasticSavedGrams: 85, priceRange: "389.000₫ – 486.000₫" }
      ]
    },
    {
      id: "p46",
      name: "Tinh chất (Serum) nghệ sáng da mờ thâm",
      category: ["skincare", "serum", "unisex"],
      icon: "✨",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "Dưỡng sáng đều màu da bằng chiết xuất nghệ tự nhiên.",
      shortTags: ["Sáng đều màu da","Mờ vết thâm","Chiết xuất nghệ"],
      plasticSavedGrams: 70,
      price: 256000,
      conventionalPrice: 250000,
      note: "Hai phiên bản: Tiêu chuẩn & Đậm đặc C22",
      rating: 4.7,
      soldCount: 785,
      publishedDate: "2026-12-22",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích & Phiên bản",
      variants: [
        { label: "5ml (mẫu thử)", price: 43000, conventionalPrice: 42000, plasticSavedGrams: 15 },
        { label: "30ml · Bản tiêu chuẩn", price: 256000, conventionalPrice: 250000, plasticSavedGrams: 70, priceRange: "256.000₫ – 320.000₫", isDefault: true },
        { label: "30ml · Bản đậm đặc C22", price: 366000, conventionalPrice: 355000, plasticSavedGrams: 75, priceRange: "366.000₫ – 457.000₫" }
      ]
    },
    {
      id: "p47",
      name: "Thạch dưỡng ẩm bí đao / kem thạch nghệ",
      category: ["skincare", "moisturizer", "sensitive-skin"],
      icon: "🫧",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plant-based", "water-safe", "fair-price"],
      ecoReason: "Kết cấu thạch mỏng nhẹ, thấm nhanh, không gây bí da.",
      shortTags: ["Thấm nhanh","Không bí da","Kết cấu thạch"],
      plasticSavedGrams: 80,
      price: 154000,
      conventionalPrice: 155000,
      note: "Kết cấu thạch mỏng nhẹ · Phiên bản Bí đao / Nghệ",
      rating: 4.9,
      soldCount: 680,
      publishedDate: "2026-12-12",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích & Phiên bản",
      variants: [
        { label: "10ml (mẫu thử)", price: 51000, conventionalPrice: 52000, plasticSavedGrams: 28 },
        { label: "30ml · Nghệ", price: 154000, conventionalPrice: 155000, plasticSavedGrams: 80, priceRange: "154.000₫ – 192.000₫", isDefault: true },
        { label: "30ml · Bí đao", price: 192000, conventionalPrice: 185000, plasticSavedGrams: 80 }
      ]
    },
    {
      id: "p48",
      name: "Kem / sữa chống nắng bí đao SPF 50+ PA++++",
      category: ["skincare", "sunscreen", "unisex"],
      icon: "☀️",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "Bảo vệ phổ rộng SPF 50+ PA++++, công thức thuần chay.",
      shortTags: ["SPF 50+ PA++++","Bảo vệ phổ rộng","Thuần chay"],
      plasticSavedGrams: 75,
      price: 346000,
      conventionalPrice: 330000,
      note: "SPF 50+ PA++++ · Chọn dạng sữa hoặc dạng kem",
      rating: 4.5,
      soldCount: 1090,
      publishedDate: "2026-12-25",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích & Kết cấu",
      variants: [
        { label: "10ml (mẫu thử)", price: 69000, conventionalPrice: 66000, plasticSavedGrams: 18 },
        { label: "50ml · Dạng sữa", price: 346000, conventionalPrice: 330000, plasticSavedGrams: 75, priceRange: "346.000₫ – 432.000₫", isDefault: true },
        { label: "50ml · Dạng kem", price: 388000, conventionalPrice: 365000, plasticSavedGrams: 75, priceRange: "388.000₫ – 395.000₫" }
      ]
    },

    // --- 3. Chăm sóc tóc & da đầu (STT 18–21) ---
    {
      id: "p49",
      name: "Dầu gội tinh dầu bưởi không sulfate",
      category: ["bath-body", "hair-care", "unisex"],
      icon: "🍈",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Không sulfate, làm sạch da đầu dịu nhẹ và giảm gãy rụng.",
      shortTags: ["Không sulfate","Giảm gãy rụng","Tinh dầu bưởi"],
      plasticSavedGrams: 95,
      price: 184000,
      conventionalPrice: 170000,
      note: "Không sulfate · Tinh dầu vỏ bưởi truyền thống",
      rating: 4.6,
      soldCount: 960,
      publishedDate: "2026-12-21",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml (mẫu thử)", price: 59000, conventionalPrice: 55000, plasticSavedGrams: 32 },
        { label: "310ml", price: 184000, conventionalPrice: 170000, plasticSavedGrams: 95, priceRange: "184.000₫ – 265.000₫", isDefault: true },
        { label: "500ml (Quy đổi từ combo)", price: 280300, conventionalPrice: 260000, plasticSavedGrams: 145 }
      ]
    },
    {
      id: "p50",
      name: "Dầu xả tinh dầu bưởi nuôi dưỡng tóc",
      category: ["bath-body", "hair-care", "unisex"],
      icon: "🌿",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Làm mềm mượt sợi tóc, hỗ trợ phục hồi tóc khô xơ.",
      shortTags: ["Mềm mượt tóc","Phục hồi khô xơ","Thuần chay"],
      plasticSavedGrams: 90,
      price: 138700,
      conventionalPrice: 140000,
      note: "Phục hồi tóc khô xơ · Công thức thuần chay",
      rating: 4.3,
      soldCount: 575,
      publishedDate: "2026-12-10",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "100ml (mẫu thử)", price: 45000, conventionalPrice: 46000, plasticSavedGrams: 30 },
        { label: "310ml (Quy đổi từ combo)", price: 138700, conventionalPrice: 140000, plasticSavedGrams: 90, isDefault: true }
      ]
    },
    {
      id: "p51",
      name: "Nước dưỡng tóc tinh dầu bưởi",
      category: ["bath-body", "hair-care", "unisex"],
      icon: "💧",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "Không cồn, không paraben; giúp tóc chắc khỏe và bồng bềnh.",
      shortTags: ["Không cồn paraben","Tóc chắc bồng bềnh","Tinh dầu bưởi"],
      plasticSavedGrams: 70,
      price: 165000,
      conventionalPrice: 155000,
      note: "Không cồn, không paraben · Giúp tóc chắc khỏe",
      rating: 4.5,
      soldCount: 1410,
      publishedDate: "2026-12-23",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "50ml (mẫu thử)", price: 59000, conventionalPrice: 55000, plasticSavedGrams: 25 },
        { label: "140ml", price: 165000, conventionalPrice: 155000, plasticSavedGrams: 70, isDefault: true }
      ]
    },
    {
      id: "p52",
      name: "Xịt dưỡng tóc thảo mộc (bưởi, sả, gừng)",
      category: ["bath-body", "hair-care", "unisex"],
      icon: "🌱",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plant-based", "water-safe", "fair-price"],
      ecoReason: "Chiết xuất tinh dầu thiên nhiên chăm sóc da đầu hằng ngày.",
      shortTags: ["Dưỡng da đầu","Bưởi sả gừng","Tinh dầu tự nhiên"],
      plasticSavedGrams: 60,
      price: 60000,
      conventionalPrice: 65000,
      note: "Tinh dầu bưởi, sả, gừng · Giá dễ tiếp cận",
      rating: 4.7,
      soldCount: 520,
      publishedDate: "2026-12-06",
      claims: ["cosmos_natural", "ecocert_organic"],
      variantTitle: "Dung tích",
      variants: [
        { label: "30ml (mẫu thử)", price: 18000, conventionalPrice: 20000, plasticSavedGrams: 20 },
        { label: "100ml", price: 60000, conventionalPrice: 65000, plasticSavedGrams: 60, isDefault: true }
      ]
    },

    // --- 4. Chăm sóc cơ thể & dưỡng môi (STT 22–25) ---
    {
      id: "p53",
      name: "Sữa tắm kem hương bơ hạt mỡ thuần chay",
      category: ["bath-body", "body-care", "sensitive-skin"],
      icon: "🛁",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Chuyển đổi hoàn toàn sang công thức thuần chay, cấp ẩm mịn da.",
      shortTags: ["Cấp ẩm mịn da","100% thuần chay","Bơ hạt mỡ"],
      plasticSavedGrams: 95,
      price: 299000,
      conventionalPrice: 265000,
      note: "Chứng nhận The Vegan Society (Anh)",
      rating: 4.5,
      soldCount: 390,
      publishedDate: "2026-12-11",
      claims: ["vegan_society"],
      variantTitle: "Dung tích",
      variants: [
        { label: "50ml (mẫu thử)", price: 60000, conventionalPrice: 53000, plasticSavedGrams: 22 },
        { label: "250ml", price: 299000, conventionalPrice: 265000, plasticSavedGrams: 95, isDefault: true }
      ]
    },
    {
      id: "p54",
      name: "Tẩy tế bào chết cơ thể cà phê & bơ ca cao",
      category: ["bath-body", "body-care", "exfoliator"],
      icon: "☕",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Làm mịn da cơ thể bằng hạt cà phê tự nhiên, không vi nhựa.",
      shortTags: ["Cà phê Đắk Lắk","Không vi nhựa","Mịn da cơ thể"],
      plasticSavedGrams: 115,
      price: 125000,
      conventionalPrice: 125000,
      note: "Hạt cà phê Đắk Lắk & bơ ca cao · Không vi nhựa",
      rating: 5.0,
      soldCount: 1490,
      publishedDate: "2026-12-24",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "50ml (mẫu thử)", price: 31000, conventionalPrice: 31000, plasticSavedGrams: 30 },
        { label: "200ml", price: 125000, conventionalPrice: 125000, plasticSavedGrams: 115, priceRange: "125.000₫ – 175.000₫", isDefault: true }
      ]
    },
    {
      id: "p55",
      name: "Tẩy tế bào chết cơ thể đường thốt nốt",
      category: ["bath-body", "body-care", "exfoliator"],
      icon: "🍯",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Hỗ trợ làm đều màu và mềm mại bề mặt da cơ thể.",
      shortTags: ["Đường thốt nốt","Không vi nhựa","Đều màu mềm da"],
      plasticSavedGrams: 110,
      price: 130000,
      conventionalPrice: 130000,
      note: "Đường thốt nốt An Giang tự tan · Không vi nhựa",
      rating: 4.8,
      soldCount: 760,
      publishedDate: "2026-12-19",
      claims: ["peta_vegan"],
      variantTitle: "Dung tích",
      variants: [
        { label: "50ml (mẫu thử)", price: 33000, conventionalPrice: 33000, plasticSavedGrams: 28 },
        { label: "200ml", price: 130000, conventionalPrice: 130000, plasticSavedGrams: 110, priceRange: "130.000₫ – 165.000₫", isDefault: true }
      ]
    },
    {
      id: "p56",
      name: "Tẩy tế bào chết môi cà phê, dầu macca & bơ hạt mỡ",
      category: ["bath-body", "lip-care", "unisex"],
      icon: "💋",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "fair-price"],
      ecoReason: "Không chứa sáp ong/thành phần động vật, làm mềm môi khô.",
      shortTags: ["Không sáp ong","Làm mềm môi khô","100% thuần chay"],
      plasticSavedGrams: 35,
      price: 59000,
      conventionalPrice: 60000,
      note: "Dạng thỏi 5g tiện lợi · 100% thuần chay",
      rating: 4.3,
      soldCount: 830,
      publishedDate: "2026-12-20",
      claims: ["peta_vegan"],
      variantTitle: "Khối lượng",
      variants: [
        { label: "5g (Dạng thỏi)", price: 59000, conventionalPrice: 60000, plasticSavedGrams: 35, priceRange: "59.000₫ – 74.000₫", isDefault: true }
      ]
    }
  ]
};
