// NGD Atlas 2026 — Interactive Trilingual Product Catalog Showcase Controller
(function () {
  const I18N = window.NGD_CATALOG_I18N;
  const LOGOS = window.NGD_CATALOG_LOGOS;

  const NEW_2026_12_SKUS = new Set([
    "K1-20","K1-21","K1-22","K1-23","K1-24","K1-25","K1-26","K1-27","K1-28","K1-29",
    "K1-30","K1-31","K1-32","K1-33","K1-34","K1-35","K1-36","K1-37","K1-38","K1-39",
    "K1-40","K1-41","K1-42","K1-43","K1-44","K1-45","K1-46","K1-47","K1-48","K1-49",
    "K2-27","K2-28","K2-29","K2-30","K2-31","K2-32","K2-33",
    "K3-10","K4-13","K4-14","K4-15","K4-16","K4-17","K5-06","K5-07"
  ]);

  const FLAGSHIP_SKUS = ["K1-20", "K1-28", "K1-29", "K2-28", "K2-27", "K1-21", "K4-13", "K5-06"];

  const CAT_LABELS = {
    hu: {
      K1: "K1 · AI/ML, Rust & Matek", K2: "K2 · Egyetem, HR & CNPROOF", K3: "K3 · Apple Játékok & Tarot",
      K4: "K4 · macOS & SaaS Appok", K5: "K5 · Tudomány & NLP", K6: "K6 · Mérnöki CAD/FEM",
      K7: "K7 · Promptok & KKV", K8: "K8 · Monográfiák & Bio", K9: "K9 · Média & Hírlevél"
    },
    en: {
      K1: "K1 · AI/ML, Rust & Math", K2: "K2 · University, HR & CNPROOF", K3: "K3 · Apple Games & Tarot",
      K4: "K4 · macOS & SaaS Apps", K5: "K5 · Science & NLP", K6: "K6 · AEC CAD/FEM",
      K7: "K7 · Prompts & SME", K8: "K8 · Monographs & Bio", K9: "K9 · Media & Newsletter"
    },
    zh: {
      K1: "K1 · AI/ML、Rust与数学", K2: "K2 · 高校LMS与CNPROOF", K3: "K3 · 苹果游戏与塔罗",
      K4: "K4 · macOS与SaaS应用", K5: "K5 · 科研软件与NLP", K6: "K6 · 建筑CAD/FEM",
      K7: "K7 · 提示词库与企业方案", K8: "K8 · 学术专著与出版", K9: "K9 · 自动化媒体矩阵"
    }
  };

  const state = {
    lang: (() => {
      const p = new URLSearchParams(window.location.search).get("lang");
      if (p && I18N[p]) return p;
      const saved = localStorage.getItem("ngd_catalog_lang");
      return saved && I18N[saved] ? saved : "hu";
    })(),
    theme: localStorage.getItem("ngd_catalog_theme") || "light",
    items: [],
    selectedCats: [],
    selectedSkus: null,
    search: "",
    status: "ALL",
    langFilter: "ALL",
    liveOnly: false
  };

  function t(path) {
    let cur = I18N[state.lang];
    for (const k of path.split(".")) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, k)) cur = cur[k];
      else return path;
    }
    return cur;
  }

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("themeBtn").textContent = state.theme === "dark" ? "☀" : "☾";
    try { localStorage.setItem("ngd_catalog_theme", state.theme); } catch (_) {}
  }

  function applyI18n() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = t(el.getAttribute("data-i18n"));
      if (typeof v === "string") el.textContent = v;
    });
    document.getElementById("searchInput").placeholder = t("directory.searchPh");
    document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === state.lang));

    renderPillars();
    renderSynergies();
    renderFlagships();
    renderCatPills();
    renderProducts();
    renderEcosystem();
  }

  function renderPillars() {
    const items = t("pillars.items");
    document.getElementById("pillarGallery").innerHTML = items.map((p, idx) => {
      const count = state.items.filter((it) => p.cats.includes(it.category)).length;
      return `
        <article class="pillar-card" data-pillar-idx="${idx}">
          <div class="pillar-media">
            <img src="${p.img}" alt="${esc(p.title)}" loading="lazy" />
            <span class="pillar-count">${count} · ${p.cats.join(" + ")}</span>
          </div>
          <div class="pillar-body">
            <div class="pillar-title-row">
              <h3>${esc(p.title)}</h3>
              <span class="pillar-arrow">↗</span>
            </div>
            <p>${esc(p.desc)}</p>
          </div>
        </article>
      `;
    }).join("");

    document.querySelectorAll("[data-pillar-idx]").forEach((el) => {
      el.addEventListener("click", () => {
        const p = items[Number(el.dataset.pillarIdx)];
        state.selectedCats = [...p.cats];
        renderCatPills();
        renderProducts();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderSynergies() {
    const bundles = t("synergies.bundles") || [];
    const btnLbl = t("synergies.filterBtn");
    const grid = document.getElementById("synergyGrid");
    if (!grid) return;
    grid.innerHTML = bundles.map((b, i) => `
      <div class="flagship-card" style="border-top:3px solid ${i % 2 === 0 ? "var(--jade)" : "var(--accent)"};">
        <div class="flagship-sku" style="color:${i % 2 === 0 ? "var(--jade)" : "var(--accent)"};">
          <span>${esc(b.tag)}</span>
          <span>${b.skus.length} SKU</span>
        </div>
        <h4>${esc(b.title)}</h4>
        <p>${esc(b.desc)}</p>
        <div class="prod-actions">
          <button class="mini-btn primary" data-bundle-idx="${i}" type="button">${esc(btnLbl)}</button>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll("[data-bundle-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = bundles[Number(btn.dataset.bundleIdx)];
        state.selectedCats = [];
        state.selectedSkus = new Set(b.skus);
        renderCatPills();
        renderProducts();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  function renderFlagships() {
    const chosen = FLAGSHIP_SKUS.map((sku) => state.items.find((x) => x.sku === sku)).filter(Boolean);
    document.getElementById("flagshipGrid").innerHTML = chosen.map((it) => `
      <div class="flagship-card">
        <div class="flagship-sku">
          <span>${esc(it.sku)} · ${esc(it.category)}</span>
          <span>${esc(it.languages.join("/"))}</span>
        </div>
        <h4>${esc(it.name)}</h4>
        <p>${esc(it.notes || it.platform)}</p>
        <div class="prod-actions">
          ${it.liveUrl ? `<a class="mini-btn primary" href="${esc(it.liveUrl)}" target="_blank" rel="noopener">${esc(t("directory.openLive"))} ${LOGOS.external}</a>` : ""}
          ${it.githubUrl ? `<a class="mini-btn" href="${esc(it.githubUrl)}" target="_blank" rel="noopener">${LOGOS.github} ${esc(t("directory.openGithub"))}</a>` : ""}
          <button class="mini-btn" data-detail-sku="${esc(it.sku)}" type="button">${esc(t("directory.details"))}</button>
        </div>
      </div>
    `).join("");

    document.querySelectorAll("#flagshipGrid [data-detail-sku]").forEach((b) => {
      b.addEventListener("click", () => openDetail(b.dataset.detailSku));
    });
  }

  function renderCatPills() {
    const labels = CAT_LABELS[state.lang];
    const cats = ["K1", "K2", "K3", "K4", "K5", "K6", "K7", "K8", "K9"];
    const allActive = state.selectedCats.length === 0;

    let html = `<button class="cat-pill ${allActive ? "active" : ""}" data-cat="ALL" type="button">${esc(t("directory.allCats"))} (${state.items.length})</button>`;
    for (const c of cats) {
      const cnt = state.items.filter((x) => x.category === c).length;
      const active = state.selectedCats.includes(c);
      html += `<button class="cat-pill ${active ? "active" : ""}" data-cat="${c}" type="button">${esc(labels[c])} (${cnt})</button>`;
    }
    document.getElementById("catPills").innerHTML = html;

    document.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedSkus = null;
        const c = btn.dataset.cat;
        if (c === "ALL") state.selectedCats = [];
        else state.selectedCats = state.selectedCats.includes(c) ? state.selectedCats.filter((x) => x !== c) : [c];
        renderCatPills();
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const q = state.search.trim().toLowerCase();
    const list = state.items.filter((it) => {
      if (state.selectedSkus && !state.selectedSkus.has(it.sku)) return false;
      if (state.selectedCats.length && !state.selectedCats.includes(it.category)) return false;
      if (state.status !== "ALL" && it.status !== state.status) return false;
      if (state.langFilter !== "ALL" && !it.languages.includes(state.langFilter)) return false;
      if (state.liveOnly && !it.liveUrl) return false;
      if (q) {
        const hay = `${it.sku} ${it.name} ${it.categoryName} ${it.platform} ${it.notes} ${it.portal} ${it.model}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById("resultCounter").textContent = `${t("directory.showing")}: ${list.length} ${t("directory.of")} ${state.items.length}`;

    document.getElementById("productGrid").innerHTML = list.map((it) => {
      const isNew = NEW_2026_12_SKUS.has(it.sku);
      const stClass = it.status === "LIVE" ? "live" : (it.status === "READY" ? "ready" : "");
      const price = state.lang === "hu" ? it.priceHuf : it.priceIntl;
      return `
        <article class="product-card">
          <div class="prod-top">
            <span class="sku-tag">${esc(it.sku)} · ${esc(it.portal)}</span>
            <span class="tag-row">
              ${isNew ? `<span class="tag new">${esc(t("directory.newBadge"))}</span>` : ""}
              <span class="tag ${stClass}">${esc(it.status)}</span>
            </span>
          </div>
          <h3>${esc(it.name)}</h3>
          <p class="prod-meta">${esc(it.platform)}${it.notes ? " — " + esc(it.notes) : ""}</p>
          <div class="tag-row">
            ${it.languages.map((l) => `<span class="tag">${esc(l)}</span>`).join("")}
            <span class="tag">${esc(it.category)}</span>
          </div>
          <div class="prod-price-row">
            <span>${esc(price || "—")}</span>
            <div class="prod-actions">
              ${it.liveUrl ? `<a class="mini-btn primary" href="${esc(it.liveUrl)}" target="_blank" rel="noopener">${esc(t("directory.openLive"))} ${LOGOS.external}</a>` : ""}
              ${it.githubUrl ? `<a class="mini-btn" href="${esc(it.githubUrl)}" target="_blank" rel="noopener">${LOGOS.github}</a>` : ""}
              <button class="mini-btn" data-detail-sku="${esc(it.sku)}" type="button">${esc(t("directory.details"))}</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    document.querySelectorAll("#productGrid [data-detail-sku]").forEach((b) => {
      b.addEventListener("click", () => openDetail(b.dataset.detailSku));
    });
  }

  function openDetail(sku) {
    const it = state.items.find((x) => x.sku === sku);
    if (!it) return;
    const m = t("modal");
    document.getElementById("modalBody").innerHTML = `
      <span class="sku-tag">${esc(it.sku)} · ${esc(it.status)}</span>
      <h2 style="font-family:var(--font-serif); font-size:34px; font-weight:400; line-height:1.1; margin:8px 0 0;">${esc(it.name)}</h2>
      <dl class="detail-kv">
        <dt>${esc(m.category)}</dt><dd>${esc(it.category)} — ${esc(it.categoryName)}</dd>
        <dt>${esc(m.languages)}</dt><dd>${esc(it.languages.join(" / "))}</dd>
        <dt>${esc(m.platform)}</dt><dd>${esc(it.platform)}</dd>
        <dt>${esc(m.portal)}</dt><dd>${esc(it.portal)}</dd>
        <dt>${esc(m.model)}</dt><dd>${esc(it.model)}</dd>
        <dt>${esc(m.priceHuf)}</dt><dd>${esc(it.priceHuf)}</dd>
        <dt>${esc(m.priceIntl)}</dt><dd>${esc(it.priceIntl)}</dd>
        <dt>${esc(m.notes)}</dt><dd>${esc(it.notes || "—")}</dd>
      </dl>
      <div class="prod-actions">
        ${it.liveUrl ? `<a class="capsule" href="${esc(it.liveUrl)}" target="_blank" rel="noopener">${esc(t("directory.openLive"))} ${LOGOS.external}</a>` : ""}
        ${it.githubUrl ? `<a class="capsule outline" href="${esc(it.githubUrl)}" target="_blank" rel="noopener">${LOGOS.github} GitHub</a>` : ""}
      </div>
    `;
    document.getElementById("detailModal").classList.add("open");
  }

  function renderEcosystem() {
    const orgs = [
      { logo: "cnproof", name: "CNPROOF Portal", desc: "cnproof.com · China-Proof Materials", url: "https://cnproof.com/" },
      { logo: "rust", name: "Rust Academy", desc: "Trilingual Rust & Agentic AI", url: "https://ngdgabi.github.io/rust-academy/" },
      { logo: "university", name: "NGD Academic Bio & MTMT", desc: "ngd-nagygabordaniel.netlify.app", url: "https://ngd-nagygabordaniel.netlify.app" },
      { logo: "netlify", name: "Scholar Atlas Suite", desc: "scholar-atlas-similis.netlify.app", url: "https://scholar-atlas-similis.netlify.app" },
      { logo: "apple", name: "DuoFiler & macOS Apps", desc: "maccommander.app / Support", url: "https://ngdgabi.github.io/duofiler-support/" },
      { logo: "figma", name: "Figma Design System", desc: "NGD Atlas 2026 UI & Tokens", url: document.getElementById("heroFigmaLink").href },
      { logo: "refero", name: "Refero Design", desc: "Wallpaper Projects × Josephmark", url: "https://refero.design/" },
      { logo: "github", name: "GitHub Organization", desc: "github.com/ngdgabi (80+ own repos)", url: "https://github.com/ngdgabi" },
      { logo: "anthropic", name: "Anthropic Claude", desc: "Agentic Coding & Rattle Proofs", url: "https://www.anthropic.com/" },
      { logo: "openai", name: "OpenAI", desc: "LLM Studios & async-openai", url: "https://platform.openai.com/" },
      { logo: "stripe", name: "Stripe & Számlázz.hu", desc: "Monetization & Invoicing Stack", url: "https://stripe.com/" },
      { logo: "university", name: "ELTE & SZTE Open Access", desc: "University LMS & EISZ Guides", url: "https://ngdgabi.github.io/elte-btk-open-access/" }
    ];
    document.getElementById("ecoGrid").innerHTML = orgs.map((o) => `
      <a class="eco-card" href="${o.url}" target="_blank" rel="noopener">
        <span class="eco-icon">${LOGOS[o.logo]}</span>
        <span><strong style="display:block;font-size:14px;">${esc(o.name)}</strong><span style="font-size:12px;color:var(--ink-muted);">${esc(o.desc)}</span></span>
      </a>
    `).join("");

    const socials = [
      { logo: "github", label: "GitHub", url: "https://github.com/ngdgabi" },
      { logo: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/" },
      { logo: "youtube", label: "YouTube", url: "https://www.youtube.com/" },
      { logo: "x", label: "X / Twitter", url: "https://x.com/" }
    ];
    document.getElementById("closingSocials").innerHTML = socials.map((s) =>
      `<a class="social-chip" href="${s.url}" target="_blank" rel="noopener">${LOGOS[s.logo]} <span>${s.label}</span></a>`
    ).join("");
  }

  async function init() {
    applyTheme();
    try {
      const res = await fetch("./data/catalog.json");
      const data = await res.json();
      state.items = data.items || [];
      document.getElementById("metricTotal").textContent = String(state.items.length);
      document.getElementById("metricLive").textContent = String(state.items.filter((x) => x.liveUrl).length);
      document.getElementById("metricGithub").textContent = String(state.items.filter((x) => x.githubUrl).length);
    } catch (err) {
      console.error("Failed to load catalog.json", err);
    }

    applyI18n();

    document.querySelectorAll(".lang-btn").forEach((b) => {
      b.addEventListener("click", () => {
        state.lang = b.dataset.lang;
        try { localStorage.setItem("ngd_catalog_lang", state.lang); } catch (_) {}
        applyI18n();
      });
    });

    document.getElementById("themeBtn").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
    });

    document.getElementById("searchInput").addEventListener("input", (e) => { state.search = e.target.value; renderProducts(); });
    document.getElementById("statusFilter").addEventListener("change", (e) => { state.status = e.target.value; renderProducts(); });
    document.getElementById("langFilter").addEventListener("change", (e) => { state.langFilter = e.target.value; renderProducts(); });
    document.getElementById("liveOnlyCheck").addEventListener("change", (e) => { state.liveOnly = e.target.checked; renderProducts(); });

    document.getElementById("resetFiltersBtn").addEventListener("click", () => {
      state.selectedCats = [];
      state.selectedSkus = null;
      state.search = "";
      state.status = "ALL";
      state.langFilter = "ALL";
      state.liveOnly = false;
      document.getElementById("searchInput").value = "";
      document.getElementById("statusFilter").value = "ALL";
      document.getElementById("langFilter").value = "ALL";
      document.getElementById("liveOnlyCheck").checked = false;
      renderCatPills();
      renderProducts();
    });

    document.getElementById("modalClose").addEventListener("click", () => document.getElementById("detailModal").classList.remove("open"));
    document.getElementById("detailModal").addEventListener("click", (e) => {
      if (e.target.id === "detailModal") document.getElementById("detailModal").classList.remove("open");
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
