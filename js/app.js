(function () {
  "use strict";

  let CONFIG = window.DD_CONFIG;
  let HERO_SLIDES = window.DD_HERO_SLIDES || [];
  let CATEGORIES = window.DD_CATEGORIES;
  let MENU_ITEMS = window.DD_MENU_ITEMS;
  let CRAVINGS = window.DD_CRAVINGS;
  let SPECIAL_IDS = window.DD_SPECIAL_DISH_IDS;
  let GALLERY = window.DD_GALLERY;

  let CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));
  let ITEM_MAP = new Map(MENU_ITEMS.map((item) => [item.id, item]));
  const STORAGE_KEY = "dd_cart_v1";
  const CUSTOMER_STORAGE_KEY = "dd_customer_v1";
  const UI_MODE_KEY = "dd_ui_mode";
  const REVIEWS_KEY = "dd_reviews_v1";
  const RECENT_ORDERS_KEY = "dd_recent_orders_v1";
  const OUTLET_MODE_KEY = "dd_outlet_mode_v1";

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

  const state = {
    activeCategory: CATEGORIES[0]?.id || "all",
    searchQuery: "",
    pizzaSizes: {},
    cart: loadCart(),
    lightboxIndex: 0,
    heroSlideIdx: 0
  };

  function getDefaultSize(item) {
    if (!item || !item.sizes || typeof item.sizes !== "object") return null;
    const keys = Object.keys(item.sizes);
    return keys.length > 0 ? keys[0] : null;
  }

  function getSelectedSize(item) {
    if (!item || !item.sizes) return null;
    const saved = state.pizzaSizes[item.id];
    if (saved && Object.prototype.hasOwnProperty.call(item.sizes, saved)) return saved;
    return getDefaultSize(item);
  }

  function formatSizeLabel(sizeKey) {
    const labels = { M: "Medium (M)", L: "Large (L)", Half: "Half", Full: "Full" };
    return labels[sizeKey] || sizeKey;
  }

  function formatAllSizesPrice(sizes) {
    return Object.entries(sizes)
      .map(([k, v]) => `₹${v} (${k})`)
      .join(" / ");
  }

  MENU_ITEMS.forEach((item) => {
    const def = getDefaultSize(item);
    if (def) state.pizzaSizes[item.id] = def;
  });

  const els = {
    header: document.getElementById("siteHeader"),
    navLinks: document.querySelectorAll(".nav-link"),
    navCartBtn: document.getElementById("navCartBtn"),
    navCartCount: document.getElementById("navCartCount"),
    mobileMenuOpen: document.getElementById("mobileMenuOpen"),
    mobileMenuClose: document.getElementById("mobileMenuClose"),
    mobileBackdrop: document.getElementById("mobileBackdrop"),
    mobileDrawer: document.getElementById("mobileDrawer"),
    heroCarousel: document.getElementById("heroCarousel"),
    heroSlides: document.getElementById("heroSlides"),
    heroSlideOverlay: document.getElementById("heroSlideOverlay"),
    heroSlideDots: document.getElementById("heroSlideDots"),
    heroPrevBtn: document.getElementById("heroPrevBtn"),
    heroNextBtn: document.getElementById("heroNextBtn"),
    cravingGrid: document.getElementById("cravingGrid"),
    menuSearchInput: document.getElementById("menuSearchInput"),
    menuSearchClear: document.getElementById("menuSearchClear"),
    menuTabs: document.getElementById("menuTabs"),
    menuActiveHeading: document.getElementById("menuActiveHeading"),
    menuCountPill: document.getElementById("menuCountPill"),
    menuGrid: document.getElementById("menuGrid"),
    menuEmpty: document.getElementById("menuEmpty"),
    resetMenuBtn: document.getElementById("resetMenuBtn"),
    specialsGrid: document.getElementById("specialsGrid"),
    galleryMasonry: document.getElementById("galleryMasonry"),
    igGrid: document.getElementById("igGrid"),
    footerCategoryLinks: document.getElementById("footerCategoryLinks"),
    inlineCartList: document.getElementById("inlineCartList"),
    inlineCartSubtotal: document.getElementById("inlineCartSubtotal"),
    inlineDeliveryFee: document.getElementById("inlineDeliveryFee"),
    inlineCartTotal: document.getElementById("inlineCartTotal"),
    inlineDeliveryText: document.getElementById("inlineDeliveryText"),
    inlineDeliveryBar: document.getElementById("inlineDeliveryBar"),
    clearCartInlineBtn: document.getElementById("clearCartInlineBtn"),
    inlineWhatsappCheckout: document.getElementById("inlineWhatsappCheckout"),
    sectionWhatsappOrderBtn: document.getElementById("sectionWhatsappOrderBtn"),
    cartBackdrop: document.getElementById("cartBackdrop"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartCloseBtn: document.getElementById("cartCloseBtn"),
    drawerCartList: document.getElementById("drawerCartList"),
    drawerCartSubtotal: document.getElementById("drawerCartSubtotal"),
    drawerDeliveryFee: document.getElementById("drawerDeliveryFee"),
    drawerCartTotal: document.getElementById("drawerCartTotal"),
    drawerDeliveryText: document.getElementById("drawerDeliveryText"),
    drawerDeliveryBar: document.getElementById("drawerDeliveryBar"),
    drawerWhatsappCheckout: document.getElementById("drawerWhatsappCheckout"),
    waConfirmModal: document.getElementById("waConfirmModal"),
    waConfirmBody: document.getElementById("waConfirmBody"),
    waConfirmCloseBtn: document.getElementById("waConfirmCloseBtn"),
    waConfirmLaunchBtn: document.getElementById("waConfirmLaunchBtn"),
    waConfirmCopyBtn: document.getElementById("waConfirmCopyBtn"),
    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightboxImg"),
    lightboxCaption: document.getElementById("lightboxCaption"),
    lightboxClose: document.getElementById("lightboxClose"),
    lightboxPrev: document.getElementById("lightboxPrev"),
    lightboxNext: document.getElementById("lightboxNext"),
    backToTopBtn: document.getElementById("backToTopBtn"),
    floatingWhatsappBtn: document.getElementById("floatingWhatsappBtn"),
    toast: document.getElementById("toastNotification"),
    backendOrderForm: document.getElementById("backendOrderForm"),
    orderCustomerName: document.getElementById("orderCustomerName"),
    orderCustomerPhone: document.getElementById("orderCustomerPhone"),
    orderDeliveryAddress: document.getElementById("orderDeliveryAddress"),
    orderNotes: document.getElementById("orderNotes"),
    submitBackendOrderBtn: document.getElementById("submitBackendOrderBtn"),
    orderReceiptBox: document.getElementById("orderReceiptBox"),
    drawerOrderForm: document.getElementById("drawerOrderForm"),
    drawerCustomerName: document.getElementById("drawerCustomerName"),
    drawerCustomerPhone: document.getElementById("drawerCustomerPhone"),
    drawerDeliveryAddress: document.getElementById("drawerDeliveryAddress"),
    drawerOrderNotes: document.getElementById("drawerOrderNotes"),
    drawerReceiptBox: document.getElementById("drawerReceiptBox"),
    inquiryForm: document.getElementById("inquiryForm"),
    inqName: document.getElementById("inqName"),
    inqPhone: document.getElementById("inqPhone"),
    inqMessage: document.getElementById("inqMessage"),
    submitInquiryBtn: document.getElementById("submitInquiryBtn"),
    inquiryStatus: document.getElementById("inquiryStatus"),
    mobileStickyBar: document.getElementById("mobileStickyBar"),
    mobileBarSummary: document.getElementById("mobileBarSummary"),
    mobileBarDelivery: document.getElementById("mobileBarDelivery"),
    mobileBarBtn: document.getElementById("mobileBarBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    mobileThemeToggleBtn: document.getElementById("mobileThemeToggleBtn"),
    customerReviewsList: document.getElementById("customerReviewsList"),
    reviewForm: document.getElementById("reviewForm"),
    revName: document.getElementById("revName"),
    revRating: document.getElementById("revRating"),
    revDish: document.getElementById("revDish"),
    revComment: document.getElementById("revComment"),
    submitReviewBtn: document.getElementById("submitReviewBtn"),
    reviewStatusMsg: document.getElementById("reviewStatusMsg"),
    heroSearchInput: document.getElementById("heroSearchInput"),
    heroSearchClear: document.getElementById("heroSearchClear"),
    quickSearchDropdown: document.getElementById("quickSearchDropdown"),
    categoryStripGrid: document.getElementById("categoryStripGrid"),
    outletSelectorBtn: document.getElementById("outletSelectorBtn"),
    outletChipTitle: document.getElementById("outletChipTitle"),
    outletChipSub: document.getElementById("outletChipSub"),
    profileTriggerBtn: document.getElementById("profileTriggerBtn"),
    bottomNavCartBadge: document.getElementById("bottomNavCartBadge"),
    bnavSearchBtn: document.getElementById("bnavSearchBtn"),
    bnavOrdersBtn: document.getElementById("bnavOrdersBtn"),
    bnavCartBtn: document.getElementById("bnavCartBtn"),
    mobileBottomNav: document.getElementById("mobileBottomNav"),
    menuSkeleton: document.getElementById("menuSkeleton"),
    productModal: document.getElementById("productModal"),
    productModalClose: document.getElementById("productModalClose"),
    productModalMedia: document.getElementById("productModalMedia"),
    productModalCat: document.getElementById("productModalCat"),
    productModalTitle: document.getElementById("productModalTitle"),
    productModalDesc: document.getElementById("productModalDesc"),
    productModalSizes: document.getElementById("productModalSizes"),
    productModalQtyMinus: document.getElementById("productModalQtyMinus"),
    productModalQtyPlus: document.getElementById("productModalQtyPlus"),
    productModalQtyVal: document.getElementById("productModalQtyVal"),
    productModalAddBtn: document.getElementById("productModalAddBtn"),
    accountModal: document.getElementById("accountModal"),
    accountModalClose: document.getElementById("accountModalClose"),
    accountProfileForm: document.getElementById("accountProfileForm"),
    accName: document.getElementById("accName"),
    accPhone: document.getElementById("accPhone"),
    accAddress: document.getElementById("accAddress"),
    recentOrdersList: document.getElementById("recentOrdersList"),
    legalModal: document.getElementById("legalModal"),
    legalModalTitle: document.getElementById("legalModalTitle"),
    legalModalBody: document.getElementById("legalModalBody"),
    legalModalClose: document.getElementById("legalModalClose")
  };

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore private browsing or storage errors
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCartKey(itemId, size) {
    return size ? `${itemId}:${size}` : itemId;
  }

  function isMrpItem(item) {
    return Boolean(item && (item.mrpBased || item.priceDisplay === "MRP"));
  }

  function getItemPrice(item, size) {
    if (!item.sizes) return item.price;
    const key = size && Object.prototype.hasOwnProperty.call(item.sizes, size) ? size : getDefaultSize(item);
    return key ? item.sizes[key] : item.price;
  }

  function formatItemPriceDisplay(item, size) {
    if (isMrpItem(item)) return "MRP";
    return `₹${getItemPrice(item, size)}`;
  }

  let toastTimer = null;
  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2000);
  }

  /* ========================================================================
     Hero Dynamic Menu Showcase Carousel
     ======================================================================== */
  let heroTimer = null;
  let heroEventsBound = false;

  function renderHeroCarousel() {
    if (!els.heroSlides || HERO_SLIDES.length === 0) return;

    els.heroSlides.innerHTML = HERO_SLIDES.map((s, idx) => `
      <div class="hero-slide ${idx === 0 ? "is-active" : ""}" data-slide-idx="${idx}">
        <img src="${escapeHtml(s.src)}" alt="${escapeHtml(s.title)}" ${idx === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} />
      </div>
    `).join("");

    els.heroSlideDots.innerHTML = HERO_SLIDES.map((s, idx) => `
      <button type="button" class="hero-dot ${idx === 0 ? "is-active" : ""}" data-dot-idx="${idx}" aria-label="Show ${escapeHtml(s.title)}"></button>
    `).join("");

    if (state.heroSlideIdx >= HERO_SLIDES.length) state.heroSlideIdx = 0;
    updateHeroSlideUI(state.heroSlideIdx);
    startHeroAutoPlay();

    if (!heroEventsBound) {
      heroEventsBound = true;
      els.heroPrevBtn.addEventListener("click", () => {
        setHeroSlide(state.heroSlideIdx - 1);
        restartHeroAutoPlay();
      });

      els.heroNextBtn.addEventListener("click", () => {
        setHeroSlide(state.heroSlideIdx + 1);
        restartHeroAutoPlay();
      });

      els.heroSlideDots.addEventListener("click", (e) => {
        const dot = e.target.closest("[data-dot-idx]");
        if (!dot) return;
        setHeroSlide(Number(dot.getAttribute("data-dot-idx")));
        restartHeroAutoPlay();
      });

      if (els.heroCarousel) {
        els.heroCarousel.addEventListener("mouseenter", stopHeroAutoPlay);
        els.heroCarousel.addEventListener("mouseleave", startHeroAutoPlay);
      }
    }
  }

  function setHeroSlide(idx) {
    const total = HERO_SLIDES.length;
    if (total === 0) return;
    state.heroSlideIdx = (idx + total) % total;
    updateHeroSlideUI(state.heroSlideIdx);
  }

  function updateHeroSlideUI(idx) {
    const slide = HERO_SLIDES[idx];
    if (!slide) return;

    els.heroSlides.querySelectorAll(".hero-slide").forEach((el, i) => {
      el.classList.toggle("is-active", i === idx);
    });
    els.heroSlideDots.querySelectorAll(".hero-dot").forEach((el, i) => {
      el.classList.toggle("is-active", i === idx);
    });

    const actionBtn = slide.itemId
      ? `<button type="button" class="hero-slide-cta" data-hero-add="${escapeHtml(slide.itemId)}">+ Quick Add</button>`
      : `<button type="button" class="hero-slide-cta" data-hero-explore="all">View Menu</button>`;

    els.heroSlideOverlay.innerHTML = `
      <div>
        <span class="hero-slide-badge">${escapeHtml(slide.badge)}</span>
        <h2 class="hero-slide-title">${escapeHtml(slide.title)}</h2>
      </div>
      <div class="hero-slide-actions">
        <span class="hero-slide-price">${escapeHtml(slide.priceLabel)}</span>
        ${actionBtn}
      </div>
    `;
  }

  function startHeroAutoPlay() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stopHeroAutoPlay();
    heroTimer = window.setInterval(() => {
      setHeroSlide(state.heroSlideIdx + 1);
    }, 3600);
  }

  function stopHeroAutoPlay() {
    if (heroTimer) {
      window.clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  function restartHeroAutoPlay() {
    stopHeroAutoPlay();
    startHeroAutoPlay();
  }

  /* ========================================================================
     Bespoke Vector Artwork (Fallback for Pasta, Wraps, Veg Poha, Uttapam)
     ======================================================================== */
  function getDishArtMarkup(svgKey, title) {
    const label = escapeHtml(title || "Pure Veg Dish");
    const icons = {
      pasta: `
        <svg viewBox="0 0 220 150" role="img" aria-label="${label}">
          <ellipse cx="110" cy="122" rx="76" ry="15" fill="#102F48" opacity="0.14"/>
          <path d="M40 78 C40 116, 180 116, 180 78 Z" fill="#FFFFFF" stroke="#061A2B" stroke-width="3"/>
          <ellipse cx="110" cy="78" rx="70" ry="20" fill="#FFF7E5" stroke="#061A2B" stroke-width="3"/>
          <ellipse cx="110" cy="79" rx="58" ry="14" fill="#FDE68A"/>
          <g stroke="#D97706" stroke-width="5" stroke-linecap="round" fill="none">
            <path d="M72 78 Q90 66 106 78"/>
            <path d="M98 73 Q115 62 132 76"/>
            <path d="M120 82 Q138 72 150 82"/>
            <path d="M84 85 Q102 74 118 86"/>
          </g>
          <circle cx="94" cy="74" r="5" fill="#DC2626"/>
          <circle cx="128" cy="74" r="5" fill="#DC2626"/>
          <circle cx="112" cy="82" r="4.5" fill="#15803D"/>
          <path d="M108 58 Q103 44 112 36 Q121 44 115 58 Z" fill="#15803D"/>
          <path d="M115 59 Q126 49 133 56 Q126 65 115 62 Z" fill="#16A34A"/>
        </svg>`,
      "pasta-red": `
        <svg viewBox="0 0 220 150" role="img" aria-label="${label}">
          <ellipse cx="110" cy="122" rx="76" ry="15" fill="#102F48" opacity="0.14"/>
          <path d="M40 78 C40 116, 180 116, 180 78 Z" fill="#FFFFFF" stroke="#061A2B" stroke-width="3"/>
          <ellipse cx="110" cy="78" rx="70" ry="20" fill="#FEE2E2" stroke="#061A2B" stroke-width="3"/>
          <ellipse cx="110" cy="79" rx="58" ry="14" fill="#EF4444" opacity="0.88"/>
          <g stroke="#FBBF24" stroke-width="5" stroke-linecap="round" fill="none">
            <path d="M72 78 Q90 66 106 78"/>
            <path d="M98 73 Q115 62 132 76"/>
            <path d="M120 82 Q138 72 150 82"/>
            <path d="M84 85 Q102 74 118 86"/>
          </g>
          <circle cx="110" cy="76" r="4.5" fill="#FFFFFF"/>
          <path d="M108 58 Q103 44 112 36 Q121 44 115 58 Z" fill="#15803D"/>
        </svg>`,
      wraps: `
        <svg viewBox="0 0 220 150" role="img" aria-label="${label}">
          <ellipse cx="110" cy="124" rx="76" ry="13" fill="#102F48" opacity="0.14"/>
          <g transform="rotate(-14 110 78)">
            <rect x="46" y="54" width="128" height="44" rx="22" fill="#FDE68A" stroke="#061A2B" stroke-width="3"/>
            <path d="M62 54 L88 98 M95 54 L121 98 M128 54 L154 98" stroke="#B45309" stroke-width="2.5" opacity="0.55"/>
            <ellipse cx="54" cy="76" rx="14" ry="20" fill="#FFFBEB" stroke="#061A2B" stroke-width="2.5"/>
            <circle cx="52" cy="70" r="6" fill="#15803D"/>
            <circle cx="57" cy="80" r="6" fill="#F97316"/>
            <circle cx="49" cy="82" r="5" fill="#F5B91B"/>
          </g>
        </svg>`,
      poha: `
        <svg viewBox="0 0 220 150" role="img" aria-label="${label}">
          <ellipse cx="110" cy="122" rx="70" ry="14" fill="#102F48" opacity="0.14"/>
          <circle cx="110" cy="80" r="48" fill="#FFFFFF" stroke="#061A2B" stroke-width="3"/>
          <circle cx="110" cy="80" r="36" fill="#FACC15"/>
          <circle cx="96" cy="74" r="4" fill="#15803D"/>
          <circle cx="120" cy="70" r="4.5" fill="#92400E"/>
          <circle cx="114" cy="90" r="4" fill="#15803D"/>
          <circle cx="136" cy="86" r="9" fill="#FEF08A" stroke="#CA8A04" stroke-width="1.5"/>
        </svg>`,
      uttapam: `
        <svg viewBox="0 0 220 150" role="img" aria-label="${label}">
          <ellipse cx="110" cy="124" rx="72" ry="13" fill="#102F48" opacity="0.14"/>
          <circle cx="110" cy="78" r="46" fill="#FFFFFF" stroke="#061A2B" stroke-width="3"/>
          <circle cx="110" cy="78" r="34" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
          <circle cx="98" cy="72" r="4" fill="#EF4444"/>
          <circle cx="120" cy="74" r="4" fill="#15803D"/>
          <circle cx="108" cy="88" r="4" fill="#F59E0B"/>
          <circle cx="122" cy="88" r="3.5" fill="#EF4444"/>
        </svg>`
    };
    const svg = icons[svgKey] || icons.pasta;
    return `<div class="dish-art">${svg}</div>`;
  }

  function renderMediaHTML(itemOrCat, altText) {
    if (!itemOrCat || !itemOrCat.image) {
      const label = altText || itemOrCat?.name || "Desi & Delicious";
      return `<div class="dish-art dish-art--placeholder"><span class="dish-placeholder-badge">100% Pure Veg</span><strong>${escapeHtml(label)}</strong><small>Freshly Prepared &bull; Photo Updating</small></div>`;
    }
    return `<img src="${escapeHtml(itemOrCat.image)}" alt="${escapeHtml(altText)}" />`;
  }

  /* ========================================================================
     Cravings, Specials, Gallery & Footer
     ======================================================================== */
  function renderCravings() {
    if (!els.cravingGrid) return;
    els.cravingGrid.innerHTML = CRAVINGS.map((c) => `
      <button type="button" class="craving-card" data-target-category="${escapeHtml(c.targetCategory)}">
        <div class="craving-media">
          ${renderMediaHTML(c, c.title)}
        </div>
        <div class="craving-body">
          <h3 class="craving-title">${escapeHtml(c.title)}</h3>
          <p class="craving-sub">${escapeHtml(c.subtitle)}</p>
          <span class="craving-cta">
            ${escapeHtml(c.cta)}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </span>
        </div>
      </button>
    `).join("");

    els.cravingGrid.querySelectorAll(".craving-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        jumpToMenuCategory(btn.getAttribute("data-target-category"));
      });
    });
  }

  function renderCategoryStrip() {
    if (!els.categoryStripGrid) return;
    const allBubble = {
      id: "all",
      name: "All Items",
      image: HERO_SLIDES[0]?.src || "assets/images/dish-thali-special.jpg"
    };
    const list = [allBubble, ...CATEGORIES];
    els.categoryStripGrid.innerHTML = list.map((cat) => {
      const active = state.activeCategory === cat.id;
      return `
        <button type="button" class="cat-bubble-btn ${active ? "is-active" : ""}" role="tab" aria-selected="${active}" data-strip-cat="${escapeHtml(cat.id)}">
          <span class="cat-bubble-img-wrap">
            <img src="${escapeHtml(cat.image || "assets/images/dish-thali-special.jpg")}" alt="${escapeHtml(cat.name)}" loading="lazy" />
          </span>
          <span class="cat-bubble-label">${escapeHtml(cat.name)}</span>
        </button>
      `;
    }).join("");
  }

  function buildDishCardMarkup(item) {
    const cat = CATEGORY_MAP.get(item.categoryId);
    const hasSizes = Boolean(item.sizes && Object.keys(item.sizes).length > 0);
    const selectedSize = getSelectedSize(item);

    const sizePickerHtml = hasSizes
      ? `
        <div class="pizza-size-picker" role="group" aria-label="Select portion for ${escapeHtml(item.name)}">
          ${Object.entries(item.sizes).map(([sizeKey, sizePrice]) => `
            <button type="button" class="size-option-btn ${selectedSize === sizeKey ? "is-selected" : ""}" data-pizza-id="${escapeHtml(item.id)}" data-size="${escapeHtml(sizeKey)}">
              <span>${escapeHtml(formatSizeLabel(sizeKey))}</span>
              <span>₹${sizePrice}</span>
            </button>
          `).join("")}
        </div>
      `
      : "";

    return `
      <article class="menu-card ${hasSizes ? "menu-card--pizza" : ""}" data-card-id="${escapeHtml(item.id)}">
        <div class="menu-card-media menu-card-open" data-open-product="${escapeHtml(item.id)}">
          ${renderMediaHTML(item, item.name)}
          <span class="menu-card-cat-tag">${escapeHtml(item.popular ? "★ Popular" : (cat ? cat.name : ""))}</span>
          <span class="menu-card-veg-badge" title="100% Pure Vegetarian">
            <span class="veg-symbol" aria-hidden="true"></span>
          </span>
        </div>

        <div class="menu-card-body">
          <div class="menu-card-title-row">
            <h4 class="menu-card-title menu-card-open" data-open-product="${escapeHtml(item.id)}">${escapeHtml(item.name)}</h4>
          </div>
          ${item.description ? `<p class="menu-card-desc">${escapeHtml(item.description)}</p>` : ""}
          ${sizePickerHtml}
          <div class="menu-card-footer">
            ${buildMenuCardFooterHtml(item, selectedSize)}
          </div>
        </div>
      </article>
    `;
  }

  function renderSpecials() {
    if (!els.specialsGrid) return;
    els.specialsGrid.innerHTML = SPECIAL_IDS.map((id) => {
      const item = ITEM_MAP.get(id);
      return item ? buildDishCardMarkup(item) : "";
    }).join("");
  }

  function renderGallery() {
    els.galleryMasonry.innerHTML = GALLERY.map((g, idx) => `
      <button type="button" class="gallery-item ${g.tall ? "is-tall" : ""}" data-gallery-idx="${idx}" aria-label="View ${escapeHtml(g.title)}">
        <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.title)} at Desi & Delicious" />
        <span class="gallery-pin-badge">View Dish</span>
        <span class="gallery-overlay">
          <span class="gallery-overlay-cat">${escapeHtml(g.category)}</span>
          <span class="gallery-overlay-title">${escapeHtml(g.title)}</span>
        </span>
      </button>
    `).join("");

    els.galleryMasonry.querySelectorAll(".gallery-item").forEach((item) => {
      item.addEventListener("click", () => {
        openLightbox(Number(item.getAttribute("data-gallery-idx")));
      });
    });

    const igItems = GALLERY.slice(0, 6);
    els.igGrid.innerHTML = igItems.map((g) => `
      <a href="${escapeHtml(CONFIG.instagram.url)}" target="_blank" rel="noopener noreferrer" class="ig-tile" aria-label="View ${escapeHtml(g.title)} on Instagram @desindelicious1">
        <img src="${escapeHtml(g.src)}" alt="${escapeHtml(g.title)}" />
        <span class="ig-tile-hover" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
        </span>
      </a>
    `).join("");
  }

  function renderFooterCategories() {
    els.footerCategoryLinks.innerHTML = CATEGORIES.map((cat) => `
      <li><a href="menu/${escapeHtml(cat.id)}.html">${escapeHtml(cat.name)}</a></li>
    `).join("");
  }

  /* ========================================================================
     Interactive Digital Menu (Zero-Lag In-Place Updates)
     ======================================================================== */
  function renderMenuTabs() {
    const allTab = `<button type="button" class="menu-tab ${state.activeCategory === "all" ? "is-active" : ""}" role="tab" aria-selected="${state.activeCategory === "all"}" data-cat="all">All Menu</button>`;
    const catTabs = CATEGORIES.map((cat) => {
      const active = state.activeCategory === cat.id;
      return `<button type="button" class="menu-tab ${active ? "is-active" : ""}" role="tab" aria-selected="${active}" data-cat="${escapeHtml(cat.id)}">${escapeHtml(cat.name)}</button>`;
    }).join("");
    els.menuTabs.innerHTML = allTab + catTabs;
  }

  function escapeSearchRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function scoreSearchMatch(item, catName, tokens, wantsPopular) {
    const nameLower = item.name.toLowerCase();
    const catLower = (catName || "").toLowerCase();
    const descLower = (item.description || "").toLowerCase();

    if (tokens.length === 0) {
      return wantsPopular ? (item.popular ? 50 : 0) : 1;
    }

    let totalScore = wantsPopular && item.popular ? 15 : 0;
    for (const tok of tokens) {
      const wordRe = new RegExp(`(?:^|[\\s&\\-/(\\[,])${escapeSearchRegex(tok)}`, "i");
      const nameWord = wordRe.test(nameLower);
      const catWord = wordRe.test(catLower);
      const descWord = wordRe.test(descLower);

      if (nameLower === tok) {
        totalScore += 120;
      } else if (nameWord) {
        totalScore += 70;
      } else if (tok.length > 4 && nameLower.includes(tok)) {
        totalScore += 45;
      } else if (catWord || (tok.length > 4 && catLower.includes(tok))) {
        totalScore += 25;
      } else if (descWord || (tok.length > 4 && descLower.includes(tok))) {
        totalScore += 12;
      } else {
        return 0;
      }
    }

    if (item.popular) totalScore += 6;
    return totalScore;
  }

  function searchMenuItems(rawQuery) {
    const cleaned = (rawQuery || "")
      .toLowerCase()
      .replace(/[₹]/g, " ")
      .replace(/[^\w\s&]/g, " ")
      .trim();
    if (!cleaned) return [];

    const words = cleaned.split(/\s+/).filter(Boolean);
    const wantsPopular = words.some((w) => w === "popular" || w === "most" || w === "best");
    const stopWords = new Set(["most", "popular", "best", "top", "rs", "inr", "price", "item", "dish", "dishes", "food"]);
    const coreTokens = words.filter((w) => !stopWords.has(w) && !/^\d+$/.test(w));

    const ranked = [];
    for (const item of MENU_ITEMS) {
      const catName = CATEGORY_MAP.get(item.categoryId)?.name || "";
      const score = scoreSearchMatch(item, catName, coreTokens, wantsPopular);
      if (score > 0) ranked.push({ item, score });
    }
    ranked.sort((a, b) => b.score - a.score);
    return ranked.map((r) => r.item);
  }

  function getFilteredItems() {
    const query = state.searchQuery.trim();
    if (query) {
      return searchMenuItems(query);
    }
    return MENU_ITEMS.filter(
      (item) => state.activeCategory === "all" || item.categoryId === state.activeCategory
    );
  }

  function buildMenuCardFooterHtml(item, selectedSize) {
    const priceLabel = formatItemPriceDisplay(item, selectedSize);
    const cartKey = getCartKey(item.id, selectedSize);
    const inCartQty = state.cart[cartKey]?.qty || 0;

    const actionHtml = inCartQty > 0
      ? `
        <div class="qty-stepper" aria-label="Quantity controls for ${escapeHtml(item.name)}">
          <button type="button" class="qty-btn" data-qty-delta="-1" data-item-id="${escapeHtml(item.id)}" data-size="${selectedSize || ""}" aria-label="Decrease quantity">-</button>
          <span class="qty-val">${inCartQty}</span>
          <button type="button" class="qty-btn" data-qty-delta="1" data-item-id="${escapeHtml(item.id)}" data-size="${selectedSize || ""}" aria-label="Increase quantity">+</button>
        </div>
      `
      : `
        <button type="button" class="add-to-cart-btn" data-add-item="${escapeHtml(item.id)}" data-size="${selectedSize || ""}">
          + Add
        </button>
      `;

    return `
      <span class="menu-price-pill">${escapeHtml(priceLabel)}</span>
      ${actionHtml}
    `;
  }

  function updateCardInPlace(itemId) {
    const item = ITEM_MAP.get(itemId);
    if (!item) return;
    const selectedSize = getSelectedSize(item);
    document.querySelectorAll(`.menu-card[data-card-id="${itemId}"]`).forEach((card) => {
      if (item.sizes) {
        card.querySelectorAll(".size-option-btn").forEach((btn) => {
          btn.classList.toggle("is-selected", btn.getAttribute("data-size") === selectedSize);
        });
      }
      const footer = card.querySelector(".menu-card-footer");
      if (footer) {
        footer.innerHTML = buildMenuCardFooterHtml(item, selectedSize);
      }
    });
    if (els.quickSearchDropdown && !els.quickSearchDropdown.hidden && state.searchQuery.trim()) {
      renderQuickSearchDropdown(state.searchQuery);
    }
  }

  function renderMenuGrid() {
    const items = getFilteredItems();
    const catObj = CATEGORY_MAP.get(state.activeCategory);
    const query = state.searchQuery.trim();

    if (query) {
      els.menuActiveHeading.textContent = `Search results for "${query}"`;
    } else {
      els.menuActiveHeading.textContent = catObj ? catObj.name : "Complete Menu";
    }
    els.menuCountPill.textContent = `${items.length} ${items.length === 1 ? "Item" : "Items"}`;

    if (items.length === 0) {
      els.menuGrid.innerHTML = "";
      els.menuGrid.hidden = true;
      els.menuEmpty.hidden = false;
      return;
    }

    els.menuEmpty.hidden = true;
    els.menuGrid.hidden = false;
    els.menuGrid.classList.toggle("menu-grid--dense", items.length > 6 && state.activeCategory !== "pizza");
    els.menuGrid.innerHTML = items.map((item) => buildDishCardMarkup(item)).join("");
  }

  function jumpToMenuCategory(catId, { scroll = true } = {}) {
    state.activeCategory = catId || "all";
    state.searchQuery = "";
    if (els.menuSearchInput) els.menuSearchInput.value = "";
    if (els.menuSearchClear) els.menuSearchClear.hidden = true;
    if (els.heroSearchInput) els.heroSearchInput.value = "";
    if (els.heroSearchClear) els.heroSearchClear.hidden = true;
    if (els.quickSearchDropdown) els.quickSearchDropdown.hidden = true;
    renderCategoryStrip();
    renderMenuTabs();
    renderMenuGrid();

    const activeTab = els.menuTabs.querySelector(`.menu-tab[data-cat="${state.activeCategory}"]`);
    if (activeTab) {
      activeTab.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    if (scroll) {
      document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
    }
  }

  /* ========================================================================
     Cart Management & WhatsApp Order Builder
     ======================================================================== */
  function updateCartQty(itemId, size, delta) {
    const key = getCartKey(itemId, size);
    const current = state.cart[key]?.qty || 0;
    const next = current + delta;
    if (next <= 0) {
      delete state.cart[key];
    } else {
      state.cart[key] = { itemId, size: size || null, qty: next };
    }
    saveCart();
    renderCartUI();
    updateCardInPlace(itemId);
  }

  function getCartEntries() {
    const entries = [];
    let subtotal = 0;
    let totalCount = 0;
    let hasMrpItems = false;

    Object.entries(state.cart).forEach(([key, entry]) => {
      const item = ITEM_MAP.get(entry.itemId);
      if (!item || entry.qty <= 0) return;
      const mrp = isMrpItem(item);
      if (mrp) hasMrpItems = true;
      const unitPrice = mrp ? 0 : getItemPrice(item, entry.size);
      const lineTotal = unitPrice * entry.qty;
      subtotal += lineTotal;
      totalCount += entry.qty;
      entries.push({ key, item, size: entry.size, qty: entry.qty, unitPrice, lineTotal, mrpBased: mrp });
    });

    const threshold = Number(CONFIG.freeDeliveryThreshold || 150);
    const baseDeliveryFee = Number(CONFIG.deliveryFee ?? 20);
    const deliveryCharge = entries.length > 0 && subtotal < threshold ? baseDeliveryFee : 0;
    const total = subtotal + deliveryCharge;

    return { entries, subtotal, deliveryCharge, total, totalCount, hasMrpItems, freeDelivery: entries.length === 0 || subtotal >= threshold };
  }

  function resolveCartItemImage(item) {
    return item.image || CATEGORY_MAP.get(item.categoryId)?.image || "assets/images/dish-thali-special.jpg";
  }

  function renderCartListHtml(entries) {
    if (entries.length === 0) {
      return `
        <div style="text-align: center; padding: 2rem 1rem; color: var(--text-muted);">
          <p style="font-weight: 600; color: var(--navy); margin: 0 0 0.35rem;">Your basket is empty</p>
          <p style="font-size: 0.84rem; margin: 0;">Tap <strong>+ Add</strong> on any dish in our menu to build your order.</p>
        </div>
      `;
    }

    return entries.map(({ item, size, qty, unitPrice, lineTotal, mrpBased }) => `
      <div class="cart-row">
        <div class="cart-row-left">
          <img src="${escapeHtml(resolveCartItemImage(item))}" alt="${escapeHtml(item.name)}" class="cart-row-thumb" loading="lazy" />
          <div class="cart-row-info">
            <div class="cart-row-name">
              ${escapeHtml(item.name)}${size ? ` (${escapeHtml(formatSizeLabel(size))})` : ""}
            </div>
            <div class="cart-row-meta">${mrpBased ? `MRP &times; ${qty} = <strong>As per MRP</strong>` : `₹${unitPrice} &times; ${qty} = <strong>₹${lineTotal}</strong>`}</div>
          </div>
        </div>
        <div class="cart-row-right">
          <div class="qty-stepper">
            <button type="button" class="qty-btn" data-qty-delta="-1" data-item-id="${escapeHtml(item.id)}" data-size="${size || ""}" aria-label="Remove one">-</button>
            <span class="qty-val">${qty}</span>
            <button type="button" class="qty-btn" data-qty-delta="1" data-item-id="${escapeHtml(item.id)}" data-size="${size || ""}" aria-label="Add one">+</button>
          </div>
          <button type="button" class="cart-remove-btn" data-remove-cart-item="${escapeHtml(item.id)}" data-size="${size || ""}">Remove</button>
        </div>
      </div>
    `).join("");
  }

  function renderCartUI() {
    const { entries, subtotal, deliveryCharge, total, totalCount, hasMrpItems } = getCartEntries();
    const mrpSuffix = hasMrpItems ? " + MRP" : "";
    els.navCartCount.textContent = String(totalCount);
    if (els.bottomNavCartBadge) els.bottomNavCartBadge.textContent = String(totalCount);
    if (els.inlineCartSubtotal) els.inlineCartSubtotal.textContent = `₹${subtotal}${mrpSuffix}`;
    if (els.inlineDeliveryFee) els.inlineDeliveryFee.textContent = entries.length === 0 ? "₹0" : (deliveryCharge === 0 ? "FREE (₹0)" : `₹${deliveryCharge}`);
    els.inlineCartTotal.textContent = `₹${total}${mrpSuffix}`;

    if (els.drawerCartSubtotal) els.drawerCartSubtotal.textContent = `₹${subtotal}${mrpSuffix}`;
    if (els.drawerDeliveryFee) els.drawerDeliveryFee.textContent = entries.length === 0 ? "₹0" : (deliveryCharge === 0 ? "FREE (₹0)" : `₹${deliveryCharge}`);
    els.drawerCartTotal.textContent = `₹${total}${mrpSuffix}`;
    els.clearCartInlineBtn.hidden = entries.length === 0;

    const listHtml = renderCartListHtml(entries);
    els.inlineCartList.innerHTML = listHtml;
    els.drawerCartList.innerHTML = listHtml;

    const threshold = Number(CONFIG.freeDeliveryThreshold || 150);
    const feeAmt = Number(CONFIG.deliveryFee ?? 20);
    const pct = Math.min(100, Math.round((subtotal / threshold) * 100));
    const remaining = Math.max(0, threshold - subtotal);
    const deliveryMsg = entries.length === 0
      ? "Minimum Delivery Order: ₹150 | Order More, Enjoy More!"
      : remaining === 0
        ? "Minimum Delivery Order: ₹150 | Order More, Enjoy More! (FREE Delivery unlocked)"
        : `Minimum Delivery Order: ₹150 | Order More, Enjoy More! (₹${feeAmt} delivery below ₹${threshold} — add ₹${remaining} more)`;

    els.inlineDeliveryText.textContent = deliveryMsg;
    els.drawerDeliveryText.textContent = deliveryMsg;
    els.inlineDeliveryBar.style.width = `${pct}%`;
    els.drawerDeliveryBar.style.width = `${pct}%`;

    document.body.classList.toggle("has-cart-items", totalCount > 0);

    // Sync Mobile Sticky Basket Bar
    if (els.mobileStickyBar) {
      const showBar = totalCount > 0;
      els.mobileStickyBar.classList.toggle("is-visible", showBar);
      els.mobileStickyBar.setAttribute("aria-hidden", String(!showBar));
      els.mobileBarSummary.textContent = `${totalCount} ${totalCount === 1 ? "item" : "items"} • ₹${total}${mrpSuffix}`;
      els.mobileBarDelivery.textContent = remaining === 0
        ? "FREE Home Delivery unlocked!"
        : `Includes ₹${feeAmt} delivery (Add ₹${remaining} for FREE)`;
    }
  }

  function applyBrandAndTheme(cfg) {
    if (!cfg) return;
    if (cfg.logo) {
      document.querySelectorAll(".dd-logo-badge").forEach((img) => {
        img.src = cfg.logo;
      });
      const fav = document.querySelector('link[rel="icon"]');
      const appleFav = document.querySelector('link[rel="apple-touch-icon"]');
      if (fav) fav.href = cfg.logo;
      if (appleFav) appleFav.href = cfg.logo;
    }
    if (cfg.brandName) {
      document.querySelectorAll('[data-brand-field="brandName"]').forEach((el) => {
        el.textContent = cfg.brandName;
      });
    }
    if (cfg.tagline) {
      document.querySelectorAll('[data-brand-field="tagline"]').forEach((el) => {
        el.textContent = cfg.tagline;
      });
    }
    if (cfg.hours) {
      document.querySelectorAll('[data-brand-field="hours"]').forEach((el) => {
        el.textContent = cfg.hours;
      });
    }
    if (cfg.location?.fullAddress) {
      document.querySelectorAll('[data-brand-field="address"]').forEach((el) => {
        el.textContent = cfg.location.fullAddress;
      });
    }
    if (cfg.freeDeliveryThreshold !== undefined) {
      document.querySelectorAll('[data-brand-field="freeDeliveryBanner"]').forEach((el) => {
        el.textContent = `Minimum Delivery Order: ₹${cfg.freeDeliveryThreshold} | Order More, Enjoy More!`;
      });
    }
    if (Array.isArray(cfg.phones)) {
      cfg.phones.forEach((p, idx) => {
        document.querySelectorAll(`[data-brand-phone="${idx}"]`).forEach((a) => {
          a.href = `https://wa.me/${p.whatsapp}`;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = idx === 1 ? `Contact: ${p.display.replace(/-/g, "")}` : `WhatsApp: ${p.display}`;
        });
      });
    }
    if (cfg.instagram?.url && cfg.instagram?.handle) {
      document.querySelectorAll('[data-brand-ig="link"]').forEach((a) => {
        a.href = cfg.instagram.url;
        a.textContent = `Instagram: ${cfg.instagram.handle}`;
      });
    }
    if (cfg.theme && typeof cfg.theme === "object") {
      if (document.documentElement.getAttribute("data-theme") !== "dark") {
        const rootStyle = document.documentElement.style;
        Object.entries(THEME_VAR_MAP).forEach(([key, cssVar]) => {
          if (cfg.theme[key]) rootStyle.setProperty(cssVar, cfg.theme[key]);
        });
        if (cfg.theme.navy) {
          const metaTheme = document.querySelector('meta[name="theme-color"]');
          if (metaTheme) metaTheme.setAttribute("content", cfg.theme.navy);
        }
      }
    }
  }

  function getUiTheme() {
    try {
      const saved = localStorage.getItem(UI_MODE_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // Ignore storage error
    }
    return "light";
  }

  function applyUiTheme(mode) {
    const isDark = mode === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    try {
      localStorage.setItem(UI_MODE_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore storage error
    }

    const rootStyle = document.documentElement.style;
    if (isDark) {
      Object.values(THEME_VAR_MAP).forEach((cssVar) => rootStyle.removeProperty(cssVar));
    } else {
      applyBrandAndTheme(CONFIG);
    }

    if (els.themeToggleBtn) {
      const moon = els.themeToggleBtn.querySelector(".theme-icon-moon");
      const sun = els.themeToggleBtn.querySelector(".theme-icon-sun");
      const label = els.themeToggleBtn.querySelector(".theme-toggle-label");
      if (moon) moon.style.display = isDark ? "none" : "inline";
      if (sun) sun.style.display = isDark ? "inline" : "none";
      if (label) label.textContent = isDark ? "Light" : "Dark";
      els.themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    }
    if (els.mobileThemeToggleBtn) {
      els.mobileThemeToggleBtn.textContent = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#07131F" : (CONFIG?.theme?.navy || "#061A2B"));
    }
  }

  function getSyncedCustomerFields() {
    const name = (els.orderCustomerName?.value || els.drawerCustomerName?.value || "").trim();
    const phone = (els.orderCustomerPhone?.value || els.drawerCustomerPhone?.value || "").trim();
    const deliveryAddress = (els.orderDeliveryAddress?.value || els.drawerDeliveryAddress?.value || "").trim();
    const notes = (els.orderNotes?.value || els.drawerOrderNotes?.value || "").trim();
    return { name, phone, deliveryAddress, notes };
  }

  function setSyncedCustomerFields(values) {
    const pairs = [
      ["name", els.orderCustomerName, els.drawerCustomerName],
      ["phone", els.orderCustomerPhone, els.drawerCustomerPhone],
      ["deliveryAddress", els.orderDeliveryAddress, els.drawerDeliveryAddress],
      ["notes", els.orderNotes, els.drawerOrderNotes]
    ];
    pairs.forEach(([key, a, b]) => {
      if (values[key] !== undefined) {
        if (a && a.value !== values[key]) a.value = values[key];
        if (b && b.value !== values[key]) b.value = values[key];
      }
    });
  }

  function loadSavedCustomer() {
    try {
      const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (raw) setSyncedCustomerFields(JSON.parse(raw));
    } catch {
      // Ignore storage failures
    }
  }

  function saveCustomerToStorage() {
    try {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(getSyncedCustomerFields()));
    } catch {
      // Ignore storage failures
    }
  }

  function buildWhatsAppOrderText(orderRecord) {
    const brandName = CONFIG.brandName || "Desi & Delicious";
    const lines = (orderRecord.items || []).map(
      (it) => `- ${it.name}${it.size ? ` (${it.size})` : ""} x ${it.qty} = ${it.mrpBased ? "MRP" : `₹${it.lineTotal}`}`
    );
    const deliveryCharge = Number(orderRecord.deliveryCharge ?? (orderRecord.freeDelivery ? 0 : 20));
    const totalPayable = Number(orderRecord.total ?? (Number(orderRecord.subtotal || 0) + deliveryCharge));
    const hasMrp = (orderRecord.items || []).some((it) => it.mrpBased);
    const deliveryNote = orderRecord.freeDelivery
      ? `Delivery Charge: FREE (Orders ₹${CONFIG.freeDeliveryThreshold}+)`
      : `Delivery Charge: ₹${deliveryCharge} (Applies below ₹${CONFIG.freeDeliveryThreshold})`;

    const timeLabel = orderRecord.createdAtDisplay || new Date(orderRecord.createdAt || Date.now()).toLocaleString("en-IN");
    return (
      `*${brandName} — WhatsApp Order Confirmation*\n` +
      `Order ID: #${orderRecord.orderId}\n` +
      `Date & Time: ${timeLabel}\n` +
      `Customer Name: ${orderRecord.customerName}\n` +
      `Phone Number: ${orderRecord.customerPhone}` +
      (orderRecord.deliveryAddress ? `\nAddress: ${orderRecord.deliveryAddress}` : "") +
      (orderRecord.notes ? `\nNotes: ${orderRecord.notes}` : "") +
      `\n\nOrder Items:\n${lines.join("\n")}` +
      `\n\nItems Subtotal: ₹${orderRecord.subtotal}${hasMrp ? " (+ MRP items)" : ""}\n` +
      `${deliveryNote}\n` +
      `*Total Payable: ₹${totalPayable}${hasMrp ? " + MRP" : ""}*\n\n` +
      `Please confirm my order!`
    );
  }

  function buildWhatsAppOrderUrl(orderRecord) {
    const waPhone = CONFIG.phones?.[0]?.whatsapp || "919779873685";
    return `https://wa.me/${waPhone}?text=${encodeURIComponent(buildWhatsAppOrderText(orderRecord))}`;
  }

  let latestWaConfirmationText = "";

  function setWaConfirmModal(isOpen) {
    if (!els.waConfirmModal) return;
    els.waConfirmModal.classList.toggle("is-open", isOpen);
    els.waConfirmModal.setAttribute("aria-hidden", String(!isOpen));
  }

  function buildOrderConfirmationSummaryHtml(orderRecord) {
    const itemsSummary = (orderRecord.items || [])
      .map((it) => `${escapeHtml(it.name)}${it.size ? ` (${escapeHtml(it.size)})` : ""} &times; ${it.qty} = ${it.mrpBased ? "MRP" : `₹${it.lineTotal}`}`)
      .join("<br />");
    const whenText = orderRecord.createdAtDisplay || new Date(orderRecord.createdAt || Date.now()).toLocaleString("en-IN");
    const deliveryCharge = Number(orderRecord.deliveryCharge ?? (orderRecord.freeDelivery ? 0 : 20));
    const totalPayable = Number(orderRecord.total ?? (Number(orderRecord.subtotal || 0) + deliveryCharge));
    const hasMrp = (orderRecord.items || []).some((it) => it.mrpBased);

    return `
      <strong>Order ID: #${escapeHtml(orderRecord.orderId)}</strong><br />
      <span style="font-size:0.78rem; color: var(--text-muted);">${escapeHtml(whenText)}</span><br />
      <span>Name: <strong>${escapeHtml(orderRecord.customerName)}</strong> &bull; Phone: <strong>${escapeHtml(orderRecord.customerPhone)}</strong></span><br />
      ${orderRecord.deliveryAddress ? `<span>Address: ${escapeHtml(orderRecord.deliveryAddress)}</span><br />` : ""}
      <div style="margin: 0.5rem 0; padding: 0.45rem 0; border-top: 1px dashed rgba(6,26,43,0.2); border-bottom: 1px dashed rgba(6,26,43,0.2);">
        ${itemsSummary}
      </div>
      <div style="font-size:0.84rem; color: var(--text-muted);">
        Subtotal: ₹${orderRecord.subtotal}${hasMrp ? " + MRP" : ""} &bull; Delivery: <strong>${deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}</strong>
      </div>
      <div style="font-size:0.96rem; margin-top:0.2rem;">
        <strong>Total Payable: ₹${totalPayable}${hasMrp ? " + MRP" : ""}</strong>
      </div>
    `;
  }

  function renderReceiptCards(orderRecord, waUrl) {
    const summaryHtml = buildOrderConfirmationSummaryHtml(orderRecord);
    const html = `
      ${summaryHtml}
      <div style="margin-top: 0.55rem;">
        <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp" style="width:100%; padding: 0.5rem 0.9rem; font-size: 0.8rem;">
          Send WhatsApp Confirmation (#${escapeHtml(orderRecord.orderId)})
        </a>
      </div>
    `;

    [els.orderReceiptBox, els.drawerReceiptBox].forEach((box) => {
      if (box) {
        box.innerHTML = html;
        box.hidden = false;
      }
    });
  }

  function openWhatsAppConfirmationModal(orderRecord, waUrl, waText) {
    latestWaConfirmationText = waText || "";
    if (!els.waConfirmModal || !els.waConfirmBody) return;
    els.waConfirmBody.innerHTML = buildOrderConfirmationSummaryHtml(orderRecord);
    if (els.waConfirmLaunchBtn) {
      els.waConfirmLaunchBtn.href = waUrl;
      els.waConfirmLaunchBtn.textContent = `Send Order #${orderRecord.orderId} on WhatsApp`;
    }
    setWaConfirmModal(true);
  }

  async function processBasketOrder({ fromDrawer = false, redirectToWhatsApp = false } = {}) {
    const { entries, subtotal, deliveryCharge, total, freeDelivery } = getCartEntries();
    if (entries.length === 0) {
      if (fromDrawer || redirectToWhatsApp) {
        showToast("Add at least one dish to your basket first!");
        setCartDrawer(true);
      } else {
        showToast("Please add at least one dish to your basket first");
      }
      return;
    }

    // Read directly from the active panel first, falling back to synced state
    const nameInput = fromDrawer ? els.drawerCustomerName : els.orderCustomerName;
    const phoneInput = fromDrawer ? els.drawerCustomerPhone : els.orderCustomerPhone;
    const addrInput = fromDrawer ? els.drawerDeliveryAddress : els.orderDeliveryAddress;
    const notesInput = fromDrawer ? els.drawerOrderNotes : els.orderNotes;

    const synced = getSyncedCustomerFields();
    const customerName = (nameInput?.value.trim() || synced.name).trim();
    const customerPhone = (phoneInput?.value.trim() || synced.phone).trim();
    const deliveryAddress = (addrInput?.value.trim() || synced.deliveryAddress).trim();
    const notes = (notesInput?.value.trim() || synced.notes).trim();

    if (customerName.length < 2) {
      showToast("Please enter your Name in the Order Basket before WhatsApp");
      if (fromDrawer || redirectToWhatsApp) {
        setCartDrawer(true);
        window.setTimeout(() => els.drawerCustomerName?.focus(), 180);
      } else {
        els.orderCustomerName?.focus();
      }
      return;
    }
    if (customerPhone.replace(/[^0-9]/g, "").length < 10) {
      showToast("Please enter a valid 10-digit Phone Number before WhatsApp");
      if (fromDrawer || redirectToWhatsApp) {
        setCartDrawer(true);
        window.setTimeout(() => els.drawerCustomerPhone?.focus(), 180);
      } else {
        els.orderCustomerPhone?.focus();
      }
      return;
    }

    setSyncedCustomerFields({ name: customerName, phone: customerPhone, deliveryAddress, notes });
    saveCustomerToStorage();

    const payload = {
      customerName,
      customerPhone,
      deliveryAddress,
      notes,
      items: entries.map((en) => ({
        itemId: en.item.id,
        size: en.size,
        qty: en.qty
      }))
    };

    const actionBtns = [els.submitBackendOrderBtn, els.inlineWhatsappCheckout, els.drawerWhatsappCheckout].filter(Boolean);
    actionBtns.forEach((b) => { b.disabled = true; });
    if (els.drawerWhatsappCheckout) els.drawerWhatsappCheckout.textContent = "Generating Order ID...";
    if (els.inlineWhatsappCheckout) els.inlineWhatsappCheckout.textContent = "Generating Order ID...";
    if (els.submitBackendOrderBtn) els.submitBackendOrderBtn.textContent = "Verifying & Saving...";

    try {
      let orderRecord;
      if (window.location.protocol === "file:") {
        const now = new Date();
        orderRecord = {
          orderId: `DD-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`,
          customerName,
          customerPhone,
          deliveryAddress,
          notes,
          items: entries.map((en) => ({ name: en.item.name, size: en.size, qty: en.qty, lineTotal: en.lineTotal, mrpBased: en.mrpBased })),
          subtotal,
          deliveryCharge,
          total,
          freeDelivery,
          createdAt: now.toISOString(),
          createdAtDisplay: now.toLocaleString("en-IN")
        };
      } else {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        orderRecord = await res.json();
        if (!res.ok) throw new Error(orderRecord.error || "Unable to save order.");
      }

      const waText = buildWhatsAppOrderText(orderRecord);
      const waUrl = `https://wa.me/${CONFIG.phones?.[0]?.whatsapp || "919779873685"}?text=${encodeURIComponent(waText)}`;
      saveRecentOrder(orderRecord, waUrl);
      renderRecentOrders();
      renderReceiptCards(orderRecord, waUrl);
      openWhatsAppConfirmationModal(orderRecord, waUrl, waText);
      showToast(`Order #${orderRecord.orderId} confirmed!`);

      if (redirectToWhatsApp) {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      showToast(err.message || "Could not place order. Please try again.");
    } finally {
      actionBtns.forEach((b) => { b.disabled = false; });
      if (els.drawerWhatsappCheckout) els.drawerWhatsappCheckout.textContent = "Confirm & Order via WhatsApp";
      if (els.inlineWhatsappCheckout) els.inlineWhatsappCheckout.textContent = "Confirm Order & Send on WhatsApp";
      if (els.submitBackendOrderBtn) els.submitBackendOrderBtn.textContent = "Confirm Order & Get Order ID";
    }
  }

  async function handleBackendOrderSubmit(e) {
    e.preventDefault();
    await processBasketOrder({ fromDrawer: false, redirectToWhatsApp: false });
  }

  async function handleInquirySubmit(e) {
    e.preventDefault();
    const name = els.inqName.value.trim();
    const phone = els.inqPhone.value.trim();
    const message = els.inqMessage.value.trim();

    if (name.length < 2 || phone.replace(/[^0-9]/g, "").length < 10 || message.length < 3) {
      els.inquiryStatus.textContent = "Please enter your name, 10-digit phone number, and message.";
      els.inquiryStatus.style.color = "#B91C1C";
      els.inquiryStatus.hidden = false;
      return;
    }

    els.submitInquiryBtn.disabled = true;
    els.submitInquiryBtn.textContent = "Sending...";

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send inquiry.");

      els.inquiryStatus.textContent = `Message saved (${data.inquiryId})! For quick updates, reach us on WhatsApp (97798-73685).`;
      els.inquiryStatus.style.color = "#15803D";
      els.inquiryStatus.hidden = false;
      els.inquiryForm.reset();
    } catch (err) {
      els.inquiryStatus.textContent = window.location.protocol === "file:"
        ? "Please run start-server.bat or message us on WhatsApp (97798-73685)."
        : (err.message || "Unable to send inquiry.");
      els.inquiryStatus.style.color = "#B91C1C";
      els.inquiryStatus.hidden = false;
    } finally {
      els.submitInquiryBtn.disabled = false;
      els.submitInquiryBtn.textContent = "Send Message";
    }
  }

  function loadReviews() {
    try {
      const raw = localStorage.getItem(REVIEWS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveReviews(list) {
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage error
    }
  }

  function renderReviews() {
    if (!els.customerReviewsList) return;
    const reviews = loadReviews();
    if (reviews.length === 0) {
      els.customerReviewsList.innerHTML = `
        <div class="review-card">
          <div class="review-card-head">
            <span class="review-card-name">Share the First Guest Review</span>
            <span class="review-card-stars" aria-hidden="true">★★★★★</span>
          </div>
          <p class="review-card-text">
            Serving Happiness, Spreading Deliciousness Since 2024 near Law Gate, LPU. Ordered our Dosas, Veg Thalis, or Paneer Specials recently? Leave your feedback using the form next to this box!
          </p>
        </div>
      `;
      return;
    }

    els.customerReviewsList.innerHTML = reviews
      .slice(0, 8)
      .map((rev) => {
        const rating = Math.min(5, Math.max(1, Number(rev.rating) || 5));
        const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
        return `
          <article class="review-card">
            <div class="review-card-head">
              <span class="review-card-name">${escapeHtml(rev.name)}</span>
              <span class="review-card-stars" aria-label="${rating} out of 5 stars">${stars}</span>
            </div>
            ${rev.dish ? `<span class="review-card-dish">${escapeHtml(rev.dish)}</span>` : ""}
            <p class="review-card-text">${escapeHtml(rev.comment)}</p>
          </article>
        `;
      })
      .join("");
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!els.revName || !els.revComment) return;
    const name = els.revName.value.trim();
    const rating = Number(els.revRating?.value || 5);
    const dish = (els.revDish?.value || "").trim();
    const comment = els.revComment.value.trim();

    if (name.length < 2 || comment.length < 3) {
      if (els.reviewStatusMsg) {
        els.reviewStatusMsg.textContent = "Please enter your name and review feedback.";
        els.reviewStatusMsg.style.color = "#B91C1C";
        els.reviewStatusMsg.hidden = false;
      }
      return;
    }

    const reviews = loadReviews();
    reviews.unshift({
      name,
      rating,
      dish,
      comment,
      createdAt: new Date().toISOString()
    });
    saveReviews(reviews.slice(0, 20));
    renderReviews();
    els.reviewForm.reset();

    if (els.reviewStatusMsg) {
      els.reviewStatusMsg.textContent = "Thank you for reviewing Desi & Delicious!";
      els.reviewStatusMsg.style.color = "#15803D";
      els.reviewStatusMsg.hidden = false;
    }
    showToast("Thank you for your review!");

    if (window.location.protocol !== "file:") {
      fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone: "0000000000",
          message: `[Review ${rating}/5${dish ? ` - ${dish}` : ""}] ${comment}`
        })
      }).catch(() => {});
    }
  }

  function openWhatsAppOrder(fromDrawer = false) {
    processBasketOrder({ fromDrawer, redirectToWhatsApp: true });
  }

  /* ========================================================================
     Drawers, Lightbox & Scroll Effects
     ======================================================================== */
  function setMobileDrawer(open) {
    els.mobileDrawer.classList.toggle("is-open", open);
    els.mobileBackdrop.classList.toggle("is-open", open);
    els.mobileDrawer.setAttribute("aria-hidden", String(!open));
    els.mobileBackdrop.setAttribute("aria-hidden", String(!open));
    els.mobileMenuOpen.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  function setCartDrawer(open) {
    els.cartDrawer.classList.toggle("is-open", open);
    els.cartBackdrop.classList.toggle("is-open", open);
    els.cartDrawer.setAttribute("aria-hidden", String(!open));
    els.cartBackdrop.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  function openLightbox(index) {
    state.lightboxIndex = (index + GALLERY.length) % GALLERY.length;
    const item = GALLERY[state.lightboxIndex];
    els.lightboxImg.src = item.src;
    els.lightboxImg.alt = item.title;
    els.lightboxCaption.textContent = `${item.title} — ${item.category}`;
    els.lightbox.classList.add("is-open");
    els.lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    els.lightbox.classList.remove("is-open");
    els.lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ========================================================================
     Product Detail Sheet, Search Autocomplete, Outlet & Recent Orders
     ======================================================================== */
  const productSheet = { itemId: null, size: null, qty: 1 };

  function renderProductModalState() {
    const item = ITEM_MAP.get(productSheet.itemId);
    if (!item || !els.productModal) return;
    const cat = CATEGORY_MAP.get(item.categoryId);
    if (els.productModalMedia) els.productModalMedia.innerHTML = renderMediaHTML(item, item.name);
    if (els.productModalCat) els.productModalCat.textContent = cat ? cat.name : "Pure Veg Dish";
    if (els.productModalTitle) els.productModalTitle.textContent = item.name;
    if (els.productModalDesc) {
      els.productModalDesc.textContent = item.description || (cat ? cat.shortDesc : "Freshly cooked 100% pure vegetarian dish from Desi & Delicious.");
    }

    const hasSizes = Boolean(item.sizes && Object.keys(item.sizes).length > 0);
    if (els.productModalSizes) {
      if (hasSizes) {
        els.productModalSizes.hidden = false;
        els.productModalSizes.innerHTML = Object.entries(item.sizes).map(([k, price]) => `
          <button type="button" class="size-option-btn ${productSheet.size === k ? "is-selected" : ""}" data-sheet-size="${escapeHtml(k)}">
            <span>${escapeHtml(formatSizeLabel(k))}</span>
            <span>₹${price}</span>
          </button>
        `).join("");
      } else {
        els.productModalSizes.hidden = true;
        els.productModalSizes.innerHTML = "";
      }
    }

    if (els.productModalQtyVal) els.productModalQtyVal.textContent = String(productSheet.qty);
    if (els.productModalAddBtn) {
      if (isMrpItem(item)) {
        els.productModalAddBtn.textContent = `Add to Cart (${productSheet.qty} × MRP)`;
      } else {
        const unit = getItemPrice(item, productSheet.size);
        els.productModalAddBtn.textContent = `Add to Cart • ₹${unit * productSheet.qty}`;
      }
    }
  }

  function openProductModal(itemId) {
    const item = ITEM_MAP.get(itemId);
    if (!item || !els.productModal) return;
    productSheet.itemId = item.id;
    productSheet.size = getSelectedSize(item);
    productSheet.qty = 1;
    renderProductModalState();
    els.productModal.classList.add("is-open");
    els.productModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeProductModal() {
    if (!els.productModal) return;
    els.productModal.classList.remove("is-open");
    els.productModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function loadRecentOrders() {
    try {
      const raw = localStorage.getItem(RECENT_ORDERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRecentOrder(orderRecord, waUrl) {
    try {
      const list = loadRecentOrders().filter((o) => o.orderId !== orderRecord.orderId);
      list.unshift({
        orderId: orderRecord.orderId,
        createdAtDisplay: orderRecord.createdAtDisplay,
        customerName: orderRecord.customerName,
        total: orderRecord.total ?? orderRecord.subtotal,
        deliveryCharge: orderRecord.deliveryCharge ?? 0,
        itemsCount: (orderRecord.items || []).reduce((s, i) => s + Number(i.qty || 0), 0),
        summary: (orderRecord.items || []).map((i) => `${i.name}×${i.qty}`).join(", "),
        waUrl
      });
      localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(list.slice(0, 12)));
    } catch {
      // Ignore storage failures
    }
  }

  function renderRecentOrders() {
    if (!els.recentOrdersList) return;
    const list = loadRecentOrders();
    if (list.length === 0) {
      els.recentOrdersList.innerHTML = `
        <div class="recent-order-card">
          <strong>No orders placed on this device yet</strong>
          <p style="margin:0.25rem 0 0; color:var(--text-muted); font-size:0.78rem;">
            Add dishes to your basket and confirm via WhatsApp — your Order ID receipts will appear right here for quick tracking.
          </p>
        </div>
      `;
      return;
    }

    els.recentOrdersList.innerHTML = list.map((o) => `
      <div class="recent-order-card">
        <div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.2rem;">
          <strong>#${escapeHtml(o.orderId)}</strong>
          <strong style="color:var(--gold-deep);">₹${escapeHtml(o.total)}</strong>
        </div>
        <div style="font-size:0.72rem; color:var(--text-muted); margin-bottom:0.25rem;">${escapeHtml(o.createdAtDisplay || "")}</div>
        <div style="font-size:0.78rem; color:var(--text-dark); margin-bottom:0.45rem;">${escapeHtml(o.summary || "")}</div>
        ${o.waUrl ? `<a href="${escapeHtml(o.waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp" style="padding:0.35rem 0.75rem; font-size:0.74rem;">Send / View on WhatsApp</a>` : ""}
      </div>
    `).join("");
  }

  function getOutletMode() {
    try {
      return localStorage.getItem(OUTLET_MODE_KEY) === "dinein" ? "dinein" : "delivery";
    } catch {
      return "delivery";
    }
  }

  function applyOutletMode(mode) {
    const clean = mode === "dinein" ? "dinein" : "delivery";
    try {
      localStorage.setItem(OUTLET_MODE_KEY, clean);
    } catch {
      // Ignore
    }
    document.querySelectorAll("[data-outlet-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-outlet-mode") === clean);
    });
    if (els.outletChipTitle) {
      els.outletChipTitle.textContent = clean === "dinein" ? "Dine-In • Law Gate" : "Law Gate, LPU";
    }
    if (els.outletChipSub) {
      els.outletChipSub.textContent = clean === "dinein" ? "Near Golden Gym" : "Min. Order ₹150 • 10 AM–11 PM";
    }
  }

  function openAccountModal() {
    if (!els.accountModal) return;
    const saved = getSyncedCustomerFields();
    if (els.accName) els.accName.value = saved.name || "";
    if (els.accPhone) els.accPhone.value = saved.phone || "";
    if (els.accAddress) els.accAddress.value = saved.deliveryAddress || "";
    renderRecentOrders();
    els.accountModal.classList.add("is-open");
    els.accountModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAccountModal() {
    if (!els.accountModal) return;
    els.accountModal.classList.remove("is-open");
    els.accountModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openLegalModal(kind) {
    if (!els.legalModal || !els.legalModalTitle || !els.legalModalBody) return;
    if (kind === "privacy") {
      els.legalModalTitle.textContent = "Privacy Policy";
      els.legalModalBody.innerHTML = `
        <p style="margin:0;"><strong>Customer Information:</strong> Desi &amp; Delicious collects your name, 10-digit mobile number, and optional hostel/delivery address solely to prepare your pure vegetarian food order and generate your WhatsApp confirmation receipt.</p>
        <p style="margin:0;"><strong>Browser Storage:</strong> Your basket, light/dark preference, saved delivery address, and recent Order IDs are stored locally on your device for faster ordering.</p>
        <p style="margin:0;"><strong>Location &amp; Support:</strong> Near Golden Gym, Law Gate, LPU, Phagwara, Punjab (Open daily 10:00 AM – 11:00 PM).</p>
      `;
    } else {
      els.legalModalTitle.textContent = "Terms & Conditions";
      els.legalModalBody.innerHTML = `
        <p style="margin:0;"><strong>100% Pure Vegetarian Kitchen:</strong> All dishes prepared at Desi &amp; Delicious (Established 2024) are strictly pure vegetarian.</p>
        <p style="margin:0;"><strong>Pricing &amp; Delivery Charges:</strong> Menu prices are in INR. Orders above ₹150 qualify for free home delivery around Law Gate, LPU. Orders below ₹150 include a ₹20 delivery charge. Packaged cold drinks and water bottles are billed at MRP.</p>
        <p style="margin:0;"><strong>WhatsApp Confirmation:</strong> Kitchen dispatch begins after your Order ID receipt is confirmed via WhatsApp.</p>
      `;
    }
    els.legalModal.classList.add("is-open");
    els.legalModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLegalModal() {
    if (!els.legalModal) return;
    els.legalModal.classList.remove("is-open");
    els.legalModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function renderQuickSearchDropdown(queryText) {
    if (!els.quickSearchDropdown) return;
    const raw = (queryText || "").trim();
    if (!raw) {
      els.quickSearchDropdown.hidden = true;
      els.quickSearchDropdown.innerHTML = "";
      return;
    }

    const allMatches = searchMenuItems(raw);
    const matches = allMatches.slice(0, 6);

    if (matches.length === 0) {
      els.quickSearchDropdown.innerHTML = `
        <div style="padding:0.9rem; font-size:0.84rem; color:var(--text-muted); text-align:center;">
          No dishes found for "<strong>${escapeHtml(raw)}</strong>". Try "Masala Dosa", "Special Thali", "Paneer", or "Tea".
        </div>
      `;
      els.quickSearchDropdown.hidden = false;
      return;
    }

    els.quickSearchDropdown.innerHTML = `
      <div class="quick-search-header">
        <span>&#128269; Top Matches (${allMatches.length})</span>
        <small>Tap dish for details</small>
      </div>
    ` + matches.map((item) => {
      const cat = CATEGORY_MAP.get(item.categoryId);
      const size = getSelectedSize(item);
      const priceStr = formatItemPriceDisplay(item, size);
      const inCartQty = state.cart[getCartKey(item.id, size)]?.qty || 0;
      const actionBtn = inCartQty > 0
        ? `<div class="qty-stepper" aria-label="Quantity controls for ${escapeHtml(item.name)}">
             <button type="button" class="qty-btn" data-qty-delta="-1" data-item-id="${escapeHtml(item.id)}" data-size="${size || ""}">-</button>
             <span class="qty-val">${inCartQty}</span>
             <button type="button" class="qty-btn" data-qty-delta="1" data-item-id="${escapeHtml(item.id)}" data-size="${size || ""}">+</button>
           </div>`
        : `<button type="button" class="add-to-cart-btn" data-add-item="${escapeHtml(item.id)}" data-size="${size || ""}">+ Add</button>`;

      return `
        <div class="quick-search-row">
          <div class="quick-search-row-info" data-open-product="${escapeHtml(item.id)}">
            ${item.image
              ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />`
              : `<span class="quick-search-noimg" aria-hidden="true">D&amp;D</span>`}
            <div class="quick-search-row-text">
              <strong>${escapeHtml(item.name)}</strong>
              <small>${escapeHtml(priceStr)} &bull; <span class="quick-search-cat">${escapeHtml(cat ? cat.name : "")}</span></small>
            </div>
          </div>
          ${actionBtn}
        </div>
      `;
    }).join("") + `
      <button type="button" class="btn btn-outline-navy" id="dropdownSeeAllResults" style="width:100%; margin-top:0.4rem; padding:0.48rem; font-size:0.78rem;">
        View all ${allMatches.length} matching item${allMatches.length === 1 ? "" : "s"} in Menu &rarr;
      </button>
    `;
    els.quickSearchDropdown.hidden = false;
  }

  function setBottomNavActive(tabKey) {
    if (!els.mobileBottomNav) return;
    els.mobileBottomNav.querySelectorAll(".bnav-item").forEach((el) => {
      el.classList.toggle("is-active", el.getAttribute("data-bnav") === tabKey);
    });
  }

  function setupScrollBehaviors() {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-revealed"));
    }

    const sections = ["home", "menu", "order", "tiffin-service", "about", "location", "reviews"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          els.header.classList.toggle("is-scrolled", y > 24);
          els.backToTopBtn.classList.toggle("is-visible", y > 520);

          let activeId = "home";
          sections.forEach((sec) => {
            if (y >= sec.offsetTop - 130) activeId = sec.id;
          });
          els.navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
          });
          if (activeId === "home") setBottomNavActive("home");
          else if (activeId === "menu" || activeId === "special-offers") setBottomNavActive("categories");
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ========================================================================
     Event Delegation & Listeners
     ======================================================================== */
  function bindEvents() {
    let searchTimer = null;
    els.menuSearchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      if (els.heroSearchInput && els.heroSearchInput.value !== state.searchQuery) {
        els.heroSearchInput.value = state.searchQuery;
      }
      els.menuSearchClear.hidden = state.searchQuery.length === 0;
      if (els.heroSearchClear) els.heroSearchClear.hidden = state.searchQuery.length === 0;
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(renderMenuGrid, 90);
    });

    els.menuSearchClear.addEventListener("click", () => {
      state.searchQuery = "";
      els.menuSearchInput.value = "";
      if (els.heroSearchInput) els.heroSearchInput.value = "";
      els.menuSearchClear.hidden = true;
      if (els.heroSearchClear) els.heroSearchClear.hidden = true;
      if (els.quickSearchDropdown) els.quickSearchDropdown.hidden = true;
      renderMenuGrid();
      els.menuSearchInput.focus();
    });

    if (els.heroSearchInput) {
      els.heroSearchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        if (els.menuSearchInput && els.menuSearchInput.value !== state.searchQuery) {
          els.menuSearchInput.value = state.searchQuery;
        }
        if (els.heroSearchClear) els.heroSearchClear.hidden = state.searchQuery.length === 0;
        if (els.menuSearchClear) els.menuSearchClear.hidden = state.searchQuery.length === 0;
        renderQuickSearchDropdown(state.searchQuery);
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(renderMenuGrid, 90);
      });

      els.heroSearchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (els.quickSearchDropdown) els.quickSearchDropdown.hidden = true;
          document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
        }
      });
    }

    if (els.heroSearchClear) {
      els.heroSearchClear.addEventListener("click", () => {
        state.searchQuery = "";
        if (els.heroSearchInput) els.heroSearchInput.value = "";
        if (els.menuSearchInput) els.menuSearchInput.value = "";
        els.heroSearchClear.hidden = true;
        if (els.menuSearchClear) els.menuSearchClear.hidden = true;
        if (els.quickSearchDropdown) els.quickSearchDropdown.hidden = true;
        renderMenuGrid();
        els.heroSearchInput?.focus();
      });
    }

    els.resetMenuBtn.addEventListener("click", () => jumpToMenuCategory("all"));

    els.menuTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".menu-tab");
      if (!tab) return;
      state.activeCategory = tab.getAttribute("data-cat");
      renderCategoryStrip();
      renderMenuTabs();
      renderMenuGrid();
    });

    if (els.categoryStripGrid) {
      els.categoryStripGrid.addEventListener("click", (e) => {
        const bubble = e.target.closest("[data-strip-cat]");
        if (!bubble) return;
        jumpToMenuCategory(bubble.getAttribute("data-strip-cat"));
      });
    }

    els.footerCategoryLinks.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-footer-cat]");
      if (btn) jumpToMenuCategory(btn.getAttribute("data-footer-cat"));
    });

    document.addEventListener("click", (e) => {
      const heroAdd = e.target.closest("[data-hero-add]");
      if (heroAdd) {
        const id = heroAdd.getAttribute("data-hero-add");
        const item = ITEM_MAP.get(id);
        if (item) {
          const size = getSelectedSize(item);
          updateCartQty(id, size, 1);
          showToast(`Added ${item.name}${size ? ` (${size})` : ""}`);
        }
        return;
      }

      const heroExplore = e.target.closest("[data-hero-explore]");
      if (heroExplore) {
        jumpToMenuCategory("all");
        return;
      }

      const quickAdd = e.target.closest("[data-quick-add]");
      if (quickAdd) {
        const id = quickAdd.getAttribute("data-quick-add");
        const item = ITEM_MAP.get(id);
        if (item) {
          const size = getSelectedSize(item);
          updateCartQty(id, size, 1);
          showToast(`Added ${item.name}${size ? ` (${size})` : ""} to your order`);
        }
        return;
      }

      const jumpCat = e.target.closest("[data-jump-cat]");
      if (jumpCat) {
        jumpToMenuCategory(jumpCat.getAttribute("data-jump-cat"));
        return;
      }

      const sizeBtn = e.target.closest("[data-pizza-id][data-size]");
      if (sizeBtn) {
        const pizzaId = sizeBtn.getAttribute("data-pizza-id");
        state.pizzaSizes[pizzaId] = sizeBtn.getAttribute("data-size");
        updateCardInPlace(pizzaId);
        renderSpecials();
        return;
      }

      const addBtn = e.target.closest("[data-add-item]");
      if (addBtn) {
        const itemId = addBtn.getAttribute("data-add-item");
        const size = addBtn.getAttribute("data-size") || null;
        const item = ITEM_MAP.get(itemId);
        updateCartQty(itemId, size, 1);
        if (item) showToast(`Added ${item.name}${size ? ` (${size})` : ""}`);
        return;
      }

      const openProd = e.target.closest("[data-open-product]");
      if (openProd) {
        if (els.quickSearchDropdown) els.quickSearchDropdown.hidden = true;
        openProductModal(openProd.getAttribute("data-open-product"));
        return;
      }

      const popChip = e.target.closest("[data-quick-search]");
      if (popChip) {
        const q = popChip.getAttribute("data-quick-search") || "";
        state.searchQuery = q;
        if (els.heroSearchInput) els.heroSearchInput.value = q;
        if (els.menuSearchInput) els.menuSearchInput.value = q;
        if (els.heroSearchClear) els.heroSearchClear.hidden = false;
        if (els.menuSearchClear) els.menuSearchClear.hidden = false;
        if (els.quickSearchDropdown) els.quickSearchDropdown.hidden = true;
        renderMenuGrid();
        document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
        return;
      }

      if (e.target.closest("#dropdownSeeAllResults")) {
        if (els.quickSearchDropdown) els.quickSearchDropdown.hidden = true;
        document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
        return;
      }

      if (els.quickSearchDropdown && !els.quickSearchDropdown.hidden && !e.target.closest(".app-search-shell")) {
        els.quickSearchDropdown.hidden = true;
      }

      const removeBtn = e.target.closest("[data-remove-cart-item]");
      if (removeBtn) {
        const itemId = removeBtn.getAttribute("data-remove-cart-item");
        const size = removeBtn.getAttribute("data-size") || null;
        updateCartQty(itemId, size, -999);
        showToast("Item removed from basket");
        return;
      }

      const qtyBtn = e.target.closest("[data-qty-delta]");
      if (qtyBtn) {
        const itemId = qtyBtn.getAttribute("data-item-id");
        const size = qtyBtn.getAttribute("data-size") || null;
        updateCartQty(itemId, size, Number(qtyBtn.getAttribute("data-qty-delta")));
      }
    });

    els.navCartBtn.addEventListener("click", () => setCartDrawer(true));
    els.cartCloseBtn.addEventListener("click", () => setCartDrawer(false));
    els.cartBackdrop.addEventListener("click", () => setCartDrawer(false));
    els.clearCartInlineBtn.addEventListener("click", () => {
      state.cart = {};
      saveCart();
      renderCartUI();
      renderMenuGrid();
      renderSpecials();
      showToast("Order basket cleared");
    });

    els.inlineWhatsappCheckout.addEventListener("click", () => openWhatsAppOrder(false));
    els.drawerWhatsappCheckout.addEventListener("click", () => openWhatsAppOrder(true));
    els.sectionWhatsappOrderBtn.addEventListener("click", () => openWhatsAppOrder(true));
    els.floatingWhatsappBtn.addEventListener("click", () => openWhatsAppOrder(true));

    [
      [els.orderCustomerName, els.drawerCustomerName],
      [els.orderCustomerPhone, els.drawerCustomerPhone],
      [els.orderDeliveryAddress, els.drawerDeliveryAddress],
      [els.orderNotes, els.drawerOrderNotes]
    ].forEach(([inlineEl, drawerEl]) => {
      if (inlineEl) {
        inlineEl.addEventListener("input", () => {
          if (drawerEl) drawerEl.value = inlineEl.value;
          saveCustomerToStorage();
        });
      }
      if (drawerEl) {
        drawerEl.addEventListener("input", () => {
          if (inlineEl) inlineEl.value = drawerEl.value;
          saveCustomerToStorage();
        });
      }
    });

    if (els.backendOrderForm) {
      els.backendOrderForm.addEventListener("submit", handleBackendOrderSubmit);
    }
    if (els.drawerOrderForm) {
      els.drawerOrderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        openWhatsAppOrder(true);
      });
    }
    if (els.inquiryForm) {
      els.inquiryForm.addEventListener("submit", handleInquirySubmit);
    }
    if (els.reviewForm) {
      els.reviewForm.addEventListener("submit", handleReviewSubmit);
    }
    const toggleUiTheme = () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyUiTheme(next);
      showToast(next === "dark" ? "Dark mode enabled" : "Light mode enabled");
    };
    if (els.themeToggleBtn) {
      els.themeToggleBtn.addEventListener("click", toggleUiTheme);
    }
    if (els.mobileThemeToggleBtn) {
      els.mobileThemeToggleBtn.addEventListener("click", () => {
        toggleUiTheme();
        setMobileDrawer(false);
      });
    }
    if (els.mobileBarBtn) {
      els.mobileBarBtn.addEventListener("click", () => setCartDrawer(true));
    }

    if (els.outletSelectorBtn) {
      els.outletSelectorBtn.addEventListener("click", openAccountModal);
    }
    if (els.profileTriggerBtn) {
      els.profileTriggerBtn.addEventListener("click", openAccountModal);
    }
    if (els.accountModalClose) {
      els.accountModalClose.addEventListener("click", closeAccountModal);
    }
    if (els.accountModal) {
      els.accountModal.addEventListener("click", (e) => {
        if (e.target === els.accountModal) closeAccountModal();
      });
    }
    document.querySelectorAll("[data-outlet-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyOutletMode(btn.getAttribute("data-outlet-mode"));
        showToast("Service preference updated");
      });
    });
    if (els.accountProfileForm) {
      els.accountProfileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (els.accName?.value || "").trim();
        const phone = (els.accPhone?.value || "").trim();
        const deliveryAddress = (els.accAddress?.value || "").trim();
        if (name.length < 2 || phone.replace(/[^0-9]/g, "").length < 10) {
          showToast("Enter valid Name & 10-digit Mobile");
          return;
        }
        setSyncedCustomerFields({ name, phone, deliveryAddress });
        saveCustomerToStorage();
        showToast("Delivery details saved!");
        closeAccountModal();
      });
    }

    if (els.productModalClose) {
      els.productModalClose.addEventListener("click", closeProductModal);
    }
    if (els.productModal) {
      els.productModal.addEventListener("click", (e) => {
        if (e.target === els.productModal) closeProductModal();
        const sheetSize = e.target.closest("[data-sheet-size]");
        if (sheetSize) {
          productSheet.size = sheetSize.getAttribute("data-sheet-size");
          renderProductModalState();
        }
      });
    }
    if (els.productModalQtyMinus) {
      els.productModalQtyMinus.addEventListener("click", () => {
        productSheet.qty = Math.max(1, productSheet.qty - 1);
        renderProductModalState();
      });
    }
    if (els.productModalQtyPlus) {
      els.productModalQtyPlus.addEventListener("click", () => {
        productSheet.qty = Math.min(50, productSheet.qty + 1);
        renderProductModalState();
      });
    }
    if (els.productModalAddBtn) {
      els.productModalAddBtn.addEventListener("click", () => {
        const item = ITEM_MAP.get(productSheet.itemId);
        if (!item) return;
        updateCartQty(item.id, productSheet.size, productSheet.qty);
        showToast(`Added ${productSheet.qty} × ${item.name} to cart`);
        closeProductModal();
      });
    }

    document.querySelectorAll("[data-legal]").forEach((btn) => {
      btn.addEventListener("click", () => openLegalModal(btn.getAttribute("data-legal")));
    });
    if (els.legalModalClose) {
      els.legalModalClose.addEventListener("click", closeLegalModal);
    }
    if (els.legalModal) {
      els.legalModal.addEventListener("click", (e) => {
        if (e.target === els.legalModal) closeLegalModal();
      });
    }

    if (els.bnavSearchBtn) {
      els.bnavSearchBtn.addEventListener("click", () => {
        setBottomNavActive("search");
        document.getElementById("searchSection")?.scrollIntoView({ behavior: "smooth" });
        window.setTimeout(() => els.heroSearchInput?.focus(), 260);
      });
    }
    if (els.bnavOrdersBtn) {
      els.bnavOrdersBtn.addEventListener("click", () => {
        setBottomNavActive("orders");
        openAccountModal();
      });
    }
    if (els.bnavCartBtn) {
      els.bnavCartBtn.addEventListener("click", () => {
        setBottomNavActive("cart");
        setCartDrawer(true);
      });
    }
    if (els.mobileBottomNav) {
      els.mobileBottomNav.querySelectorAll("a.bnav-item").forEach((a) => {
        a.addEventListener("click", () => setBottomNavActive(a.getAttribute("data-bnav")));
      });
    }

    els.mobileMenuOpen.addEventListener("click", () => setMobileDrawer(true));
    els.mobileMenuClose.addEventListener("click", () => setMobileDrawer(false));
    els.mobileBackdrop.addEventListener("click", () => setMobileDrawer(false));
    document.querySelectorAll(".mobile-nav-item").forEach((item) => {
      item.addEventListener("click", () => setMobileDrawer(false));
    });

    els.lightboxClose.addEventListener("click", closeLightbox);
    els.lightboxPrev.addEventListener("click", () => openLightbox(state.lightboxIndex - 1));
    els.lightboxNext.addEventListener("click", () => openLightbox(state.lightboxIndex + 1));
    els.lightbox.addEventListener("click", (e) => {
      if (e.target === els.lightbox) closeLightbox();
    });

    if (els.waConfirmCloseBtn) {
      els.waConfirmCloseBtn.addEventListener("click", () => setWaConfirmModal(false));
    }
    if (els.waConfirmModal) {
      els.waConfirmModal.addEventListener("click", (e) => {
        if (e.target === els.waConfirmModal) setWaConfirmModal(false);
      });
    }
    if (els.waConfirmCopyBtn) {
      els.waConfirmCopyBtn.addEventListener("click", async () => {
        if (!latestWaConfirmationText) return;
        try {
          await navigator.clipboard.writeText(latestWaConfirmationText);
          showToast("Order details copied!");
        } catch {
          showToast("Order details ready — tap Send on WhatsApp.");
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (els.productModal?.classList.contains("is-open")) closeProductModal();
        if (els.accountModal?.classList.contains("is-open")) closeAccountModal();
        if (els.legalModal?.classList.contains("is-open")) closeLegalModal();
        if (els.waConfirmModal?.classList.contains("is-open")) setWaConfirmModal(false);
        if (els.lightbox.classList.contains("is-open")) closeLightbox();
        if (els.cartDrawer.classList.contains("is-open")) setCartDrawer(false);
        if (els.mobileDrawer.classList.contains("is-open")) setMobileDrawer(false);
      } else if (els.lightbox.classList.contains("is-open")) {
        if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
        if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
      }
    });

    els.backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  async function syncWithBackendCMS() {
    if (window.location.protocol === "file:") return;
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !Array.isArray(data.items) || !Array.isArray(data.categories)) return;

      if (data.config) CONFIG = data.config;
      if (Array.isArray(data.heroSlides) && data.heroSlides.length > 0) HERO_SLIDES = data.heroSlides;
      CATEGORIES = data.categories;
      MENU_ITEMS = data.items;
      if (Array.isArray(data.cravings)) CRAVINGS = data.cravings;
      if (Array.isArray(data.specialDishIds)) SPECIAL_IDS = data.specialDishIds;
      if (Array.isArray(data.gallery)) GALLERY = data.gallery;

      CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));
      ITEM_MAP = new Map(MENU_ITEMS.map((item) => [item.id, item]));
      MENU_ITEMS.forEach((item) => {
        const def = getDefaultSize(item);
        if (def && (!state.pizzaSizes[item.id] || !Object.prototype.hasOwnProperty.call(item.sizes, state.pizzaSizes[item.id]))) {
          state.pizzaSizes[item.id] = def;
        }
      });

      if (state.activeCategory !== "all" && !CATEGORY_MAP.has(state.activeCategory)) {
        state.activeCategory = CATEGORIES[0]?.id || "all";
      }

      applyBrandAndTheme(CONFIG);
      renderHeroCarousel();
      renderCategoryStrip();
      renderCravings();
      renderMenuTabs();
      renderMenuGrid();
      renderSpecials();
      renderGallery();
      renderFooterCategories();
      renderCartUI();
      if (els.menuSkeleton) els.menuSkeleton.hidden = true;
    } catch {
      if (els.menuSkeleton) els.menuSkeleton.hidden = true;
      // Keep static fallback if backend unreachable
    }
  }

  function init() {
    const urlCat = new URLSearchParams(window.location.search).get("category");
    if (urlCat && (urlCat === "all" || CATEGORY_MAP.has(urlCat))) {
      state.activeCategory = urlCat;
    }
    loadSavedCustomer();
    applyOutletMode(getOutletMode());
    applyUiTheme(getUiTheme());
    renderHeroCarousel();
    renderCategoryStrip();
    renderCravings();
    renderMenuTabs();
    renderMenuGrid();
    renderSpecials();
    renderGallery();
    renderFooterCategories();
    renderCartUI();
    renderReviews();
    renderRecentOrders();
    bindEvents();
    setupScrollBehaviors();
    syncWithBackendCMS();
    if (urlCat) {
      window.setTimeout(() => {
        document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }

  init();
})();
