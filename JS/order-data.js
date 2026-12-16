// ĐƠN HÀNG SAU KHI MUA + CÂU HỎI PHÂN LOẠI (orders.html)
// Nạp sau: app-data.js, cart-store.js
// ---------------------------------------------------------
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
    label: "Chai nước rửa",
    question: "Chai nước rửa chén sinh học sau khi dùng hết thì làm gì?",
    correct: "refill",
    evidence: "Bao bì dùng lại được tại trạm refill của siêu thị, giảm 10% cho lần mua sau.",
    routes: [
      { id: "recycle", label: "Cho vào thùng tái chế" },
      { id: "refill", label: "Mang tới trạm refill" },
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
  }
};

// Nhóm sản phẩm → vật liệu quyết định câu hỏi và đáp án đúng
const CATEGORY_MATERIAL = {
  "trash-bag": "PLA",
  toothbrush: "BAMBOO",
  "dish-soap": "SOAP",
  straw: "STAINLESS",
  "food-box": "BAGASSE",
  "shopping-bag": "CANVAS"
};

function materialOf(product) {
  const key = product ? CATEGORY_MATERIAL[product.category] : null;
  return (key && MATERIALS[key]) || null;
}

// ---------------------------------------------------------
// Tổng hợp một đơn: số món, tiền, gram chờ ghi nhận
// ---------------------------------------------------------
function orderSummary(order) {
  return (order.lines || []).reduce(
    (acc, line) => {
      const product = CartStore.productById(line.id);
      if (!product) return acc;
      acc.units += line.qty;
      acc.price += product.price * line.qty;
      acc.grams += product.plasticSavedGrams * line.qty;
      return acc;
    },
    { units: 0, price: 0, grams: 0 }
  );
}

// ---------------------------------------------------------
// Chấm điểm: đúng 100%, sai 30%
// ---------------------------------------------------------
function scoreOrder(order) {
  const rows = (order.lines || [])
    .map((line) => {
      const product = CartStore.productById(line.id);
      if (!product) return null;
      const material = materialOf(product);
      if (!material) return null;

      const answer = (order.answers || {})[line.id] || null;
      const isCorrect = answer === material.correct;
      const full = product.plasticSavedGrams * line.qty;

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

// ---------------------------------------------------------
// Lưu trữ đơn trong localStorage
// ---------------------------------------------------------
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

  // Dữ liệu mẫu: 1 đơn đã xác minh chờ trả lời + 1 đơn đã xong
  function seed() {
    return {
      pending: [
        {
          code: "GPS-2H9QD",
          storeId: "san_eco",
          storeName: "Sàn Eco Demo",
          channel: "online",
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
          storeName: "Siêu thị Xanh Demo",
          completedAt: "14/12",
          correct: 3,
          total: 3,
          grams: 360
        }
      ]
    };
  }

  function read() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          pending: Array.isArray(parsed.pending) ? parsed.pending : [],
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

  // Tạo đơn từ một nhóm gian hàng trong giỏ.
  // - "instore": mua tại quầy giữ hoá đơn giấy → phải nhập mã để xác minh
  // - "online": sàn gửi hoá đơn điện tử → đối chiếu tự động, vào thẳng câu hỏi
  function createFromCart(group, channel) {
    const db = read();
    const online = channel === "online";
    const order = {
      code: makeCode(),
      storeId: group.store.id,
      storeName: group.store.name,
      channel: online ? "online" : "instore",
      createdAt: nowLabel(),
      verifiedAt: online ? nowLabel() : null,
      status: online ? "answer" : "verify",
      lines: group.rows.map((row) => ({ id: row.id, qty: row.qty })),
      answers: {}
    };
    db.pending.unshift(order);
    write(db);
    return order;
  }

  function markVerified(code) {
    const order = find(code);
    if (!order) return null;
    order.verifiedAt = nowLabel();
    order.status = "answer";
    return update(order);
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
    CartStore.addToTracker(result.grams, 1);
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
    markVerified,
    saveAnswer,
    complete,
    reset
  };
})();
