(() => {
  const INDEX_URL = "/search-index.json";
  let cachedIndex = null;

  // Theme toggle
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("zksnowd-theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  }
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") ||
        (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("zksnowd-theme", next);
    });
  });

  // Citation & permalink copy buttons
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-copy-target");
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      const text = el.value !== undefined ? el.value : el.textContent || "";
      try {
        await navigator.clipboard.writeText(text.trim());
        const prev = btn.textContent;
        btn.textContent = "복사 완료";
        setTimeout(() => { btn.textContent = prev; }, 1600);
      } catch (_) {}
    });
  });

  // Home archive ledger: latest 6 rows shown by default, full archive behind toggle
  const ledgerToggle = document.getElementById("ledger-toggle");
  const ledgerList = ledgerToggle && document.getElementById(ledgerToggle.getAttribute("aria-controls") || "");
  if (ledgerToggle && ledgerList) {
    const LABEL_MORE = "전체 아카이브 더보기 (나머지 21편) ↓";
    const LABEL_LESS = "최신 6편만 보기 ↑";
    ledgerToggle.addEventListener("click", () => {
      const collapsed = ledgerList.classList.toggle("is-collapsed");
      ledgerToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      ledgerToggle.textContent = collapsed ? LABEL_MORE : LABEL_LESS;
      if (collapsed) ledgerToggle.scrollIntoView({ block: "center", behavior: "instant" });
    });
  }

  // Spotlight search modal (Cmd+K / Ctrl+K)
  const modal = document.getElementById("search-modal");
  const input = document.getElementById("search-input");
  const resultsEl = document.getElementById("search-results");
  if (!modal || !input || !resultsEl) return;

  async function ensureIndex() {
    if (cachedIndex) return cachedIndex;
    try {
      const res = await fetch(INDEX_URL);
      cachedIndex = await res.json();
    } catch (_) {
      cachedIndex = [];
    }
    return cachedIndex;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderItems(items, query) {
    if (!items.length) {
      resultsEl.innerHTML = `<div class="search-empty">"${esc(query)}"에 일치하는 리포트가 없습니다.</div>`;
      return;
    }
    resultsEl.innerHTML = items.slice(0, 12).map((item) => `
      <a class="search-item" href="${esc(item.url)}">
        <div class="search-item-meta"><span>${esc(item.pillar_code)}</span> · <span>${esc(item.date)}</span> · <span>약 ${item.reading_minutes}분</span></div>
        <div class="search-item-title">${esc(item.title)}</div>
        <div class="search-item-desc">${esc(item.description)}</div>
      </a>
    `).join("");
  }

  async function openSearch() {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    input.focus();
    const idx = await ensureIndex();
    runFilter(idx, input.value);
  }

  function closeSearch() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  function runFilter(idx, rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      renderItems(idx.slice(0, 8), "");
      return;
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const item of idx) {
      const hayTitle = item.title.toLowerCase();
      const hayTags = (item.tags || []).join(" ").toLowerCase();
      const hayBody = `${item.pillar} ${item.description} ${(item.headings || []).join(" ")} ${item.excerpt}`.toLowerCase();
      let score = 0;
      let matchedAll = true;
      for (const tok of tokens) {
        let tokScore = 0;
        if (hayTitle.includes(tok)) tokScore += 10;
        if (hayTags.includes(tok)) tokScore += 6;
        if (hayBody.includes(tok)) tokScore += 2;
        if (tokScore === 0) { matchedAll = false; break; }
        score += tokScore;
      }
      if (matchedAll && score > 0) scored.push([score, item]);
    }
    scored.sort((a, b) => b[0] - a[0]);
    renderItems(scored.map((s) => s[1]), rawQuery);
  }

  document.querySelectorAll("[data-open-search]").forEach((btn) => btn.addEventListener("click", openSearch));
  document.querySelectorAll("[data-close-search]").forEach((btn) => btn.addEventListener("click", closeSearch));
  modal.addEventListener("click", (e) => { if (e.target === modal) closeSearch(); });
  input.addEventListener("input", async () => {
    const idx = await ensureIndex();
    runFilter(idx, input.value);
  });
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      modal.hidden ? openSearch() : closeSearch();
    } else if (e.key === "Escape" && !modal.hidden) {
      closeSearch();
    }
  });
})();
