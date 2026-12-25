// ĐƠN HÀNG SAU KHI MUA + CÂU HỎI PHÂN LOẠI (orders.html)
// Nạp sau: app-data.js, cart-store.js
// Cách tính tác động (bản demo, cố tình đơn giản):
//   trả lời đúng → 100% số gram nhựa của sản phẩm
//   trả lời sai  → 30% số gram
// Đáp án đúng lấy theo vật liệu của nhóm sản phẩm, không khai tay
// từng sản phẩm, nên thêm sản phẩm mới chỉ cần đúng category.

const ORDERS_KEY = "gpsol_orders_v1";
const RATIO_CORRECT = 1;
const RATIO_WRONG = 0.3;
const WEEKLY_GOAL_GRAMS = 500;

const MATERIALS = {
  PLA: {
    label: "PLA",
    question: "Túi rác PLA sau khi dùng xong thì bỏ vào đâu?",
    correct: "compost_industrial",
    evidence: "Chứng nhận S 1234 chỉ có hiệu lực trong compost công nghiệp ≥ 55 °C, 12 tuần.",
    routes: [
      { id: "compost_industrial", label: "Điểm thu gom compost công nghiệp" },
      { id: "compost_home", label: "Ủ tại nhà" },
      { id: "general_waste", label: "Rác sinh hoạt" }
    ]
  },
  BAGASSE: {
    label: "Bã mía",
    question: "Hộp cơm bã mía sau khi ăn xong thì bỏ vào đâu?",
    correct: "compost_home",
    evidence: "Bã mía ép không tráng nhựa: phân hủy được ở đống ủ gia đình, không cần nhiệt công nghiệp.",
    routes: [
      { id: "general_waste", label: "Rác sinh hoạt" },
      { id: "compost_home", label: "Ủ tại nhà" },
      { id: "compost_industrial", label: "Điểm thu gom compost công nghiệp" }
    ]
  },
  SOAP: {
    label: "Chai/túi nước rửa sinh học",
    question: "Bao bì nước rửa chén sinh học sau khi dùng hết thì làm gì?",
    correct: "refill",
    evidence: "Bao bì dùng lại được qua điểm thu hồi hoặc chương trình refill của nhãn hàng, giảm 10% cho lần mua sau.",
    routes: [
      { id: "recycle", label: "Cho vào thùng tái chế" },
      { id: "refill", label: "Gửi thu hồi / nạp lại (refill)" },
      { id: "general_waste", label: "Rác sinh hoạt" }
    ]
  },
  BAMBOO: {
    label: "Tre",
    question: "Cán bàn chải tre sau khi dùng xong thì bỏ vào đâu?",
    correct: "compost_home",
    evidence: "Cán tre không tráng nhựa: phân hủy được trong đống ủ gia đình sau 6–12 tháng.",
    routes: [
      { id: "compost_home", label: "Ủ tại nhà" },
      { id: "general_waste", label: "Rác sinh hoạt" },
      { id: "recycle", label: "Thùng tái chế" }
    ]
  },
  STAINLESS: {
    label: "Inox",
    question: "Bộ ống hút inox khi không dùng nữa thì làm gì?",
    correct: "recycle",
    evidence: "Inox 304 thu hồi được ở điểm tái chế; bỏ rác sinh hoạt là mất vật liệu vĩnh viễn.",
    routes: [
      { id: "general_waste", label: "Rác sinh hoạt" },
      { id: "recycle", label: "Điểm thu gom tái chế" },
      { id: "compost_home", label: "Ủ tại nhà" }
    ]
  },
  CANVAS: {
    label: "Vải canvas",
    question: "Túi vải canvas khi rách thì làm gì?",
    correct: "textile",
    evidence: "Vải cotton thô tái sử dụng được ở điểm thu gom vải cũ; ủ tại nhà không đủ nhiệt để phân hủy nhanh.",
    routes: [
      { id: "general_waste", label: "Rác sinh hoạt" },
      { id: "textile", label: "Điểm thu gom vải cũ" },
      { id: "compost_home", label: "Ủ tại nhà" }
    ]
  },
  BOTTLE: {
    label: "Thủy tinh / Inox 304",
    question: "Bình nước cá nhân bằng thủy tinh hoặc inox khi cũ hỏng thì xử lý thế nào?",
    correct: "recycle",
    evidence: "Tháo gioăng silicon rồi đưa thân thủy tinh/inox tới điểm thu gom tái chế để tái nấu luyện hiệu quả.",
    routes: [
      { id: "recycle", label: "Tháo gioăng, bỏ điểm thu gom tái chế" },
      { id: "general_waste", label: "Vứt chung vào rác sinh hoạt" },
      { id: "compost_home", label: "Chôn ủ hữu cơ tại nhà" }
    ]
  },
  LOOFAH: {
    label: "Xơ mướp / Xơ dừa",
    question: "Bông rửa chén xơ mướp hoặc bàn chải xơ dừa sau khi dùng mòn thì bỏ vào đâu?",
    correct: "compost_home",
    evidence: "Xơ thực vật 100% tự nhiên phân hủy hoàn toàn trong đất hoặc thùng ủ hữu cơ gia đình.",
    routes: [
      { id: "compost_home", label: "Cắt nhỏ để ủ phân hữu cơ tại nhà" },
      { id: "recycle", label: "Cho vào thùng tái chế nhựa" },
      { id: "general_waste", label: "Đốt bỏ cùng rác hỗn hợp" }
    ]
  },
  BEESWAX: {
    label: "Cotton sáp ong / Giấy nến mộc",
    question: "Màng bọc sáp ong hoặc giấy nến không tẩy trắng sau khi hết hạn dùng thì làm gì?",
    correct: "compost_home",
    evidence: "Vải cotton tự nhiên phủ sáp ong và giấy mộc không tráng nhựa có thể cắt nhỏ để ủ compost tại nhà.",
    routes: [
      { id: "general_waste", label: "Bỏ vào rác thải nhựa khó phân hủy" },
      { id: "compost_home", label: "Cắt nhỏ ủ compost tại nhà" },
      { id: "recycle", label: "Bỏ vào thùng tái chế nhựa màng mỏng" }
    ]
  },
  LAUNDRY: {
    label: "Giấy / Bao bì giặt sinh học",
    question: "Hộp giấy carton của giấy giặt hoặc túi refill sau khi dùng hết nên xử lý ra sao?",
    correct: "recycle",
    evidence: "Hộp giấy khô sạch gấp phẳng sẽ tái chế thành bột giấy mới dễ dàng khi phân loại đúng.",
    routes: [
      { id: "recycle", label: "Gấp phẳng, bỏ điểm thu gom tái chế giấy" },
      { id: "general_waste", label: "Bỏ chung với rác ướt sinh hoạt" },
      { id: "compost_industrial", label: "Đưa tới trạm ủ nhựa sinh học PLA" }
    ]
  },
  WOOD_CUTLERY: {
    label: "Gỗ / Tre / Bã cà phê",
    question: "Thìa dĩa gỗ, tre hoặc bã cà phê sau khi hỏng không dùng được nữa thì bỏ vào đâu?",
    correct: "compost_home",
    evidence: "Vật liệu gỗ và bã cà phê không phủ sơn/nhựa sẽ phân hủy sinh học trong đất hoặc thùng ủ hữu cơ.",
    routes: [
      { id: "recycle", label: "Cho vào thùng tái chế kim loại" },
      { id: "compost_home", label: "Ủ phân hữu cơ tại nhà" },
      { id: "general_waste", label: "Thải ra cống rãnh hoặc đốt" }
    ]
  },
  SOLID_BAR: {
    label: "Mỹ phẩm dạng bánh bọc giấy",
    question: "Hộp giấy bọc bánh dầu gội hoặc xà phòng thiên nhiên sau khi mở dùng thì bỏ vào đâu?",
    correct: "recycle",
    evidence: "Giấy kraft không màng co nhựa giữ khô sạch sẽ được thu hồi tái chế gần như hoàn toàn.",
    routes: [
      { id: "general_waste", label: "Vứt lẫn vào rác thải ướt nhà tắm" },
      { id: "recycle", label: "Phân loại vào thùng tái chế giấy khô sạch" },
      { id: "refill", label: "Mang hộp giấy tới trạm chiết rót chất lỏng" }
    ]
  },
  GREEN_SKINCARE: {
    label: "Bao bì mỹ phẩm xanh (thủy tinh / nhôm / tự hủy)",
    question: "Chai thủy tinh, tuýp nhôm hoặc hũ mỹ phẩm xanh sau khi dùng hết nên xử lý thế nào?",
    correct: "recycle",
    evidence: "Súc sạch và phân loại vỏ thủy tinh/nhôm giúp tái chế vòng kín hoặc tái sử dụng nạp đầy (refill).",
    routes: [
      { id: "general_waste", label: "Vứt nguyên chai còn thừa sản phẩm vào rác sinh hoạt" },
      { id: "recycle", label: "Súc sạch rồi đưa vào nhóm tái chế thủy tinh/kim loại hoặc trạm refill" },
      { id: "compost_home", label: "Chôn vỏ thủy tinh xuống đất để tự hủy" }
    ]
  }
};

