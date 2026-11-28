(() => {
  "use strict";

  const THEME_KEY = "group_almanac_theme";
  const BOOKMARK_KEY = "group_almanac_bookmarks";
  const GALLERY_PAGE_SIZE = 24;
  const ALMANAC_PAGE_SIZE = 60;
  const VAULT_PAGE_SIZE = 36;

  const CAT_ICONS = {
    all: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="6" height="6" rx="1.4"/><rect x="11" y="3" width="6" height="6" rx="1.4"/><rect x="3" y="11" width="6" height="6" rx="1.4"/><rect x="11" y="11" width="6" height="6" rx="1.4"/></svg>`,
    safety: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2.5L16.5 5.2V9.8C16.5 13.7 13.7 16.9 10 18C6.3 16.9 3.5 13.7 3.5 9.8V5.2L10 2.5Z"/><path d="M10 7.2V10.6M10 13.2H10.01" stroke-linecap="round"/></svg>`,
    perks: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2.8L12.1 7.1L16.8 7.8L13.4 11.1L14.2 15.8L10 13.6L5.8 15.8L6.6 11.1L3.2 7.8L7.9 7.1L10 2.8Z" stroke-linejoin="round"/></svg>`,
    qa: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4.5H16C16.8 4.5 17.5 5.2 17.5 6V13.2C17.5 14 16.8 14.7 16 14.7H8.5L4.5 17.5V14.7H4C3.2 14.7 2.5 14 2.5 13.2V6C2.5 5.2 3.2 4.5 4 4.5Z" stroke-linejoin="round"/></svg>`,
    tools: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12.2 4.3A4.5 4.5 0 0 0 7.1 10.6L3.4 14.3L5.7 16.6L9.4 12.9A4.5 4.5 0 0 0 15.7 7.8L13.2 10.3L10.7 7.8L12.2 4.3Z" stroke-linejoin="round"/></svg>`,
    builders: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 6.2L3.2 10L7 13.8M13 6.2L16.8 10L13 13.8M11 4.5L9 15.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    deep: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2.2"/><path d="M10 3.5V6M10 14V16.5M3.5 10H6M14 10H16.5" stroke-linecap="round"/></svg>`,
    chronicle: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 3.5V16.5M5 5.5H15.5M5 10H13.5M5 14.5H11" stroke-linecap="round"/></svg>`,
    events: `<svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.2" y="4.5" width="13.6" height="12.5" rx="2"/><path d="M3.2 8.8H16.8M7 2.8V5.5M13 2.8V5.5" stroke-linecap="round"/></svg>`,
  };

  const VAULT_TYPES = [
    { id: "all", name: "全部资源" },
    { id: "paper", name: "学术论文" },
    { id: "github", name: "GitHub 仓库" },
    { id: "model", name: "模型与评测" },
    { id: "article", name: "深度长文" },
    { id: "tool", name: "工具与文档" },
    { id: "file", name: "群共享文件" },
  ];

  const VAULT_META = {
    paper: { label: "ARXIV / 论文", seal: "seal-danger" },
    github: { label: "GITHUB 开源", seal: "seal-success" },
    model: { label: "MODEL / HF", seal: "seal-info" },
    article: { label: "深度文章", seal: "seal-warning" },
    tool: { label: "工具文档", seal: "seal-info" },
    file: { label: "群文件", seal: "seal-muted" },
  };

  const DEFAULT_CHIPS = ["Agent", "评测", "算力", "避坑", "开源", "论文"];

  const state = {
    data: null,
    groupMap: new Map(),
    catMap: new Map(),
    entryMap: new Map(),
    group: "all",
    view: "gallery",
    scope: "active",
    sort: "priority",
    category: "all",
    vaultType: "all",
    tag: "all",
    query: "",
    limit: GALLERY_PAGE_SIZE,
    bookmarks: loadBookmarks(),
    selectedPulseIdx: 0,
    drawerOrder: [],
    activeDrawerId: null,
    cmdOpen: false,
    cmdItems: [],
    cmdActiveIdx: 0,
    toastTimer: null,
  };

  const $ = (id) => document.getElementById(id);

  function loadBookmarks() {
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveBookmarks() {
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify([...state.bookmarks]));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString("en-US");
  }

  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, 2400);
  }

  async function copyText(text, successMsg = "已复制到剪贴板") {
    const value = String(text ?? "");
    if (!value) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        showToast(successMsg);
        return;
      }
    } catch {
      // Fallback below
    }
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast(successMsg);
    } catch {
      showToast("复制失败，请手动选中文本复制");
    }
    document.body.removeChild(ta);
  }

  function initTheme() {
    let saved = "paper";
    try {
      const v = localStorage.getItem(THEME_KEY);
      if (v === "obsidian" || v === "paper") saved = v;
    } catch {
      // ignore
    }
    applyTheme(saved, false);

    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyTheme(btn.dataset.themeChoice || "paper", true);
      });
    });
  }

  function applyTheme(theme, persist) {
    const t = theme === "obsidian" ? "obsidian" : "paper";
    document.documentElement.setAttribute("data-theme", t);
    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === t);
    });
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, t);
      } catch {
        // ignore
      }
    }
  }

  function toggleBookmark(id) {
    if (!id) return;
    if (state.bookmarks.has(id)) {
      state.bookmarks.delete(id);
      showToast("已取消收藏");
    } else {
      state.bookmarks.add(id);
      showToast("已加入「我的收藏」");
    }
    saveBookmarks();
    updateSavedBadge();
    renderWorkspace();
    if (state.activeDrawerId === id) {
      syncDrawerBookmark(id);
    }
  }

  function updateSavedBadge() {
    const badge = $("saved-count-badge");
    if (badge) badge.textContent = String(state.bookmarks.size);
    const navSaved = $("nav-saved-btn");
    if (navSaved) {
      navSaved.classList.toggle("active", state.scope === "saved" && state.view !== "vault");
    }
  }

  function renderQuickChips() {
    const container = $("quick-chips");
    if (!container) return;
    const chips = state.data?.meta?.quick_chips || DEFAULT_CHIPS;
    container.innerHTML = `
      <span class="chips-label mono">CURATED:</span>
      ${chips
        .map(
          (c) =>
            `<button type="button" class="quick-chip" data-query="${escHtml(c)}">${escHtml(c)}</button>`
        )
        .join("")}
    `;

    container.querySelectorAll(".quick-chip[data-query]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const q = chip.dataset.query || "";
        state.query = q;
        const searchInput = $("search-input");
        const clearSearch = $("clear-search");
        if (searchInput) searchInput.value = q;
        if (clearSearch) clearSearch.classList.toggle("hidden", !q);
        resetPageLimit();
        renderWorkspace();
        $("workspace-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function renderSpotlight() {
    const grid = $("spotlight-grid");
    if (!grid || !state.data) return;

    const rawSpot = state.data.spotlight;
    let items = [];
    if (Array.isArray(rawSpot) && rawSpot.length) {
      items = rawSpot;
    } else {
      items = (state.data.entries || [])
        .filter((e) => e.featured)
        .slice(0, 3)
        .map((e, idx) => ({
          entry_id: e.id,
          variant: idx === 0 ? "danger" : idx === 1 ? "amber" : "pine",
          kicker: `${e.code} · ${state.catMap.get(e.category)?.name || e.category}`,
          badge: e.status || "精选置顶",
          badge_type: e.status_type || "info",
          title: e.title,
          summary: e.summary,
          meta: `${state.groupMap.get(e.group)?.short || e.group} · ${e.source || ""}`,
          copy_label: e.copy_label || "",
          copy_value: e.copy_value || "",
        }));
    }

    grid.innerHTML = items
      .map((s) => {
        const variant = ["danger", "amber", "pine"].includes(s.variant) ? s.variant : "pine";
        const badgeType = s.badge_type || (variant === "danger" ? "danger" : variant === "amber" ? "warning" : "success");
        let leftControl = `<span class="mono">${escHtml(s.meta || "")}</span>`;
        if (s.jump_view) {
          leftControl = `<button type="button" class="inline-link-btn" data-jump-view="${escHtml(s.jump_view)}">${escHtml(s.jump_label || "查看全部")}</button>`;
        } else if (s.copy_value) {
          leftControl = `<button type="button" class="inline-copy-btn" data-copy-inline="${escHtml(s.copy_value)}">${escHtml(s.copy_label || "复制")}</button>`;
        }

        return `
          <article class="spot-card spot-${variant}" data-open-id="${escHtml(s.entry_id)}" tabindex="0">
            <div class="spot-top">
              <span class="mono spot-code">${escHtml(s.kicker || "")}</span>
              <span class="seal-stamp seal-${escHtml(badgeType)}">${escHtml(s.badge || "置顶")}</span>
            </div>
            <h3>${escHtml(s.title || "")}</h3>
            <p>${escHtml(s.summary || "")}</p>
            <div class="spot-footer">
              ${leftControl}
              <span class="spot-cta">${escHtml(s.cta || "查阅档案 →")}</span>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-copy-inline]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const val = btn.dataset.copyInline || "";
        copyText(val, `已复制 ${val}`);
      });
    });

    grid.querySelectorAll("[data-jump-view]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        state.view = btn.dataset.jumpView || "vault";
        resetPageLimit();
        renderWorkspace();
        $("workspace-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    grid.querySelectorAll(".spot-card[data-open-id]").forEach((card) => {
      const openSpot = () => openDrawer(card.dataset.openId);
      card.addEventListener("click", (ev) => {
        if (ev.target.closest("button")) return;
        openSpot();
      });
      card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          openSpot();
        }
      });
    });
  }

  function hydrateHeroAndMeta() {
    const { meta, groups, entries, resources, daily_series } = state.data;
    const totalRaw = meta.total_records_all ?? meta.total_records_4groups ?? 0;

    if ($("edition-vol") && meta.edition) $("edition-vol").textContent = meta.edition;
    if ($("edition-sub") && meta.edition_sub) $("edition-sub").textContent = meta.edition_sub;
    if ($("edition-records")) {
      $("edition-records").textContent = `${formatNum(totalRaw)} RECORDS MINED`;
    }
    if ($("edition-updated") && meta.last_updated) {
      $("edition-updated").textContent = `UPDATED ${meta.last_updated.slice(5)}`;
    }
    if ($("site-title") && meta.title) $("site-title").textContent = meta.title;
    if ($("site-subtitle") && meta.subtitle) $("site-subtitle").textContent = meta.subtitle;
    if ($("hero-watermark") && meta.hero_watermark) $("hero-watermark").textContent = meta.hero_watermark;
    if ($("hero-kicker") && meta.hero_kicker) $("hero-kicker").textContent = meta.hero_kicker;
    if ($("hero-headline") && meta.hero_headline) {
      const parts = String(meta.hero_headline).split("\n");
      $("hero-headline").innerHTML = parts.map((p) => escHtml(p)).join("<br />");
    }
    if ($("site-desc") && meta.description) $("site-desc").textContent = meta.description;
    if ($("matrix-title") && meta.matrix_title) $("matrix-title").textContent = meta.matrix_title;
    if ($("footer-title") && meta.title) $("footer-title").textContent = meta.title;
    if ($("footer-desc") && meta.footer_desc) $("footer-desc").textContent = meta.footer_desc;

    if ($("kpi-entries")) $("kpi-entries").textContent = formatNum(entries.length);
    if ($("kpi-resources")) $("kpi-resources").textContent = formatNum(resources.length);
    if ($("kpi-records")) $("kpi-records").textContent = formatNum(totalRaw);
    if ($("kpi-groups")) {
      $("kpi-groups").textContent = meta.kpi_sources_label || `${groups.length} 路来源`;
    }

    if ($("nav-vault-badge")) $("nav-vault-badge").textContent = String(resources.length);
    if ($("vault-tab-count")) $("vault-tab-count").textContent = String(resources.length);
    if ($("cmd-input")) {
      $("cmd-input").placeholder = `搜索全部 ${entries.length} 份档案 + ${resources.length} 项论文/GitHub/工具库（支持 ↑↓ 回车直达）...`;
    }

    const peakDay = daily_series.reduce(
      (best, d, i) => (!best || d.member_messages > best.val ? { idx: i, val: d.member_messages } : best),
      null
    );
    if ($("pulse-peak-tag") && peakDay) {
      $("pulse-peak-tag").textContent = `PEAK ${formatNum(peakDay.val)}`;
    }
    state.selectedPulseIdx = peakDay ? peakDay.idx : Math.max(0, daily_series.length - 1);

    const axis = meta.pulse_axis;
    if (Array.isArray(axis) && axis.length && $("pulse-axis")) {
      $("pulse-axis").innerHTML = axis.map((lbl) => `<span>${escHtml(lbl)}</span>`).join("");
    }

    updateSavedBadge();
  }

  /* ==================== 50-DAY DUAL-LAYER SVG PULSE OBSERVATORY ==================== */
  function renderPulseChart() {
    const svg = $("pulse-svg");
    const series = state.data?.daily_series || [];
    if (!svg || !series.length) return;

    const W_VIEW = 560;
    const H_VIEW = 176;
    const padL = 8;
    const padR = 8;
    const padT = 16;
    const padB = 14;
    const chartW = W_VIEW - padL - padR;
    const chartH = H_VIEW - padT - padB;
    const baseY = padT + chartH;

    const n = series.length;
    const maxVal = Math.max(...series.map((d) => d.member_messages), 1);
    const step = chartW / n;
    const barW = Math.max(4, step * 0.56);

    const pts = series.map((d, i) => {
      const x = padL + (i + 0.5) * step;
      const ratio = d.member_messages / maxVal;
      const y = baseY - ratio * (chartH - 6);
      return { x, y, d, i };
    });

    function buildSmoothPath(points) {
      if (points.length === 1) return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(0, i - 1)];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[Math.min(points.length - 1, i + 2)];
        const tension = 0.16;
        const cp1x = p1.x + (p2.x - p0.x) * tension;
        const cp1y = Math.min(baseY, Math.max(padT, p1.y + (p2.y - p0.y) * tension));
        const cp2x = p2.x - (p3.x - p1.x) * tension;
        const cp2y = Math.min(baseY, Math.max(padT, p2.y - (p3.y - p1.y) * tension));
        path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
      }
      return path;
    }

    const linePath = buildSmoothPath(pts);
    const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${baseY} L ${pts[0].x.toFixed(1)} ${baseY} Z`;

    const gridYs = [0.25, 0.5, 0.75, 1].map((r) => (baseY - r * (chartH - 6)).toFixed(1));
    const gridHtml = gridYs
      .map(
        (gy) =>
          `<line x1="${padL}" y1="${gy}" x2="${W_VIEW - padR}" y2="${gy}" stroke="var(--border)" stroke-width="0.9" stroke-dasharray="3 3" />`
      )
      .join("");

    const barsHtml = pts
      .map((p) => {
        const h = Math.max(2, baseY - p.y);
        const isPeak = Boolean(p.d.is_peak);
        const fill = isPeak ? "var(--accent-seal)" : "var(--accent-pine)";
        const opacity = isPeak ? "0.42" : "0.22";
        return `<rect class="pulse-bar" data-pulse-idx="${p.i}" x="${(p.x - barW / 2).toFixed(1)}" y="${p.y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${fill}" fill-opacity="${opacity}" />`;
      })
      .join("");

    const pinsHtml = pts
      .filter((p) => p.d.is_peak || p.d.milestone)
      .map((p) => {
        const color = p.d.is_peak ? "var(--accent-seal)" : "var(--accent-amber)";
        return `<rect x="${(p.x - 3).toFixed(1)}" y="${(p.y - 3).toFixed(1)}" width="6" height="6" rx="1" transform="rotate(45 ${p.x.toFixed(1)} ${p.y.toFixed(1)})" fill="${color}" stroke="var(--surface)" stroke-width="1.2" pointer-events="none" />`;
      })
      .join("");

    const hitHtml = pts
      .map((p) => {
        const hx = padL + p.i * step;
        return `<rect class="pulse-hit" data-hit-idx="${p.i}" x="${hx.toFixed(1)}" y="0" width="${step.toFixed(1)}" height="${H_VIEW}" fill="transparent" tabindex="0" role="button" aria-label="${escHtml(p.d.date)} ${p.d.member_messages}条消息" />`;
      })
      .join("");

    const initPt = pts[state.selectedPulseIdx] || pts[0];

    svg.innerHTML = `
      <defs>
        <linearGradient id="pulseAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-pine)" stop-opacity="0.24" />
          <stop offset="100%" stop-color="var(--accent-pine)" stop-opacity="0.01" />
        </linearGradient>
      </defs>
      ${gridHtml}
      <line x1="${padL}" y1="${baseY}" x2="${W_VIEW - padR}" y2="${baseY}" stroke="var(--border-strong)" stroke-width="1" />
      <path d="${areaPath}" fill="url(#pulseAreaGrad)" pointer-events="none" />
      ${barsHtml}
      <path d="${linePath}" fill="none" stroke="var(--accent-pine)" stroke-width="1.8" stroke-linejoin="round" pointer-events="none" />
      ${pinsHtml}
      <line id="pulse-crosshair" x1="${initPt.x.toFixed(1)}" y1="${padT - 6}" x2="${initPt.x.toFixed(1)}" y2="${baseY}" stroke="var(--accent-seal)" stroke-width="1.1" stroke-dasharray="3 2" pointer-events="none" />
      <circle id="pulse-active-halo" cx="${initPt.x.toFixed(1)}" cy="${initPt.y.toFixed(1)}" r="7" fill="var(--accent-seal)" fill-opacity="0.22" pointer-events="none" />
      <circle id="pulse-active-dot" cx="${initPt.x.toFixed(1)}" cy="${initPt.y.toFixed(1)}" r="3.8" fill="var(--accent-seal)" stroke="var(--surface)" stroke-width="1.5" pointer-events="none" />
      ${hitHtml}
    `;

    svg.querySelectorAll(".pulse-hit").forEach((el) => {
      const idx = Number(el.dataset.hitIdx);
      el.addEventListener("mouseenter", () => selectPulseDay(idx, pts));
      el.addEventListener("focus", () => selectPulseDay(idx, pts));
      el.addEventListener("click", () => selectPulseDay(idx, pts));
    });

    selectPulseDay(state.selectedPulseIdx, pts);
  }

  function selectPulseDay(idx, ptsCache) {
    const series = state.data?.daily_series || [];
    if (!series[idx]) return;
    state.selectedPulseIdx = idx;
    const item = series[idx];

    if ($("readout-date")) $("readout-date").textContent = item.date;
    if ($("readout-msgs")) $("readout-msgs").textContent = `${formatNum(item.member_messages)} 条成员消息`;
    if ($("readout-active")) $("readout-active").textContent = `${item.active_accounts} 人活跃`;
    if ($("readout-milestone")) {
      $("readout-milestone").textContent =
        item.milestone || `日常交流日：成员消息 ${item.member_messages} 条，含系统记录共 ${item.total_records} 条。`;
    }

    const svg = $("pulse-svg");
    if (!svg) return;
    if (ptsCache && ptsCache[idx]) {
      const pt = ptsCache[idx];
      const line = $("pulse-crosshair");
      const halo = $("pulse-active-halo");
      const dot = $("pulse-active-dot");
      if (line) {
        line.setAttribute("x1", pt.x.toFixed(1));
        line.setAttribute("x2", pt.x.toFixed(1));
      }
      if (halo) {
        halo.setAttribute("cx", pt.x.toFixed(1));
        halo.setAttribute("cy", pt.y.toFixed(1));
      }
      if (dot) {
        dot.setAttribute("cx", pt.x.toFixed(1));
        dot.setAttribute("cy", pt.y.toFixed(1));
      }
    }

    svg.querySelectorAll(".pulse-bar").forEach((bar) => {
      const bIdx = Number(bar.dataset.pulseIdx);
      const isPeak = Boolean(series[bIdx]?.is_peak);
      if (bIdx === idx) {
        bar.setAttribute("fill", "var(--accent-seal)");
        bar.setAttribute("fill-opacity", "0.86");
      } else {
        bar.setAttribute("fill", isPeak ? "var(--accent-seal)" : "var(--accent-pine)");
        bar.setAttribute("fill-opacity", isPeak ? "0.42" : "0.22");
      }
    });
  }

  /* ==================== SOURCE RIBBON ==================== */
  function renderGroupRibbon() {
    const container = $("group-ribbon");
    if (!container || !state.data) return;

    const { entries, resources, groups, meta } = state.data;
    const isVault = state.view === "vault";
    const totalRaw = meta.total_records_all ?? meta.total_records_4groups ?? 0;

    const entryCounts = new Map();
    const resCounts = new Map();
    entries.forEach((e) => entryCounts.set(e.group, (entryCounts.get(e.group) || 0) + 1));
    resources.forEach((r) => resCounts.set(r.group, (resCounts.get(r.group) || 0) + 1));

    const pills = [
      {
        id: "all",
        name: "全部来源",
        accent: "all",
        count: isVault ? resources.length : entries.length,
        countUnit: isVault ? "项资源" : "份档案",
        metaText: `${formatNum(totalRaw)} 条示例记录 · 全量互通`,
      },
      ...groups.map((g) => ({
        id: g.id,
        name: g.short,
        accent: g.accent || "pine",
        count: isVault ? resCounts.get(g.id) || 0 : entryCounts.get(g.id) || 0,
        countUnit: isVault ? "项资源" : "份档案",
        metaText: g.members
          ? `${g.window} · ${formatNum(g.records)} 条 · ${g.members}人`
          : `${g.window} · ${formatNum(g.records)} 条 · 匿名脱敏`,
      })),
    ];

    container.innerHTML = pills
      .map(
        (p) => `
      <button type="button" class="group-pill-card ${state.group === p.id ? "active" : ""}" data-group-id="${escHtml(p.id)}">
        <div class="gp-top">
          <span class="gp-name-wrap">
            <span class="group-dot dot-${escHtml(p.accent)}"></span>
            <span>${escHtml(p.name)}</span>
          </span>
          <span class="gp-count">${p.count} ${p.countUnit}</span>
        </div>
        <div class="gp-meta">${escHtml(p.metaText)}</div>
      </button>
    `
      )
      .join("");

    container.querySelectorAll(".group-pill-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.group = btn.dataset.groupId || "all";
        state.tag = "all";
        resetPageLimit();
        renderGroupRibbon();
        renderWorkspace();
      });
    });
  }

  /* ==================== 8-SCENARIO TOOL MATRIX ==================== */
  function renderMatrix() {
    const tbody = $("matrix-tbody");
    if (!tbody || !state.data) return;
    const rows = state.data.tool_matrix || [];
    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td>${escHtml(r.scenario)}</td>
        <td><strong>${escHtml(r.recommend)}</strong></td>
        <td>${escHtml(r.alternative)}</td>
        <td>${escHtml(r.caveat)}</td>
        <td class="mono">${escHtml(r.source)}</td>
      </tr>
    `
      )
      .join("");
  }

  function setMatrixExpanded(open) {
    const body = $("matrix-body");
    const chevron = $("matrix-chevron");
    const tBtn = $("matrix-toggle-btn");
    const nBtn = $("nav-matrix-btn");
    if (!body) return;
    body.classList.toggle("hidden", !open);
    if (chevron) chevron.textContent = open ? "收起矩阵 −" : "展开矩阵 +";
    if (tBtn) tBtn.setAttribute("aria-expanded", String(open));
    if (nBtn) nBtn.setAttribute("aria-expanded", String(open));
  }

  /* ==================== FILTERING & SORTING ==================== */
  function entryMatchesText(e, q) {
    if (!q) return true;
    const hay = [
      e.code,
      e.title,
      e.summary,
      e.caveat,
      e.status,
      e.source,
      e.date,
      ...(e.details || []),
      ...(e.tags || []),
      state.groupMap.get(e.group)?.name || "",
      state.groupMap.get(e.group)?.short || "",
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok));
  }

  function getEntriesByBase(includeCatAndTag = true) {
    const q = state.query.trim().toLowerCase();
    return (state.data?.entries || []).filter((e) => {
      if (state.group !== "all" && e.group !== state.group) return false;
      if (state.scope === "active" && !e.active) return false;
      if (state.scope === "saved" && !state.bookmarks.has(e.id)) return false;
      if (!entryMatchesText(e, q)) return false;
      if (includeCatAndTag) {
        if (state.category !== "all" && e.category !== state.category) return false;
        if (state.tag !== "all" && !(e.tags || []).includes(state.tag)) return false;
      }
      return true;
    });
  }

  function sortEntries(list) {
    const arr = [...list];
    if (state.sort === "newest") {
      arr.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.priority || 0) - (a.priority || 0));
    } else if (state.sort === "oldest") {
      arr.sort((a, b) => (a.date || "").localeCompare(b.date || "") || (b.priority || 0) - (a.priority || 0));
    } else {
      arr.sort((a, b) => {
        const featDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (featDiff !== 0) return featDiff;
        const priDiff = (b.priority || 0) - (a.priority || 0);
        if (priDiff !== 0) return priDiff;
        return (b.date || "").localeCompare(a.date || "");
      });
    }
    return arr;
  }

  function getFilteredResources(includeType = true) {
    const q = state.query.trim().toLowerCase();
    const arr = (state.data?.resources || []).filter((r) => {
      if (state.group !== "all" && r.group !== state.group) return false;
      if (includeType && state.vaultType !== "all" && r.type !== state.vaultType) return false;
      if (q) {
        const hay = [
          r.title,
          r.host,
          r.url,
          r.source,
          r.type,
          r.date,
          state.groupMap.get(r.group)?.short || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok))) return false;
      }
      return true;
    });

    if (state.sort === "oldest") {
      arr.sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    } else {
      arr.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (a.title || "").localeCompare(b.title || ""));
    }
    return arr;
  }

  function resetPageLimit() {
    if (state.view === "vault") state.limit = VAULT_PAGE_SIZE;
    else if (state.view === "almanac") state.limit = ALMANAC_PAGE_SIZE;
    else state.limit = GALLERY_PAGE_SIZE;
  }

  /* ==================== CATEGORY, VAULT TYPE & TAG STRIPS ==================== */
  function renderCategoryBar() {
    const bar = $("category-bar");
    const vBar = $("vault-type-bar");
    const tagBar = $("tag-filter-bar");
    const isVault = state.view === "vault";

    if (bar) bar.classList.toggle("hidden", isVault);
    if (tagBar) tagBar.classList.toggle("hidden", isVault);
    if (vBar) vBar.classList.toggle("hidden", !isVault);

    if (isVault) {
      const baseRes = getFilteredResources(false);
      const counts = new Map();
      baseRes.forEach((r) => counts.set(r.type, (counts.get(r.type) || 0) + 1));

      if (vBar) {
        vBar.innerHTML = VAULT_TYPES.map((vt) => {
          const c = vt.id === "all" ? baseRes.length : counts.get(vt.id) || 0;
          return `
            <button type="button" class="cat-tab ${state.vaultType === vt.id ? "active" : ""}" data-vtype="${escHtml(vt.id)}">
              <span>${escHtml(vt.name)}</span>
              <span class="cat-count">${c}</span>
            </button>
          `;
        }).join("");

        vBar.querySelectorAll("[data-vtype]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.vaultType = btn.dataset.vtype || "all";
            resetPageLimit();
            renderWorkspace();
          });
        });
      }
      return;
    }

    const baseEntries = getEntriesByBase(false);
    const catCounts = new Map();
    baseEntries.forEach((e) => catCounts.set(e.category, (catCounts.get(e.category) || 0) + 1));

    if (bar) {
      bar.innerHTML = (state.data?.categories || [])
        .map((c) => {
          const count = c.id === "all" ? baseEntries.length : catCounts.get(c.id) || 0;
          const icon = CAT_ICONS[c.id] || CAT_ICONS.all;
          return `
            <button type="button" class="cat-tab ${state.category === c.id ? "active" : ""}" data-cat="${escHtml(c.id)}">
              ${icon}
              <span>${escHtml(c.name)}</span>
              <span class="cat-count">${count}</span>
            </button>
          `;
        })
        .join("");

      bar.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.category = btn.dataset.cat || "all";
          state.tag = "all";
          resetPageLimit();
          renderWorkspace();
        });
      });
    }

    const entriesForTags =
      state.category === "all"
        ? baseEntries
        : baseEntries.filter((e) => e.category === state.category);
    const tagFreq = new Map();
    entriesForTags.forEach((e) => {
      (e.tags || []).forEach((t) => {
        tagFreq.set(t, (tagFreq.get(t) || 0) + 1);
      });
    });

    const topTags = [...tagFreq.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 18);

    if (state.tag !== "all" && !tagFreq.has(state.tag)) {
      topTags.unshift([state.tag, 0]);
    }

    const tagsWrap = $("tag-pills");
    if (tagsWrap) {
      tagsWrap.innerHTML = `
        <button type="button" class="tag-pill ${state.tag === "all" ? "active" : ""}" data-tag="all">全部标签</button>
        ${topTags
          .map(
            ([t, cnt]) =>
              `<button type="button" class="tag-pill ${state.tag === t ? "active" : ""}" data-tag="${escHtml(t)}">#${escHtml(t)} (${cnt})</button>`
          )
          .join("")}
      `;

      tagsWrap.querySelectorAll("[data-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = btn.dataset.tag || "all";
          state.tag = state.tag === chosen && chosen !== "all" ? "all" : chosen;
          resetPageLimit();
          renderWorkspace();
        });
      });
    }
  }

  /* ==================== WORKSPACE VIEWS RENDERER ==================== */
  function syncViewAndScopeUI() {
    document.querySelectorAll(".view-tab").forEach((tab) => {
      const active = tab.dataset.view === state.view;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    const isVault = state.view === "vault";
    const scopeSeg = $("scope-segmented");
    if (scopeSeg) {
      scopeSeg.style.opacity = isVault ? "0.45" : "1";
    }

    document.querySelectorAll(".scope-btn").forEach((btn) => {
      btn.classList.toggle("active", !isVault && btn.dataset.scope === state.scope);
    });

    if ($("nav-vault-btn")) {
      $("nav-vault-btn").classList.toggle("active", isVault);
    }
    updateSavedBadge();
  }

  function renderWorkspace() {
    if (!state.data) return;
    syncViewAndScopeUI();
    renderGroupRibbon();
    renderCategoryBar();

    const feed = $("archive-feed");
    const emptyEl = $("empty-state");
    const loadWrap = $("load-more-wrap");
    const loadBtn = $("load-more-btn");
    const resultCount = $("result-count");
    if (!feed) return;

    if (state.view === "vault") {
      const list = getFilteredResources(true);
      if (resultCount) resultCount.textContent = `${list.length} 项资源`;

      if (!list.length) {
        feed.innerHTML = "";
        if (emptyEl) emptyEl.classList.remove("hidden");
        if (loadWrap) loadWrap.classList.add("hidden");
        return;
      }

      if (emptyEl) emptyEl.classList.add("hidden");
      const visible = list.slice(0, state.limit);
      renderVaultView(feed, visible);

      if (loadWrap && loadBtn) {
        const remaining = list.length - visible.length;
        loadWrap.classList.toggle("hidden", remaining <= 0);
        if (remaining > 0) {
          loadBtn.textContent = `加载更多资源（剩余 ${remaining} 项）`;
        }
      }
      return;
    }

    let entries = sortEntries(getEntriesByBase(true));
    if (state.view === "chronicle" && state.sort === "priority") {
      entries = [...entries].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.priority || 0) - (a.priority || 0));
    }

    state.drawerOrder = entries.map((e) => e.id);
    if (resultCount) resultCount.textContent = `${entries.length} 份档案`;

    if (!entries.length) {
      feed.innerHTML = "";
      if (emptyEl) emptyEl.classList.remove("hidden");
      if (loadWrap) loadWrap.classList.add("hidden");
      return;
    }

    if (emptyEl) emptyEl.classList.add("hidden");

    const visible = state.view === "chronicle" ? entries : entries.slice(0, state.limit);
    if (state.view === "almanac") {
      renderAlmanacView(feed, visible);
    } else if (state.view === "chronicle") {
      renderChronicleView(feed, visible);
    } else {
      renderGalleryView(feed, visible);
    }

    if (loadWrap && loadBtn) {
      const remaining = state.view === "chronicle" ? 0 : entries.length - visible.length;
      loadWrap.classList.toggle("hidden", remaining <= 0);
      if (remaining > 0) {
        loadBtn.textContent = `展开更多档案（剩余 ${remaining} 份）`;
      }
    }
  }

  function groupBadgeHtml(groupId) {
    const grp = state.groupMap.get(groupId);
    const accent = grp?.accent || "pine";
    const label = grp?.short || groupId;
    return `<span class="group-badge"><span class="group-dot dot-${escHtml(accent)}"></span>${escHtml(label)}</span>`;
  }

  function renderGalleryView(container, list) {
    container.innerHTML = `<div class="cards-grid">${list
      .map((e) => {
        const isSaved = state.bookmarks.has(e.id);
        const catName = state.catMap.get(e.category)?.name || e.category;
        const sealClass = `seal-${escHtml(e.status_type || "info")}`;
        const linksHtml = (e.links || [])
          .slice(0, 2)
          .map((lnk) => {
            const href = safeUrl(lnk.url);
            if (!href) return "";
            return `<a class="ext-link" href="${escHtml(href)}" target="_blank" rel="noopener noreferrer">${escHtml(lnk.label || "原链接")} ↗</a>`;
          })
          .join("");
        const copyHtml = e.copy_value
          ? `<button type="button" class="inline-copy-btn" data-copy-entry="${escHtml(e.id)}">${escHtml(e.copy_label || "复制")}</button>`
          : "";
        const tagsHtml = (e.tags || [])
          .slice(0, 4)
          .map((t) => `<span class="mini-tag">#${escHtml(t)}</span>`)
          .join("");

        return `
          <article class="dossier-card ${e.active ? "" : "is-archived"}" data-entry-id="${escHtml(e.id)}">
            <div>
              <div class="card-header">
                <div class="card-id-wrap">
                  <span class="code-chip">${escHtml(e.code)}</span>
                  ${groupBadgeHtml(e.group)}
                  <span>${escHtml(catName)}</span>
                </div>
                <div class="card-header-right">
                  <span class="seal-stamp ${sealClass}">${escHtml(e.status || "长期有效")}</span>
                  <button type="button" class="bookmark-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escHtml(e.id)}" title="${isSaved ? "取消收藏" : "收藏档案"}" aria-label="收藏档案">
                    <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6">
                      <path d="M5.5 3.2H14.5C15.1 3.2 15.5 3.6 15.5 4.2V16.8L10 13.5L4.5 16.8V4.2C4.5 3.6 4.9 3.2 5.5 3.2Z" stroke-linejoin="round"/>
                    </svg>
                  </button>
                </div>
              </div>

              <h3 class="dossier-title" data-open-entry="${escHtml(e.id)}">${escHtml(e.title)}</h3>
              <p class="dossier-summary">${escHtml(e.summary)}</p>
            </div>

            <div>
              <div class="card-tags">${tagsHtml}</div>
              <div class="card-actions" style="margin-top:12px;">
                ${copyHtml}
                ${linksHtml}
                <button type="button" class="open-drawer-btn" data-open-entry="${escHtml(e.id)}">查阅档案 →</button>
              </div>
              <div class="card-foot" style="margin-top:10px;">
                <span>${escHtml(e.date || "")}</span>
                <span>${escHtml(e.source || "")}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("")}</div>`;

    bindFeedCardEvents(container);
  }

  function renderAlmanacView(container, list) {
    container.innerHTML = `
      <div class="almanac-wrap">
        <table class="almanac-table">
          <thead>
            <tr>
              <th>编号</th>
              <th>来源与分类</th>
              <th>档案标题与精华摘要</th>
              <th>状态</th>
              <th>日期</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map((e) => {
                const isSaved = state.bookmarks.has(e.id);
                const catName = state.catMap.get(e.category)?.name || e.category;
                const sealClass = `seal-${escHtml(e.status_type || "info")}`;
                return `
                  <tr class="almanac-row" data-open-entry="${escHtml(e.id)}">
                    <td class="mono"><span class="code-chip">${escHtml(e.code)}</span></td>
                    <td>
                      <div style="display:flex;flex-direction:column;gap:4px;">
                        ${groupBadgeHtml(e.group)}
                        <span style="font-size:11.5px;color:var(--text-muted);">${escHtml(catName)}</span>
                      </div>
                    </td>
                    <td>
                      <span class="almanac-title">${escHtml(e.title)}</span>
                      <span class="almanac-sub">${escHtml(e.summary)}</span>
                    </td>
                    <td><span class="seal-stamp ${sealClass}">${escHtml(e.status || "参考")}</span></td>
                    <td class="mono" style="white-space:nowrap;font-size:12px;">${escHtml(e.date || "")}</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:6px;">
                        <button type="button" class="bookmark-btn ${isSaved ? "saved" : ""}" data-bookmark-id="${escHtml(e.id)}" title="收藏">
                          <svg class="icon-sm" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6">
                            <path d="M5.5 3.2H14.5C15.1 3.2 15.5 3.6 15.5 4.2V16.8L10 13.5L4.5 16.8V4.2C4.5 3.6 4.9 3.2 5.5 3.2Z" stroke-linejoin="round"/>
                          </svg>
                        </button>
                        <button type="button" class="inline-link-btn" data-open-entry="${escHtml(e.id)}">详情</button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    bindFeedCardEvents(container);
  }

  function renderVaultView(container, list) {
    container.innerHTML = `<div class="vault-grid">${list
      .map((r) => {
        const vm = VAULT_META[r.type] || { label: r.type, seal: "seal-muted" };
        const href = safeUrl(r.url);
        const copyVal = href || r.title;
        return `
          <article class="vault-card">
            <div>
              <div class="vault-top">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span class="seal-stamp ${vm.seal}">${escHtml(vm.label)}</span>
                  ${groupBadgeHtml(r.group)}
                </div>
                <span class="mono" style="font-size:11px;color:var(--text-faint);">${escHtml(r.date || "")}</span>
              </div>
              <h3 class="vault-title" style="margin-top:10px;">${escHtml(r.title)}</h3>
              <div class="vault-host" style="margin-top:6px;">${escHtml(r.host || "群聊分享")} · ${escHtml(r.source || "")}</div>
            </div>

            <div class="vault-actions">
              ${
                href
                  ? `<a class="ext-link" href="${escHtml(href)}" target="_blank" rel="noopener noreferrer">访问原链接 ↗</a>`
                  : `<span class="mono" style="font-size:11px;color:var(--text-faint);">群文件归档</span>`
              }
              <button type="button" class="inline-copy-btn" data-copy-raw="${escHtml(copyVal)}">${href ? "复制链接" : "复制文件名"}</button>
            </div>
          </article>
        `;
      })
      .join("")}</div>`;

    container.querySelectorAll("[data-copy-raw]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        copyText(btn.dataset.copyRaw || "", "资源地址已复制到剪贴板");
      });
    });
  }

  function renderChronicleView(container, list) {
    container.innerHTML = `<div class="timeline-list">${list
      .map((e) => {
        const catName = state.catMap.get(e.category)?.name || e.category;
        const sealClass = `seal-${escHtml(e.status_type || "info")}`;
        const bullets = (e.details || [])
          .slice(0, 3)
          .map((d) => `<li>${escHtml(d)}</li>`)
          .join("");
        return `
          <article class="timeline-item" data-open-entry="${escHtml(e.id)}">
            <span class="timeline-node" aria-hidden="true"></span>
            <div class="timeline-head">
              <div class="card-id-wrap">
                <span class="mono" style="font-weight:700;color:var(--text);">${escHtml(e.date || "")}</span>
                <span class="code-chip">${escHtml(e.code)}</span>
                ${groupBadgeHtml(e.group)}
                <span>${escHtml(catName)}</span>
              </div>
              <span class="seal-stamp ${sealClass}">${escHtml(e.status || "归档")}</span>
            </div>
            <h3>${escHtml(e.title)}</h3>
            <p style="margin:0;color:var(--text-muted);font-size:13.5px;">${escHtml(e.summary)}</p>
            ${bullets ? `<ul class="timeline-bullets">${bullets}</ul>` : ""}
          </article>
        `;
      })
      .join("")}</div>`;

    bindFeedCardEvents(container);
  }

  function bindFeedCardEvents(container) {
    container.querySelectorAll("[data-bookmark-id]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleBookmark(btn.dataset.bookmarkId);
      });
    });

    container.querySelectorAll("[data-copy-entry]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const entry = state.entryMap.get(btn.dataset.copyEntry);
        if (entry?.copy_value) {
          copyText(entry.copy_value, `已复制「${entry.copy_label || "内容"}」`);
        }
      });
    });

    container.querySelectorAll("[data-open-entry]").forEach((el) => {
      el.addEventListener("click", (ev) => {
        if (ev.target.closest("a") || ev.target.closest("button[data-bookmark-id]") || ev.target.closest("button[data-copy-entry]")) {
          return;
        }
        openDrawer(el.dataset.openEntry);
      });
    });
  }

  /* ==================== ANIMATED READING DRAWER ==================== */
  function openDrawer(id) {
    const entry = state.entryMap.get(id);
    if (!entry) return;
    state.activeDrawerId = id;

    const grp = state.groupMap.get(entry.group);
    const catName = state.catMap.get(entry.category)?.name || entry.category;

    if ($("drawer-group")) {
      const accent = grp?.accent || "pine";
      $("drawer-group").innerHTML = `<span class="group-dot dot-${escHtml(accent)}"></span><span>${escHtml(grp?.name || entry.group)}</span>`;
    }
    if ($("drawer-code")) $("drawer-code").textContent = entry.code || "";
    if ($("drawer-cat")) $("drawer-cat").textContent = catName;

    const statusEl = $("drawer-status");
    if (statusEl) {
      statusEl.textContent = entry.status || "已收录";
      statusEl.className = `seal-stamp seal-${entry.status_type || "info"}`;
    }

    syncDrawerBookmark(id);

    if ($("drawer-title")) $("drawer-title").textContent = entry.title || "";
    if ($("drawer-summary")) $("drawer-summary").textContent = entry.summary || "";

    const caveatBox = $("drawer-caveat");
    const caveatText = $("drawer-caveat-text");
    if (caveatBox && caveatText) {
      if (entry.caveat) {
        caveatText.textContent = entry.caveat;
        caveatBox.classList.remove("hidden");
      } else {
        caveatBox.classList.add("hidden");
      }
    }

    const detailsEl = $("drawer-details");
    if (detailsEl) {
      detailsEl.innerHTML = (entry.details || [])
        .map((line) => `<li>${escHtml(line)}</li>`)
        .join("");
    }

    const copyBox = $("drawer-copy-box");
    const copyValEl = $("drawer-copy-value");
    const copyBtn = $("drawer-copy-btn");
    const copyHeadLabel = copyBox?.querySelector(".copy-box-head span");
    if (copyBox && copyValEl) {
      if (entry.copy_value) {
        if (copyHeadLabel) copyHeadLabel.textContent = entry.copy_label || "快捷复制内容";
        copyValEl.textContent = entry.copy_value;
        if (copyBtn) {
          copyBtn.onclick = () => copyText(entry.copy_value, "快捷内容已复制");
        }
        copyBox.classList.remove("hidden");
      } else {
        copyBox.classList.add("hidden");
      }
    }

    const linksSec = $("drawer-links-section");
    const linksEl = $("drawer-links");
    if (linksSec && linksEl) {
      const validLinks = (entry.links || []).filter((l) => safeUrl(l.url));
      if (validLinks.length) {
        linksEl.innerHTML = validLinks
          .map(
            (l) =>
              `<a class="ext-link" href="${escHtml(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">${escHtml(l.label || "打开链接")} ↗</a>`
          )
          .join("");
        linksSec.classList.remove("hidden");
      } else {
        linksSec.classList.add("hidden");
      }
    }

    const tagsEl = $("drawer-tags");
    if (tagsEl) {
      tagsEl.innerHTML = (entry.tags || [])
        .map(
          (t) =>
            `<button type="button" class="tag-pill" data-drawer-tag="${escHtml(t)}">#${escHtml(t)}</button>`
        )
        .join("");
      tagsEl.querySelectorAll("[data-drawer-tag]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.tag = btn.dataset.drawerTag || "all";
          if (state.view === "vault") state.view = "gallery";
          resetPageLimit();
          closeDrawer();
          renderWorkspace();
          $("workspace-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }

    if ($("drawer-date")) $("drawer-date").textContent = entry.date || "";
    if ($("drawer-source-id")) $("drawer-source-id").textContent = entry.source || "";

    const idx = state.drawerOrder.indexOf(id);
    if ($("drawer-prev-btn")) $("drawer-prev-btn").disabled = idx <= 0;
    if ($("drawer-next-btn")) {
      $("drawer-next-btn").disabled = idx < 0 || idx >= state.drawerOrder.length - 1;
    }

    const backdrop = $("detail-drawer");
    if (backdrop) {
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
    }
  }

  function syncDrawerBookmark(id) {
    const isSaved = state.bookmarks.has(id);
    const btn = $("drawer-bookmark-btn");
    const lbl = $("drawer-bookmark-label");
    if (btn) btn.classList.toggle("active", isSaved);
    if (lbl) lbl.textContent = isSaved ? "已收藏 ✓" : "收藏档案";
  }

  function closeDrawer() {
    const backdrop = $("detail-drawer");
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    state.activeDrawerId = null;
  }

  function stepDrawer(delta) {
    if (!state.activeDrawerId || !state.drawerOrder.length) return;
    const idx = state.drawerOrder.indexOf(state.activeDrawerId);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < state.drawerOrder.length) {
      openDrawer(state.drawerOrder[nextIdx]);
    }
  }

  function copyWeChatForward(id) {
    const e = state.entryMap.get(id);
    if (!e) return;
    const grp = state.groupMap.get(e.group)?.short || e.group;
    const siteName = state.data?.meta?.title || "群智图鉴";
    const lines = [
      `【${grp} · ${e.code}】${e.title}`,
      `状态：${e.status || "参考"}（${e.date || ""}）`,
      `摘要：${e.summary}`,
    ];
    if (e.details && e.details.length) {
      lines.push("要点：");
      e.details.forEach((d) => lines.push(`- ${d}`));
    }
    if (e.caveat) lines.push(`避坑提示：${e.caveat}`);
    if (e.copy_value) lines.push(`${e.copy_label || "快捷口令"}：${e.copy_value}`);
    const urls = (e.links || []).map((l) => (safeUrl(l.url) ? `${l.label}: ${safeUrl(l.url)}` : "")).filter(Boolean);
    if (urls.length) lines.push(`相关链接：${urls.join(" | ")}`);
    lines.push(`溯源：${e.source}（整理自《${siteName}》）`);
    copyText(lines.join("\n"), "已生成「微信群转发纯文本版」并复制到剪贴板");
  }

  /* ==================== CMD+K COMMAND PALETTE ==================== */
  function openPalette() {
    const pal = $("cmd-palette");
    const input = $("cmd-input");
    if (!pal || !input) return;
    state.cmdOpen = true;
    pal.classList.remove("hidden");
    input.value = "";
    renderPaletteResults("");
    setTimeout(() => input.focus(), 20);
  }

  function closePalette() {
    const pal = $("cmd-palette");
    if (!pal) return;
    state.cmdOpen = false;
    pal.classList.add("hidden");
  }

  function scoreMatch(text, q) {
    if (!q) return 1;
    const lower = text.toLowerCase();
    const tokens = q.toLowerCase().split(/\s+/).filter(Boolean);
    let score = 0;
    for (const tok of tokens) {
      const idx = lower.indexOf(tok);
      if (idx < 0) return 0;
      score += idx === 0 ? 5 : 2;
    }
    return score;
  }

  function renderPaletteResults(rawQuery) {
    const container = $("cmd-results");
    if (!container || !state.data) return;
    const q = rawQuery.trim();

    let matchedEntries;
    if (!q) {
      matchedEntries = [...state.data.entries]
        .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (b.priority || 0) - (a.priority || 0))
        .slice(0, 8);
    } else {
      matchedEntries = state.data.entries
        .map((e) => ({
          e,
          s:
            scoreMatch(`${e.code} ${e.title}`, q) * 3 +
            scoreMatch(`${e.summary} ${(e.tags || []).join(" ")}`, q),
        }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 8)
        .map((x) => x.e);
    }

    let matchedResources;
    if (!q) {
      matchedResources = state.data.resources
        .filter((r) => r.type === "paper" || r.type === "github")
        .slice(0, 6);
    } else {
      matchedResources = state.data.resources
        .map((r) => ({
          r,
          s: scoreMatch(`${r.title} ${r.host} ${r.type}`, q),
        }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, 8)
        .map((x) => x.r);
    }

    const flatItems = [];
    let html = "";

    if (matchedEntries.length) {
      html += `<div class="pal-group-label">精选档案 DOSSIERS (${matchedEntries.length})</div>`;
      matchedEntries.forEach((e) => {
        const idx = flatItems.length;
        flatItems.push({ kind: "entry", item: e });
        const grpShort = state.groupMap.get(e.group)?.short || e.group;
        html += `
          <button type="button" class="pal-item ${idx === 0 ? "active" : ""}" data-pal-idx="${idx}">
            <div class="pal-item-main">
              <div class="pal-item-title"><span class="code-chip" style="margin-right:6px;">${escHtml(e.code)}</span>${escHtml(e.title)}</div>
              <div class="pal-item-sub">${escHtml(grpShort)} · ${escHtml(e.status || "")} · ${escHtml(e.summary)}</div>
            </div>
            <span class="mono" style="font-size:11px;color:var(--text-faint);white-space:nowrap;">打开档案 ↵</span>
          </button>
        `;
      });
    }

    if (matchedResources.length) {
      html += `<div class="pal-group-label">论文 / GitHub / 工具资源库 VAULT (${matchedResources.length})</div>`;
      matchedResources.forEach((r) => {
        const idx = flatItems.length;
        flatItems.push({ kind: "resource", item: r });
        const vm = VAULT_META[r.type] || { label: r.type, seal: "seal-muted" };
        html += `
          <button type="button" class="pal-item ${idx === 0 ? "active" : ""}" data-pal-idx="${idx}">
            <div class="pal-item-main">
              <div class="pal-item-title"><span class="seal-stamp ${vm.seal}" style="margin-right:6px;">${escHtml(vm.label)}</span>${escHtml(r.title)}</div>
              <div class="pal-item-sub">${escHtml(r.host || "群文件")} · ${escHtml(state.groupMap.get(r.group)?.short || r.group)} · ${escHtml(r.date || "")}</div>
            </div>
            <span class="mono" style="font-size:11px;color:var(--text-faint);white-space:nowrap;">${safeUrl(r.url) ? "跳转 ↗" : "复制文件名"}</span>
          </button>
        `;
      });
    }

    if (!flatItems.length) {
      html = `<div style="padding:28px;text-align:center;color:var(--text-muted);font-size:13px;">未在 ${state.data.entries.length} 份档案与 ${state.data.resources.length} 项资源中找到「${escHtml(q)}」</div>`;
    }

    state.cmdItems = flatItems;
    state.cmdActiveIdx = 0;
    container.innerHTML = html;

    container.querySelectorAll("[data-pal-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        executePaletteItem(Number(btn.dataset.palIdx));
      });
    });
  }

  function highlightPaletteIdx(nextIdx) {
    if (!state.cmdItems.length) return;
    const total = state.cmdItems.length;
    state.cmdActiveIdx = ((nextIdx % total) + total) % total;
    const items = $("cmd-results")?.querySelectorAll("[data-pal-idx]") || [];
    items.forEach((el, i) => {
      const isAct = i === state.cmdActiveIdx;
      el.classList.toggle("active", isAct);
      if (isAct) el.scrollIntoView({ block: "nearest" });
    });
  }

  function executePaletteItem(idx) {
    const target = state.cmdItems[idx];
    if (!target) return;
    closePalette();
    if (target.kind === "entry") {
      if (!state.drawerOrder.includes(target.item.id)) {
        state.drawerOrder = [target.item.id, ...state.drawerOrder];
      }
      openDrawer(target.item.id);
    } else {
      const href = safeUrl(target.item.url);
      if (href) {
        window.open(href, "_blank", "noopener,noreferrer");
      } else {
        copyText(target.item.title || "", "已复制文件名");
      }
    }
  }

  /* ==================== GLOBAL CONTROLS & SHORTCUTS ==================== */
  function bindEvents() {
    const searchInput = $("search-input");
    const clearSearch = $("clear-search");

    const syncSearchUI = () => {
      if (clearSearch) {
        clearSearch.classList.toggle("hidden", !state.query);
      }
    };

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value;
        resetPageLimit();
        syncSearchUI();
        renderWorkspace();
      });
    }

    if (clearSearch) {
      clearSearch.addEventListener("click", () => {
        state.query = "";
        if (searchInput) searchInput.value = "";
        resetPageLimit();
        syncSearchUI();
        renderWorkspace();
      });
    }

    const toggleMatrix = () => {
      const body = $("matrix-body");
      if (!body) return;
      const willOpen = body.classList.contains("hidden");
      setMatrixExpanded(willOpen);
    };

    $("matrix-toggle-btn")?.addEventListener("click", toggleMatrix);
    $("nav-matrix-btn")?.addEventListener("click", () => {
      setMatrixExpanded(true);
      $("matrix-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("nav-vault-btn")?.addEventListener("click", () => {
      state.view = "vault";
      resetPageLimit();
      renderWorkspace();
      $("workspace-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("nav-saved-btn")?.addEventListener("click", () => {
      if (state.view === "vault") state.view = "gallery";
      state.scope = state.scope === "saved" ? "active" : "saved";
      resetPageLimit();
      renderWorkspace();
      $("workspace-top")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    document.querySelectorAll(".view-tab[data-view]").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.view = tab.dataset.view || "gallery";
        resetPageLimit();
        renderWorkspace();
      });
    });

    document.querySelectorAll(".scope-btn[data-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.view === "vault") state.view = "gallery";
        state.scope = btn.dataset.scope || "active";
        resetPageLimit();
        renderWorkspace();
      });
    });

    $("sort-select")?.addEventListener("change", (ev) => {
      state.sort = ev.target.value || "priority";
      renderWorkspace();
    });

    $("load-more-btn")?.addEventListener("click", () => {
      const step = state.view === "vault" ? VAULT_PAGE_SIZE : state.view === "almanac" ? ALMANAC_PAGE_SIZE : GALLERY_PAGE_SIZE;
      state.limit += step;
      renderWorkspace();
    });

    $("reset-filters")?.addEventListener("click", () => {
      state.group = "all";
      state.category = "all";
      state.vaultType = "all";
      state.tag = "all";
      state.scope = "all";
      state.query = "";
      if (searchInput) searchInput.value = "";
      syncSearchUI();
      resetPageLimit();
      renderWorkspace();
    });

    $("drawer-close-btn")?.addEventListener("click", closeDrawer);
    $("detail-drawer")?.addEventListener("click", (ev) => {
      if (ev.target === $("detail-drawer")) closeDrawer();
    });
    $("drawer-bookmark-btn")?.addEventListener("click", () => {
      if (state.activeDrawerId) toggleBookmark(state.activeDrawerId);
    });
    $("drawer-prev-btn")?.addEventListener("click", () => stepDrawer(-1));
    $("drawer-next-btn")?.addEventListener("click", () => stepDrawer(1));
    $("drawer-wechat-copy")?.addEventListener("click", () => {
      if (state.activeDrawerId) copyWeChatForward(state.activeDrawerId);
    });

    const openModal = () => $("contribute-modal")?.classList.remove("hidden");
    const closeModal = () => $("contribute-modal")?.classList.add("hidden");
    $("contribute-btn")?.addEventListener("click", openModal);
    $("close-modal")?.addEventListener("click", closeModal);
    $("modal-ok")?.addEventListener("click", closeModal);
    $("contribute-modal")?.addEventListener("click", (ev) => {
      if (ev.target === $("contribute-modal")) closeModal();
    });

    $("cmd-trigger-btn")?.addEventListener("click", openPalette);
    $("cmd-palette")?.addEventListener("click", (ev) => {
      if (ev.target === $("cmd-palette")) closePalette();
    });
    $("cmd-input")?.addEventListener("input", (ev) => {
      renderPaletteResults(ev.target.value || "");
    });

    document.addEventListener("keydown", (ev) => {
      const isCmdK = (ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k";
      if (isCmdK) {
        ev.preventDefault();
        if (state.cmdOpen) closePalette();
        else openPalette();
        return;
      }

      if (state.cmdOpen) {
        if (ev.key === "Escape") {
          ev.preventDefault();
          closePalette();
        } else if (ev.key === "ArrowDown") {
          ev.preventDefault();
          highlightPaletteIdx(state.cmdActiveIdx + 1);
        } else if (ev.key === "ArrowUp") {
          ev.preventDefault();
          highlightPaletteIdx(state.cmdActiveIdx - 1);
        } else if (ev.key === "Enter") {
          ev.preventDefault();
          executePaletteItem(state.cmdActiveIdx);
        }
        return;
      }

      if (ev.key === "Escape") {
        if (state.activeDrawerId) closeDrawer();
        closeModal();
        return;
      }

      if (state.activeDrawerId) {
        if (ev.key === "ArrowLeft") stepDrawer(-1);
        else if (ev.key === "ArrowRight") stepDrawer(1);
      }
    });
  }

  async function boot() {
    initTheme();
    bindEvents();

    try {
      const res = await fetch("data/kb-data.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.data = data;
      state.groupMap = new Map((data.groups || []).map((g) => [g.id, g]));
      state.catMap = new Map((data.categories || []).map((c) => [c.id, c]));
      state.entryMap = new Map((data.entries || []).map((e) => [e.id, e]));

      hydrateHeroAndMeta();
      renderQuickChips();
      renderSpotlight();
      renderPulseChart();
      renderMatrix();
      renderWorkspace();
    } catch (err) {
      const feed = $("archive-feed");
      if (feed) {
        feed.innerHTML = `
          <div class="empty-state">
            <p class="mono empty-code">LOAD ERROR</p>
            <h3>无法读取知识库数据 data/kb-data.json</h3>
            <p>请通过本地 HTTP 服务打开页面（例如 <code>python -m http.server 8800</code>），不要直接双击本地 HTML 文件。错误信息：${escHtml(err?.message || err)}</p>
          </div>
        `;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
