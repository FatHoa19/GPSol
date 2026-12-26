// TRANG ĐĂNG NHẬP / TẠO TÀI KHOẢN (login.html)
// Nạp sau: supabase-client.js, auth-store.js, points-store.js
(function () {
  const tabs = document.querySelectorAll("[data-auth-tab]");
  const signinForm = document.getElementById("form-signin");
  const signupForm = document.getElementById("form-signup");
  const googleBtn = document.getElementById("btn-google-signin");
  const feedbackEl = document.getElementById("auth-feedback");
  const configWarnEl = document.getElementById("auth-config-warning");
  const fileWarnEl = document.getElementById("auth-file-warning");
  const guestHintEl = document.getElementById("auth-guest-hint");

  // Chỉ chấp nhận đường dẫn tương đối trong cùng web (tránh mở link lạ)
  function safeNextPage() {
    const raw = new URLSearchParams(window.location.search).get("next") || "account.html";
    if (!raw || /^(https?:)?\/\//i.test(raw) || /^javascript:/i.test(raw)) {
      return "account.html";
    }
    return raw.replace(/^\/+/, "");
  }

  function showFeedback(type, message) {
    feedbackEl.hidden = false;
    feedbackEl.className = `auth-alert auth-alert-${type}`;
    feedbackEl.textContent = message;
  }

  function clearFeedback() {
    feedbackEl.hidden = true;
    feedbackEl.textContent = "";
  }

  function switchTab(mode) {
    tabs.forEach((btn) => {
      const active = btn.dataset.authTab === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    signinForm.hidden = mode !== "signin";
    signupForm.hidden = mode !== "signup";
    document.title = mode === "signup" ? "Đăng ký · GPSol" : "Đăng nhập · GPSol";
    clearFeedback();
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.authTab));
  });

  document.querySelectorAll("[data-auth-switch]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.authSwitch));
  });

  // Cảnh báo nếu chưa cấu hình Supabase hoặc đang mở trực tiếp bằng file://
  const configured = AuthStore.isConfigured();
  if (!configured && configWarnEl) {
    configWarnEl.hidden = false;
  }
  if (window.location.protocol === "file:" && fileWarnEl) {
    fileWarnEl.hidden = false;
  }

  // Nhắc nhẹ nếu máy đang có điểm khách
  if (guestHintEl && typeof PointsStore !== "undefined") {
    const guest = PointsStore.guestSummary();
    if (guest.grams > 0) {
      guestHintEl.hidden = false;
      guestHintEl.innerHTML = `Máy này đang có <b>${guest.grams} g</b> điểm xanh ở chế độ khách. Sau khi đăng nhập, bạn sẽ được hỏi có muốn gộp số điểm này vào tài khoản không.`;
    }
  }

  // Nếu đã đăng nhập rồi thì chuyển thẳng tới trang đích
  AuthStore.whenReady().then((user) => {
    if (user) {
      window.location.replace(safeNextPage());
    }
  });

  window.addEventListener("auth:change", (event) => {
    if (event.detail && event.detail.user) {
      window.location.replace(safeNextPage());
    }
  });

  // Đăng nhập bằng Google
  googleBtn.addEventListener("click", async () => {
    clearFeedback();
    if (!configured) {
      showFeedback("error", "Chưa cấu hình Supabase trong JS/Account/supabase-config.js (xem SETUP-SUPABASE.md).");
      return;
    }
    googleBtn.disabled = true;
    try {
      await AuthStore.signInWithGoogle(safeNextPage());
    } catch (err) {
      googleBtn.disabled = false;
      showFeedback("error", AuthStore.friendlyError(err));
    }
  });

  // Đăng nhập bằng Email + Mật khẩu
  signinForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFeedback();
    const email = document.getElementById("signin-email").value.trim();
    const password = document.getElementById("signin-password").value;
    if (!email || !password) {
      showFeedback("error", "Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    const submitBtn = document.getElementById("btn-signin-submit");
    submitBtn.disabled = true;
    submitBtn.textContent = "Đang đăng nhập…";

    try {
      await AuthStore.signIn(email, password);
      showFeedback("success", "Đăng nhập thành công! Đang chuyển trang…");
      window.location.replace(safeNextPage());
    } catch (err) {
      showFeedback("error", AuthStore.friendlyError(err));
      submitBtn.disabled = false;
      submitBtn.textContent = "Đăng nhập";
    }
  });

  // Tạo tài khoản mới
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFeedback();

    const displayName = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;
    const password2 = document.getElementById("signup-password2").value;

    if (!displayName) {
      showFeedback("error", "Vui lòng nhập tên hiển thị.");
      return;
    }
    if (!email || !email.includes("@")) {
      showFeedback("error", "Email chưa đúng định dạng.");
      return;
    }
    if (password.length < 6) {
      showFeedback("error", "Mật khẩu cần tối thiểu 6 ký tự.");
      return;
    }
    if (password !== password2) {
      showFeedback("error", "Mật khẩu nhập lại không khớp.");
      return;
    }

    const submitBtn = document.getElementById("btn-signup-submit");
    submitBtn.disabled = true;
    submitBtn.textContent = "Đang tạo tài khoản…";

    try {
      const result = await AuthStore.signUp({ email, password, displayName });
      if (result.needsConfirm) {
        showFeedback(
          "success",
          `Đã tạo tài khoản! Hãy mở hộp thư ${email} và bấm vào link xác nhận trước khi đăng nhập.`
        );
        signupForm.reset();
        submitBtn.disabled = false;
        submitBtn.textContent = "Tạo tài khoản GPSol";
      } else {
        showFeedback("success", "Tạo tài khoản thành công! Đang chuyển trang…");
        window.location.replace(safeNextPage());
      }
    } catch (err) {
      showFeedback("error", AuthStore.friendlyError(err));
      submitBtn.disabled = false;
      submitBtn.textContent = "Tạo tài khoản GPSol";
    }
  });

  // Hỗ trợ mở thẳng tab đăng ký qua login.html?mode=signup
  if (new URLSearchParams(window.location.search).get("mode") === "signup") {
    switchTab("signup");
  }
})();