// Nhóm sản phẩm → vật liệu quyết định câu hỏi và đáp án đúng
const CATEGORY_MATERIAL = {
  "trash-bag": "PLA",
  "kitchen-gloves": "PLA",
  toothbrush: "BAMBOO",
  "dish-soap": "SOAP",
  dishwasher: "SOAP",
  "food-wash": "SOAP",
  "kitchen-spray": "SOAP",
  "floor-cleaner": "SOAP",
  "hand-soap": "SOAP",
  "toilet-cleaner": "SOAP",
  straw: "STAINLESS",
  "food-box": "BAGASSE",
  "shopping-bag": "CANVAS",
  "water-bottle": "BOTTLE",
  loofah: "LOOFAH",
  "beeswax-wrap": "BEESWAX",
  "laundry-sheet": "LAUNDRY",
  "wooden-cutlery": "WOOD_CUTLERY",
  "solid-cosmetic": "SOLID_BAR",
  "micellar-water": "GREEN_SKINCARE",
  "face-wash": "GREEN_SKINCARE",
  exfoliator: "GREEN_SKINCARE",
  toner: "GREEN_SKINCARE",
  serum: "GREEN_SKINCARE",
  moisturizer: "GREEN_SKINCARE",
  sunscreen: "GREEN_SKINCARE",
  "face-mask": "GREEN_SKINCARE",
  "hair-care": "GREEN_SKINCARE",
  "body-care": "GREEN_SKINCARE",
  "lip-care": "GREEN_SKINCARE"
};

