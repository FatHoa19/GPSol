// CHUYỂN ĐỔI GIAO DIỆN MÀU (MẶC ĐỊNH <-> XANH MINT)
(function () {
  const THEME_KEY = "gpsol_theme_v1";
  const ALT_THEME = "mint";

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === ALT_THEME || saved === "forest" ? ALT_THEME : "default";
    } catch (e) {
      return "default";
    }
  }

  function applyTheme(theme) {
    const isAlt = theme === ALT_THEME;
    if (isAlt) {
      document.documentElement.dataset.theme = ALT_THEME;
    } else {
      delete document.documentElement.dataset.theme;
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", isAlt ? "#CEECED" : "#f2f0e8");
    }

    const btn = document.getElementById("btn-theme-toggle");
    if (btn) {
      const label = isAlt
        ? "Chuyển về giao diện mặc định"
        : "Chuyển sang giao diện xanh mint";
      btn.setAttribute("aria-pressed", String(isAlt));
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
  }

  function init() {
    applyTheme(getSavedTheme());

    const btn = document.getElementById("btn-theme-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === ALT_THEME ? "default" : ALT_THEME;
        saveTheme(next);
        applyTheme(next);
      });
    }
  }

  window.addEventListener("storage", (e) => {
    if (e.key === THEME_KEY) {
      applyTheme(getSavedTheme());
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
