(function () {
  "use strict";

  const CART_KEY = "dd_cart_v1";
  const THEME_VAR_MAP = {
    bgPrimary: "--bg-primary",
    bgSecondary: "--bg-secondary",
    cardBg: "--card-bg",
    goldLight: "--gold-light",
    goldSoft: "--gold-soft",
    goldMain: "--gold-main",
    goldDeep: "--gold-deep",
    navy: "--navy",
    navySecondary: "--navy-secondary",
    textDark: "--text-dark",
    textMuted: "--text-muted"
  };

  const categoryId = document.body.getAttribute("data-category");
  const gridEl = document.getElementById("catMenuGrid");
  const navCountEl = document.getElementById("navCartCount");
  const toastEl = document.getElementById("toastNotification");

  let CONFIG = window.DD_CONFIG || {};
  let ITEMS = (window.DD_MENU_ITEMS || []).filter((i) => i.categoryId === categoryId);
  const selectedSizes = {};

  function resolveAssetPath(p) {
    if (!p) return "";
    if (/^(https?:|data:|\/)/i.test(p)) return p;
    return `../${p.replace(/^\.\//, "")}`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }

  function updateNavCount() {
    if (!navCountEl) return;
    const total = Object.values(loadCart()).reduce((s, e) => s + (Number(e.qty) || 0), 0);
    navCountEl.textContent = String(total);
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  function syncUiThemeFromStorage() {
    try {
      const saved = localStorage.getItem("dd_ui_mode");
      if (saved === "dark" || saved === "light") {
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {
      // Ignore storage errors
    }
  }

  function applyThemeAndLogo(cfg) {
    if (!cfg) return;
    if (cfg.logo) {
      const logoSrc = resolveAssetPath(cfg.logo);
      document.querySelectorAll(".dd-logo-badge").forEach((img) => { img.src = logoSrc; });
    }
    if (cfg.theme && document.documentElement.getAttribute("data-theme") !== "dark") {
      Object.entries(THEME_VAR_MAP).forEach(([k, cssVar]) => {
        if (cfg.theme[k]) document.documentElement.style.setProperty(cssVar, cfg.theme[k]);
      });
    }
  }

  function formatSizeLabel(k) {
    return { M: "Medium (M)", L: "Large (L)", Half: "Half", Full: "Full" }[k] || k;
  }

  function renderGrid() {
    if (!gridEl) return;
    const cart = loadCart();

    gridEl.innerHTML = ITEMS.map((item) => {
      const hasSizes = Boolean(item.sizes && Object.keys(item.sizes).length > 0);
      const sizeKeys = hasSizes ? Object.keys(item.sizes) : [];
      const activeSize = hasSizes ? (selectedSizes[item.id] || sizeKeys[0]) : null;
      const isMrp = Boolean(item.mrpBased || item.priceDisplay === "MRP");
      const price = hasSizes ? item.sizes[activeSize] : item.price;
      const priceDisplay = isMrp ? "MRP" : `₹${price}`;
      const cartKey = activeSize ? `${item.id}:${activeSize}` : item.id;
      const inCartQty = cart[cartKey]?.qty || 0;

      const sizePickerHtml = hasSizes
        ? `<div class="pizza-size-picker">
            ${sizeKeys.map((k) => `
              <button type="button" class="size-option-btn ${activeSize === k ? "is-selected" : ""}" data-pizza-id="${esc(item.id)}" data-size="${esc(k)}">
                <span>${esc(formatSizeLabel(k))}</span>
                <span>₹${item.sizes[k]}</span>
              </button>
            `).join("")}
          </div>`
        : "";

      const actionHtml = inCartQty > 0
        ? `<div class="qty-stepper">
            <button type="button" class="qty-btn" data-qty-delta="-1" data-item-id="${esc(item.id)}" data-size="${activeSize || ""}">-</button>
            <span class="qty-val">${inCartQty}</span>
            <button type="button" class="qty-btn" data-qty-delta="1" data-item-id="${esc(item.id)}" data-size="${activeSize || ""}">+</button>
          </div>`
        : `<button type="button" class="add-to-cart-btn" data-add-item="${esc(item.id)}" data-size="${activeSize || ""}">+ Add</button>`;

      return `
        <article class="menu-card ${hasSizes ? "menu-card--pizza" : ""}">
          <div class="menu-card-media">
            ${item.image
              ? `<img src="${esc(resolveAssetPath(item.image))}" alt="${esc(item.name)} at Desi &amp; Delicious Phagwara" loading="lazy" />`
              : `<div class="dish-art dish-art--placeholder"><span class="dish-placeholder-badge">100% Pure Veg</span><strong>${esc(item.name)}</strong><small>Freshly Prepared &bull; Photo Updating</small></div>`}
            <span class="menu-card-cat-tag">${esc(item.popular ? "★ Popular" : "100% Pure Veg")}</span>
            <span class="menu-card-veg-badge" title="100% Pure Vegetarian"><span class="veg-symbol" aria-hidden="true"></span></span>
          </div>
          <div class="menu-card-body">
            <div class="menu-card-title-row">
              <h3 class="menu-card-title">${esc(item.name)}</h3>
            </div>
            ${item.description ? `<p class="menu-card-desc">${esc(item.description)}</p>` : ""}
            ${sizePickerHtml}
            <div class="menu-card-footer">
              <span class="menu-price-pill">${priceDisplay}</span>
              ${actionHtml}
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  document.addEventListener("click", (e) => {
    const sizeBtn = e.target.closest("[data-pizza-id][data-size]");
    if (sizeBtn) {
      selectedSizes[sizeBtn.getAttribute("data-pizza-id")] = sizeBtn.getAttribute("data-size");
      renderGrid();
      return;
    }

    const addBtn = e.target.closest("[data-add-item]");
    if (addBtn) {
      const id = addBtn.getAttribute("data-add-item");
      const size = addBtn.getAttribute("data-size") || null;
      const cart = loadCart();
      const key = size ? `${id}:${size}` : id;
      cart[key] = { itemId: id, size, qty: (cart[key]?.qty || 0) + 1 };
      saveCart(cart);
      updateNavCount();
      renderGrid();
      const item = ITEMS.find((i) => i.id === id);
      showToast(`Added ${item ? item.name : "item"} to basket`);
      return;
    }

    const qtyBtn = e.target.closest("[data-qty-delta]");
    if (qtyBtn) {
      const id = qtyBtn.getAttribute("data-item-id");
      const size = qtyBtn.getAttribute("data-size") || null;
      const delta = Number(qtyBtn.getAttribute("data-qty-delta"));
      const cart = loadCart();
      const key = size ? `${id}:${size}` : id;
      const next = (cart[key]?.qty || 0) + delta;
      if (next <= 0) delete cart[key];
      else cart[key] = { itemId: id, size, qty: next };
      saveCart(cart);
      updateNavCount();
      renderGrid();
    }
  });

  async function syncLive() {
    if (window.location.protocol === "file:") return;
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.config) {
        CONFIG = data.config;
        syncUiThemeFromStorage();
  applyThemeAndLogo(CONFIG);
      }
      if (Array.isArray(data.items)) {
        ITEMS = data.items.filter((i) => i.categoryId === categoryId);
        renderGrid();
      }
    } catch {
      // Static fallback stays rendered
    }
  }

  syncUiThemeFromStorage();
  applyThemeAndLogo(CONFIG);
  updateNavCount();
  renderGrid();
  syncLive();
})();
