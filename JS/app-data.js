// DỮ LIỆU DÙNG CHUNG (index.html + cart.html + orders.html)
// ĐỐI TÁC SÀN TMĐT GIẢ LẬP + THẺ CĂN CƯỚC XANH (50 SẢN PHẨM)
// Nhãn hiển thị cho từng filter (dùng để render thẻ xanh và tìm kiếm)
const FILTER_LABELS = {
  "biodegradable": "Tự hủy sinh học",
  "plastic-free": "Không nhựa",
  "fair-price": "Giá tương đương",
  "plant-based": "Gốc thực vật",
  "water-safe": "An toàn nguồn nước",
  "durable": "Dùng 5+ năm"
};

// Nhóm sản phẩm chung theo nơi sử dụng (phần tử đầu tiên category[0])
const CATEGORY_GROUPS = [
  { id: "all", label: "Tất cả" },
  { id: "hygiene", label: "Vệ sinh cá nhân" },
  { id: "kitchen", label: "Nhà bếp" },
  { id: "on-the-go", label: "Mang đi & Ăn uống" },
  { id: "home", label: "Nhà cửa & Giặt giũ" }
];

const CATEGORY_GROUP_LABELS = CATEGORY_GROUPS.reduce((acc, g) => {
  acc[g.id] = g.label;
  return acc;
}, {});

// Nhãn hiển thị cho các phân loại & công dụng cụ thể (phần tử category[1...])
const SUBCATEGORY_LABELS = {
  // Loại sản phẩm chính (category[1])
  "toothbrush": "Bàn chải",
  "solid-cosmetic": "Mỹ phẩm bánh",
  "dish-soap": "Nước rửa chén",
  "loofah": "Xơ mướp & cọ rửa",
  "beeswax-wrap": "Bảo quản thực phẩm",
  "water-bottle": "Bình & cốc giữ nhiệt",
  "straw": "Ống hút tái sử dụng",
  "food-box": "Hộp & đĩa bã mía",
  "wooden-cutlery": "Đũa thìa gỗ/tre",
  "shopping-bag": "Túi vải đi chợ",
  "trash-bag": "Túi rác sinh học",
  "laundry-sheet": "Giặt giũ sinh học",

  // Công dụng & đối tượng cụ thể (category[2...])
  "oral-care": "Chăm sóc răng miệng",
  "bath-hair": "Tắm & gội",
  "unisex": "Unisex",
  "kids": "Cho bé / Trẻ em",
  "family": "Gia đình",
  "office": "Văn phòng",
  "travel": "Du lịch & Dã ngoại",
  "refill": "Refill / Tiết kiệm",
  "takeaway": "Đồ ăn mang đi",
  "baking": "Nấu nướng",
  "grocery": "Đi chợ & Rau củ"
};

function getProductCategories(product) {
  if (!product || !product.category) return [];
  return Array.isArray(product.category) ? product.category : [product.category];
}

function getCategoryGroup(product) {
  const cats = getProductCategories(product);
  return cats[0] || "";
}

function getPrimaryCategory(product) {
  const cats = getProductCategories(product);
  return cats.length > 1 ? cats[1] : (cats[0] || "");
}

function getSubCategories(product) {
  const cats = getProductCategories(product);
  return cats.length > 1 ? cats.slice(1) : cats;
}

