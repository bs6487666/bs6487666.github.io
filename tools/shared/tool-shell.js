(function () {
  const THEME_KEY = "personal_site_theme";
  const ACCENT_KEY = "personal_site_accent";

  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore
    }
    const btn = document.getElementById("tool-shell-theme-btn");
    if (btn) btn.textContent = mode === "dark" ? "☀️" : "🌙";
  }

  function initTheme() {
    let mode = "dark";
    let accent = "#6366f1";
    try {
      const savedMode = localStorage.getItem(THEME_KEY);
      if (savedMode === "dark" || savedMode === "light") mode = savedMode;
      const savedAccent = localStorage.getItem(ACCENT_KEY);
      if (savedAccent) accent = savedAccent;
    } catch {
      // ignore
    }
    document.documentElement.style.setProperty("--accent", accent);
    applyTheme(mode);
  }

  function mountNavbar() {
    const title = document.body.dataset.toolTitle || document.title || "小工具";
    const backHref = document.body.dataset.backHref || "../../#tools";
    const header = document.createElement("header");
    header.className = "tool-navbar";
    header.innerHTML = `
      <div class="tool-nav-inner">
        <a class="tool-back-link" href="${backHref}">← 回到主站</a>
        <div class="tool-nav-title">${title}</div>
        <button type="button" class="tool-theme-btn" id="tool-shell-theme-btn" aria-label="切換深淺色主題" title="切換深淺色主題">☀️</button>
      </div>
    `;
    document.body.prepend(header);

    document.getElementById("tool-shell-theme-btn").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  mountNavbar();
  initTheme();
})();
