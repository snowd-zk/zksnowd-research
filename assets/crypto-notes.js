(() => {
  const searchEl = document.getElementById("cn-search");
  const l1Bar = document.getElementById("cn-l1-bar");
  const l2Wrap = document.getElementById("cn-l2-wrap");
  const l2Bar = document.getElementById("cn-l2-bar");
  const tagBar = document.getElementById("cn-tag-bar");
  const countEl = document.getElementById("cn-result-count");
  const resetBtn = document.getElementById("cn-reset");
  const tbody = document.getElementById("cn-tbody");
  const emptyRow = document.getElementById("cn-empty-row");
  if (!searchEl || !l1Bar || !l2Wrap || !l2Bar || !tagBar || !countEl || !tbody) return;

  const rows = Array.from(tbody.querySelectorAll("tr.cn-row"));
  const totalCount = rows.length;
  const first10Toggle = tagBar.querySelector("[data-cn-first10-toggle]");
  const tagBtns = Array.from(tagBar.querySelectorAll("[data-cn-tag]"));
  const l1Btns = Array.from(l1Bar.querySelectorAll("[data-cn-l1]"));

  const state = {
    query: "",
    l1: "",
    l2: "",
    onlyFirst10: false,
    tags: new Set(),
  };

  function syncUrl() {
    if (!window.history || !window.history.replaceState) return;
    const params = new URLSearchParams();
    if (state.query.trim()) params.set("q", state.query.trim());
    if (state.l1) params.set("l1", state.l1);
    if (state.l2) params.set("l2", state.l2);
    if (state.onlyFirst10) params.set("first10", "1");
    if (state.tags.size > 0) params.set("tags", Array.from(state.tags).join(","));
    const qs = params.toString();
    const nextUrl = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
    window.history.replaceState(null, "", nextUrl);
  }

  function renderL2Buttons() {
    l2Bar.innerHTML = "";
    if (!state.l1) {
      l2Wrap.hidden = true;
      return;
    }
    const activeL1Btn = l1Btns.find((b) => (b.getAttribute("data-cn-l1") || "") === state.l1);
    let list = [];
    if (activeL1Btn) {
      try {
        list = JSON.parse(activeL1Btn.getAttribute("data-l2-json") || "[]");
      } catch (_) {
        list = [];
      }
    }
    if (!list.length) {
      l2Wrap.hidden = true;
      return;
    }
    l2Wrap.hidden = false;

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "cn-chip" + (state.l2 === "" ? " active" : "");
    allBtn.setAttribute("data-cn-l2", "");
    allBtn.setAttribute("aria-pressed", state.l2 === "" ? "true" : "false");
    allBtn.textContent = "전체";
    allBtn.addEventListener("click", () => {
      state.l2 = "";
      renderL2Buttons();
      applyFilters(true);
    });
    l2Bar.appendChild(allBtn);

    for (const item of list) {
      const btn = document.createElement("button");
      const active = state.l2 === item.name;
      btn.type = "button";
      btn.className = "cn-chip" + (active ? " active" : "");
      btn.setAttribute("data-cn-l2", item.name);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      btn.textContent = `${item.name} (${item.count})`;
      btn.addEventListener("click", () => {
        state.l2 = state.l2 === item.name ? "" : item.name;
        renderL2Buttons();
        applyFilters(true);
      });
      l2Bar.appendChild(btn);
    }
  }

  function updateButtons() {
    for (const b of l1Btns) {
      const val = b.getAttribute("data-cn-l1") || "";
      const active = val === state.l1;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    }
    if (first10Toggle) {
      first10Toggle.classList.toggle("active", state.onlyFirst10);
      first10Toggle.setAttribute("aria-pressed", state.onlyFirst10 ? "true" : "false");
    }
    for (const b of tagBtns) {
      const tag = b.getAttribute("data-cn-tag") || "";
      const active = state.tags.has(tag);
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    }
    const anyFilter =
      state.query.trim() !== "" ||
      state.l1 !== "" ||
      state.l2 !== "" ||
      state.onlyFirst10 ||
      state.tags.size > 0;
    if (resetBtn) resetBtn.hidden = !anyFilter;
  }

  function applyFilters(shouldSyncUrl) {
    const rawQ = state.query.trim().toLowerCase();
    const tokens = rawQ ? rawQ.split(/\s+/).filter(Boolean) : [];
    let visible = 0;

    for (const row of rows) {
      const rowL1 = row.getAttribute("data-l1") || "";
      const rowL2 = row.getAttribute("data-l2") || "";
      const rowFirst10 = row.getAttribute("data-first10") === "1";
      const rowTagsRaw = row.getAttribute("data-tags") || "";
      const rowTags = rowTagsRaw ? rowTagsRaw.split("|") : [];
      const rowSearch = row.getAttribute("data-search") || "";

      let ok = true;
      if (state.l1 && rowL1 !== state.l1) ok = false;
      if (ok && state.l2 && rowL2 !== state.l2) ok = false;
      if (ok && state.onlyFirst10 && !rowFirst10) ok = false;
      if (ok && state.tags.size > 0) {
        let hasTag = false;
        for (const t of rowTags) {
          if (state.tags.has(t)) {
            hasTag = true;
            break;
          }
        }
        if (!hasTag) ok = false;
      }
      if (ok && rawQ) {
        if (!rowSearch.includes(rawQ)) {
          for (const tok of tokens) {
            if (!rowSearch.includes(tok)) {
              ok = false;
              break;
            }
          }
        }
      }

      row.hidden = !ok;
      if (ok) visible += 1;
    }

    if (emptyRow) emptyRow.hidden = visible > 0;
    countEl.textContent = `${visible} / ${totalCount}건 · 번호순`;
    updateButtons();
    if (shouldSyncUrl) syncUrl();
  }

  function applyPreset(preset) {
    state.query = "";
    searchEl.value = "";
    state.l1 = "";
    state.l2 = "";
    state.onlyFirst10 = false;
    state.tags.clear();
    if (preset === "first10") {
      state.onlyFirst10 = true;
    } else if (preset === "paper") {
      state.tags.add("논문");
    } else if (preset === "mzp") {
      state.tags.add("MPC");
      state.tags.add("ZKP");
      state.tags.add("PQC전환");
    }
    renderL2Buttons();
    applyFilters(true);
  }

  searchEl.addEventListener("input", () => {
    state.query = searchEl.value;
    applyFilters(true);
  });

  for (const btn of l1Btns) {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-cn-l1") || "";
      state.l1 = state.l1 === val ? "" : val;
      state.l2 = "";
      renderL2Buttons();
      applyFilters(true);
    });
  }

  if (first10Toggle) {
    first10Toggle.addEventListener("click", () => {
      state.onlyFirst10 = !state.onlyFirst10;
      applyFilters(true);
    });
  }

  for (const btn of tagBtns) {
    btn.addEventListener("click", () => {
      const tag = btn.getAttribute("data-cn-tag") || "";
      if (!tag) return;
      if (state.tags.has(tag)) state.tags.delete(tag);
      else state.tags.add(tag);
      applyFilters(true);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.query = "";
      searchEl.value = "";
      state.l1 = "";
      state.l2 = "";
      state.onlyFirst10 = false;
      state.tags.clear();
      renderL2Buttons();
      applyFilters(true);
    });
  }

  document.querySelectorAll("[data-cn-preset]").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      const preset = card.getAttribute("data-cn-preset") || "";
      applyPreset(preset);
      const target = document.getElementById("cn-explorer");
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Hydrate initial filter state from query params (?preset=, ?q=, ?l1=, ?l2=, ?first10=, ?tags=)
  const params = new URLSearchParams(window.location.search);
  const initPreset = params.get("preset");
  if (initPreset) {
    applyPreset(initPreset);
  } else {
    state.query = params.get("q") || "";
    searchEl.value = state.query;
    state.l1 = params.get("l1") || "";
    state.l2 = params.get("l2") || "";
    state.onlyFirst10 = params.get("first10") === "1";
    const tagsParam = params.get("tags") || "";
    if (tagsParam) {
      for (const t of tagsParam.split(",").map((s) => s.trim()).filter(Boolean)) {
        state.tags.add(t);
      }
    }
    renderL2Buttons();
    applyFilters(false);
  }
})();