function materialOf(product) {
  const primaryCat = product ? getPrimaryCategory(product) : "";
  const key = primaryCat ? CATEGORY_MATERIAL[primaryCat] : null;
  return (key && MATERIALS[key]) || null;
}

// Tổng hợp một đơn: số món, tiền, gram chờ ghi nhận
function orderSummary(order) {
  return (order.lines || []).reduce(
    (acc, line) => {
      const product = CartStore.productById(line.id);
      if (!product) return acc;
      const v = typeof CartStore.resolveVariant === "function"
        ? CartStore.resolveVariant(product, line.variant || "")
        : null;
      const unitPrice = v ? v.price : product.price;
      const unitGrams = v && typeof v.plasticSavedGrams === "number" ? v.plasticSavedGrams : product.plasticSavedGrams;
      acc.units += line.qty;
      acc.price += unitPrice * line.qty;
      acc.grams += unitGrams * line.qty;
      return acc;
    },
    { units: 0, price: 0, grams: 0 }
  );
}

// Chấm điểm: đúng 100%, sai 30%
function scoreOrder(order) {
  const rows = (order.lines || [])
    .map((line) => {
      const product = CartStore.productById(line.id);
      if (!product) return null;
      const material = materialOf(product);
      if (!material) return null;

      const answer = (order.answers || {})[line.id] || null;
      const isCorrect = answer === material.correct;
      const v = typeof CartStore.resolveVariant === "function"
        ? CartStore.resolveVariant(product, line.variant || "")
        : null;
      const unitGrams = v && typeof v.plasticSavedGrams === "number" ? v.plasticSavedGrams : product.plasticSavedGrams;
      const full = unitGrams * line.qty;

      return {
        line,
        product,
        material,
        answer,
        route: material.routes.find((route) => route.id === answer) || null,
        correctRoute: material.routes.find((route) => route.id === material.correct) || null,
        full,
        isCorrect,
        counted: Math.round(full * (isCorrect ? RATIO_CORRECT : RATIO_WRONG))
      };
    })
    .filter(Boolean);

  return {
    rows,
    grams: rows.reduce((sum, row) => sum + row.counted, 0),
    correctCount: rows.filter((row) => row.isCorrect).length,
    total: rows.length
  };
}

