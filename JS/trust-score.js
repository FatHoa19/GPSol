// =========================================================
// MỨC UY TÍN CỦA SẢN PHẨM (chỉ hiện 3 mức, tiêu chí chạy ngầm)
// ---------------------------------------------------------
// - Người dùng chỉ thấy: Xuất sắc / Tốt / Khá.
// - Điểm số 0–100 và các tiêu chí chỉ dùng nội bộ, không render ra giao diện.
// - Sản phẩm không đạt mức thấp nhất (Khá) sẽ không được rao bán trên web
//   (bật/tắt bằng TRUST_CONFIG.hideBelowMinTier).
// =========================================================
const TRUST_CONFIG = {
  // Ngưỡng điểm (0–100) cho từng mức, xếp từ cao xuống thấp
  tiers: [
    { key: "excellent", label: "Xuất sắc", icon: "🏅", min: 90 },
    { key: "good", label: "Tốt", icon: "✅", min: 70 },
    { key: "fair", label: "Khá", icon: "👍", min: 40 }
  ],
  // true: sản phẩm dưới mức Khá không hiện trong catalog và danh sách so sánh
  hideBelowMinTier: true,
  // Số thẻ trong căn cước xanh để đạt điểm tối đa phần "thẻ căn cước"
  fullCardCount: 4,
  // Trọng số các thành phần. Thành phần trả về null (chưa có dữ liệu) sẽ bị bỏ qua
  // và trọng số còn lại được chia lại cho đủ 100%.
  weights: { cards: 70, description: 30 }
};

const TrustScore = (function () {
  // Thành phần 1: số thẻ trong căn cước xanh (mỗi filter là một thẻ đã duyệt).
  // Hiện catalog chỉ chứa thẻ đã duyệt; nếu sau này có trạng thái duyệt riêng cho
  // từng thẻ thì chỉ cần sửa hàm này để đếm đúng các thẻ được duyệt.
  function cardsScore(product) {
    const count = Array.isArray(product.filters) ? product.filters.length : 0;
    return Math.min(count / TRUST_CONFIG.fullCardCount, 1) * 100;
  }

  // Thành phần 2: chất lượng phần mô tả. CHƯA LÀM.
  // Sau này có thể gọi thuật toán hoặc AI ở đây và trả về số 0–100.
  function descriptionScore(product) {
    return null;
  }

  // Điểm nội bộ 0–100 (không hiển thị)
  function computeScore(product) {
    const parts = [
      { weight: TRUST_CONFIG.weights.cards, value: cardsScore(product) },
      { weight: TRUST_CONFIG.weights.description, value: descriptionScore(product) }
    ].filter((part) => part.value !== null && part.value !== undefined);

    const totalWeight = parts.reduce((sum, part) => sum + part.weight, 0);
    if (totalWeight === 0) return 0;
    return parts.reduce((sum, part) => sum + part.value * part.weight, 0) / totalWeight;
  }

  // Trả về mức hiển thị, hoặc null nếu chưa đạt mức thấp nhất
  function getTier(product) {
    const score = computeScore(product);
    return TRUST_CONFIG.tiers.find((tier) => score >= tier.min) || null;
  }

  // Sản phẩm có được rao bán trên web không
  function isListed(product) {
    return !TRUST_CONFIG.hideBelowMinTier || getTier(product) !== null;
  }

  // Chip hiển thị cho người dùng: chỉ có tên mức, không có điểm hay tiêu chí
  function chipHtml(product, compact) {
    const tier = getTier(product);
    if (!tier) return "";
    const text = compact ? tier.label : `Uy tín: ${tier.label}`;
    return `<span class="trust-chip trust-${tier.key}" title="Mức uy tín của sản phẩm">${tier.icon} ${text}</span>`;
  }

  return { getTier, isListed, chipHtml };
})();

if (typeof module !== "undefined") module.exports = { TrustScore, TRUST_CONFIG };
