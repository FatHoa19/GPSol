 // ANIMATION LÁ NHỎ BAY RA KHI BẤM NÚT

 (function () {
  const COOLDOWN_MS = 1000;
  const LEAF_COUNT = 5;
  const LEAF_COLORS = ["#57a62a", "#4c9424", "#68b538", "#3f8220", "#72bd42"];
  const BUTTON_SELECTOR =
    'button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"], a.btn, a.btn-icon, a.btn-cart, a.link-btn';

  let lastBurstAt = -COOLDOWN_MS;
  let layerEl = null;

  function ensureLayer() {
    if (layerEl && layerEl.isConnected) return layerEl;
    layerEl = document.createElement("div");
    layerEl.className = "leaf-burst-layer";
    layerEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(layerEl);
    return layerEl;
  }

  function createLeafSvg(color) {
    return (
      `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">` +
      `<path d="M21 3C11.5 3.4 4.8 8.3 3.2 18.8C3.1 19.6 3.7 20.2 4.5 20.1C14.8 18.6 20.4 12.2 21 3Z" fill="${color}"/>` +
      `<path d="M4.2 19.3C8.2 14.3 12.8 10.1 18.1 6.7" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" opacity="0.72"/>` +
      `</svg>`
    );
  }

  function spawnLeafBurst(x, y) {
    const layer = ensureLayer();
    const baseAngle = Math.random() * Math.PI * 2;

    for (let i = 0; i < LEAF_COUNT; i += 1) {
      const angle = baseAngle + (i * Math.PI * 2) / LEAF_COUNT + (Math.random() - 0.5) * 0.5;
      const dist = 24 + Math.random() * 24;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 10;
      const size = 22 + Math.round(Math.random() * 4);
      const r0 = Math.round((Math.random() - 0.5) * 90);
      const rot = Math.round((Math.random() > 0.5 ? 1 : -1) * (50 + Math.random() * 75));
      const dur = 640 + Math.round(Math.random() * 160);
      const fall = 10 + Math.round(Math.random() * 12);
      const color = LEAF_COLORS[i % LEAF_COLORS.length];

      const leaf = document.createElement("span");
      leaf.className = "leaf-particle";
      leaf.style.setProperty("--x0", `${x}px`);
      leaf.style.setProperty("--y0", `${y}px`);
      leaf.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      leaf.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      leaf.style.setProperty("--fall", `${fall}px`);
      leaf.style.setProperty("--r0", `${r0}deg`);
      leaf.style.setProperty("--rot", `${rot}deg`);
      leaf.style.setProperty("--leaf-size", `${size}px`);
      leaf.style.setProperty("--dur", `${dur}ms`);
      leaf.innerHTML = createLeafSvg(color);

      layer.appendChild(leaf);
      window.setTimeout(() => leaf.remove(), dur + 60);
    }
  }

  document.addEventListener(
    "click",
    (event) => {
      if (event.clientX === 0 && event.clientY === 0) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const target = event.target instanceof Element ? event.target : null;
      const btn = target ? target.closest(BUTTON_SELECTOR) : null;
      if (!btn || btn.disabled || btn.getAttribute("aria-disabled") === "true") return;

      const now = performance.now();
      if (now - lastBurstAt < COOLDOWN_MS) return;

      lastBurstAt = now;
      spawnLeafBurst(event.clientX, event.clientY);
    },
    { passive: true, capture: true }
  );
})();