// Lưu trữ đơn trong localStorage
const OrdersStore = (function () {
  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function nowLabel() {
    const d = new Date();
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} · ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function dayLabel() {
    const d = new Date();
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  }

  function makeCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let tail = "";
    for (let i = 0; i < 5; i += 1) {
      tail += chars[Math.floor(Math.random() * chars.length)];
    }
    return `GPS-${tail}`;
  }

  // Dữ liệu mẫu: 1 đơn sàn TMĐT đã đối chiếu hoá đơn điện tử + 1 đơn đã xong
  function seed() {
    return {
      pending: [
        {
          code: "GPS-2H9QD",
          storeId: "san_eco",
          storeName: "Sàn Eco Demo",
          channel: "online",
          fulfilment: {
            mode: "pickup",
            fee: 0,
            point: {
              id: "pp_locker_q10",
              name: "Tủ locker Q.10",
              network: "Locker 24/7",
              address: "285 Cách Mạng Tháng 8, P.12, Q.10",
              walkKm: 0.3,
              savedCo2: 199
            }
          },
          createdAt: "15/12 · 20:14",
          verifiedAt: "15/12 · 20:16",
          status: "answer",
          lines: [
            { id: "p2", qty: 2 },
            { id: "p4", qty: 1 }
          ],
          answers: {}
        }
      ],
      done: [
        {
          code: "GPS-5K1MP",
          storeName: "Sàn Xanh Mall Demo",
          completedAt: "14/12",
          correct: 3,
          total: 3,
          grams: 360
        }
      ]
    };
  }

  function normalizePendingOrder(order) {
    if (!order) return order;
    return {
      ...order,
      channel: "online",
      verifiedAt: order.verifiedAt || order.createdAt || nowLabel(),
      status: "answer"
    };
  }

  function read() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          pending: Array.isArray(parsed.pending)
            ? parsed.pending.map(normalizePendingOrder)
            : [],
          done: Array.isArray(parsed.done) ? parsed.done : []
        };
      }
    } catch (e) {
      // Trình duyệt chặn localStorage: dùng dữ liệu mẫu trong phiên này
    }
    const fresh = seed();
    write(fresh);
    return fresh;
  }

  function write(db) {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(db));
    } catch (e) {
      // Bỏ qua nếu không ghi được
    }
  }

  function pending() {
    return read().pending;
  }

  function done() {
    return read().done;
  }

  function find(code) {
    return read().pending.find((order) => order.code === code) || null;
  }

  function update(order) {
    const db = read();
    const index = db.pending.findIndex((item) => item.code === order.code);
    if (index >= 0) db.pending[index] = order;
    write(db);
    return order;
  }

  // Tạo đơn từ một nhóm sàn TMĐT trong giỏ:
  // Sàn gửi hoá đơn điện tử → đối chiếu tự động, vào thẳng câu hỏi phân loại.
  // fulfilment: cách nhận hàng đã chọn (giao tận nhà / điểm lấy hàng).
  function createFromCart(group, fulfilment) {
    const db = read();
    const timestamp = nowLabel();
    const user = typeof AuthStore !== "undefined" ? AuthStore.currentUser() : null;
    const linked =
      typeof LinkStore !== "undefined" ? LinkStore.getByStore(group.store.id) : null;
    const order = {
      code: makeCode(),
      userId: user ? user.id : null,
      link: linked
        ? {
            id: linked.id,
            externalUserId: linked.externalUserId,
            externalName: linked.externalName
          }
        : null,
      storeId: group.store.id,
      storeName: group.store.name,
      channel: "online",
      fulfilment: fulfilment || null,
      createdAt: timestamp,
      verifiedAt: timestamp,
      status: "answer",
      lines: group.rows.map((row) => ({ id: row.id, variant: row.variant || "", qty: row.qty })),
      answers: {}
    };
    db.pending.unshift(order);
    write(db);
    return order;
  }

  function saveAnswer(code, productId, routeId) {
    const order = find(code);
    if (!order) return null;
    order.answers = order.answers || {};
    order.answers[productId] = routeId;
    return update(order);
  }

  // Kết thúc: chuyển sang đã hoàn tất + cộng Green Tracker
  function complete(code) {
    const db = read();
    const order = db.pending.find((item) => item.code === code);
    if (!order) return null;

    const result = scoreOrder(order);
    db.pending = db.pending.filter((item) => item.code !== code);
    db.done.unshift({
      code: order.code,
      storeName: order.storeName,
      completedAt: dayLabel(),
      correct: result.correctCount,
      total: result.total,
      grams: result.grams
    });
    write(db);
    CartStore.addToTracker(result.grams, 1, {
      source: "order",
      storeId: order.storeId || null,
      orderRef: order.code
    });
    return result;
  }

  function reset() {
    const fresh = seed();
    write(fresh);
    return fresh;
  }

  return {
    pending,
    done,
    find,
    update,
    createFromCart,
    saveAnswer,
    complete,
    reset
  };
})();
