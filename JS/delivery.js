// =========================================================
// CÁCH NHẬN HÀNG (cart.html)
// Nạp sau: app-data.js, cart-store.js
// ---------------------------------------------------------
// - Giao tận nhà: phí do sàn quyết định (store.delivery.fee, miễn phí từ freeFrom).
// - Nhận tại điểm lấy hàng: 0 đ phí ship, hiện quãng đường tới điểm
//   và lượng CO₂ tránh được so với giao tận nhà.
// CO₂ ước lượng:
//   giao tận nhà  = cả chặng kho → nhà bạn
//   nhận tại điểm = chặng kho → điểm, chia cho ~8 đơn mỗi chuyến gộp
// =========================================================
const FULFILMENT_KEY = "gpsol_fulfilment_v1";
const CO2_PER_KM = 120;
const PARCELS_PER_TRIP = 8;

const Delivery = (function () {
  let origin = {
    label: (SAMPLE_DATA.origin && SAMPLE_DATA.origin.label) || "Vị trí giả lập",
    coords: (SAMPLE_DATA.origin && SAMPLE_DATA.origin.coords) || [10.774, 106.665]
  };

  let map = null;
  let pinLayer = null;
  let storeId = null;
  let selectedId = null;
  let bound = false;

  function el(id) {
    return document.getElementById(id);
  }

  // ---------- Tiện ích ----------
  function distanceKm(a, b) {
    const R = 6371;
    const toRad = (value) => (value * Math.PI) / 180;
    const dLat = toRad(b[0] - a[0]);
    const dLon = toRad(b[1] - a[1]);
    const h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function formatKm(km) {
    const value = km < 10 ? Math.round(km * 10) / 10 : Math.round(km);
    return value.toLocaleString("vi-VN", { minimumFractionDigits: km < 10 ? 1 : 0 }) + " km";
  }

  function readStore() {
    try {
      const raw = localStorage.getItem(FULFILMENT_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeStore(store) {
    try {
      localStorage.setItem(FULFILMENT_KEY, JSON.stringify(store));
    } catch (e) {
      // Bỏ qua nếu không ghi được
    }
  }

  function notify() {
    window.dispatchEvent(new CustomEvent("fulfilment:change"));
  }

  // ---------- Phí giao hàng do sàn quyết định ----------
  function feeFor(store, subtotal) {
    const config = (store && store.delivery) || {};
    const fee = Math.max(0, Number(config.fee) || 0);
    const freeFrom = Number(config.freeFrom) || 0;
    if (freeFrom && Number(subtotal) >= freeFrom) return 0;
    return fee;
  }

  // ---------- Điểm lấy hàng + chỉ số xanh ----------
  function pointsOf(store) {
    const warehouse =
      (store && store.warehouse && store.warehouse.coords) || origin.coords;
    const homeKm = distanceKm(warehouse, origin.coords);
    const homeCo2 = homeKm * CO2_PER_KM;

    const list = (SAMPLE_DATA.pickupPoints || []).map((point) => {
      const pointKm = distanceKm(warehouse, point.coords);
      const walkKm = distanceKm(origin.coords, point.coords);
      const pickupCo2 = (pointKm * CO2_PER_KM) / PARCELS_PER_TRIP;
      return {
        point,
        walkKm,
        pointKm,
        savedCo2: Math.max(0, Math.round(homeCo2 - pickupCo2)),
        // tổng quãng đường phát sinh cho đơn này: bạn đi + phần chia của xe gộp
        score: walkKm + pointKm / PARCELS_PER_TRIP
      };
    });

    list.sort((a, b) => a.score - b.score);
    const suggested = list[0];
    const nearest = list.reduce((best, item) => (item.walkKm < best.walkKm ? item : best), list[0]);
    const greenest = list.reduce((best, item) => (item.savedCo2 > best.savedCo2 ? item : best), list[0]);
    list.forEach((item) => {
      item.suggested = item === suggested;
      item.nearest = item === nearest;
      item.greenest = item === greenest;
    });
    return list;
  }

  function modeOf(id) {
    const saved = readStore()[id];
    return saved && saved.mode === "pickup" ? "pickup" : "delivery";
  }

  function pointOf(store) {
    if (!store) return null;
    const list = pointsOf(store);
    const saved = readStore()[store.id];
    const chosen = saved && saved.pointId
      ? list.find((item) => item.point.id === saved.pointId)
      : null;
    return (chosen || list.find((item) => item.suggested) || list[0]).point;
  }

  // Tóm tắt cách nhận hàng của một gian hàng
  function summary(store, subtotal) {
    const mode = modeOf(store.id);
    const fee = mode === "pickup" ? 0 : feeFor(store, subtotal);
    const list = pointsOf(store);
    const saved = readStore()[store.id];
    const active =
      mode === "pickup"
        ? (saved && saved.pointId && list.find((item) => item.point.id === saved.pointId)) ||
          list.find((item) => item.suggested) ||
          list[0]
        : null;

    return {
      mode,
      fee,
      freeShip: mode === "delivery" && fee === 0,
      point: active ? active.point : null,
      walkKm: active ? active.walkKm : null,
      savedCo2: active ? active.savedCo2 : 0,
      eta: (store.delivery && store.delivery.eta) || "",
      freeFrom: (store.delivery && store.delivery.freeFrom) || 0
    };
  }

  function setMode(id, mode) {
    const store = readStore();
    const current = store[id] || {};
    store[id] = { mode: mode === "pickup" ? "pickup" : "delivery", pointId: current.pointId || null };
    writeStore(store);
    notify();
  }

  function setPoint(id, pointId) {
    const store = readStore();
    const current = store[id] || {};
    store[id] = { mode: "pickup", pointId };
    writeStore(store);
    notify();
  }

  // ---------- Popup bản đồ ----------
  function greenText(item) {
    if (!item.savedCo2) return "Không giảm phát thải so với giao tận nhà";
    return `Tránh ≈ ${item.savedCo2} g CO₂ so với giao tận nhà`;
  }

  function tagText(item) {
    if (item.suggested && item.nearest && item.greenest) return "Gần nhất · xanh nhất";
    if (item.suggested) return "Đề xuất";
    if (item.nearest) return "Gần nhất";
    if (item.greenest) return "Xanh nhất";
    return "";
  }

  function currentStore() {
    return CartStore.storeById(storeId);
  }

  function renderList() {
    const store = currentStore();
    if (!store) return;
    const list = pointsOf(store);

    el("pickup-list").innerHTML = list
      .map((item, index) => {
        const active = item.point.id === selectedId;
        const tag = tagText(item);
        return `
          <button
            type="button"
            class="map-branch${active ? " is-active" : ""}"
            data-point="${item.point.id}"
            aria-pressed="${active}"
          >
            <span class="map-branch-no" aria-hidden="true">${index + 1}</span>
            <span class="map-branch-main">
              <span class="map-branch-name">
                ${item.point.name}
                <em class="map-branch-net">${item.point.network}</em>
              </span>
              <span class="map-branch-addr">${item.point.address} · ${item.point.hours}</span>
              <span class="map-branch-green">${greenText(item)}</span>
            </span>
            <span class="map-branch-side">
              ${tag ? `<span class="map-branch-tag">${tag}</span>` : ""}
              ${active ? `<span class="map-branch-dist">${formatKm(item.walkKm)}</span>` : ""}
            </span>
          </button>
        `;
      })
      .join("");
  }

  function updateFoot() {
    const store = currentStore();
    if (!store) return;
    const item = pointsOf(store).find((entry) => entry.point.id === selectedId);
    const hint = el("pickup-hint");
    const btn = el("btn-confirm-pickup");

    if (!item) {
      hint.textContent = "Chọn một điểm lấy hàng";
      btn.disabled = true;
      return;
    }

    hint.innerHTML =
      `${item.point.name} · <b>${formatKm(item.walkKm)}</b> từ ${origin.label}` +
      ` · tránh ≈ <b>${item.savedCo2} g</b> CO₂`;
    btn.disabled = false;
    btn.textContent = "Lấy tại điểm này";
  }

  // ---------- Leaflet ----------
  function ensureMap() {
    if (typeof L === "undefined") return false;
    if (!map) {
      map = L.map("pickup-map", { scrollWheelZoom: false, zoomControl: true });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>'
      }).addTo(map);
      pinLayer = L.layerGroup().addTo(map);
    }
    return true;
  }

  function drawMarkers() {
    const store = currentStore();
    if (!store || !ensureMap()) return;
    pinLayer.clearLayers();

    pointsOf(store).forEach((item, index) => {
      const active = item.point.id === selectedId;
      const marker = L.marker(item.point.coords, {
        title: item.point.name,
        keyboard: true,
        zIndexOffset: active ? 1000 : 0,
        icon: L.divIcon({
          className: "map-pin-wrap",
          html: `<span class="map-pin${active ? " is-active" : ""}">${index + 1}</span>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        })
      });
      marker.on("click", () => select(item.point.id));
      marker.addTo(pinLayer);
    });

    const warehouse = store.warehouse && store.warehouse.coords;
    if (warehouse) {
      L.circleMarker(warehouse, {
        radius: 6,
        color: "#ffffff",
        weight: 3,
        fillColor: "#0f766e",
        fillOpacity: 1
      })
        .bindTooltip(`Kho ${store.name}`, { direction: "top" })
        .addTo(pinLayer);
    }

    L.circleMarker(origin.coords, {
      radius: 5,
      color: "#ffffff",
      weight: 2,
      fillColor: "#136038",
      fillOpacity: 1
    })
      .bindTooltip(`Bạn · ${origin.label}`, { direction: "top" })
      .addTo(pinLayer);
  }

  function fitAll() {
    const store = currentStore();
    if (!map || !store) return;
    const points = pointsOf(store)
      .map((item) => item.point.coords)
      .concat([origin.coords]);
    if (store.warehouse && store.warehouse.coords) points.push(store.warehouse.coords);
    map.fitBounds(L.latLngBounds(points), { padding: [30, 30], maxZoom: 15 });
  }

  function refresh() {
    renderList();
    drawMarkers();
    updateFoot();
  }

  function select(pointId) {
    selectedId = pointId;
    refresh();
    const point = (SAMPLE_DATA.pickupPoints || []).find((item) => item.id === pointId);
    if (point && map) map.panTo(point.coords, { animate: true });
  }

  function open(id) {
    const store = CartStore.storeById(id);
    if (!store) return;
    storeId = id;

    const list = pointsOf(store);
    const saved = readStore()[id];
    const chosen = saved && saved.pointId
      ? list.find((item) => item.point.id === saved.pointId)
      : null;
    const fallback = chosen || list.find((item) => item.suggested) || list[0];
    selectedId = fallback ? fallback.point.id : null;

    const lines = CartStore.rows().filter((row) => row.product.storeId === id);
    el("pickup-sub").textContent =
      `${store.name} · ${lines.length} món · tự đến lấy: 0 đ phí ship`;
    el("pickup-origin-label").textContent = origin.label;

    refresh();
    el("pickup-backdrop").classList.add("open");

    const canvas = el("pickup-map");
    if (ensureMap()) {
      canvas.classList.remove("is-fallback");
      window.setTimeout(() => {
        map.invalidateSize();
        fitAll();
        drawMarkers();
      }, 60);
    } else {
      canvas.classList.add("is-fallback");
      canvas.innerHTML = `<div class="map-fallback">Không tải được bản đồ (cần mạng). Bạn vẫn chọn điểm ở danh sách bên dưới.</div>`;
    }
  }

  function close() {
    el("pickup-backdrop").classList.remove("open");
  }

  function useMyLocation() {
    const btn = el("btn-use-location");
    if (!navigator.geolocation) {
      el("pickup-hint").textContent = "Trình duyệt không hỗ trợ định vị.";
      return;
    }

    btn.disabled = true;
    btn.textContent = "Đang lấy vị trí…";

    navigator.geolocation.getCurrentPosition(
      (position) => {
        origin = {
          label: "Vị trí hiện tại của bạn",
          coords: [position.coords.latitude, position.coords.longitude]
        };
        btn.disabled = false;
        btn.textContent = "Dùng vị trí của tôi";
        el("pickup-origin-label").textContent = origin.label;
        refresh();
        fitAll();
      },
      () => {
        btn.disabled = false;
        btn.textContent = "Dùng vị trí của tôi";
        el("pickup-hint").textContent = `Không lấy được vị trí, vẫn tính từ ${origin.label}.`;
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  function bindEvents() {
    if (bound) return;
    bound = true;

    el("btn-close-pickup").addEventListener("click", close);

    el("pickup-backdrop").addEventListener("click", (event) => {
      if (event.target === el("pickup-backdrop")) close();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && el("pickup-backdrop").classList.contains("open")) close();
    });

    el("btn-confirm-pickup").addEventListener("click", () => {
      if (!storeId || !selectedId) return;
      setPoint(storeId, selectedId);
      close();
    });

    el("btn-use-location").addEventListener("click", useMyLocation);

    el("pickup-list").addEventListener("click", (event) => {
      const row = event.target.closest("[data-point]");
      if (row) select(row.dataset.point);
    });
  }

  if (document.getElementById("pickup-backdrop")) {
    bindEvents();
  }

  return {
    modeOf,
    setMode,
    summary,
    feeFor,
    open,
    formatKm
  };
})();
