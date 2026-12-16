// =========================================================
// DỮ LIỆU DÙNG CHUNG (index.html + cart.html)
// ĐỐI TÁC GIẢ LẬP + THẺ CĂN CƯỚC XANH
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
      price: 36000,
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
      price: 46000,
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
      price: 36000,
      conventionalPrice: 35000,
      note: "Ngay quầy thu ngân"
    }
  ]
};
