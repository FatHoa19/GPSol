// GIỎ HÀNG DÙNG CHUNG (index.html + product.html + cart.html)
// Lưu trong localStorage dạng [{ id, variant, qty }], tra cứu sản phẩm từ SAMPLE_DATA
const CartStore = (function () {
  const CART_KEY = "gpsol_cart_v1";
  const TRACKER_KEY = "greenhub_tracker_v1";

  function notify() {
    window.dispatchEvent(new CustomEvent("cart:change"));
  }

  function makeLineKey(id, variant) {
    return variant ? `${id}::${variant}` : String(id);
  }

  function readLines() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((line) => ({
          id: String(line.id || ""),
          variant: line.variant ? String(line.variant) : "",
          qty: Math.max(1, Number(line.qty) || 1)
        }))
        .filter((line) => line.id);
    } catch (e) {
      return [];
    }
  }

  function writeLines(lines) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch (e) {
      // Trình duyệt chặn localStorage: giỏ chỉ tồn tại trong phiên này
    }
    notify();
  }

  function productById(id) {
    if (typeof SAMPLE_DATA === "undefined") return null;
    return SAMPLE_DATA.products.find((p) => p.id === id) || null;
  }

  function storeById(id) {
    if (typeof SAMPLE_DATA === "undefined") return null;
    return SAMPLE_DATA.stores.find((s) => s.id === id) || null;
  }

  function resolveVariant(product, variantLabel) {
    if (!product) return null;
    const list = Array.isArray(product.variants) ? product.variants : [];
    if (!list.length) return null;
    if (variantLabel) {
      const found = list.find((v) => v.label === variantLabel);
      if (found) return found;
    }
    return list.find((v) => v.isDefault) || list[0];
  }

  // Mỗi dòng đã tính sẵn tiền, chênh lệch và gram nhựa theo đúng phân loại (variant)
  function rows() {
    return readLines()
      .map((line) => {
        const product = productById(line.id);
        if (!product) return null;
        const variantObj = resolveVariant(product, line.variant);
        const unitPrice = variantObj ? variantObj.price : product.price;
        const unitConventional = variantObj && typeof variantObj.conventionalPrice === "number"
          ? variantObj.conventionalPrice
          : product.conventionalPrice;
        const unitGrams = variantObj && typeof variantObj.plasticSavedGrams === "number"
          ? variantObj.plasticSavedGrams
          : product.plasticSavedGrams;
        const variantLabel = line.variant || (variantObj ? variantObj.label : "");

        return {
          key: makeLineKey(product.id, line.variant),
          id: product.id,
          variant: line.variant,
          variantLabel,
          qty: line.qty,
          product,
          store: storeById(product.storeId),
          unitPrice,
          unitConventional,
          unitGrams,
          lineTotal: unitPrice * line.qty,
          lineConventional: unitConventional * line.qty,
          lineDelta: (unitPrice - unitConventional) * line.qty,
          lineGrams: unitGrams * line.qty
        };
      })
      .filter(Boolean);
  }

  function totals(list) {
    const items = Array.isArray(list) ? list : rows();
    return items.reduce(
      (acc, r) => {
        acc.units += r.qty;
        acc.lines += 1;
        acc.subtotal += r.lineTotal;
        acc.conventional += r.lineConventional;
        acc.delta += r.lineDelta;
        acc.grams += r.lineGrams;
        return acc;
      },
      { units: 0, lines: 0, subtotal: 0, conventional: 0, delta: 0, grams: 0 }
    );
  }

  // Nhóm theo gian hàng, giữ thứ tự gian hàng như trong SAMPLE_DATA
  function grouped() {
    const items = rows();
    const order = typeof SAMPLE_DATA !== "undefined"
      ? SAMPLE_DATA.stores.filter((s) => s.id !== "all").map((s) => s.id)
      : [];

    const map = new Map();
    items.forEach((r) => {
      const key = r.product.storeId;
      if (!map.has(key)) {
        map.set(key, { store: r.store, rows: [], totals: null });
      }
      map.get(key).rows.push(r);
    });

    const list = Array.from(map.values());
    list.sort((a, b) => order.indexOf(a.store.id) - order.indexOf(b.store.id));
    list.forEach((group) => {
      group.totals = totals(group.rows);
    });
    return list;
  }

  function count() {
    return rows().reduce((sum, r) => sum + r.qty, 0);
  }

  function matchesKey(line, keyOrId) {
    const lineKey = makeLineKey(line.id, line.variant);
    return lineKey === keyOrId || (!String(keyOrId).includes("::") && line.id === keyOrId);
  }

  function qtyOf(keyOrId) {
    return readLines()
      .filter((l) => matchesKey(l, keyOrId))
      .reduce((sum, l) => sum + l.qty, 0);
  }

  function add(id, qty, variantLabel) {
    const product = productById(id);
    if (!product) return;
    const amount = Math.max(1, Number(qty) || 1);
    const chosenVariant = variantLabel || (resolveVariant(product, "")?.label || "");
    const lines = readLines();
    const line = lines.find((l) => l.id === id && l.variant === chosenVariant);
    if (line) {
      line.qty += amount;
    } else {
      lines.push({ id, variant: chosenVariant, qty: amount });
    }
    writeLines(lines);
  }

  // qty <= 0 thì xóa dòng khỏi giỏ
  function setQty(keyOrId, qty) {
    const next = Number(qty);
    if (!next || next <= 0) {
      remove(keyOrId);
      return;
    }
    const lines = readLines();
    const line = lines.find((l) => matchesKey(l, keyOrId));
    if (line) {
      line.qty = next;
      writeLines(lines);
    }
  }

  function remove(keyOrId) {
    writeLines(readLines().filter((l) => !matchesKey(l, keyOrId)));
  }

  function removeStore(storeId) {
    writeLines(readLines().filter((l) => (productById(l.id) || {}).storeId !== storeId));
  }

  function clear() {
    writeLines([]);
  }

  // Cộng tác động vào Green Tracker (ưu tiên PointsStore dạng sổ cái)
  function addToTracker(grams, purchases, meta) {
    const gain = Math.max(0, Number(grams) || 0);
    if (!gain) return;
    if (typeof PointsStore !== "undefined" && PointsStore.add) {
      const info = meta || {};
      PointsStore.add({
        grams: gain,
        choices: Math.max(1, Number(purchases) || 1),
        source: info.source || "order",
        storeId: info.storeId || null,
        orderRef: info.orderRef || null
      });
      return;
    }
    try {
      const raw = localStorage.getItem(TRACKER_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      const next = {
        grams: (Number(parsed && parsed.grams) || 0) + gain,
        count: (Number(parsed && parsed.count) || 0) + Math.max(1, Number(purchases) || 1)
      };
      localStorage.setItem(TRACKER_KEY, JSON.stringify(next));
    } catch (e) {
      // Không ghi được thì bỏ qua
    }
  }

  function money(value) {
    return Math.round(Number(value) || 0).toLocaleString("vi-VN") + " đ";
  }

  function signedMoney(value) {
    const number = Math.round(Number(value) || 0);
    if (number <= 0) return money(0);
    return "+" + number.toLocaleString("vi-VN") + " đ";
  }

  function percent(part, whole) {
    if (!whole) return "0%";
    return (Math.round((part / whole) * 1000) / 10).toLocaleString("vi-VN") + "%";
  }

  return {
    rows,
    grouped,
    totals,
    count,
    qtyOf,
    add,
    setQty,
    remove,
    removeStore,
    clear,
    addToTracker,
    productById,
    storeById,
    resolveVariant,
    money,
    signedMoney,
    percent
  };
})();