const SAMPLE_DATA = {
  stores: [
    { id: "all", name: "Tất cả gian hàng", meta: "Xem tổng hợp toàn hệ thống" },
    {
      id: "san_eco",
      name: "Sàn Eco Demo",
      type: "ecommerce",
      meta: "Sàn TMĐT · Hóa đơn điện tử & chuyển link mua",
      warehouse: { name: "Kho Sàn Eco · Q.11", coords: [10.7620, 106.6520] },
      // Phí giao hàng do sàn quyết định, GPSol chỉ hiển thị lại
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
  // Điểm lấy hàng dùng chung cho mọi sàn. Tự đến lấy: không mất phí ship,
  // hàng đi theo chuyến gộp nên mỗi đơn phát thải ít hơn giao tận nhà.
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
  // Vị trí dùng để tính quãng đường khi chưa/không lấy được GPS
  origin: { label: "Vị trí giả lập · Q.10", coords: [10.7740, 106.6650] },
  products: [
    // 1. Túi rác tự hủy sinh học (trash-bag)
    {
      id: "p1",
      name: "Túi rác tự hủy sinh học (30 túi)",
      category: ["home", "trash-bag", "family"],
      icon: "🌿",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "fair-price"],
      ecoReason: "Làm từ tinh bột ngô PLA, phân hủy hoàn toàn sau 6–12 tháng thay vì nhựa PE.",
      plasticSavedGrams: 120,
      price: 36000,
      conventionalPrice: 35000,
      note: "Giao nhanh 2h · Đóng gói giấy"
    },
    {
      id: "p7",
      name: "Túi rác phân hủy sinh học PLA (30 túi)",
      category: ["home", "trash-bag", "family"],
      icon: "🌱",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "water-safe"],
      ecoReason: "Sản xuất từ bột ngô, phân hủy trong môi trường ủ compost, không chứa hạt vi nhựa.",
      plasticSavedGrams: 120,
      price: 42000,
      conventionalPrice: 35000,
      note: "Giao nhanh 2h"
    },
    {
      id: "p13",
      name: "Túi rác sinh học size đại 60x80cm (20 túi)",
      category: ["home", "trash-bag", "family"],
      icon: "🌿",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based"],
      ecoReason: "Tinh bột sắn và PLA ép dày chống rách, tự hủy hoàn toàn trong trạm ủ công nghiệp.",
      plasticSavedGrams: 160,
      price: 49000,
      conventionalPrice: 42000,
      note: "Freeship đơn từ 99k"
    },
    {
      id: "p14",
      name: "Túi rác mini phân loại bàn làm việc (50 túi)",
      category: ["home", "trash-bag", "office"],
      icon: "🌱",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "fair-price"],
      ecoReason: "Chất liệu PBAT + tinh bột ngô không mùi, thay thế túi nilon cỡ nhỏ dùng hàng ngày.",
      plasticSavedGrams: 90,
      price: 29000,
      conventionalPrice: 28000,
      note: "Combo 2 cuộn giảm 5k"
    },
    {
      id: "p15",
      name: "Túi rác dây rút sinh học 15L (30 túi)",
      category: ["home", "trash-bag", "family"],
      icon: "🌿",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based"],
      ecoReason: "Có dây rút tiện lợi làm cùng vật liệu PLA phân hủy sinh học, không tạo vi nhựa.",
      plasticSavedGrams: 135,
      price: 45000,
      conventionalPrice: 38000,
      note: "Đổi trả miễn phí 7 ngày"
    },

    // 2. Bàn chải thân tre (toothbrush)
    {
      id: "p2",
      name: "Bàn chải đánh răng thân tre",
      category: ["hygiene", "toothbrush", "oral-care", "unisex"],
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
      id: "p8",
      name: "Bàn chải tre than hoạt tính",
      category: ["hygiene", "toothbrush", "oral-care", "unisex"],
      icon: "🎋",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Cán tre mộc, lông chải sợi than hoạt tính, phần cán phân hủy hoàn toàn sau khi bỏ.",
      plasticSavedGrams: 45,
      price: 28000,
      conventionalPrice: 24000,
      note: "Hộp giấy kraft không nhựa"
    },
    {
      id: "p16",
      name: "Combo 4 bàn chải tre gia đình kèm hộp đựng",
      category: ["hygiene", "toothbrush", "oral-care", "family", "unisex"],
      icon: "🎋",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "biodegradable", "fair-price"],
      ecoReason: "Đóng gói 4 chiếc bằng giấy tái chế, giảm hơn 180g nhựa cán bàn chải cho cả nhà.",
      plasticSavedGrams: 180,
      price: 89000,
      conventionalPrice: 90000,
      note: "Tặng giá đỡ tre"
    },
    {
      id: "p17",
      name: "Bàn chải tre trẻ em lông siêu mềm",
      category: ["hygiene", "toothbrush", "oral-care", "kids"],
      icon: "🎋",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Cán tre bo tròn an toàn cho bé, lông sợi thực vật dịu nhẹ không BPA.",
      plasticSavedGrams: 35,
      price: 26000,
      conventionalPrice: 22000,
      note: "Chứng nhận an toàn trẻ nhỏ"
    },

    // 3. Nước rửa chén sinh học (dish-soap)
    {
      id: "p3",
      name: "Nước rửa chén sinh học bồ hòn 500ml",
      category: ["kitchen", "dish-soap", "family"],
      icon: "🫧",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Chiết xuất saponin từ quả bồ hòn, không chất tẩy SLS/SLES gây hại thủy sinh.",
      plasticSavedGrams: 95,
      price: 68000,
      conventionalPrice: 52000,
      note: "Tặng gói refill dùng thử"
    },
    {
      id: "p9",
      name: "Nước rửa chén enzyme vỏ cam 500ml",
      category: ["kitchen", "dish-soap", "family"],
      icon: "🫧",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["biodegradable", "plant-based", "water-safe"],
      ecoReason: "Enzyme từ vỏ cam chanh, không chứa SLS/SLES và an toàn cho hệ sinh vật thủy sinh.",
      plasticSavedGrams: 95,
      price: 72000,
      conventionalPrice: 52000,
      note: "Gian hàng chính hãng"
    },
    {
      id: "p18",
      name: "Túi refill nước rửa chén trà xanh quế 1L",
      category: ["kitchen", "dish-soap", "refill", "family"],
      icon: "🫧",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["biodegradable", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Dạng túi châm lại tiết kiệm 75% nhựa vỏ chai và dùng hoạt chất thực vật dễ phân hủy.",
      plasticSavedGrams: 140,
      price: 98000,
      conventionalPrice: 95000,
      note: "Tiết kiệm 15% khi mua túi refill"
    },
    {
      id: "p19",
      name: "Nước rửa bình sữa & chén đĩa hữu cơ 450ml",
      category: ["kitchen", "dish-soap", "kids", "family"],
      icon: "🫧",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plant-based", "water-safe"],
      ecoReason: "100% gốc dừa và bồ hòn lên men, không hương liệu tổng hợp, xả sạch nhanh ít tốn nước.",
      plasticSavedGrams: 85,
      price: 79000,
      conventionalPrice: 65000,
      note: "Giao hỏa tốc nội thành"
    },

    // 4. Ống hút tái sử dụng (straw)
    {
      id: "p4",
      name: "Bộ 4 ống hút inox kèm cọ rửa",
      category: ["on-the-go", "straw", "takeaway", "unisex"],
      icon: "🥤",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "fair-price", "durable"],
      ecoReason: "Inox 304 an toàn thực phẩm, thay thế hàng trăm ống hút nhựa dùng một lần.",
      plasticSavedGrams: 150,
      price: 46000,
      conventionalPrice: 45000,
      note: "Tặng túi vải đựng"
    },
    {
      id: "p10",
      name: "Bộ 4 ống hút inox cong kèm cọ rửa",
      category: ["on-the-go", "straw", "takeaway", "unisex"],
      icon: "🥤",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "durable"],
      ecoReason: "Inox 304 dùng được nhiều năm, thay thế hàng trăm ống hút nhựa dùng một lần.",
      plasticSavedGrams: 150,
      price: 55000,
      conventionalPrice: 45000,
      note: "Kèm bao vải linen"
    },
    {
      id: "p20",
      name: "Bộ 3 ống hút inox đầu lớn uống trà sữa",
      category: ["on-the-go", "straw", "takeaway", "unisex"],
      icon: "🥤",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "durable", "fair-price"],
      ecoReason: "Đường kính 12mm bo mép mịn, thay thế ống hút nhựa trân châu dùng 1 lần.",
      plasticSavedGrams: 170,
      price: 48000,
      conventionalPrice: 45000,
      note: "Có cọ vệ sinh đi kèm"
    },
    {
      id: "p21",
      name: "Ống hút inox gập gọn móc khóa du lịch",
      category: ["on-the-go", "straw", "travel", "takeaway", "unisex"],
      icon: "🥤",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "durable"],
      ecoReason: "Thiết kế ống lồng gọn trong hộp nhôm, tiện mang theo mỗi ngày không lo quên.",
      plasticSavedGrams: 160,
      price: 69000,
      conventionalPrice: 45000,
      note: "Hộp nhôm siêu nhẹ"
    },

    // 5. Hộp cơm bã mía (food-box)
    {
      id: "p5",
      name: "Hộp cơm bã mía 1 ngăn (20 hộp)",
      category: ["on-the-go", "food-box", "takeaway"],
      icon: "🥡",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Ép từ sợi bã mía tự nhiên, chịu nhiệt tới 100°C và không sinh độc tố như hộp xốp.",
      plasticSavedGrams: 200,
      price: 54000,
      conventionalPrice: 36000,
      note: "Freeship Extra · Giao trong ngày"
    },
    {
      id: "p11",
      name: "Hộp cơm giấy bã mía 2 ngăn (20 hộp)",
      category: ["on-the-go", "food-box", "takeaway", "office"],
      icon: "🥡",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Ép từ sợi bã mía, chịu nhiệt và dầu mỡ tốt, thay thế hộp xốp dùng một lần.",
      plasticSavedGrams: 200,
      price: 58000,
      conventionalPrice: 36000,
      note: "Giao trong ngày"
    },
    {
      id: "p22",
      name: "Tô tròn bã mía 750ml kèm nắp giấy (25 bộ)",
      category: ["on-the-go", "food-box", "takeaway"],
      icon: "🥡",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Thay thế hoàn toàn tô nhựa PP đựng bún phở mang về, phân hủy sinh học sau 45 ngày ủ.",
      plasticSavedGrams: 230,
      price: 69000,
      conventionalPrice: 48000,
      note: "Không thấm dầu, dùng được lò vi sóng"
    },
    {
      id: "p23",
      name: "Đĩa bã mía tròn 22cm dùng tiệc ngoài trời (30 cái)",
      category: ["on-the-go", "food-box", "travel"],
      icon: "🥡",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable", "fair-price"],
      ecoReason: "Không tẩy trắng clo, thay thế đĩa nhựa xốp dùng một lần khi dã ngoại.",
      plasticSavedGrams: 180,
      price: 49000,
      conventionalPrice: 45000,
      note: "Đóng gói màng giấy"
    },

    // 6. Túi vải đi chợ (shopping-bag)
    {
      id: "p6",
      name: "Túi vải canvas đi chợ gấp gọn",
      category: ["on-the-go", "shopping-bag", "grocery", "unisex"],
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
      id: "p12",
      name: "Túi vải bố đi chợ quai dài",
      category: ["on-the-go", "shopping-bag", "grocery", "unisex"],
      icon: "🛍️",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "fair-price"],
      ecoReason: "Vải bố dày chịu tải tốt, dùng lại nhiều lần thay cho túi nilon đi chợ.",
      plasticSavedGrams: 80,
      price: 36000,
      conventionalPrice: 35000,
      note: "Voucher giảm 10% đơn đầu"
    },
    {
      id: "p24",
      name: "Túi lưới cotton đựng rau củ (bộ 3 size)",
      category: ["on-the-go", "shopping-bag", "grocery"],
      icon: "🛍️",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "durable"],
      ecoReason: "Giặt sạch tái sử dụng hàng trăm lần, thay thế túi nilon mỏng đựng từng loại rau.",
      plasticSavedGrams: 110,
      price: 59000,
      conventionalPrice: 45000,
      note: "Có dây rút phân loại S/M/L"
    },
    {
      id: "p25",
      name: "Túi canvas chia ngăn đựng bình nước & hộp cơm",
      category: ["on-the-go", "shopping-bag", "office", "takeaway", "unisex"],
      icon: "🛍️",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "durable"],
      ecoReason: "Vải canvas 12oz may chắc chắn, thay túi nilon mang đồ ăn trưa văn phòng.",
      plasticSavedGrams: 100,
      price: 65000,
      conventionalPrice: 50000,
      note: "Chống bám bẩn nhẹ"
    },
    {
      id: "p26",
      name: "Túi tote vải mộc organic gấp ví bỏ túi",
      category: ["on-the-go", "shopping-bag", "grocery", "travel", "unisex"],
      icon: "🛍️",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "fair-price"],
      ecoReason: "Siêu nhẹ chỉ 45g, dễ mang theo trong balo để từ chối túi nhựa khi nhận hàng.",
      plasticSavedGrams: 75,
      price: 34000,
      conventionalPrice: 35000,
      note: "Bằng giá túi thông thường"
    },

    // 7. Bình nước tái sử dụng (water-bottle - LOẠI MỚI)
    {
      id: "p27",
      name: "Bình giữ nhiệt inox 304 tối giản 500ml",
      category: ["on-the-go", "water-bottle", "office", "travel", "unisex"],
      icon: "💧",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "durable"],
      ecoReason: "Thay thế trung bình 150 chai nước nhựa dùng một lần mỗi năm, giữ nóng/lạnh 12h.",
      plasticSavedGrams: 350,
      price: 165000,
      conventionalPrice: 140000,
      note: "Bảo hành nắp 12 tháng"
    },
    {
      id: "p28",
      name: "Bình nước thủy tinh borosilicate bọc silicon 550ml",
      category: ["on-the-go", "water-bottle", "office", "unisex"],
      icon: "💧",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "durable", "water-safe"],
      ecoReason: "Thủy tinh an toàn không thôi nhiễm vi nhựa, lớp vỏ silicon chống trơn trượt.",
      plasticSavedGrams: 300,
      price: 129000,
      conventionalPrice: 120000,
      note: "Freeship đơn từ 99k"
    },
    {
      id: "p29",
      name: "Bình nước thể thao inox 750ml nắp tre",
      category: ["on-the-go", "water-bottle", "travel", "unisex"],
      icon: "💧",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "durable"],
      ecoReason: "Thân inox không sơn phủ độc hại, nắp bọc tre tự nhiên, dùng bền trên 5 năm.",
      plasticSavedGrams: 400,
      price: 185000,
      conventionalPrice: 160000,
      note: "Quai xách tiện lợi"
    },
    {
      id: "p30",
      name: "Cốc giữ nhiệt văn phòng inox 450ml kèm ống hút",
      category: ["on-the-go", "water-bottle", "office", "takeaway", "unisex"],
      icon: "💧",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "durable", "fair-price"],
      ecoReason: "Mang theo khi mua cà phê mang đi để từ chối ly nhựa và nắp nhựa dùng 1 lần.",
      plasticSavedGrams: 280,
      price: 145000,
      conventionalPrice: 145000,
      note: "Đựng vừa khay xe máy"
    },

    // 8. Bông rửa chén xơ mướp & xơ dừa (loofah - LOẠI MỚI)
    {
      id: "p31",
      name: "Bộ 3 miếng rửa chén xơ mướp tự nhiên",
      category: ["kitchen", "loofah", "family"],
      icon: "🧽",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "plant-based", "fair-price"],
      ecoReason: "100% xơ mướp phơi khô, không rã hạt vi nhựa tổng hợp xuống cống như mút xốp.",
      plasticSavedGrams: 60,
      price: 29000,
      conventionalPrice: 28000,
      note: "Làm sạch không trầy chảo"
    },
    {
      id: "p32",
      name: "Bàn chải cọ nồi xơ dừa cán gỗ sồi",
      category: ["kitchen", "loofah", "family"],
      icon: "🧽",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Lông cọ từ xơ dừa cứng cáp, cán gỗ tự nhiên, thay thế bàn chải cọ rửa bằng nhựa.",
      plasticSavedGrams: 75,
      price: 42000,
      conventionalPrice: 35000,
      note: "Có dây treo khô nhanh"
    },
    {
      id: "p33",
      name: "Miếng rửa bát xơ mướp ép 2 lớp viền cotton (2 cái)",
      category: ["kitchen", "loofah", "family"],
      icon: "🧽",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "biodegradable", "water-safe"],
      ecoReason: "Tạo bọt tốt, không giữ mùi ẩm mốc và phân hủy hoàn toàn khi bỏ đi.",
      plasticSavedGrams: 50,
      price: 32000,
      conventionalPrice: 25000,
      note: "Giao nhanh 2h"
    },
    {
      id: "p34",
      name: "Bông tắm xơ mướp hữu cơ tẩy tế bào chết",
      category: ["hygiene", "loofah", "bath-hair", "unisex"],
      icon: "🧽",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Thay thế bông tắm lưới nhựa PE hay phát tán vi nhựa vào nguồn nước tắm.",
      plasticSavedGrams: 65,
      price: 38000,
      conventionalPrice: 30000,
      note: "Xuất xứ Đắk Lắk"
    },

    // 9. Màng bọc thực phẩm sáp ong & giấy nến (beeswax-wrap - LOẠI MỚI)
    {
      id: "p35",
      name: "Bộ 3 màng bọc thực phẩm sáp ong tái sử dụng",
      category: ["kitchen", "beeswax-wrap", "baking", "family"],
      icon: "🐝",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Vải cotton hữu cơ phủ sáp ong tự nhiên, rửa nước mát dùng lại tới 1 năm thay màng bọc PVC.",
      plasticSavedGrams: 190,
      price: 115000,
      conventionalPrice: 75000,
      note: "3 kích cỡ S/M/L"
    },
    {
      id: "p36",
      name: "Màng bọc thực phẩm sáp ong cỡ lớn bọc tô 33x33cm",
      category: ["kitchen", "beeswax-wrap", "baking", "family"],
      icon: "🐝",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Ôm khít miệng bát đĩa nhờ hơi ấm bàn tay, thay thế hàng chục mét màng bọc nhựa.",
      plasticSavedGrams: 130,
      price: 68000,
      conventionalPrice: 48000,
      note: "Tặng hướng dẫn bảo quản"
    },
    {
      id: "p37",
      name: "Giấy nến nướng bánh không tẩy trắng cuộn 10m",
      category: ["kitchen", "beeswax-wrap", "baking"],
      icon: "🐝",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "biodegradable", "fair-price"],
      ecoReason: "Giấy gỗ nguyên sinh không phủ nhựa hay tẩy clo, an toàn khi nướng và dễ ủ compost.",
      plasticSavedGrams: 95,
      price: 45000,
      conventionalPrice: 44000,
      note: "Chịu nhiệt 220°C"
    },
    {
      id: "p38",
      name: "Túi zip vải sáp ong đựng bánh mì & trái cây",
      category: ["kitchen", "beeswax-wrap", "baking"],
      icon: "🐝",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Giữ rau quả tươi lâu nhờ khả năng thoáng khí tự nhiên, thay thế túi zip nhựa dùng 1 lần.",
      plasticSavedGrams: 140,
      price: 89000,
      conventionalPrice: 60000,
      note: "Họa tiết lá xanh"
    },

    // 10. Giấy giặt & viên giặt sinh học hộp giấy (laundry-sheet - LOẠI MỚI)
    {
      id: "p39",
      name: "Giấy giặt sinh học đậm đặc không vỏ nhựa (32 tờ)",
      category: ["home", "laundry-sheet", "family", "travel"],
      icon: "🧺",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "biodegradable", "water-safe"],
      ecoReason: "Đóng gói hoàn toàn bằng bìa giấy tái chế, loại bỏ can nhựa 2L và giảm khí thải vận chuyển.",
      plasticSavedGrams: 180,
      price: 112000,
      conventionalPrice: 105000,
      note: "Hòa tan 100% trong nước lạnh"
    },
    {
      id: "p40",
      name: "Giấy giặt hương oải hương cho da nhạy cảm (32 tờ)",
      category: ["home", "laundry-sheet", "kids", "family"],
      icon: "🧺",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "plant-based", "water-safe"],
      ecoReason: "Không photphat, không chất tăng trắng quang học, hộp giấy mỏng dễ tái chế.",
      plasticSavedGrams: 180,
      price: 118000,
      conventionalPrice: 105000,
      note: "Phù hợp đồ trẻ em"
    },
    {
      id: "p41",
      name: "Nước giặt bồ hòn túi refill tiết kiệm 1.8L",
      category: ["home", "laundry-sheet", "refill", "family"],
      icon: "🧺",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plant-based", "biodegradable", "water-safe", "fair-price"],
      ecoReason: "Enzyme thực vật phân hủy nhanh trong nước thải, túi châm giảm 80% nhựa so với can cứng.",
      plasticSavedGrams: 150,
      price: 125000,
      conventionalPrice: 125000,
      note: "Bằng giá nước giặt phổ thông"
    },
    {
      id: "p42",
      name: "Cặp bóng len sấy quần áo giảm thời gian sấy",
      category: ["home", "laundry-sheet", "family"],
      icon: "🧺",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "durable"],
      ecoReason: "Len cừu tự nhiên thay giấy thơm tẩm hóa chất dùng 1 lần, dùng bền tới 1.000 lần sấy.",
      plasticSavedGrams: 120,
      price: 95000,
      conventionalPrice: 80000,
      note: "Giảm nhăn và tĩnh điện"
    },

    // 11. Bộ dụng cụ ăn uống gỗ & bã cà phê (wooden-cutlery - LOẠI MỚI)
    {
      id: "p43",
      name: "Bộ đũa thìa dĩa gỗ trắc kèm túi vải cá nhân",
      category: ["on-the-go", "wooden-cutlery", "office", "takeaway", "unisex"],
      icon: "🥄",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "durable", "fair-price"],
      ecoReason: "Mang theo khi đặt đồ ăn online để từ chối bộ đũa thìa nhựa dùng một lần.",
      plasticSavedGrams: 110,
      price: 49000,
      conventionalPrice: 48000,
      note: "Phủ dầu thực vật an toàn"
    },
    {
      id: "p44",
      name: "Thìa dĩa ép từ bã cà phê dùng dã ngoại (20 chiếc)",
      category: ["on-the-go", "wooden-cutlery", "travel"],
      icon: "🥄",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "biodegradable", "plant-based"],
      ecoReason: "Tận dụng bã cà phê tái chế, chịu nhiệt tốt và tự phân hủy thay vì nhựa PS.",
      plasticSavedGrams: 140,
      price: 44000,
      conventionalPrice: 32000,
      note: "Hương cà phê nhẹ tự nhiên"
    },
    {
      id: "p45",
      name: "Bộ muỗng nĩa tre xử lý nhiệt kèm hộp tre",
      category: ["on-the-go", "wooden-cutlery", "office", "takeaway", "unisex"],
      icon: "🥄",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "biodegradable"],
      ecoReason: "Nhẹ gọn dễ rửa, không sơn bóng hóa học, thay thế hoàn toàn muỗng nhựa mang đi.",
      plasticSavedGrams: 105,
      price: 55000,
      conventionalPrice: 45000,
      note: "Khắc tên miễn phí"
    },
    {
      id: "p46",
      name: "Dao thìa dĩa gỗ bạch dương dùng 1 lần (30 chiếc)",
      category: ["on-the-go", "wooden-cutlery", "travel"],
      icon: "🥄",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "biodegradable", "fair-price"],
      ecoReason: "Gỗ rừng trồng chuẩn FSC không tẩm tẩy, phân hủy tự nhiên trong đất sau sử dụng.",
      plasticSavedGrams: 130,
      price: 39000,
      conventionalPrice: 35000,
      note: "Phù hợp tiệc & picnic"
    },

    // 12. Mỹ phẩm dạng bánh không chai nhựa (solid-cosmetic - LOẠI MỚI)
    {
      id: "p47",
      name: "Bánh dầu gội bồ kết vỏ bưởi 80g (thay 2 chai nhựa)",
      category: ["hygiene", "solid-cosmetic", "bath-hair", "travel", "unisex"],
      icon: "🧼",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "plant-based", "water-safe"],
      ecoReason: "Cô đặc không nước và bọc hộp giấy tái chế, thay thế 2 chai dầu gội nhựa 250ml.",
      plasticSavedGrams: 160,
      price: 115000,
      conventionalPrice: 110000,
      note: "Dùng được 50–60 lần gội"
    },
    {
      id: "p48",
      name: "Xà phòng tắm thiên nhiên tràm trà & nghệ hộp giấy",
      category: ["hygiene", "solid-cosmetic", "bath-hair", "travel", "unisex"],
      icon: "🧼",
      storeId: "san_eco",
      storeName: "Sàn Eco Demo",
      filters: ["plastic-free", "plant-based", "water-safe", "fair-price"],
      ecoReason: "Dầu thực vật ép lạnh, không chứa hạt vi nhựa tẩy tế bào chết và không chai nhựa.",
      plasticSavedGrams: 95,
      price: 58000,
      conventionalPrice: 58000,
      note: "Bằng giá sữa tắm phổ thông"
    },
    {
      id: "p49",
      name: "Bánh dầu xả bơ hạt mỡ & tinh dầu sả chanh 70g",
      category: ["hygiene", "solid-cosmetic", "bath-hair", "travel", "unisex"],
      icon: "🧼",
      storeId: "san_xanh_mall",
      storeName: "Sàn Xanh Mall Demo",
      filters: ["plastic-free", "plant-based", "water-safe"],
      ecoReason: "Không silicon khó phân hủy, đóng gói giấy kraft hoàn toàn không màng co nhựa.",
      plasticSavedGrams: 130,
      price: 120000,
      conventionalPrice: 110000,
      note: "Tặng túi lưới tạo bọt"
    },
    {
      id: "p50",
      name: "Viên đánh răng thảo mộc lọ thủy tinh tái nạp (60 viên)",
      category: ["hygiene", "solid-cosmetic", "oral-care", "refill", "travel", "unisex"],
      icon: "🧼",
      storeId: "san_thuan_tu_nhien",
      storeName: "Sàn Thuần Tự Nhiên Demo",
      filters: ["plastic-free", "plant-based"],
      ecoReason: "Thay thế tuýp kem đánh răng nhựa nhiều lớp rất khó tái chế tại Việt Nam.",
      plasticSavedGrams: 85,
      price: 75000,
      conventionalPrice: 55000,
      note: "Kèm gói refill giấy"
    }
  ]
};
