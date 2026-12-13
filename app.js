(function () {
  const STORAGE_KEY = "personal_site_override_v3";
  const THEME_KEY = "personal_site_theme";
  const ACCENT_KEY = "personal_site_accent";
  const ACCENT_PRESETS = [
    "#6366f1", // Indigo
    "#06b6d4", // Cyan
    "#10b981", // Emerald
    "#f59e0b", // Amber
    "#ec4899", // Pink
    "#8b5cf6", // Violet
  ];

  const isLocalDev = () =>
    location.protocol === "file:" ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname === "::1";

  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  function loadConfig() {
    const base = clone(window.SITE_CONFIG);
    if (!isLocalDev()) return base;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        base.profile = { ...base.profile, ...(parsed.profile || {}) };
        base.theme = { ...base.theme, ...(parsed.theme || {}) };
      }
    } catch {
      // Ignore storage errors
    }
    return base;
  }

  let config = loadConfig();
  let activeCategory = "全部";
  let projectQuery = "";
  let activeToolCategory = "全部";
  let toolQuery = "";
  let toastTimer = null;

  const $ = (sel) => document.querySelector(sel);

  function showToast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  /* ---------- Theme & Accent ---------- */
  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore
    }
  }

  function applyAccent(color) {
    document.documentElement.style.setProperty("--accent", color);
    try {
      localStorage.setItem(ACCENT_KEY, color);
    } catch {
      // ignore
    }
  }

  function initTheme() {
    let mode = config.theme?.defaultMode || "dark";
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") mode = saved;
    } catch {
      // ignore
    }
    applyTheme(mode);
    applyAccent(config.theme?.accent || "#6366f1");
  }

  /* ---------- Render Profile & About ---------- */
  function renderProfile() {
    const p = config.profile;
    document.title = `${p.name} | ${p.brand}`;
    $("#nav-brand").textContent = p.brand;
    $("#hero-status").textContent = p.status;
    $("#hero-name").textContent = p.name;
    $("#hero-role").textContent = p.role;
    $("#hero-headline").textContent = p.headline;
    $("#hero-bio").textContent = p.bio;

    const avatarEl = $("#hero-avatar");
    if (p.avatarImage) {
      avatarEl.innerHTML = `<img src="${escapeHtml(p.avatarImage)}" alt="${escapeHtml(p.name)}" />`;
    } else {
      avatarEl.textContent = p.avatarText || p.name.slice(0, 2);
    }

    $("#clock-location").textContent = p.location;

    const emailRow = $("#email-row");
    const emailLink = $("#contact-email-link");
    if (p.email && p.email.trim()) {
      emailRow.hidden = false;
      emailLink.textContent = p.email.trim();
      emailLink.href = `mailto:${p.email.trim()}`;
    } else {
      emailRow.hidden = true;
    }

    const year = new Date().getFullYear();
    $("#footer-copy").textContent = `© ${year} ${p.name}. Built with clean HTML, CSS & JS.`;
  }

  function renderAbout() {
    $("#about-story").textContent = config.about.story;
    $("#now-title").textContent = config.about.nowTitle;

    $("#about-tags").innerHTML = (config.about.tags || [])
      .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
      .join("");

    $("#now-list").innerHTML = (config.about.nowItems || [])
      .map((item) => `<li><span>${escapeHtml(item)}</span></li>`)
      .join("");
  }

  /* ---------- Live Clock ---------- */
  function updateClock() {
    const tz = config.profile.timezone || "Asia/Taipei";
    const now = new Date();
    try {
      const timeStr = new Intl.DateTimeFormat("zh-TW", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now);
      const dateStr = new Intl.DateTimeFormat("zh-TW", {
        timeZone: tz,
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
      }).format(now);
      $("#clock-time").textContent = timeStr;
      $("#clock-date").textContent = dateStr;
    } catch {
      $("#clock-time").textContent = now.toLocaleTimeString();
      $("#clock-date").textContent = now.toLocaleDateString();
    }
  }

  /* ---------- Multi-Link Helper ---------- */
  function getProjectLinks(proj) {
    if (Array.isArray(proj.links) && proj.links.length > 0) {
      return proj.links.filter((item) => item && item.url && item.url !== "#");
    }
    if (proj.link && proj.link !== "#") {
      return [{ label: "前往專案", url: proj.link, primary: true }];
    }
    return [];
  }

  /* ---------- Projects ---------- */
  function renderProjectFilters() {
    const categories = [
      "全部",
      ...new Set((config.projects || []).map((p) => p.category)),
    ];
    const bar = $("#project-filters");
    bar.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-btn ${cat === activeCategory ? "active" : ""}"
          data-category="${escapeHtml(cat)}"
          role="tab"
          aria-selected="${cat === activeCategory}"
        >${escapeHtml(cat)}</button>`
      )
      .join("");

    bar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.category;
        renderProjectFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    const q = projectQuery.trim().toLowerCase();
    const list = (config.projects || []).filter((p) => {
      const matchCat = activeCategory === "全部" || p.category === activeCategory;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = [p.title, p.summary, p.category, p.status, ...(p.tags || [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    const grid = $("#projects-grid");
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state card">找不到符合「${escapeHtml(projectQuery)}」的工具專案。</div>`;
      return;
    }

    grid.innerHTML = list
      .map((proj) => {
        const [c1, c2] = proj.gradient || ["#6366f1", "#06b6d4"];
        const links = getProjectLinks(proj);
        const primaryLink = links.find((l) => l.primary) || links[0];
        const quickBtn = primaryLink
          ? `<a class="card-quick-link" href="${escapeHtml(primaryLink.url)}" target="_blank" rel="noopener noreferrer" data-stop-modal="true">${escapeHtml(primaryLink.label)} ↗</a>`
          : `<span class="card-quick-muted">查看詳情 →</span>`;

        return `
          <article class="card project-card" data-project-id="${escapeHtml(proj.id)}" tabindex="0" role="button">
            <div class="project-cover" style="background: linear-gradient(135deg, ${c1}, ${c2});">
              <span class="project-status">${escapeHtml(proj.status)}</span>
              <span class="project-year">${escapeHtml(proj.year)}</span>
            </div>
            <div class="project-body">
              <h3 class="project-title">${escapeHtml(proj.title)}</h3>
              <p class="project-summary">${escapeHtml(proj.summary)}</p>
              <div class="project-footer-row">
                <div class="project-tags">
                  ${(proj.tags || []).map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`).join("")}
                </div>
                ${quickBtn}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-stop-modal='true']").forEach((el) => {
      el.addEventListener("click", (e) => e.stopPropagation());
    });

    grid.querySelectorAll(".project-card").forEach((card) => {
      const open = () => {
        const proj = config.projects.find((p) => p.id === card.dataset.projectId);
        if (proj) openProjectModal(proj);
      };
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* ---------- Ad-Free Tools (auto-hides if empty) ---------- */
  function syncToolsVisibility() {
    const hasTools = Array.isArray(config.tools) && config.tools.length > 0;
    $("#tools").hidden = !hasTools;
    const navLink = $("#nav-tools-link");
    if (navLink) navLink.hidden = !hasTools;
    return hasTools;
  }

  function renderToolFilters() {
    if (!syncToolsVisibility()) return;
    const categories = ["全部", ...new Set(config.tools.map((t) => t.category))];
    const bar = $("#tool-filters");
    bar.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-btn ${cat === activeToolCategory ? "active" : ""}"
          data-tool-category="${escapeHtml(cat)}"
          role="tab"
          aria-selected="${cat === activeToolCategory}"
        >${escapeHtml(cat)}</button>`
      )
      .join("");

    bar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeToolCategory = btn.dataset.toolCategory;
        renderToolFilters();
        renderTools();
      });
    });
  }

  function renderTools() {
    if (!syncToolsVisibility()) return;
    const q = toolQuery.trim().toLowerCase();
    const list = config.tools.filter((t) => {
      const matchCat = activeToolCategory === "全部" || t.category === activeToolCategory;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = [t.title, t.summary, t.category, t.badge, ...(t.tags || [])]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    const grid = $("#tools-grid");
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state card">找不到符合「${escapeHtml(toolQuery)}」的小工具。</div>`;
      return;
    }

    grid.innerHTML = list
      .map((tool) => {
        const isReady = !tool.comingSoon && tool.url;
        const isExternal = isReady && /^https?:\/\//i.test(tool.url);
        const tagHtml = (tool.tags || [])
          .map((tg) => `<span class="mini-tag">${escapeHtml(tg)}</span>`)
          .join("");

        const inner = `
          <div class="tool-top">
            <span class="tool-icon" aria-hidden="true">${escapeHtml(tool.icon || "🛠️")}</span>
            <span class="tool-badge ${isReady ? "is-ready" : ""}">${escapeHtml(tool.badge || (isReady ? "立即可用" : "規劃中"))}</span>
          </div>
          <h3 class="tool-title">${escapeHtml(tool.title)}</h3>
          <p class="tool-summary">${escapeHtml(tool.summary)}</p>
          <div class="tool-bottom">
            <div class="project-tags">${tagHtml}</div>
            <span class="tool-cta">${isReady ? (isExternal ? "開啟 ↗" : "立即使用 →") : "敬請期待"}</span>
          </div>
        `;

        if (isReady) {
          return `
            <a
              class="card tool-card"
              href="${escapeHtml(tool.url)}"
              ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ""}
            >${inner}</a>
          `;
        }
        return `
          <div class="card tool-card is-soon" role="button" tabindex="0" data-soon-title="${escapeHtml(tool.title)}">
            ${inner}
          </div>
        `;
      })
      .join("");

    grid.querySelectorAll(".tool-card.is-soon").forEach((card) => {
      const notify = () => showToast(`「${card.dataset.soonTitle}」仍在規劃開發中！`);
      card.addEventListener("click", notify);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          notify();
        }
      });
    });
  }

  /* ---------- Notes (auto-hides if empty) ---------- */
  function renderNotes() {
    const hasNotes = Array.isArray(config.notes) && config.notes.length > 0;
    $("#notes").hidden = !hasNotes;
    const navLink = $("#nav-notes-link");
    if (navLink) navLink.hidden = !hasNotes;
    if (!hasNotes) return;

    const container = $("#notes-list");
    container.innerHTML = config.notes
      .map(
        (note) => `
        <article class="card note-item" data-note-id="${escapeHtml(note.id)}" tabindex="0" role="button">
          <div class="note-date">${escapeHtml(note.date)}</div>
          <div>
            <h3 class="note-title">${escapeHtml(note.title)}</h3>
            <p class="note-excerpt">${escapeHtml(note.excerpt)}</p>
          </div>
          <div><span class="badge">${escapeHtml(note.tag)}</span></div>
        </article>
      `
      )
      .join("");

    container.querySelectorAll(".note-item").forEach((item) => {
      const open = () => {
        const note = config.notes.find((n) => n.id === item.dataset.noteId);
        if (note) openNoteModal(note);
      };
      item.addEventListener("click", open);
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* ---------- Socials ---------- */
  function renderSocials() {
    const grid = $("#social-grid");
    grid.innerHTML = (config.socials || [])
      .filter((s) => s.url)
      .map(
        (s) => `
        <a class="social-card" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">
          <span class="social-label">${escapeHtml(s.label)} ↗</span>
          <span class="social-handle">${escapeHtml(s.handle || "")}</span>
        </a>
      `
      )
      .join("");
  }

  /* ---------- Modal ---------- */
  function openModal({ badge, title, meta, body, footerHtml }) {
    $("#modal-badge").textContent = badge;
    $("#modal-title").textContent = title;
    $("#modal-meta").textContent = meta;
    $("#modal-body").textContent = body;
    $("#modal-footer").innerHTML = footerHtml || "";
    $("#detail-modal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    $("#detail-modal").hidden = true;
    document.body.style.overflow = "";
  }

  function openProjectModal(proj) {
    const tagsHtml = (proj.tags || [])
      .map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`)
      .join("");
    const links = getProjectLinks(proj);
    const linksHtml =
      links.length > 0
        ? links
            .map(
              (item, idx) => `
              <a
                class="btn ${item.primary || idx === 0 ? "btn-primary" : "btn-secondary"} btn-sm"
                href="${escapeHtml(item.url)}"
                target="_blank"
                rel="noopener noreferrer"
              >${escapeHtml(item.label)} ↗</a>`
            )
            .join("")
        : `<span class="mini-tag">下載連結尚未公開（可於 site-config.js 填入）</span>`;

    openModal({
      badge: `${proj.category}・${proj.status}`,
      title: proj.title,
      meta: `年份：${proj.year}`,
      body: proj.description,
      footerHtml: `<div class="modal-footer-layout">
        <div class="project-tags">${tagsHtml}</div>
        <div class="modal-links">${linksHtml}</div>
      </div>`,
    });
  }

  function openNoteModal(note) {
    openModal({
      badge: note.tag,
      title: note.title,
      meta: `發布日期：${note.date}`,
      body: note.content,
    });
  }

  /* ---------- Local-Only Quick-Edit Drawer ---------- */
  function populateEditor() {
    const form = $("#editor-form");
    const fields = ["brand", "name", "avatarText", "role", "status", "headline", "bio", "email"];
    fields.forEach((key) => {
      if (form.elements[key]) {
        form.elements[key].value = config.profile[key] || "";
      }
    });

    const swatchRow = $("#accent-swatches");
    swatchRow.innerHTML = ACCENT_PRESETS.map(
      (hex) => `
      <button
        type="button"
        class="swatch ${config.theme.accent.toLowerCase() === hex ? "active" : ""}"
        style="background:${hex}"
        data-color="${hex}"
        aria-label="選擇配色 ${hex}"
      ></button>`
    ).join("");

    swatchRow.querySelectorAll(".swatch").forEach((btn) => {
      btn.addEventListener("click", () => {
        config.theme.accent = btn.dataset.color;
        applyAccent(config.theme.accent);
        saveOverride();
        populateEditor();
      });
    });
  }

  function saveOverride() {
    if (!isLocalDev()) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile: config.profile, theme: config.theme })
      );
    } catch {
      // ignore
    }
  }

  function openEditor() {
    if (!isLocalDev()) return;
    populateEditor();
    $("#editor-drawer").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeEditor() {
    $("#editor-drawer").hidden = true;
    document.body.style.overflow = "";
  }

  function exportConfigFile() {
    const content = `/**\n * 個人工具站設定檔 (由本機即時編輯器匯出)\n */\n\nwindow.SITE_CONFIG = ${JSON.stringify(
      config,
      null,
      2
    )};\n`;
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-config.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("已下載 site-config.js，覆蓋專案內原檔案即可永久保存！");
  }

  /* ---------- Scroll Reveal ---------- */
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => obs.observe(el));
  }

  /* ---------- Bind Events ---------- */
  function bindEvents() {
    if (isLocalDev()) {
      $("#open-editor-btn").hidden = false;
      $("#open-editor-btn").addEventListener("click", openEditor);
      $("#close-editor-btn").addEventListener("click", closeEditor);
      $("#editor-drawer").addEventListener("click", (e) => {
        if (e.target === $("#editor-drawer")) closeEditor();
      });

      $("#editor-form").addEventListener("input", (e) => {
        const { name, value } = e.target;
        if (name in config.profile) {
          config.profile[name] = value;
          saveOverride();
          renderProfile();
        }
      });

      $("#export-config-btn").addEventListener("click", exportConfigFile);

      $("#reset-config-btn").addEventListener("click", () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        config = clone(window.SITE_CONFIG);
        applyAccent(config.theme.accent);
        renderProfile();
        populateEditor();
        showToast("已恢復為 site-config.js 預設內容");
      });
    }

    $("#theme-toggle").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      showToast(next === "dark" ? "已切換為深色模式" : "已切換為淺色模式");
    });

    $("#copy-email-btn").addEventListener("click", async () => {
      if (!config.profile.email) return;
      try {
        await navigator.clipboard.writeText(config.profile.email);
        showToast(`已複製 ${config.profile.email}`);
      } catch {
        showToast("無法自動複製，請直接點擊 Email 連結");
      }
    });

    $("#project-search").addEventListener("input", (e) => {
      projectQuery = e.target.value;
      renderProjects();
    });

    $("#tool-search").addEventListener("input", (e) => {
      toolQuery = e.target.value;
      renderTools();
    });

    $("#modal-close").addEventListener("click", closeModal);
    $("#detail-modal").addEventListener("click", (e) => {
      if (e.target === $("#detail-modal")) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!$("#detail-modal").hidden) closeModal();
        if (!$("#editor-drawer").hidden) closeEditor();
      }
    });
  }

  /* ---------- Boot ---------- */
  initTheme();
  renderProfile();
  renderAbout();
  renderProjectFilters();
  renderProjects();
  renderToolFilters();
  renderTools();
  renderNotes();
  renderSocials();
  updateClock();
  setInterval(updateClock, 1000);
  bindEvents();
  initReveal();
})();
