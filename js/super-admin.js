(function () {
  "use strict";

  const TOKEN_KEY = "dd_super_session_token";
  const DEFAULT_THEME = {
    bgPrimary: "#FAF2E1",
    bgSecondary: "#F2E2C4",
    cardBg: "#FFFBF2",
    goldLight: "#F7E1AC",
    goldSoft: "#DFB55B",
    goldMain: "#E09E1B",
    goldDeep: "#B57600",
    navy: "#061A2B",
    navySecondary: "#102F48",
    textDark: "#1A2433",
    textMuted: "#5A5042"
  };

  const THEME_PRESETS = [
    {
      name: "Royal Cream & Gold (Default)",
      colors: Object.assign({}, DEFAULT_THEME)
    },
    {
      name: "Emerald Veg Garden",
      colors: {
        bgPrimary: "#F4F8F4",
        bgSecondary: "#E3EFE4",
        cardBg: "#FFFFFF",
        goldLight: "#D7F3DF",
        goldSoft: "#84C59B",
        goldMain: "#1E8E4E",
        goldDeep: "#146C38",
        navy: "#0D2B22",
        navySecondary: "#174738",
        textDark: "#12261F",
        textMuted: "#4B6359"
      }
    },
    {
      name: "Saffron Heritage",
      colors: {
        bgPrimary: "#FFF6EB",
        bgSecondary: "#FBE5CC",
        cardBg: "#FFFCF8",
        goldLight: "#FCD9B3",
        goldSoft: "#E7A86E",
        goldMain: "#D96B18",
        goldDeep: "#A64908",
        navy: "#2E1508",
        navySecondary: "#4B2511",
        textDark: "#241710",
        textMuted: "#6B5243"
      }
    },
    {
      name: "Midnight Cafe Espresso",
      colors: {
        bgPrimary: "#F5F1EC",
        bgSecondary: "#E7DFD5",
        cardBg: "#FFFDFB",
        goldLight: "#E8D5B7",
        goldSoft: "#C7A67B",
        goldMain: "#B57C34",
        goldDeep: "#85541A",
        navy: "#1F1A17",
        navySecondary: "#382F29",
        textDark: "#1C1917",
        textMuted: "#5C534B"
      }
    }
  ];

  const COLOR_INPUT_PAIRS = [
    ["bgPrimary", "thBgPrimary", "thBgPrimaryHex"],
    ["bgSecondary", "thBgSecondary", "thBgSecondaryHex"],
    ["cardBg", "thCardBg", "thCardBgHex"],
    ["goldMain", "thGoldMain", "thGoldMainHex"],
    ["goldDeep", "thGoldDeep", "thGoldDeepHex"],
    ["navy", "thNavy", "thNavyHex"],
    ["navySecondary", "thNavySecondary", "thNavySecondaryHex"],
    ["textDark", "thTextDark", "thTextDarkHex"]
  ];

  const supState = {
    token: sessionStorage.getItem(TOKEN_KEY) || "",
    menu: null,
    orders: [],
    images: [],
    storageMode: "",
    activeTab: "overview"
  };

  const els = {
    loginScreen: document.getElementById("loginScreen"),
    superDashboard: document.getElementById("superDashboard"),
    superLoginForm: document.getElementById("superLoginForm"),
    superPasswordInput: document.getElementById("superPasswordInput"),
    togglePwVis: document.getElementById("togglePwVis"),
    loginErrorMsg: document.getElementById("loginErrorMsg"),
    loginSubmitBtn: document.getElementById("loginSubmitBtn"),
    superLoginLogo: document.getElementById("superLoginLogo"),
    superHeaderLogo: document.getElementById("superHeaderLogo"),
    logoutBtn: document.getElementById("logoutBtn"),
    refreshSuperBtn: document.getElementById("refreshSuperBtn"),
    storageBanner: document.getElementById("storageBanner"),
    superStats: document.getElementById("superStats"),
    currentLogoPreview: document.getElementById("currentLogoPreview"),
    cfgLogoSelect: document.getElementById("cfgLogoSelect"),
    saveLogoBtn: document.getElementById("saveLogoBtn"),
    logoUploadInput: document.getElementById("logoUploadInput"),
    uploadLogoBtn: document.getElementById("uploadLogoBtn"),
    superConfigForm: document.getElementById("superConfigForm"),
    themePresetsGrid: document.getElementById("themePresetsGrid"),
    themeForm: document.getElementById("themeForm"),
    resetThemeBtn: document.getElementById("resetThemeBtn"),
    admMenuSearch: document.getElementById("admMenuSearch"),
    admMenuCatFilter: document.getElementById("admMenuCatFilter"),
    admMenuTableBody: document.getElementById("admMenuTableBody"),
    admCatTableBody: document.getElementById("admCatTableBody"),
    openNewDishBtn: document.getElementById("openNewDishBtn"),
    openNewCategoryBtn: document.getElementById("openNewCategoryBtn"),
    imageUploadInput: document.getElementById("imageUploadInput"),
    uploadImageBtn: document.getElementById("uploadImageBtn"),
    admImageLibrary: document.getElementById("admImageLibrary"),
    admImgCountBadge: document.getElementById("admImgCountBadge"),
    admHeroSlidesList: document.getElementById("admHeroSlidesList"),
    addHeroSlideBtn: document.getElementById("addHeroSlideBtn"),
    saveHeroSlidesBtn: document.getElementById("saveHeroSlidesBtn"),
    admSpecialsPicker: document.getElementById("admSpecialsPicker"),
    saveSpecialsBtn: document.getElementById("saveSpecialsBtn"),
    admGalleryList: document.getElementById("admGalleryList"),
    addGalleryItemBtn: document.getElementById("addGalleryItemBtn"),
    saveGalleryBtn: document.getElementById("saveGalleryBtn"),
    superChangePwForm: document.getElementById("superChangePwForm"),
    dishModalBackdrop: document.getElementById("dishModalBackdrop"),
    dishModalTitle: document.getElementById("dishModalTitle"),
    closeDishModalBtn: document.getElementById("closeDishModalBtn"),
    dishForm: document.getElementById("dishForm"),
    dishIdInput: document.getElementById("dishIdInput"),
    dishNameInput: document.getElementById("dishNameInput"),
    dishCategoryInput: document.getElementById("dishCategoryInput"),
    dishPricingType: document.getElementById("dishPricingType"),
    singlePriceRow: document.getElementById("singlePriceRow"),
    pizzaPriceRow: document.getElementById("pizzaPriceRow"),
    dishPriceInput: document.getElementById("dishPriceInput"),
    dishPriceMInput: document.getElementById("dishPriceMInput"),
    dishPriceLInput: document.getElementById("dishPriceLInput"),
    dishDescInput: document.getElementById("dishDescInput"),
    dishImageSelect: document.getElementById("dishImageSelect"),
    dishImagePreview: document.getElementById("dishImagePreview"),
    catModalBackdrop: document.getElementById("catModalBackdrop"),
    catModalTitle: document.getElementById("catModalTitle"),
    closeCatModalBtn: document.getElementById("closeCatModalBtn"),
    catForm: document.getElementById("catForm"),
    catIdInput: document.getElementById("catIdInput"),
    catNameInput: document.getElementById("catNameInput"),
    catDescInput: document.getElementById("catDescInput"),
    catImageSelect: document.getElementById("catImageSelect"),
    admToast: document.getElementById("admToast")
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function toast(msg) {
    els.admToast.textContent = msg;
    els.admToast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.admToast.classList.remove("is-visible"), 2600);
  }

  async function api(url, opts = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    if (supState.token) headers["X-Super-Token"] = supState.token;
    const res = await fetch(url, Object.assign({}, opts, { headers }));
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && url !== "/api/super-admin/login") {
      showLogin();
      throw new Error("Super Admin session expired. Please unlock again.");
    }
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  function showLogin() {
    supState.token = "";
    sessionStorage.removeItem(TOKEN_KEY);
    els.superDashboard.hidden = true;
    els.loginScreen.hidden = false;
  }

  function showDashboard() {
    els.loginScreen.hidden = true;
    els.superDashboard.hidden = false;
  }

  async function checkSession() {
    if (window.location.protocol === "file:") {
      els.loginErrorMsg.textContent = "Please open via http://localhost:5500/super-admin (run start-server.bat) or your live Vercel URL.";
      els.loginErrorMsg.hidden = false;
      return;
    }
    try {
      const res = await api("/api/super-admin/session");
      if (res.authenticated) {
        showDashboard();
        await loadAllSuperData();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }

  async function loadAllSuperData() {
    const overview = await api("/api/super-admin/overview");
    supState.menu = overview.menu;
    supState.orders = overview.orders || [];
    supState.images = overview.images || [];
    supState.storageMode = overview.storageMode || "";
    renderAll();
  }

  function switchTab(tabName) {
    supState.activeTab = tabName;
    document.querySelectorAll(".admin-tab").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".panel-section").forEach((sec) => {
      sec.hidden = sec.id !== `tab-${tabName}`;
    });
  }

  function buildImageOptionsHtml(selectedPath) {
    return supState.images.map((img) => {
      const sel = img.path === selectedPath ? "selected" : "";
      return `<option value="${esc(img.path)}" ${sel}>${esc(img.name)} (${img.width}x${img.height})</option>`;
    }).join("");
  }

  function renderStorageNotice() {
    if (!els.storageBanner) return;
    if (supState.storageMode === "ephemeral-tmp") {
      els.storageBanner.innerHTML =
        `<strong>Notice (Temporary Cloud Storage):</strong> Vercel Blob (<code>BLOB_READ_WRITE_TOKEN</code>) is not connected yet. Edits apply during active warm serverless instances — connect Vercel Blob in Vercel Storage for permanent cloud saves.`;
      els.storageBanner.hidden = false;
    } else if (supState.storageMode === "vercel-blob") {
      els.storageBanner.innerHTML =
        `<strong>Cloud Database Connected:</strong> Vercel Blob storage is active. Logo, theme, menu, and photo changes persist permanently.`;
      els.storageBanner.hidden = false;
    } else {
      els.storageBanner.hidden = true;
    }
  }

  function renderAll() {
    if (!supState.menu) return;
    renderStorageNotice();
    renderOverview();
    renderLogoAndBrand();
    renderThemeEditor();
    renderMenuManager();
    renderImageLibrary();
    renderShowcaseEditors();
  }

  function renderOverview() {
    const m = supState.menu;
    const logo = m.config?.logo || "assets/images/dd-logo.jpg";
    if (els.superHeaderLogo) els.superHeaderLogo.src = logo;
    if (els.superLoginLogo) els.superLoginLogo.src = logo;

    els.superStats.innerHTML = `
      <div class="stat-card"><div class="stat-label">Menu Dishes</div><div class="stat-value">${m.items.length}</div></div>
      <div class="stat-card"><div class="stat-label">Categories</div><div class="stat-value">${m.categories.length}</div></div>
      <div class="stat-card"><div class="stat-label">Gallery Photos</div><div class="stat-value">${(m.gallery || []).length}</div></div>
      <div class="stat-card"><div class="stat-label">Uploaded Library</div><div class="stat-value">${supState.images.length}</div></div>
      <div class="stat-card"><div class="stat-label">Hero Slides</div><div class="stat-value">${(m.heroSlides || []).length}</div></div>
      <div class="stat-card"><div class="stat-label">Orders Recorded</div><div class="stat-value">${supState.orders.length}</div></div>
    `;
  }

  function renderLogoAndBrand() {
    const c = supState.menu.config || {};
    const activeLogo = c.logo || "assets/images/dd-logo.jpg";
    els.currentLogoPreview.src = activeLogo;
    els.cfgLogoSelect.innerHTML = buildImageOptionsHtml(activeLogo);
    if (els.cfgLogoSelect.value !== activeLogo && activeLogo) {
      const opt = document.createElement("option");
      opt.value = activeLogo;
      opt.textContent = `Current Logo (${activeLogo.split("/").pop()})`;
      opt.selected = true;
      els.cfgLogoSelect.prepend(opt);
    }
    document.getElementById("cfgBrandName").value = c.brandName || "";
    document.getElementById("cfgTagline").value = c.tagline || "";
    document.getElementById("cfgHours").value = c.hours || "";
    document.getElementById("cfgThreshold").value = c.freeDeliveryThreshold ?? 150;
    document.getElementById("cfgPhone1").value = c.phones?.[0]?.display || "";
    document.getElementById("cfgPhone2").value = c.phones?.[1]?.display || "";
    document.getElementById("cfgInstagram").value = c.instagram?.handle || "";
    document.getElementById("cfgAddress").value = c.location?.fullAddress || "";
  }

  function setThemeInputs(colors) {
    const merged = Object.assign({}, DEFAULT_THEME, colors || {});
    COLOR_INPUT_PAIRS.forEach(([key, pickerId, hexId]) => {
      const val = merged[key] || DEFAULT_THEME[key];
      const picker = document.getElementById(pickerId);
      const hex = document.getElementById(hexId);
      if (picker) picker.value = val;
      if (hex) hex.value = val;
    });
  }

  function renderThemeEditor() {
    els.themePresetsGrid.innerHTML = THEME_PRESETS.map((p, idx) => `
      <button type="button" class="theme-preset-btn" data-theme-preset="${idx}">
        <strong style="font-size:0.86rem; color:var(--navy);">${esc(p.name)}</strong>
        <div class="theme-swatches">
          <span class="theme-swatch-dot" style="background:${p.colors.bgPrimary};"></span>
          <span class="theme-swatch-dot" style="background:${p.colors.bgSecondary};"></span>
          <span class="theme-swatch-dot" style="background:${p.colors.goldMain};"></span>
          <span class="theme-swatch-dot" style="background:${p.colors.navy};"></span>
        </div>
      </button>
    `).join("");

    setThemeInputs(supState.menu.config?.theme || DEFAULT_THEME);
  }

  function renderMenuManager() {
    const cats = supState.menu.categories;
    const catMap = new Map(cats.map((c) => [c.id, c.name]));

    const currentFilter = els.admMenuCatFilter.value || "all";
    els.admMenuCatFilter.innerHTML = `<option value="all">All Categories (${supState.menu.items.length})</option>` +
      cats.map((c) => `<option value="${esc(c.id)}" ${c.id === currentFilter ? "selected" : ""}>${esc(c.name)}</option>`).join("");

    const q = (els.admMenuSearch.value || "").trim().toLowerCase();
    const filterCat = els.admMenuCatFilter.value || "all";

    const filtered = supState.menu.items.filter((it) => {
      if (filterCat !== "all" && it.categoryId !== filterCat) return false;
      if (!q) return true;
      return it.name.toLowerCase().includes(q) || (it.description || "").toLowerCase().includes(q);
    });

    els.admMenuTableBody.innerHTML = filtered.map((it) => {
      const priceDisplay = it.sizes ? `M: ₹${it.sizes.M} / L: ₹${it.sizes.L}` : `₹${it.price}`;
      return `
        <tr>
          <td><img src="${esc(it.image)}" alt="" class="thumb-sm" /></td>
          <td>
            <strong>${esc(it.name)}</strong>
            ${it.description ? `<div style="font-size:0.74rem;color:var(--text-muted);">${esc(it.description)}</div>` : ""}
          </td>
          <td>${esc(catMap.get(it.categoryId) || it.categoryId)}</td>
          <td><strong>${esc(priceDisplay)}</strong></td>
          <td>
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="adm-btn adm-btn-outline adm-btn-sm" data-edit-dish="${esc(it.id)}">Edit</button>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-del-dish="${esc(it.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    els.admCatTableBody.innerHTML = cats.map((c) => {
      const count = supState.menu.items.filter((i) => i.categoryId === c.id).length;
      return `
        <tr>
          <td><img src="${esc(c.image)}" alt="" class="thumb-sm" /></td>
          <td><strong>${esc(c.name)}</strong><div style="font-size:0.72rem;color:var(--text-muted);">${esc(c.id)}</div></td>
          <td>${esc(c.shortDesc)}</td>
          <td>${count}</td>
          <td>
            <div style="display:flex;gap:0.4rem;">
              <button type="button" class="adm-btn adm-btn-outline adm-btn-sm" data-edit-cat="${esc(c.id)}">Edit</button>
              <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-del-cat="${esc(c.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  }

  function renderImageLibrary() {
    els.admImgCountBadge.textContent = `${supState.images.length} photos available`;
    els.admImageLibrary.innerHTML = supState.images.map((img) => `
      <div class="img-tile">
        <img src="${esc(img.path)}" alt="${esc(img.name)}" loading="lazy" />
        <div class="img-tile-body">
          <div class="img-tile-name" title="${esc(img.name)}">${esc(img.name)}</div>
          <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:0.45rem;">${img.sizeKB} KB &bull; ${img.width}x${img.height}</div>
          <button type="button" class="adm-btn adm-btn-outline adm-btn-sm" style="width:100%;" data-copy-path="${esc(img.path)}">Copy Path</button>
        </div>
      </div>
    `).join("");
  }

  function renderShowcaseEditors() {
    const slides = supState.menu.heroSlides || [];
    els.admHeroSlidesList.innerHTML = slides.map((s, idx) => `
      <div class="form-grid-2" style="padding:0.85rem; background:var(--bg-primary); border:1px solid var(--gold-soft); border-radius:0.85rem;" data-hero-row="${idx}">
        <div class="field-group">
          <label class="field-label">Slide Title</label>
          <input type="text" class="adm-input hero-f-title" value="${esc(s.title)}" />
        </div>
        <div class="field-group">
          <label class="field-label">Badge Text</label>
          <input type="text" class="adm-input hero-f-badge" value="${esc(s.badge)}" />
        </div>
        <div class="field-group">
          <label class="field-label">Price Label</label>
          <input type="text" class="adm-input hero-f-price" value="${esc(s.priceLabel)}" />
        </div>
        <div class="field-group">
          <label class="field-label">Linked Dish</label>
          <select class="adm-select hero-f-item">
            <option value="">None (Explore All)</option>
            ${supState.menu.items.map((it) => `<option value="${esc(it.id)}" ${it.id === s.itemId ? "selected" : ""}>${esc(it.name)}</option>`).join("")}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label">Slide Photo</label>
          <select class="adm-select hero-f-src">${buildImageOptionsHtml(s.src)}</select>
        </div>
        <div style="display:flex;align-items:flex-end;">
          <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-remove-hero="${idx}">Remove Slide</button>
        </div>
      </div>
    `).join("");

    const specSet = new Set(supState.menu.specialDishIds || []);
    els.admSpecialsPicker.innerHTML = supState.menu.items.map((it) => `
      <label class="special-pick-chip">
        <input type="checkbox" value="${esc(it.id)}" ${specSet.has(it.id) ? "checked" : ""} />
        <span>${esc(it.name)}</span>
      </label>
    `).join("");

    const gal = supState.menu.gallery || [];
    els.admGalleryList.innerHTML = gal.map((g, idx) => `
      <div class="form-grid-2" style="padding:0.85rem; background:var(--bg-primary); border:1px solid var(--gold-soft); border-radius:0.85rem;" data-gal-row="${idx}">
        <div class="field-group">
          <label class="field-label">Photo Title</label>
          <input type="text" class="adm-input gal-f-title" value="${esc(g.title)}" />
        </div>
        <div class="field-group">
          <label class="field-label">Category Tag</label>
          <input type="text" class="adm-input gal-f-cat" value="${esc(g.category)}" />
        </div>
        <div class="field-group">
          <label class="field-label">Image File</label>
          <select class="adm-select gal-f-src">${buildImageOptionsHtml(g.src)}</select>
        </div>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:0.5rem;">
          <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.82rem;font-weight:600;">
            <input type="checkbox" class="gal-f-tall" ${g.tall ? "checked" : ""} /> Tall Pinterest Pin
          </label>
          <button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-remove-gal="${idx}">Remove</button>
        </div>
      </div>
    `).join("");
  }

  function openDishModal(dishId) {
    const isEdit = Boolean(dishId);
    const dish = isEdit ? supState.menu.items.find((i) => i.id === dishId) : null;
    els.dishModalTitle.textContent = isEdit ? `Edit: ${dish.name}` : "Add New Dish";
    els.dishCategoryInput.innerHTML = supState.menu.categories.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
    els.dishImageSelect.innerHTML = buildImageOptionsHtml(dish ? dish.image : (supState.images[0]?.path || ""));

    if (dish) {
      els.dishIdInput.value = dish.id;
      els.dishNameInput.value = dish.name;
      els.dishCategoryInput.value = dish.categoryId;
      els.dishDescInput.value = dish.description || "";
      const isPizza = Boolean(dish.sizes);
      els.dishPricingType.value = isPizza ? "pizza" : "single";
      els.singlePriceRow.hidden = isPizza;
      els.pizzaPriceRow.hidden = !isPizza;
      els.dishPriceInput.value = isPizza ? "" : dish.price;
      els.dishPriceMInput.value = isPizza ? dish.sizes.M : "";
      els.dishPriceLInput.value = isPizza ? dish.sizes.L : "";
      els.dishImagePreview.src = dish.image;
    } else {
      els.dishIdInput.value = "";
      els.dishNameInput.value = "";
      els.dishDescInput.value = "";
      els.dishPricingType.value = "single";
      els.singlePriceRow.hidden = false;
      els.pizzaPriceRow.hidden = true;
      els.dishPriceInput.value = "";
      els.dishPriceMInput.value = "";
      els.dishPriceLInput.value = "";
      els.dishImagePreview.src = els.dishImageSelect.value;
    }
    els.dishModalBackdrop.hidden = false;
  }

  function openCatModal(catId) {
    const isEdit = Boolean(catId);
    const cat = isEdit ? supState.menu.categories.find((c) => c.id === catId) : null;
    els.catModalTitle.textContent = isEdit ? `Edit Category: ${cat.name}` : "Add Category";
    els.catImageSelect.innerHTML = buildImageOptionsHtml(cat ? cat.image : (supState.images[0]?.path || ""));
    els.catIdInput.value = cat ? cat.id : "";
    els.catNameInput.value = cat ? cat.name : "";
    els.catDescInput.value = cat ? cat.shortDesc : "";
    els.catModalBackdrop.hidden = false;
  }

  function uploadFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read selected file."));
      reader.readAsDataURL(file);
    });
  }

  function bindEvents() {
    els.togglePwVis.addEventListener("click", () => {
      const hidden = els.superPasswordInput.type === "password";
      els.superPasswordInput.type = hidden ? "text" : "password";
      els.togglePwVis.textContent = hidden ? "Hide" : "Show";
    });

    els.superLoginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      els.loginErrorMsg.hidden = true;
      els.loginSubmitBtn.disabled = true;
      els.loginSubmitBtn.textContent = "Verifying...";
      try {
        const res = await api("/api/super-admin/login", {
          method: "POST",
          body: JSON.stringify({ password: els.superPasswordInput.value })
        });
        supState.token = res.token;
        sessionStorage.setItem(TOKEN_KEY, res.token);
        els.superPasswordInput.value = "";
        showDashboard();
        await loadAllSuperData();
        toast("Super Admin unlocked");
      } catch (err) {
        els.loginErrorMsg.textContent = err.message || "Invalid Super Admin password.";
        els.loginErrorMsg.hidden = false;
      } finally {
        els.loginSubmitBtn.disabled = false;
        els.loginSubmitBtn.textContent = "Unlock Super Admin";
      }
    });

    els.logoutBtn.addEventListener("click", async () => {
      await api("/api/super-admin/logout", { method: "POST" }).catch(() => {});
      showLogin();
    });

    els.refreshSuperBtn.addEventListener("click", async () => {
      await loadAllSuperData();
      toast("Super Admin data refreshed");
    });

    document.addEventListener("click", async (e) => {
      const tabBtn = e.target.closest(".admin-tab[data-tab]");
      if (tabBtn) { switchTab(tabBtn.getAttribute("data-tab")); return; }

      const gotoBtn = e.target.closest("[data-goto-tab]");
      if (gotoBtn) { switchTab(gotoBtn.getAttribute("data-goto-tab")); return; }

      const presetBtn = e.target.closest("[data-theme-preset]");
      if (presetBtn) {
        const idx = Number(presetBtn.getAttribute("data-theme-preset"));
        const preset = THEME_PRESETS[idx];
        if (preset) {
          setThemeInputs(preset.colors);
          toast(`Loaded preset "${preset.name}" — click Save Theme Live to apply`);
        }
        return;
      }

      const editDish = e.target.closest("[data-edit-dish]");
      if (editDish) { openDishModal(editDish.getAttribute("data-edit-dish")); return; }

      const delDish = e.target.closest("[data-del-dish]");
      if (delDish) {
        const id = delDish.getAttribute("data-del-dish");
        if (!window.confirm("Delete this dish from the menu?")) return;
        await api(`/api/super-admin/menu/item?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        await loadAllSuperData();
        toast("Dish deleted");
        return;
      }

      const editCat = e.target.closest("[data-edit-cat]");
      if (editCat) { openCatModal(editCat.getAttribute("data-edit-cat")); return; }

      const delCat = e.target.closest("[data-del-cat]");
      if (delCat) {
        const cid = delCat.getAttribute("data-del-cat");
        if (!window.confirm("Delete this empty category?")) return;
        try {
          await api(`/api/super-admin/menu/category?id=${encodeURIComponent(cid)}`, { method: "DELETE" });
          await loadAllSuperData();
          toast("Category deleted");
        } catch (err) { toast(err.message); }
        return;
      }

      const copyBtn = e.target.closest("[data-copy-path]");
      if (copyBtn) {
        const p = copyBtn.getAttribute("data-copy-path");
        navigator.clipboard?.writeText(p);
        toast(`Copied: ${p}`);
        return;
      }

      const remHero = e.target.closest("[data-remove-hero]");
      if (remHero) {
        supState.menu.heroSlides.splice(Number(remHero.getAttribute("data-remove-hero")), 1);
        renderShowcaseEditors();
        return;
      }

      const remGal = e.target.closest("[data-remove-gal]");
      if (remGal) {
        supState.menu.gallery.splice(Number(remGal.getAttribute("data-remove-gal")), 1);
        renderShowcaseEditors();
      }
    });

    // Logo select & upload
    els.cfgLogoSelect.addEventListener("change", () => {
      els.currentLogoPreview.src = els.cfgLogoSelect.value;
    });

    els.saveLogoBtn.addEventListener("click", async () => {
      await api("/api/super-admin/config", {
        method: "PUT",
        body: JSON.stringify({ logo: els.cfgLogoSelect.value })
      });
      await loadAllSuperData();
      toast("Website logo updated live!");
    });

    els.uploadLogoBtn.addEventListener("click", async () => {
      const file = els.logoUploadInput.files?.[0];
      if (!file) { toast("Select a logo image file first"); return; }
      if (file.size > 4 * 1024 * 1024) { toast("Logo must be under 4 MB"); return; }
      try {
        els.uploadLogoBtn.disabled = true;
        els.uploadLogoBtn.textContent = "Uploading...";
        const dataUrl = await uploadFileAsDataUrl(file);
        const upRes = await api("/api/super-admin/upload-image", {
          method: "POST",
          body: JSON.stringify({ filename: file.name, dataUrl })
        });
        await api("/api/super-admin/config", {
          method: "PUT",
          body: JSON.stringify({ logo: upRes.path })
        });
        els.logoUploadInput.value = "";
        await loadAllSuperData();
        toast("New logo uploaded & applied live!");
      } catch (err) {
        toast(err.message);
      } finally {
        els.uploadLogoBtn.disabled = false;
        els.uploadLogoBtn.textContent = "Upload & Set New Logo";
      }
    });

    // Sync color pickers & hex inputs
    COLOR_INPUT_PAIRS.forEach(([, pickerId, hexId]) => {
      const picker = document.getElementById(pickerId);
      const hex = document.getElementById(hexId);
      if (picker && hex) {
        picker.addEventListener("input", () => { hex.value = picker.value.toUpperCase(); });
        hex.addEventListener("input", () => {
          if (/^#[0-9A-Fa-f]{6}$/.test(hex.value.trim())) {
            picker.value = hex.value.trim();
          }
        });
      }
    });

    els.resetThemeBtn.addEventListener("click", async () => {
      setThemeInputs(DEFAULT_THEME);
      await api("/api/super-admin/theme", { method: "PUT", body: JSON.stringify(DEFAULT_THEME) });
      await loadAllSuperData();
      toast("Default Royal Cream & Gold theme restored!");
    });

    els.themeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const themePayload = Object.assign({}, supState.menu.config?.theme || DEFAULT_THEME);
        COLOR_INPUT_PAIRS.forEach(([key, , hexId]) => {
          themePayload[key] = document.getElementById(hexId).value.trim();
        });
        await api("/api/super-admin/theme", { method: "PUT", body: JSON.stringify(themePayload) });
        await loadAllSuperData();
        toast("Live website theme updated!");
      } catch (err) { toast(err.message); }
    });

    els.admMenuSearch.addEventListener("input", renderMenuManager);
    els.admMenuCatFilter.addEventListener("change", renderMenuManager);
    els.openNewDishBtn.addEventListener("click", () => openDishModal(null));
    els.openNewCategoryBtn.addEventListener("click", () => openCatModal(null));
    els.closeDishModalBtn.addEventListener("click", () => { els.dishModalBackdrop.hidden = true; });
    els.closeCatModalBtn.addEventListener("click", () => { els.catModalBackdrop.hidden = true; });

    els.dishPricingType.addEventListener("change", () => {
      const isPizza = els.dishPricingType.value === "pizza";
      els.singlePriceRow.hidden = isPizza;
      els.pizzaPriceRow.hidden = !isPizza;
    });

    els.dishImageSelect.addEventListener("change", () => {
      els.dishImagePreview.src = els.dishImageSelect.value;
    });

    els.dishForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const isPizza = els.dishPricingType.value === "pizza";
      const payload = {
        id: els.dishIdInput.value || undefined,
        name: els.dishNameInput.value.trim(),
        categoryId: els.dishCategoryInput.value,
        description: els.dishDescInput.value.trim(),
        image: els.dishImageSelect.value
      };
      if (isPizza) {
        payload.sizes = { M: Number(els.dishPriceMInput.value), L: Number(els.dishPriceLInput.value) };
      } else {
        payload.price = Number(els.dishPriceInput.value);
      }
      try {
        await api("/api/super-admin/menu/item", { method: "POST", body: JSON.stringify(payload) });
        els.dishModalBackdrop.hidden = true;
        await loadAllSuperData();
        toast("Dish saved & published live!");
      } catch (err) { toast(err.message); }
    });

    els.catForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/super-admin/menu/category", {
          method: "POST",
          body: JSON.stringify({
            id: els.catIdInput.value || undefined,
            name: els.catNameInput.value.trim(),
            shortDesc: els.catDescInput.value.trim(),
            image: els.catImageSelect.value
          })
        });
        els.catModalBackdrop.hidden = true;
        await loadAllSuperData();
        toast("Category saved!");
      } catch (err) { toast(err.message); }
    });

    els.uploadImageBtn.addEventListener("click", async () => {
      const file = els.imageUploadInput.files?.[0];
      if (!file) { toast("Please select an image file first"); return; }
      if (file.size > 4 * 1024 * 1024) { toast("Image must be under 4 MB"); return; }
      try {
        els.uploadImageBtn.disabled = true;
        els.uploadImageBtn.textContent = "Uploading...";
        const dataUrl = await uploadFileAsDataUrl(file);
        const res = await api("/api/super-admin/upload-image", {
          method: "POST",
          body: JSON.stringify({ filename: file.name, dataUrl })
        });
        els.imageUploadInput.value = "";
        await loadAllSuperData();
        toast(`Uploaded ${res.name}!`);
      } catch (err) {
        toast(err.message);
      } finally {
        els.uploadImageBtn.disabled = false;
        els.uploadImageBtn.textContent = "Upload Photo";
      }
    });

    els.addHeroSlideBtn.addEventListener("click", () => {
      supState.menu.heroSlides.push({
        title: "New Featured Dish",
        badge: "100% Pure Veg",
        priceLabel: "₹100",
        src: supState.images[0]?.path || "assets/images/hero-feast.jpg",
        itemId: null,
        targetCategory: "all"
      });
      renderShowcaseEditors();
    });

    els.saveHeroSlidesBtn.addEventListener("click", async () => {
      const rows = Array.from(els.admHeroSlidesList.querySelectorAll("[data-hero-row]"));
      const heroSlides = rows.map((row) => ({
        title: row.querySelector(".hero-f-title").value.trim(),
        badge: row.querySelector(".hero-f-badge").value.trim(),
        priceLabel: row.querySelector(".hero-f-price").value.trim(),
        src: row.querySelector(".hero-f-src").value,
        itemId: row.querySelector(".hero-f-item").value || null,
        targetCategory: "all"
      }));
      await api("/api/super-admin/hero", { method: "PUT", body: JSON.stringify({ heroSlides }) });
      await loadAllSuperData();
      toast("Hero carousel updated live!");
    });

    els.saveSpecialsBtn.addEventListener("click", async () => {
      const checked = Array.from(els.admSpecialsPicker.querySelectorAll("input:checked")).map((i) => i.value);
      await api("/api/super-admin/specials", { method: "PUT", body: JSON.stringify({ specialDishIds: checked }) });
      await loadAllSuperData();
      toast("Special dishes updated!");
    });

    els.addGalleryItemBtn.addEventListener("click", () => {
      supState.menu.gallery.push({
        title: "Delicious Veg Dish",
        category: "Cafe",
        src: supState.images[0]?.path || "assets/images/hero-feast.jpg",
        tall: false
      });
      renderShowcaseEditors();
    });

    els.saveGalleryBtn.addEventListener("click", async () => {
      const rows = Array.from(els.admGalleryList.querySelectorAll("[data-gal-row]"));
      const gallery = rows.map((row) => ({
        title: row.querySelector(".gal-f-title").value.trim(),
        category: row.querySelector(".gal-f-cat").value.trim(),
        src: row.querySelector(".gal-f-src").value,
        tall: row.querySelector(".gal-f-tall").checked
      }));
      await api("/api/super-admin/gallery", { method: "PUT", body: JSON.stringify({ gallery }) });
      await loadAllSuperData();
      toast("Food Gallery updated!");
    });

    els.superConfigForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await api("/api/super-admin/config", {
        method: "PUT",
        body: JSON.stringify({
          brandName: document.getElementById("cfgBrandName").value.trim(),
          tagline: document.getElementById("cfgTagline").value.trim(),
          hours: document.getElementById("cfgHours").value.trim(),
          freeDeliveryThreshold: Number(document.getElementById("cfgThreshold").value),
          phone1: document.getElementById("cfgPhone1").value.trim(),
          phone2: document.getElementById("cfgPhone2").value.trim(),
          instagramHandle: document.getElementById("cfgInstagram").value.trim(),
          address: document.getElementById("cfgAddress").value.trim()
        })
      });
      await loadAllSuperData();
      toast("Brand & delivery settings saved!");
    });

    els.superChangePwForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentPassword = document.getElementById("spwCurrent").value;
      const newPassword = document.getElementById("spwNew").value;
      const confirmPassword = document.getElementById("spwConfirm").value;
      if (newPassword !== confirmPassword) {
        toast("New password and confirmation do not match");
        return;
      }
      try {
        await api("/api/super-admin/change-password", {
          method: "POST",
          body: JSON.stringify({ currentPassword, newPassword })
        });
        els.superChangePwForm.reset();
        toast("Super Admin password updated!");
      } catch (err) { toast(err.message); }
    });
  }

  bindEvents();
  checkSession();
})();
