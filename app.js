(() => {
  "use strict";

  const DATA = window.DC_DATA;

  if (!DATA) {
    console.error("DermaCare data failed to load.");
    return;
  }

  const STORAGE_KEY = "dermacare.v2";
  const MAX_SELECTED = 8;
  const MAX_COMPARE = 4;
  const CHECKER_KEYS = [
    "retinoid",
    "aha",
    "bha",
    "pha",
    "vitamin_c",
    "benzoyl_peroxide",
    "azelaic",
    "niacinamide"
  ];
  const LIBRARY_FILTERS = ["All", "Actives", "Hydration", "Barrier", "Soothing", "Protection"];

  const fallbackProducts = [
    {
      code: "local-cleanser",
      name: "Gentle Gel Cleanser",
      brand: "DermaCare example",
      category: "cleanser",
      categoryLabel: "GEL",
      ingredients: "glycerin, panthenol, niacinamide",
      ingredientsPreview: "glycerin, panthenol, niacinamide",
      image: "assets/product-cleanser.jpg",
      source: "Local example",
      sourceUrl: "",
      sourceRating: null,
      matchScore: 78,
      matchLabel: "Good match",
      matchReasons: ["gentle cleansing support", "niacinamide for oil balance"],
      note: "A labelled local example, not a live listing.",
      modifiedAt: null
    },
    {
      code: "local-bha",
      name: "BHA Pore Care Treatment",
      brand: "DermaCare example",
      category: "treatment",
      categoryLabel: "BHA",
      ingredients: "salicylic acid, niacinamide, green tea",
      ingredientsPreview: "salicylic acid, niacinamide, green tea",
      image: "assets/product-serum.jpg",
      source: "Local example",
      sourceUrl: "",
      sourceRating: null,
      matchScore: 80,
      matchLabel: "Good match",
      matchReasons: ["BHA for clogged pores", "niacinamide for redness"],
      note: "A labelled local example, not a live listing.",
      modifiedAt: null
    },
    {
      code: "local-cream",
      name: "Ceramide Barrier Cream",
      brand: "DermaCare example",
      category: "moisturizer",
      categoryLabel: "CRM",
      ingredients: "ceramide, glycerin, panthenol, squalane",
      ingredientsPreview: "ceramide, glycerin, panthenol, squalane",
      image: "assets/product-moisturizer.jpg",
      source: "Local example",
      sourceUrl: "",
      sourceRating: null,
      matchScore: 82,
      matchLabel: "Strong match",
      matchReasons: ["ceramides for barrier support", "comforting hydration"],
      note: "A labelled local example, not a live listing.",
      modifiedAt: null
    },
    {
      code: "local-vitamin-c",
      name: "Vitamin C Brightening Serum",
      brand: "DermaCare example",
      category: "treatment",
      categoryLabel: "VIT",
      ingredients: "vitamin c, ferulic acid, glycerin",
      ingredientsPreview: "vitamin c, ferulic acid, glycerin",
      image: "assets/products-pink-flatlay.jpg",
      source: "Local example",
      sourceUrl: "",
      sourceRating: null,
      matchScore: 76,
      matchLabel: "Good match",
      matchReasons: ["antioxidant support for dullness"],
      note: "A labelled local example, not a live listing.",
      modifiedAt: null
    },
    {
      code: "local-serum",
      name: "Barrier Support Serum",
      brand: "DermaCare example",
      category: "treatment",
      categoryLabel: "SER",
      ingredients: "niacinamide, panthenol, ceramide",
      ingredientsPreview: "niacinamide, panthenol, ceramide",
      image: "assets/product-serum.jpg",
      source: "Local example",
      sourceUrl: "",
      sourceRating: null,
      matchScore: 79,
      matchLabel: "Good match",
      matchReasons: ["barrier and hydration support"],
      note: "A labelled local example, not a live listing.",
      modifiedAt: null
    },
    {
      code: "local-spf",
      name: "Daily Broad Spectrum SPF",
      brand: "DermaCare example",
      category: "sunscreen",
      categoryLabel: "SPF",
      ingredients: "zinc oxide, glycerin",
      ingredientsPreview: "zinc oxide, glycerin",
      image: "assets/product-spf.jpg",
      source: "Local example",
      sourceUrl: "",
      sourceRating: null,
      matchScore: 74,
      matchLabel: "Good match",
      matchReasons: ["mineral UV protection", "suitable for sensitive routines"],
      note: "A labelled local example, not a live listing.",
      modifiedAt: null
    }
  ];

  const categoryImages = {
    cleanser: "assets/product-cleanser.jpg",
    treatment: "assets/product-serum.jpg",
    moisturizer: "assets/product-moisturizer.jpg",
    sunscreen: "assets/product-spf.jpg"
  };

  const categoryLabels = {
    cleanser: "Cleanser",
    treatment: "Treatment",
    moisturizer: "Moisturizer",
    sunscreen: "Sunscreen",
    all: "All products"
  };

  const els = {
    body: document.body,
    header: document.querySelector(".site-header"),
    menuToggle: document.querySelector(".menu-toggle"),
    mainNav: document.querySelector("#mainNav"),
    headerSearch: document.querySelector("#headerSearch"),
    wishlistBtn: document.querySelector("#wishlistBtn"),
    wishlistCount: document.querySelector("#wishlistCount"),
    routineCount: document.querySelector("#routineCount"),
    form: document.querySelector("#skinForm"),
    wizardBar: document.querySelector("#wizardBar"),
    wizardProgress: document.querySelector("#wizardProgress"),
    wizardHint: document.querySelector("#wizardHint"),
    wizardBack: document.querySelector("#wizardBack"),
    wizardNext: document.querySelector("#wizardNext"),
    wizardSubmit: document.querySelector("#wizardSubmit"),
    wizardReview: document.querySelector("#wizardReview"),
    stepError: document.querySelector("#stepError"),
    stepIndicators: Array.from(document.querySelectorAll("[data-step-indicator]")),
    wizardPanels: Array.from(document.querySelectorAll("[data-panel]")),
    focusTitle: document.querySelector("#focusTitle"),
    focusSummary: document.querySelector("#focusSummary"),
    ingredientList: document.querySelector("#ingredientList"),
    cautionBox: document.querySelector("#cautionBox"),
    dashGreeting: document.querySelector("#dashGreeting"),
    dashEdit: document.querySelector("#dashEdit"),
    dashProfileTag: document.querySelector("#dashProfileTag"),
    dashProfile: document.querySelector("#dashProfile"),
    dashChips: document.querySelector("#dashChips"),
    dashIngredients: document.querySelector("#dashIngredients"),
    dashRoutine: document.querySelector("#dashRoutine"),
    dashStats: document.querySelector("#dashStats"),
    dashRecent: document.querySelector("#dashRecent"),
    productSearch: document.querySelector("#productSearch"),
    sortSelect: document.querySelector("#sortSelect"),
    clearFilters: document.querySelector("#clearFilters"),
    sourceStatus: document.querySelector("#sourceStatus"),
    liveCount: document.querySelector("#liveCount"),
    topMatch: document.querySelector("#topMatch"),
    resultSummary: document.querySelector("#resultSummary"),
    productGrid: document.querySelector("#productGrid"),
    filterButtons: Array.from(document.querySelectorAll("[data-filter]")),
    compareTray: document.querySelector("#compareTray"),
    compareCount: document.querySelector("#compareCount"),
    compareClear: document.querySelector("#compareClear"),
    compareOpen: document.querySelector("#compareOpen"),
    compareModal: document.querySelector("#compareModal"),
    compareClose: document.querySelector("#compareClose"),
    compareBody: document.querySelector("#compareBody"),
    productModal: document.querySelector("#productModal"),
    productModalClose: document.querySelector("#productModalClose"),
    productModalTitle: document.querySelector("#productModalTitle"),
    productModalBody: document.querySelector("#productModalBody"),
    morningRoutine: document.querySelector("#morningRoutine"),
    nightRoutine: document.querySelector("#nightRoutine"),
    routineWarnings: document.querySelector("#routineWarnings"),
    patchTest: document.querySelector("#patchTest"),
    selectedProducts: document.querySelector("#selectedProducts"),
    routineWeekly: document.querySelector("#routineWeekly"),
    trackerSummary: document.querySelector("#trackerSummary"),
    routineProgressChip: document.querySelector("#routineProgressChip"),
    checkerChips: document.querySelector("#checkerChips"),
    checkerSelected: document.querySelector("#checkerSelected"),
    checkerResults: document.querySelector("#checkerResults"),
    checkerCheck: document.querySelector("#checkerCheck"),
    checkerClear: document.querySelector("#checkerClear"),
    journalForm: document.querySelector("#journalForm"),
    journalDate: document.querySelector("#journalDate"),
    journalCondition: document.querySelector("#journalCondition"),
    journalNotes: document.querySelector("#journalNotes"),
    journalSummary: document.querySelector("#journalSummary"),
    journalList: document.querySelector("#journalList"),
    libraryFilters: document.querySelector("#libraryFilters"),
    libraryGrid: document.querySelector("#libraryGrid"),
    drawerBackdrop: document.querySelector("#drawerBackdrop"),
    wishlistDrawer: document.querySelector("#wishlistDrawer"),
    wishlistClose: document.querySelector("#wishlistClose"),
    wishlistList: document.querySelector("#wishlistList"),
    wishlistEmpty: document.querySelector("#wishlistEmpty"),
    toastStack: document.querySelector("#toastStack"),
    heroPrev: document.querySelector("#heroPrev"),
    heroNext: document.querySelector("#heroNext"),
    heroDots: Array.from(document.querySelectorAll(".hero-dot")),
    heroSlides: Array.from(document.querySelectorAll(".hero-slide")),
    heroRoot: document.querySelector(".hero")
  };

  const state = loadState();
  const productIndex = new Map();
  const checkerSelected = new Set();
  let products = [];
  let activeFilter = state.filter || "all";
  let libraryFilter = "All";
  let wizardStep = 0;
  let compareCodes = [];
  let currentModal = null;
  let lastFocused = null;
  let fetchController = null;
  let heroIndex = 0;
  let heroTimer = null;

  function loadState() {
    const base = {
      profile: null,
      wishlist: [],
      selected: [],
      recent: [],
      tracker: {},
      journal: [],
      filter: "all"
    };

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      return {
        profile: normalizeProfile(parsed.profile),
        wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist.filter(isProductLike).slice(0, 60) : [],
        selected: Array.isArray(parsed.selected) ? parsed.selected.filter(isProductLike).slice(0, MAX_SELECTED) : [],
        recent: Array.isArray(parsed.recent) ? parsed.recent.filter(isProductLike).slice(0, 8) : [],
        tracker: sanitizeTracker(parsed.tracker),
        journal: Array.isArray(parsed.journal) ? parsed.journal.filter(isJournalEntry).slice(0, 120) : [],
        filter: ["all", "cleanser", "treatment", "moisturizer", "sunscreen"].includes(parsed.filter)
          ? parsed.filter
          : "all"
      };
    } catch {
      return base;
    }
  }

  function sanitizeTracker(tracker) {
    if (!tracker || typeof tracker !== "object" || Array.isArray(tracker)) return {};
    const clean = {};

    Object.entries(tracker).forEach(([key, value]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !Array.isArray(value)) return;
      clean[key] = Array.from(new Set(value.filter((item) => typeof item === "string"))).slice(0, 30);
    });

    return clean;
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast("Your browser could not save local data. Check private browsing settings.", "warning");
    }
  }

  function normalizeProfile(profile) {
    if (!profile || typeof profile !== "object") return null;
    const skinTypes = DATA.SKIN_TYPES.map((item) => item.value);
    const concerns = Object.keys(DATA.CONCERNS);
    const validActives = DATA.ACTIVE_OPTIONS.map((item) => item.value);

    if (!skinTypes.includes(profile.skinType) || !concerns.includes(profile.concern)) {
      return null;
    }

    return {
      skinType: profile.skinType,
      concern: profile.concern,
      sensitivity: ["low", "medium", "high"].includes(profile.sensitivity) ? profile.sensitivity : "medium",
      climate: DATA.CLIMATES[profile.climate] ? profile.climate : "humid",
      budget: DATA.BUDGETS[profile.budget] ? profile.budget : "budget",
      routine: DATA.ROUTINE_LEVELS[profile.routine] ? profile.routine : "minimal",
      actives: Array.isArray(profile.actives)
        ? Array.from(new Set(profile.actives.filter((item) => validActives.includes(item))))
        : [],
      secondaryConcerns: Array.isArray(profile.secondaryConcerns)
        ? Array.from(new Set(profile.secondaryConcerns.filter((item) => concerns.includes(item) && item !== profile.concern))).slice(0, 4)
        : []
    };
  }

  function isProductLike(product) {
    return Boolean(product && typeof product === "object" && product.code && product.name);
  }

  function isJournalEntry(entry) {
    return Boolean(entry && typeof entry === "object" && entry.id && entry.date);
  }

  function isProfileComplete(profile) {
    return Boolean(profile && profile.skinType && profile.concern);
  }

  function getFormProfile() {
    const formData = new FormData(els.form);
    return normalizeProfile({
      skinType: formData.get("skinType"),
      concern: formData.get("concern"),
      sensitivity: formData.get("sensitivity") || "medium",
      climate: formData.get("climate") || "humid",
      budget: formData.get("budget") || "budget",
      routine: formData.get("routine") || "minimal",
      actives: formData.getAll("actives"),
      secondaryConcerns: formData.getAll("secondaryConcerns")
    });
  }

  function applyProfileToForm(profile) {
    if (!profile) {
      setWizardStep(0, false);
      return;
    }

    const setRadio = (name, value) => {
      const input = els.form.querySelector(`input[name="${name}"][value="${cssEscape(value)}"]`);
      if (input) input.checked = true;
    };

    setRadio("skinType", profile.skinType);
    setRadio("concern", profile.concern);
    setRadio("sensitivity", profile.sensitivity || "medium");

    ["climate", "budget", "routine"].forEach((name) => {
      const field = els.form.elements.namedItem(name);
      if (field && profile[name]) field.value = profile[name];
    });

    els.form.querySelectorAll('input[name="actives"]').forEach((input) => {
      input.checked = (profile.actives || []).includes(input.value);
    });
    els.form.querySelectorAll('input[name="secondaryConcerns"]').forEach((input) => {
      input.checked = (profile.secondaryConcerns || []).includes(input.value);
    });

    setWizardStep(0, false);
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === "function") {
      return window.CSS.escape(String(value));
    }
    return String(value).replace(/["\\]/g, "\\$&");
  }

  function setWizardStep(step, focus = true) {
    wizardStep = Math.max(0, Math.min(2, Number(step) || 0));

    els.wizardPanels.forEach((panel, index) => {
      const active = index === wizardStep;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    els.stepIndicators.forEach((indicator, index) => {
      indicator.classList.toggle("is-active", index === wizardStep);
      indicator.classList.toggle("is-complete", index < wizardStep);
      if (index === wizardStep) {
        indicator.setAttribute("aria-current", "step");
      } else {
        indicator.removeAttribute("aria-current");
      }
    });

    const progress = wizardStep + 1;
    if (els.wizardBar) {
      els.wizardBar.setAttribute("aria-valuenow", String(progress));
      els.wizardBar.setAttribute(
        "aria-label",
        `Step ${progress} of 3: ${["Skin", "Routine", "Review"][wizardStep]}`
      );
    }
    if (els.wizardProgress) {
      els.wizardProgress.dataset.step = String(wizardStep);
    }

    if (els.wizardHint) {
      els.wizardHint.textContent = [
        "Start with your skin type and main concern.",
        "Tell us about sensitivity, climate, and what you already use.",
        "Add any secondary concerns, then generate your plan."
      ][wizardStep];
    }

    if (els.wizardBack) els.wizardBack.disabled = wizardStep === 0;
    if (els.wizardNext) els.wizardNext.hidden = wizardStep === 2;
    if (els.wizardSubmit) els.wizardSubmit.hidden = wizardStep !== 2;
    hideStepError();

    if (wizardStep === 2) renderWizardReview();

    if (focus) {
      const activePanel = els.wizardPanels[wizardStep];
      const firstField = activePanel?.querySelector("input, select, textarea, button");
      if (firstField && focus !== false) {
        window.requestAnimationFrame(() => firstField.focus({ preventScroll: true }));
      }
    }
  }

  function showStepError(message) {
    if (!els.stepError) return;
    els.stepError.textContent = message;
    els.stepError.hidden = false;
  }

  function hideStepError() {
    if (!els.stepError) return;
    els.stepError.hidden = true;
    els.stepError.textContent = "";
  }

  function validateCurrentStep() {
    if (wizardStep !== 0) return true;
    const draft = getFormProfile();
    if (!draft || !draft.skinType || !draft.concern) {
      showStepError("Choose your skin type and main concern to continue.");
      const missing = els.form.querySelector(
        !draft || !draft.skinType ? 'input[name="skinType"]' : 'input[name="concern"]'
      );
      missing?.focus();
      return false;
    }
    hideStepError();
    return true;
  }

  function renderWizardReview() {
    if (!els.wizardReview) return;
    const draft = getFormProfile();
    const skinType = DATA.SKIN_TYPES.find((item) => item.value === draft?.skinType);
    const concern = draft ? DATA.CONCERNS[draft.concern] : null;
    const sensitivity = draft?.sensitivity || "medium";
    const climate = draft ? DATA.CLIMATES[draft.climate]?.label : "";
    const budget = draft ? DATA.BUDGETS[draft.budget]?.label : "";
    const routine = draft ? DATA.ROUTINE_LEVELS[draft.routine]?.label : "";
    const activeLabels = (draft?.actives || [])
      .map((key) => DATA.ACTIVE_OPTIONS.find((item) => item.value === key)?.label || key)
      .join(", ");
    const secondaryLabels = (draft?.secondaryConcerns || [])
      .map((key) => DATA.CONCERNS[key]?.short || key)
      .join(", ");

    if (!draft) {
      els.wizardReview.innerHTML = `<p class="empty-inline">Complete steps 1 and 2 to review your plan.</p>`;
      return;
    }

    const items = [
      ["Skin type", skinType?.label || "Not set"],
      ["Main concern", concern?.label || "Not set"],
      ["Sensitivity", capitalize(sensitivity)],
      ["Climate", climate || "Not set"],
      ["Budget", budget || "Not set"],
      ["Current routine", routine || "Not set"],
      ["Actives in use", activeLabels || "None selected"],
      ["Other concerns", secondaryLabels || "None selected"]
    ];

    els.wizardReview.innerHTML = `
      <h3>Your skin profile</h3>
      <div class="review-grid">
        ${items
          .map(
            ([label, value]) => `
              <div class="review-item">
                <span>${escapeHtml(label)}</span>
                <strong>${escapeHtml(value)}</strong>
              </div>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderFocus(profile) {
    const concern = profile ? DATA.CONCERNS[profile.concern] : null;

    if (!concern) {
      els.focusTitle.textContent = "Your ingredient focus appears here";
      els.focusSummary.textContent = "Choose your skin type and main concern to see the ingredient focus.";
      els.ingredientList.innerHTML = `<p class="empty-inline">Your matched ingredient focus will appear after step 1.</p>`;
      els.cautionBox.innerHTML = `<strong>Before you start</strong><p>Patch test new products and introduce one active at a time.</p>`;
      return;
    }

    els.focusTitle.textContent = concern.focus;
    els.focusSummary.textContent = concern.summary;
    els.ingredientList.innerHTML = concern.ingredients
      .map(
        (item) => `
          <div class="ingredient-pill">
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.why)}</span>
          </div>
        `
      )
      .join("");

    const notes = [];
    if (profile.skinType === "sensitive" || profile.sensitivity === "high") {
      notes.push("High sensitivity selected: introduce one new product at a time and patch test before using actives widely.");
    }
    if (profile.routine === "advanced" || (profile.actives || []).length >= 2) {
      notes.push("You already use several actives, so add nothing new at the same time.");
    }
    if (DATA.CLIMATES[profile.climate]) notes.push(DATA.CLIMATES[profile.climate].note);
    if (DATA.BUDGETS[profile.budget]) notes.push(DATA.BUDGETS[profile.budget].note);
    if (concern.avoid?.length) notes.push(`Avoid: ${concern.avoid.join("; ")}.`);

    els.cautionBox.innerHTML = `
      <strong>Keep in mind</strong>
      <ul>${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("")}</ul>
    `;
  }

  function generateRoutine(profile) {
    if (!isProfileComplete(profile)) {
      return { morning: [], night: [], warnings: [], patch: "" };
    }

    const concern = DATA.CONCERNS[profile.concern];
    const sensitive = profile.skinType === "sensitive" || profile.sensitivity === "high";
    const dry = profile.skinType === "dry" || profile.concern === "barrier";
    const oily = profile.skinType === "oily";
    const cleanser = dry
      ? "Gentle cream cleanser"
      : oily
        ? "Low-foam gel cleanser"
        : "Gentle gel cleanser";
    const moisturizer = dry ? "Ceramide barrier cream" : "Lightweight gel moisturizer";
    const sunscreen =
      sensitive || profile.concern === "redness"
        ? "Mineral SPF 50"
        : "Broad-spectrum SPF 50";
    const nightFrequency = sensitive
      ? concern.night.sensitive
      : profile.routine === "none" || profile.routine === "minimal"
        ? concern.night.beginner
        : concern.night.regular;

    const morning = [
      {
        id: "am-cleanse",
        title: cleanser,
        detail: dry
          ? "Rinse with lukewarm water or cleanse gently, avoiding a tight feeling."
          : "Cleanse for 30 to 60 seconds, then pat dry.",
        tag: "Daily"
      },
      {
        id: "am-treat",
        title: concern.morningSerum,
        detail: "Apply before moisturizer. Introduce slowly if your skin is reactive.",
        tag: "Targeted"
      },
      {
        id: "am-moisturize",
        title: moisturizer,
        detail: "Apply to damp skin. Adjust the amount for your climate and comfort.",
        tag: "Daily"
      },
      {
        id: "am-protect",
        title: sunscreen,
        detail: "Use every morning and reapply every two hours outdoors.",
        tag: "Every morning"
      }
    ];

    const night = [
      {
        id: "pm-cleanse",
        title: cleanser,
        detail: "Remove sunscreen and daily buildup without scrubbing.",
        tag: "Daily"
      },
      {
        id: "pm-treat",
        title: concern.night.title,
        detail: `${capitalize(nightFrequency)}. Apply to dry skin unless the product says otherwise.`,
        tag: "Night active"
      },
      {
        id: "pm-moisturize",
        title: moisturizer,
        detail: "Use enough to keep skin comfortable overnight. Reduce the active if it stings.",
        tag: "Daily"
      }
    ];

    const warnings = [];
    const activeSet = new Set(profile.actives || []);
    const concernAvoid = (concern.avoid || []).join(" ");

    if (sensitive) {
      warnings.push({
        level: "caution",
        title: "Sensitive skin selected",
        detail: "Patch test for three nights and keep the routine simple before adding another active."
      });
    }
    if (profile.routine === "advanced" || (profile.actives || []).length >= 2) {
      warnings.push({
        level: "caution",
        title: "Do not add everything at once",
        detail: "You already use multiple actives. Keep one focused treatment and give your barrier recovery nights."
      });
    }
    if (activeSet.has("retinoid") && profile.concern === "aging") {
      warnings.push({
        level: "info",
        title: "You already use a retinoid",
        detail: "Keep your current retinoid frequency rather than adding a second one. Moisturize and use SPF daily."
      });
    }
    if (activeSet.has("bha") && profile.concern === "acne") {
      warnings.push({
        level: "info",
        title: "You already use BHA",
        detail: "Do not layer another exfoliant on the same night. If irritation appears, reduce to once weekly."
      });
    }
    if (activeSet.has("retinoid") && (concernAvoid.includes("BHA") || concernAvoid.includes("acids"))) {
      warnings.push({
        level: "caution",
        title: "Avoid stacking strong actives",
        detail: "Use your retinoid and exfoliating acid on separate nights, and skip the acid if skin is irritated."
      });
    }
    if (profile.climate === "dry" || profile.climate === "cold") {
      warnings.push({
        level: "info",
        title: "Adjust for a drier climate",
        detail: "Layer hydration and use a richer moisturizer at night if your skin feels tight."
      });
    }
    if (profile.climate === "humid") {
      warnings.push({
        level: "info",
        title: "Adjust for humidity",
        detail: "Choose lightweight layers during the day and avoid heavy occlusives under sunscreen."
      });
    }

    return {
      morning,
      night,
      warnings,
      patch: "Apply a new product to your jawline for three nights before using it widely. Stop if it stings, burns, or causes a rash."
    };
  }

  function renderRoutine() {
    const routine = generateRoutine(state.profile);

    if (!routine.morning.length) {
      els.morningRoutine.innerHTML = `<li class="routine-empty">Complete the skin check to build your morning routine.</li>`;
      els.nightRoutine.innerHTML = `<li class="routine-empty">Complete the skin check to build your night routine.</li>`;
      els.routineWarnings.innerHTML = `<p class="empty-inline">Your guidance will appear after the skin check.</p>`;
      els.patchTest.innerHTML = `<strong>Patch test reminder</strong><p>Introduce one new product at a time and patch test first.</p>`;
      els.routineProgressChip.textContent = "Complete the skin check";
      els.routineWeekly.innerHTML = `<p class="empty-inline">No routine to track yet.</p>`;
      els.trackerSummary.textContent = "Complete your skin check to start tracking consistency.";
      renderSelectedProducts(false);
      return;
    }

    const today = dateKey();
    const done = new Set(state.tracker[today] || []);

    els.morningRoutine.innerHTML = routine.morning.map((step) => routineStepMarkup(step, done)).join("");
    els.nightRoutine.innerHTML = routine.night.map((step) => routineStepMarkup(step, done)).join("");

    els.routineWarnings.innerHTML = routine.warnings.length
      ? routine.warnings
          .map(
            (warning) => `
              <div class="warning-item warning--${escapeAttr(warning.level)}">
                <strong>${escapeHtml(warning.title)}</strong>
                <p>${escapeHtml(warning.detail)}</p>
              </div>
            `
          )
          .join("")
      : `<p class="empty-inline">No special cautions beyond patch testing.</p>`;

    els.patchTest.innerHTML = `
      <strong>Patch test reminder</strong>
      <p>${escapeHtml(routine.patch)}</p>
    `;

    updateRoutineProgress();
    renderSelectedProducts(false);
  }

  function routineStepMarkup(step, doneSet) {
    const checked = doneSet.has(step.id);
    return `
      <li class="routine-step ${checked ? "is-done" : ""}">
        <label class="step-check">
          <input type="checkbox" data-step-id="${escapeAttr(step.id)}" ${checked ? "checked" : ""} />
          <span class="step-check-box" aria-hidden="true"></span>
          <span class="sr-only">Mark ${escapeHtml(step.title)} complete</span>
        </label>
        <div class="step-copy">
          <div class="step-title-row">
            <strong>${escapeHtml(step.title)}</strong>
            <span class="step-tag">${escapeHtml(step.tag)}</span>
          </div>
          <p>${escapeHtml(step.detail)}</p>
        </div>
      </li>
    `;
  }

  function updateRoutineProgress() {
    const routine = generateRoutine(state.profile);
    const steps = [...routine.morning, ...routine.night];

    if (!steps.length) {
      els.routineProgressChip.textContent = "Complete the skin check";
      return;
    }

    const today = dateKey();
    const doneIds = new Set(state.tracker[today] || []);
    const done = steps.filter((step) => doneIds.has(step.id)).length;

    els.routineProgressChip.textContent = `${done} / ${steps.length} steps done today`;

    document.querySelectorAll("[data-step-id]").forEach((input) => {
      const stepId = input.dataset.stepId;
      const checked = doneIds.has(stepId);
      input.checked = checked;
      input.closest(".routine-step")?.classList.toggle("is-done", checked);
    });

    renderWeekly(steps);
    renderDashboard();
  }

  function toggleRoutineStep(stepId, checked) {
    const today = dateKey();
    const done = new Set(state.tracker[today] || []);
    if (checked) done.add(stepId);
    else done.delete(stepId);
    state.tracker[today] = Array.from(done);
    saveState();
    updateRoutineProgress();
  }

  function renderWeekly(steps) {
    if (!steps.length) {
      els.routineWeekly.innerHTML = `<p class="empty-inline">No routine to track yet.</p>`;
      els.trackerSummary.textContent = "Complete your skin check to start tracking consistency.";
      return;
    }

    const days = [];
    let totalDone = 0;
    let totalPossible = 0;

    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = dateKey(date);
      const doneIds = new Set(state.tracker[key] || []);
      const done = steps.filter((step) => doneIds.has(step.id)).length;
      totalDone += done;
      totalPossible += steps.length;
      days.push({
        key,
        label: date.toLocaleDateString(undefined, { weekday: "short" }),
        done,
        total: steps.length,
        today: offset === 0,
        complete: done === steps.length
      });
    }

    els.routineWeekly.innerHTML = days
      .map(
        (day) => `
          <div class="weekly-day ${day.today ? "is-today" : ""} ${day.complete ? "is-complete" : ""}" title="${escapeAttr(day.key)}: ${day.done} of ${day.total} steps">
            <span>${escapeHtml(day.today ? "Today" : day.label)}</span>
            <b>${day.done}/${day.total}</b>
          </div>
        `
      )
      .join("");

    const percent = totalPossible ? Math.round((totalDone / totalPossible) * 100) : 0;
    els.trackerSummary.textContent = `${percent}% of routine steps completed over the last seven days.`;
  }

  function renderDashboard() {
    const profile = state.profile;
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

    if (!isProfileComplete(profile)) {
      els.dashGreeting.textContent = "Answer the skin check to personalise this space.";
      els.dashProfileTag.textContent = "Not set";
      els.dashProfile.innerHTML = `<p class="empty-inline">Your skin type, concern, sensitivity, and routine will appear here.</p>`;
      els.dashChips.innerHTML = "";
      els.dashIngredients.innerHTML = `<p class="empty-inline">Matched ingredients will appear after your skin check.</p>`;
      els.dashRoutine.innerHTML = `<p class="empty-inline">Generate a plan to see today's routine.</p>`;
      els.dashStats.innerHTML = [
        ["0", "journal entries"],
        ["0", "steps done today"],
        [String(state.wishlist.length), "saved products"],
        [String(state.selected.length), "routine products"]
      ]
        .map(
          ([value, label]) => `
            <div class="dash-stat">
              <strong>${escapeHtml(value)}</strong>
              <span>${escapeHtml(label)}</span>
            </div>
          `
        )
        .join("");
      renderMiniProducts(els.dashRecent, state.recent, "Products you open will appear here.");
      return;
    }

    const skinType = DATA.SKIN_TYPES.find((item) => item.value === profile.skinType);
    const concern = DATA.CONCERNS[profile.concern];
    const routine = generateRoutine(profile);
    const today = dateKey();
    const done = new Set(state.tracker[today] || []);
    const steps = [...routine.morning, ...routine.night];
    const doneCount = steps.filter((step) => done.has(step.id)).length;

    els.dashGreeting.textContent = `${greeting}. Your ${skinType?.label.toLowerCase() || ""} skin plan is ready.`;
    els.dashProfileTag.textContent = "Complete";

    els.dashProfile.innerHTML = [
      ["Skin type", skinType?.label || "Not set"],
      ["Main concern", concern.label],
      ["Sensitivity", capitalize(profile.sensitivity)],
      ["Climate", DATA.CLIMATES[profile.climate]?.label || "Not set"],
      ["Budget", DATA.BUDGETS[profile.budget]?.label || "Not set"],
      ["Routine level", DATA.ROUTINE_LEVELS[profile.routine]?.label || "Not set"]
    ]
      .map(
        ([label, value]) => `
          <div class="profile-line">
            <span>${escapeHtml(label)}</span>
            <strong>${escapeHtml(value)}</strong>
          </div>
        `
      )
      .join("");

    const chips = [
      ...(profile.actives || []).map((key) => DATA.ACTIVE_OPTIONS.find((item) => item.value === key)?.label || key),
      ...(profile.secondaryConcerns || []).map((key) => DATA.CONCERNS[key]?.short || key)
    ];

    els.dashChips.innerHTML = chips.length
      ? chips.map((label) => `<span class="dash-chip">${escapeHtml(label)}</span>`).join("")
      : `<span class="dash-chip dash-chip--quiet">No actives selected</span>`;

    els.dashIngredients.innerHTML = concern.ingredients
      .map(
        (item, index) => `
          <div class="dash-ingredient">
            <span>${String(index + 1).padStart(2, "0")}</span>
            <div>
              <strong>${escapeHtml(item.name)}</strong>
              <p>${escapeHtml(item.why)}</p>
            </div>
          </div>
        `
      )
      .join("");

    els.dashRoutine.innerHTML = `
      <div class="dash-routine-group">
        <span class="routine-mini-badge">AM</span>
        <div>
          ${routine.morning
            .slice(0, 4)
            .map((step) => `<span class="dash-routine-line">${escapeHtml(step.title)}</span>`)
            .join("")}
        </div>
      </div>
      <div class="dash-routine-group">
        <span class="routine-mini-badge routine-mini-badge--pm">PM</span>
        <div>
          ${routine.night
            .map((step) => `<span class="dash-routine-line">${escapeHtml(step.title)}</span>`)
            .join("")}
        </div>
      </div>
      <p class="dash-routine-note">${doneCount} of ${steps.length} steps completed today.</p>
    `;

    els.dashStats.innerHTML = [
      [String(state.journal.length), "journal entries"],
      [`${doneCount}/${steps.length}`, "steps done today"],
      [String(state.wishlist.length), "saved products"],
      [String(state.selected.length), "routine products"]
    ]
      .map(
        ([value, label]) => `
          <div class="dash-stat">
            <strong>${escapeHtml(value)}</strong>
            <span>${escapeHtml(label)}</span>
          </div>
        `
      )
      .join("");

    renderMiniProducts(els.dashRecent, state.recent, "Products you open will appear here.");
  }

  function renderMiniProducts(container, items, emptyMessage) {
    if (!container) return;
    if (!items.length) {
      container.innerHTML = `<p class="empty-inline">${escapeHtml(emptyMessage)}</p>`;
      return;
    }

    container.innerHTML = items
      .slice(0, 4)
      .map((product) => {
        rememberProduct(product);
        const image = product.image || categoryImages[product.category] || categoryImages.treatment;
        return `
          <button class="mini-card" type="button" data-details-code="${escapeAttr(product.code)}">
            <img src="${escapeAttr(image)}" alt="" loading="lazy" data-fallback="${escapeAttr(categoryImages[product.category] || categoryImages.treatment)}" />
            <span>
              <strong>${escapeHtml(product.name)}</strong>
              <small>${escapeHtml(product.brand || "Unknown brand")}</small>
            </span>
          </button>
        `;
      })
      .join("");
  }

  function renderSelectedProducts(withDashboard = true) {
    if (!els.selectedProducts) return;

    if (els.routineCount) els.routineCount.textContent = String(state.selected.length);

    if (!state.selected.length) {
      els.selectedProducts.innerHTML = `<li class="empty-inline">No products selected yet. Add one from the product grid.</li>`;
      if (withDashboard) renderDashboard();
      return;
    }

    els.selectedProducts.innerHTML = state.selected
      .map((product) => {
        rememberProduct(product);
        const image = product.image || categoryImages[product.category] || categoryImages.treatment;
        return `
          <li class="selected-product">
            <img class="routine-thumb" src="${escapeAttr(image)}" alt="" loading="lazy" data-fallback="${escapeAttr(categoryImages[product.category] || categoryImages.treatment)}" />
            <span>
              <strong>${escapeHtml(product.name)}</strong>
              <small>${escapeHtml(categoryLabels[product.category] || "Product")}</small>
            </span>
            <button type="button" class="icon-btn icon-btn--small" data-remove-code="${escapeAttr(product.code)}" aria-label="Remove ${escapeAttr(product.name)} from routine">×</button>
          </li>
        `;
      })
      .join("");

    if (withDashboard) renderDashboard();
  }

  function addSelected(product) {
    if (!isProductLike(product)) return;
    if (state.selected.some((item) => item.code === product.code)) {
      showToast(`${product.name} is already in your routine.`, "info");
      return;
    }
    if (state.selected.length >= MAX_SELECTED) {
      showToast(`Keep the routine focused: remove a product before adding more than ${MAX_SELECTED}.`, "warning");
      return;
    }

    state.selected.push(toStoredProduct(product));
    saveState();
    renderSelectedProducts();
    showToast(`${product.name} added to your routine.`, "success");
  }

  function removeSelected(code) {
    state.selected = state.selected.filter((product) => product.code !== code);
    saveState();
    renderSelectedProducts();
    showToast("Product removed from your routine.", "info");
  }

  function toggleWishlist(product) {
    if (!isProductLike(product)) return;
    const existing = state.wishlist.find((item) => item.code === product.code);

    if (existing) {
      state.wishlist = state.wishlist.filter((item) => item.code !== product.code);
      showToast(`${product.name} removed from saved products.`, "info");
    } else {
      state.wishlist.unshift(toStoredProduct(product));
      state.wishlist = state.wishlist.slice(0, 60);
      showToast(`${product.name} saved.`, "success");
    }

    saveState();
    renderWishlist();
    renderDashboard();
    updateSavedButtons();
  }

  function toStoredProduct(product) {
    return {
      code: product.code,
      name: product.name,
      brand: product.brand || "",
      category: product.category || "treatment",
      image: product.image || "",
      source: product.source || "",
      sourceUrl: product.sourceUrl || "",
      matchScore: Number(product.matchScore) || null,
      matchLabel: product.matchLabel || "",
      matchReasons: Array.isArray(product.matchReasons) ? product.matchReasons.slice(0, 4) : [],
      ingredients: product.ingredients || "",
      ingredientsPreview: product.ingredientsPreview || "",
      note: product.note || "",
      modifiedAt: product.modifiedAt || null
    };
  }

  function renderWishlist() {
    if (!els.wishlistList || !els.wishlistEmpty) return;
    if (els.wishlistCount) els.wishlistCount.textContent = String(state.wishlist.length);

    els.wishlistEmpty.hidden = state.wishlist.length > 0;

    if (!state.wishlist.length) {
      els.wishlistList.innerHTML = "";
      return;
    }

    els.wishlistList.innerHTML = state.wishlist
      .map((product) => {
        rememberProduct(product);
        const image = product.image || categoryImages[product.category] || categoryImages.treatment;
        return `
          <article class="drawer-item">
            <img src="${escapeAttr(image)}" alt="" loading="lazy" data-fallback="${escapeAttr(categoryImages[product.category] || categoryImages.treatment)}" />
            <div class="drawer-item-copy">
              <strong>${escapeHtml(product.name)}</strong>
              <span>${escapeHtml(product.brand || "Unknown brand")} · ${escapeHtml(categoryLabels[product.category] || "Product")}</span>
              <div class="drawer-item-actions">
                <button class="text-link" type="button" data-details-code="${escapeAttr(product.code)}">Details</button>
                <button class="text-link text-link--danger" type="button" data-wishlist-remove="${escapeAttr(product.code)}">Remove</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function updateSavedButtons() {
    document.querySelectorAll("[data-save-code]").forEach((button) => {
      const saved = state.wishlist.some((item) => item.code === button.dataset.saveCode);
      button.classList.toggle("is-saved", saved);
      button.setAttribute("aria-pressed", String(saved));
      button.setAttribute("aria-label", `${saved ? "Remove" : "Save"} ${button.dataset.productName || "product"}`);
    });
  }

  function addRecent(product) {
    if (!isProductLike(product)) return;
    state.recent = [toStoredProduct(product), ...state.recent.filter((item) => item.code !== product.code)].slice(0, 8);
    saveState();
    renderDashboard();
  }

  function rememberProduct(product) {
    if (!isProductLike(product)) return;
    productIndex.set(product.code, { ...(productIndex.get(product.code) || {}), ...product });
  }

  function findProduct(code) {
    return productIndex.get(code) || null;
  }

  async function loadProducts() {
    if (window.location.protocol === "file:") {
      products = buildFallbackProducts();
      els.sourceStatus.textContent =
        "Open the site through the local server to use live web data. Showing clearly-labelled local examples.";
      renderProducts();
      return;
    }

    if (fetchController) fetchController.abort();
    fetchController = new AbortController();

    setLoadingState();

    const profile = state.profile || getFormProfile() || {
      skinType: "combination",
      concern: "acne",
      sensitivity: "medium",
      climate: "humid",
      budget: "budget",
      routine: "minimal",
      actives: [],
      secondaryConcerns: []
    };
    const query = els.productSearch ? els.productSearch.value.trim() : "";

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, filter: activeFilter, query }),
        signal: fetchController.signal
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const payload = await response.json();
      products = Array.isArray(payload.products) ? payload.products : [];
      products.forEach(rememberProduct);
      els.sourceStatus.textContent =
        payload.sourceNote || "Live product data loaded from Open Beauty Facts.";
      renderProducts();
    } catch (error) {
      if (error.name === "AbortError") return;
      products = buildFallbackProducts();
      els.sourceStatus.textContent =
        "Live product data is unavailable right now. Showing clearly-labelled local examples.";
      renderProducts();
    }
  }

  function buildFallbackProducts() {
    const query = (els.productSearch?.value || "").trim().toLowerCase();
    const profile = state.profile || getFormProfile();
    const concernTerms = profile ? DATA.CONCERNS[profile.concern]?.ingredients.map((item) => item.name).join(" ") : "";

    return fallbackProducts
      .filter((product) => activeFilter === "all" || product.category === activeFilter)
      .filter((product) => {
        if (!query) return true;
        const text = `${product.name} ${product.brand} ${product.ingredients}`.toLowerCase();
        return query.split(/\s+/).every((word) => text.includes(word));
      })
      .map((product) => {
        let score = product.matchScore;
        const text = `${product.name} ${product.ingredients}`.toLowerCase();
        if (concernTerms && concernTerms.toLowerCase().split(/\s+/).some((term) => term.length > 3 && text.includes(term))) {
          score += 6;
        }
        if (profile?.skinType === "dry" && product.category === "moisturizer") score += 4;
        if (profile?.skinType === "oily" && product.category === "cleanser") score += 3;
        const matchScore = Math.min(94, score);
        return {
          ...product,
          matchScore,
          matchLabel: matchScore >= 82 ? "Strong match" : "Good match"
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }

  function setLoadingState() {
    els.sourceStatus.textContent = "Fetching live skincare products...";
    if (els.liveCount) els.liveCount.textContent = "...";
    if (els.topMatch) els.topMatch.textContent = "...";
    if (els.resultSummary) els.resultSummary.textContent = "Loading products...";
    if (els.productGrid) {
      els.productGrid.setAttribute("aria-busy", "true");
      els.productGrid.innerHTML = Array.from({ length: 8 }, () => `
        <article class="product-card skeleton-card" aria-hidden="true">
          <div class="product-visual"></div>
          <div class="product-body">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>
        </article>
      `).join("");
    }
  }

  function renderProducts() {
    if (!els.productGrid) return;

    const sorted = sortProducts(products);
    sorted.forEach(rememberProduct);

    if (els.liveCount) els.liveCount.textContent = String(sorted.length);
    if (els.topMatch) {
      els.topMatch.textContent = sorted[0]?.matchScore ? `${sorted[0].matchScore}%` : "-";
    }
    if (els.resultSummary) {
      els.resultSummary.textContent = sorted.length
        ? `Showing ${sorted.length} ${sorted.length === 1 ? "product" : "products"} · ${categoryLabels[activeFilter] || "All products"} · ${els.sortSelect?.selectedOptions[0]?.textContent || "Best match"}`
        : `No products found for ${categoryLabels[activeFilter] || "this filter"}.`;
    }

    els.productGrid.setAttribute("aria-busy", "false");

    if (!sorted.length) {
      els.productGrid.innerHTML = `
        <div class="empty-state">
          <strong>No matching products found.</strong>
          <span>Try a simpler search such as cleanser, sunscreen, niacinamide, or moisturizer.</span>
        </div>
      `;
      renderCompareTray();
      return;
    }

    els.productGrid.innerHTML = sorted.map((product) => productCardMarkup(product)).join("");
    renderCompareTray();
    updateSavedButtons();
  }

  function sortProducts(items) {
    const sort = els.sortSelect?.value || "match";
    const copy = [...items];

    if (sort === "name") {
      return copy.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }
    if (sort === "brand") {
      return copy.sort((a, b) => String(a.brand || "").localeCompare(String(b.brand || "")) || String(a.name).localeCompare(String(b.name)));
    }
    if (sort === "newest") {
      return copy.sort((a, b) => Number(b.modifiedAt || 0) - Number(a.modifiedAt || 0));
    }
    return copy.sort((a, b) => Number(b.matchScore || 0) - Number(a.matchScore || 0));
  }

  function productCardMarkup(product) {
    const image = product.image || categoryImages[product.category] || categoryImages.treatment;
    const fallback = categoryImages[product.category] || categoryImages.treatment;
    const saved = state.wishlist.some((item) => item.code === product.code);
    const compared = compareCodes.includes(product.code);
    const sourceUrl = safeUrl(product.sourceUrl);
    const score = Number(product.matchScore) || 0;
    const reasons = Array.isArray(product.matchReasons) && product.matchReasons.length
      ? product.matchReasons.slice(0, 2)
      : [];

    return `
      <article class="product-card" data-product-code="${escapeAttr(product.code)}">
        <div class="product-visual">
          <span class="visual-badge ${score >= 82 ? "visual-badge--strong" : ""}">${escapeHtml(String(score))}% match</span>
          <button
            class="visual-save ${saved ? "is-saved" : ""}"
            type="button"
            data-save-code="${escapeAttr(product.code)}"
            data-product-name="${escapeAttr(product.name)}"
            aria-label="${saved ? "Remove" : "Save"} ${escapeAttr(product.name)}"
            aria-pressed="${String(saved)}"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.2A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.8C19 15.7 12 20 12 20z" /></svg>
          </button>
          <img src="${escapeAttr(image)}" alt="${escapeAttr(product.name)} product image" loading="lazy" data-fallback="${escapeAttr(fallback)}" />
          <span class="product-cat">${escapeHtml(categoryLabels[product.category] || "Skincare")}</span>
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${escapeHtml(product.brand || "Unknown brand")}</span>
            <span class="rating">${escapeHtml(product.matchLabel || "Review ingredients")}</span>
          </div>
          <h3>${escapeHtml(product.name)}</h3>
          <p class="product-note">${escapeHtml(product.note || "Compare the ingredient list with your routine before adding it.")}</p>
          ${reasons.length ? `<ul class="reason-list">${reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>` : ""}
          <div class="tag-row">
            <span class="match-tag">${escapeHtml(product.matchLabel || "Review ingredients")}</span>
            <span class="source-tag">${escapeHtml(product.source || "Source unavailable")}</span>
          </div>
          <div class="ingredient-preview">${escapeHtml(product.ingredientsPreview || "Ingredients not listed by source.")}</div>
          <div class="product-data-note">Price and ratings not provided by source.</div>
          <div class="product-actions">
            <button class="source-link" type="button" data-details-code="${escapeAttr(product.code)}">Details</button>
            <button class="select-product" type="button" data-add-code="${escapeAttr(product.code)}">Add to routine</button>
          </div>
          <div class="product-secondary-actions">
            <button class="compare-toggle ${compared ? "is-selected" : ""}" type="button" data-compare-code="${escapeAttr(product.code)}" aria-pressed="${String(compared)}">${compared ? "Selected to compare" : "Compare"}</button>
            ${sourceUrl ? `<a class="product-source" href="${escapeAttr(sourceUrl)}" target="_blank" rel="noreferrer">View source ↗</a>` : `<span class="product-source product-source--muted">Local example</span>`}
          </div>
        </div>
      </article>
    `;
  }

  function toggleCompare(code) {
    if (compareCodes.includes(code)) {
      compareCodes = compareCodes.filter((item) => item !== code);
    } else {
      if (compareCodes.length >= MAX_COMPARE) {
        showToast(`Compare up to ${MAX_COMPARE} products at once.`, "warning");
        return;
      }
      compareCodes.push(code);
    }
    renderProducts();
  }

  function renderCompareTray() {
    if (!els.compareTray) return;
    els.compareTray.hidden = compareCodes.length === 0;
    if (els.compareCount) els.compareCount.textContent = String(compareCodes.length);
  }

  function openCompareModal() {
    if (compareCodes.length < 2) {
      showToast("Select at least two products to compare.", "warning");
      return;
    }

    const items = compareCodes.map((code) => findProduct(code)).filter(Boolean);
    if (items.length < 2) {
      showToast("Those products are no longer available. Please select again.", "warning");
      return;
    }

    els.compareBody.innerHTML = `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th scope="col">Product</th>
              ${items.map((product) => `<th scope="col">${escapeHtml(product.name)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Image</th>
              ${items
                .map((product) => {
                  const image = product.image || categoryImages[product.category] || categoryImages.treatment;
                  return `<td><img class="compare-thumb" src="${escapeAttr(image)}" alt="" loading="lazy" data-fallback="${escapeAttr(categoryImages[product.category] || categoryImages.treatment)}" /></td>`;
                })
                .join("")}
            </tr>
            <tr>
              <th scope="row">Brand</th>
              ${items.map((product) => `<td>${escapeHtml(product.brand || "Unknown brand")}</td>`).join("")}
            </tr>
            <tr>
              <th scope="row">Category</th>
              ${items.map((product) => `<td>${escapeHtml(categoryLabels[product.category] || "Skincare")}</td>`).join("")}
            </tr>
            <tr>
              <th scope="row">Match</th>
              ${items.map((product) => `<td><strong>${escapeHtml(String(product.matchScore || 0))}%</strong><br /><span class="table-muted">${escapeHtml(product.matchLabel || "")}</span></td>`).join("")}
            </tr>
            <tr>
              <th scope="row">Why it matched</th>
              ${items
                .map((product) => {
                  const reasons = Array.isArray(product.matchReasons) ? product.matchReasons : [];
                  return `<td>${reasons.length ? `<ul class="table-list">${reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>` : `<span class="table-muted">No specific reasons listed.</span>`}</td>`;
                })
                .join("")}
            </tr>
            <tr>
              <th scope="row">Ingredients</th>
              ${items.map((product) => `<td>${escapeHtml(product.ingredientsPreview || product.ingredients || "Not listed by source.")}</td>`).join("")}
            </tr>
            <tr>
              <th scope="row">Source</th>
              ${items
                .map((product) => {
                  const url = safeUrl(product.sourceUrl);
                  return `<td>${url ? `<a class="text-link" href="${escapeAttr(url)}" target="_blank" rel="noreferrer">Open source ↗</a>` : `<span class="table-muted">${escapeHtml(product.source || "Local example")}</span>`}</td>`;
                })
                .join("")}
            </tr>
            <tr>
              <th scope="row">Price / rating</th>
              ${items.map(() => `<td><span class="table-muted">Not provided by source.</span></td>`).join("")}
            </tr>
          </tbody>
        </table>
      </div>
    `;

    openModal(els.compareModal, els.compareClose);
  }

  function openProductDetails(code) {
    const product = findProduct(code);
    if (!product) {
      showToast("Product details are unavailable. Search again to refresh results.", "warning");
      return;
    }

    addRecent(product);
    const image = product.image || categoryImages[product.category] || categoryImages.treatment;
    const fallback = categoryImages[product.category] || categoryImages.treatment;
    const saved = state.wishlist.some((item) => item.code === product.code);
    const activeLabels = Array.isArray(product.activeKeys)
      ? product.activeKeys
          .map((key) => DATA.INGREDIENT_LIBRARY.find((item) => item.key === key)?.name || key)
          .slice(0, 8)
      : [];
    const sourceUrl = safeUrl(product.sourceUrl);
    const reasons = Array.isArray(product.matchReasons) ? product.matchReasons : [];

    els.productModalTitle.textContent = product.name;

    els.productModalBody.innerHTML = `
      <div class="product-detail">
        <div class="detail-media">
          <img src="${escapeAttr(image)}" alt="${escapeAttr(product.name)} product image" data-fallback="${escapeAttr(fallback)}" />
        </div>
        <div class="detail-copy">
          <div class="detail-meta">
            <span>${escapeHtml(product.brand || "Unknown brand")}</span>
            <span>${escapeHtml(categoryLabels[product.category] || "Skincare")}</span>
          </div>
          <div class="detail-score">
            <strong>${escapeHtml(String(product.matchScore || 0))}%</strong>
            <span>${escapeHtml(product.matchLabel || "Review ingredients")} match</span>
          </div>
          <p>${escapeHtml(product.note || "Compare the ingredient list with your routine before adding it.")}</p>
          ${reasons.length ? `<ul class="detail-reasons">${reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}</ul>` : ""}
          <div class="detail-block">
            <h3>Ingredients from source</h3>
            <p>${escapeHtml(product.ingredients || product.ingredientsPreview || "Ingredients not listed by source.")}</p>
          </div>
          ${activeLabels.length ? `<div class="detail-block"><h3>Recognised actives</h3><div class="chip-row">${activeLabels.map((label) => `<span class="dash-chip">${escapeHtml(label)}</span>`).join("")}</div></div>` : ""}
          <div class="detail-block">
            <h3>Data availability</h3>
            <p>Price and ratings are not provided by Open Beauty Facts, so DermaCare does not invent them. ${escapeHtml(product.source || "Source information unavailable.")}</p>
          </div>
          <div class="detail-actions">
            <button class="btn btn-primary btn-sm" type="button" data-add-code="${escapeAttr(product.code)}">Add to routine</button>
            <button class="btn btn-outline btn-sm ${saved ? "is-saved" : ""}" type="button" data-save-code="${escapeAttr(product.code)}" data-product-name="${escapeAttr(product.name)}" aria-pressed="${String(saved)}">${saved ? "Saved" : "Save product"}</button>
            ${sourceUrl ? `<a class="btn btn-ghost-dark btn-sm" href="${escapeAttr(sourceUrl)}" target="_blank" rel="noreferrer">Open source ↗</a>` : ""}
          </div>
        </div>
      </div>
    `;

    openModal(els.productModal, els.productModalClose);
    updateSavedButtons();
  }

  function openLibraryEntry(key) {
    const entry = DATA.INGREDIENT_LIBRARY.find((item) => item.key === key);
    if (!entry) return;

    els.productModalTitle.textContent = entry.name;
    els.productModalBody.innerHTML = `
      <div class="library-detail">
        <p class="eyebrow">${escapeHtml(entry.category)}</p>
        <h3>${escapeHtml(entry.name)}</h3>
        <div class="detail-block">
          <h4>What it is</h4>
          <p>${escapeHtml(entry.what)}</p>
        </div>
        <div class="detail-block">
          <h4>What it helps with</h4>
          <p>${escapeHtml(entry.helps)}</p>
        </div>
        <div class="detail-block">
          <h4>How to use it</h4>
          <p>${escapeHtml(entry.how)}</p>
        </div>
        <div class="detail-block detail-block--caution">
          <h4>Patch test and caution</h4>
          <p>${escapeHtml(entry.caution)}</p>
        </div>
        <div class="detail-block">
          <h4>Often paired with</h4>
          <div class="chip-row">${entry.pairs.map((pair) => `<span class="dash-chip">${escapeHtml(pair)}</span>`).join("")}</div>
        </div>
      </div>
    `;

    openModal(els.productModal, els.productModalClose);
  }

  function openModal(element, closeButton) {
    if (!element) return;
    lastFocused = document.activeElement;
    element.hidden = false;
    currentModal = element;
    els.body.classList.add("is-locked");
    window.requestAnimationFrame(() => closeButton?.focus({ preventScroll: true }));
  }

  function closeModal() {
    if (!currentModal) return;
    currentModal.hidden = true;
    currentModal = null;
    if (!els.wishlistDrawer?.classList.contains("is-open")) {
      els.body.classList.remove("is-locked");
    }
    lastFocused?.focus?.({ preventScroll: true });
  }

  function openWishlist() {
    renderWishlist();
    lastFocused = document.activeElement;
    if (els.drawerBackdrop) els.drawerBackdrop.hidden = false;
    els.wishlistDrawer?.classList.add("is-open");
    els.wishlistDrawer?.setAttribute("aria-hidden", "false");
    els.body.classList.add("is-locked");
    window.requestAnimationFrame(() => els.wishlistClose?.focus({ preventScroll: true }));
  }

  function closeWishlist() {
    els.wishlistDrawer?.classList.remove("is-open");
    els.wishlistDrawer?.setAttribute("aria-hidden", "true");
    if (els.drawerBackdrop) els.drawerBackdrop.hidden = true;
    if (!currentModal) els.body.classList.remove("is-locked");
    lastFocused?.focus?.({ preventScroll: true });
  }

  function renderChecker() {
    const allOptions = CHECKER_KEYS.map((key) => {
      const entry = DATA.INGREDIENT_LIBRARY.find((item) => item.key === key);
      const option = DATA.ACTIVE_OPTIONS.find((item) => item.value === key);
      return {
        key,
        label: option?.label || entry?.name || key
      };
    });

    els.checkerChips.innerHTML = allOptions
      .map(
        (item) => `
          <label class="check-chip">
            <input type="checkbox" name="checker" value="${escapeAttr(item.key)}" ${checkerSelected.has(item.key) ? "checked" : ""} />
            ${escapeHtml(item.label)}
          </label>
        `
      )
      .join("");

    renderCheckerSelection();
  }

  function renderCheckerSelection() {
    const selected = Array.from(checkerSelected);
    els.checkerSelected.innerHTML = selected.length
      ? selected
          .map((key) => {
            const entry = DATA.INGREDIENT_LIBRARY.find((item) => item.key === key);
            return `<span class="checker-chip">${escapeHtml(entry?.name || key)}<button type="button" data-checker-remove="${escapeAttr(key)}" aria-label="Remove ${escapeAttr(entry?.name || key)}">×</button></span>`;
          })
          .join("")
      : `<span class="empty-inline">No ingredients selected.</span>`;

    if (selected.length < 2) {
      els.checkerResults.textContent = selected.length
        ? "Select one more ingredient to check compatibility."
        : "Select ingredients to begin.";
    }
  }

  function runChecker() {
    if (checkerSelected.size < 2) {
      showToast("Select at least two ingredients to check compatibility.", "warning");
      return;
    }

    const result = DATA.checkStack(Array.from(checkerSelected));
    const label = result.level === "avoid" ? "Avoid together" : result.level === "caution" ? "Use with care" : "No major conflict";
    const className = result.level || "none";

    els.checkerResults.innerHTML = `
      <div class="compat-summary compat-summary--${escapeAttr(className)}">
        <span>${escapeHtml(label)}</span>
        <p>${escapeHtml(result.summary)}</p>
      </div>
      ${result.pairs
        .map(
          (pair) => `
            <div class="compat-row compat-row--${escapeAttr(pair.level)}">
              <strong>${escapeHtml(pair.title)}</strong>
              <p>${escapeHtml(pair.detail)}</p>
              <span>${escapeHtml(pair.advice)}</span>
            </div>
          `
        )
        .join("")}
    `;
  }

  function renderJournal() {
    if (!els.journalDate.value) els.journalDate.value = dateKey();

    const entries = [...state.journal].sort((a, b) => {
      if (a.date === b.date) return Number(b.createdAt || 0) - Number(a.createdAt || 0);
      return String(b.date).localeCompare(String(a.date));
    });

    if (!entries.length) {
      els.journalSummary.textContent = "No entries yet.";
      els.journalList.innerHTML = `<p class="empty-inline">Save a check-in to start noticing patterns over time.</p>`;
      return;
    }

    const average = entries.reduce((sum, entry) => sum + Number(entry.condition || 3), 0) / entries.length;
    els.journalSummary.textContent = `${entries.length} ${entries.length === 1 ? "entry" : "entries"} · average condition ${average.toFixed(1)} / 5`;

    els.journalList.innerHTML = entries
      .map(
        (entry) => `
          <article class="journal-entry">
            <header>
              <time datetime="${escapeAttr(entry.date)}">${escapeHtml(formatDate(entry.date))}</time>
              <span class="condition-pill">${escapeHtml(String(entry.condition))} / 5</span>
            </header>
            ${entry.concerns?.length ? `<div class="chip-row">${entry.concerns.map((key) => `<span class="dash-chip">${escapeHtml(DATA.CONCERNS[key]?.short || key)}</span>`).join("")}</div>` : ""}
            ${entry.notes ? `<p>${escapeHtml(entry.notes)}</p>` : `<p class="table-muted">No notes added.</p>`}
            <button class="text-link text-link--danger journal-delete" type="button" data-journal-delete="${escapeAttr(entry.id)}">Delete entry</button>
          </article>
        `
      )
      .join("");
  }

  function saveJournalEntry(event) {
    event.preventDefault();
    const date = els.journalDate.value;
    const condition = Number(els.journalCondition.value) || 3;
    const notes = els.journalNotes.value.trim().slice(0, 500);
    const concerns = Array.from(els.journalForm.querySelectorAll('input[name="journalConcerns"]:checked')).map(
      (input) => input.value
    );

    if (!date) {
      showToast("Choose a date before saving your entry.", "warning");
      els.journalDate.focus();
      return;
    }

    const entry = {
      id: `journal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      date,
      condition,
      concerns,
      notes,
      createdAt: Date.now()
    };

    state.journal.push(entry);
    state.journal = state.journal.slice(-120);
    saveState();
    renderJournal();
    renderDashboard();

    els.journalNotes.value = "";
    els.journalForm.querySelectorAll('input[name="journalConcerns"]').forEach((input) => {
      input.checked = false;
    });
    els.journalNotes.focus();
    showToast("Journal entry saved in this browser.", "success");
  }

  function renderLibrary() {
    const entries = DATA.INGREDIENT_LIBRARY.filter(
      (entry) => libraryFilter === "All" || entry.category === libraryFilter
    );

    els.libraryGrid.innerHTML = entries
      .map(
        (entry) => `
          <button class="library-card" type="button" data-library-key="${escapeAttr(entry.key)}">
            <span class="library-cat">${escapeHtml(entry.category)}</span>
            <h3>${escapeHtml(entry.name)}</h3>
            <p>${escapeHtml(entry.helps)}</p>
            <span class="text-link">Read the guide</span>
          </button>
        `
      )
      .join("");

    els.libraryFilters.querySelectorAll("[data-lib]").forEach((button) => {
      const active = button.dataset.lib === libraryFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function setupHero() {
    if (!els.heroSlides.length) return;

    const showSlide = (index) => {
      heroIndex = (index + els.heroSlides.length) % els.heroSlides.length;
      els.heroSlides.forEach((slide, slideIndex) => slide.classList.toggle("is-active", slideIndex === heroIndex));
      els.heroDots.forEach((dot, dotIndex) => {
        dot.classList.toggle("is-active", dotIndex === heroIndex);
        dot.setAttribute("aria-current", dotIndex === heroIndex ? "true" : "false");
      });
    };

    const stop = () => {
      if (heroTimer) window.clearInterval(heroTimer);
      heroTimer = null;
    };

    const start = () => {
      stop();
      if (els.heroSlides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        heroTimer = window.setInterval(() => showSlide(heroIndex + 1), 6500);
      }
    };

    els.heroPrev?.addEventListener("click", () => {
      showSlide(heroIndex - 1);
      start();
    });

    els.heroNext?.addEventListener("click", () => {
      showSlide(heroIndex + 1);
      start();
    });

    els.heroDots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        showSlide(index);
        start();
      });
    });

    els.heroRoot?.addEventListener("mouseenter", stop);
    els.heroRoot?.addEventListener("mouseleave", start);
    els.heroRoot?.addEventListener("focusin", stop);
    els.heroRoot?.addEventListener("focusout", start);

    start();
  }

  function setupHeader() {
    els.menuToggle?.addEventListener("click", () => {
      const open = els.header?.classList.toggle("nav-open");
      els.menuToggle.setAttribute("aria-expanded", String(Boolean(open)));
    });

    els.mainNav?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        els.header?.classList.remove("nav-open");
        els.menuToggle?.setAttribute("aria-expanded", "false");
      });
    });

    els.headerSearch?.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = els.headerSearch.querySelector("input");
      els.productSearch.value = input ? input.value.trim() : "";
      activeFilter = "all";
      state.filter = "all";
      saveState();
      updateFilterButtons();
      loadProducts();
      document.querySelector("#products")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function setupWizard() {
    els.wizardNext?.addEventListener("click", () => {
      if (!validateCurrentStep()) return;
      setWizardStep(wizardStep + 1);
    });

    els.wizardBack?.addEventListener("click", () => {
      setWizardStep(wizardStep - 1);
    });

    els.form?.addEventListener("submit", (event) => {
      event.preventDefault();
      if (wizardStep !== 2) {
        if (validateCurrentStep()) setWizardStep(wizardStep + 1);
        return;
      }

      const profile = getFormProfile();
      if (!profile) {
        setWizardStep(0);
        showStepError("Choose your skin type and main concern to generate a plan.");
        return;
      }

      state.profile = profile;
      saveState();
      renderFocus(profile);
      renderDashboard();
      renderRoutine();
      renderSelectedProducts(false);
      loadProducts();
      showToast("Your personalised plan is ready.", "success");
      document.querySelector("#dashboard")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    els.form?.addEventListener("change", () => {
      hideStepError();
      const draft = getFormProfile();
      renderFocus(draft);
      if (wizardStep === 2) renderWizardReview();
      if (isProfileComplete(draft)) renderDashboardPreview(draft);
    });

    document.querySelectorAll("[data-concern]").forEach((tile) => {
      tile.addEventListener("click", () => {
        const radio = els.form.querySelector(`input[name="concern"][value="${cssEscape(tile.dataset.concern)}"]`);
        if (radio) radio.checked = true;
        setWizardStep(0, false);
        renderFocus(getFormProfile());
        document.querySelector("#assessment")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    document.querySelectorAll("[data-skin-type]").forEach((tile) => {
      tile.addEventListener("click", () => {
        const radio = els.form.querySelector(`input[name="skinType"][value="${cssEscape(tile.dataset.skinType)}"]`);
        if (radio) radio.checked = true;
        setWizardStep(0, false);
        renderFocus(getFormProfile());
        document.querySelector("#assessment")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    els.dashEdit?.addEventListener("click", () => setWizardStep(0, false));
  }

  function renderDashboardPreview(draft) {
    const previous = state.profile;
    state.profile = draft;
    renderDashboard();
    state.profile = previous;
  }

  function setupProducts() {
    els.filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "all";
        state.filter = activeFilter;
        saveState();
        updateFilterButtons();
        loadProducts();
      });
    });

    els.productSearch?.addEventListener(
      "input",
      debounce(() => {
        loadProducts();
      }, 420)
    );

    els.sortSelect?.addEventListener("change", () => renderProducts());

    els.clearFilters?.addEventListener("click", () => {
      activeFilter = "all";
      state.filter = "all";
      saveState();
      els.productSearch.value = "";
      els.sortSelect.value = "match";
      updateFilterButtons();
      loadProducts();
    });

    els.productGrid?.addEventListener("click", (event) => {
      const details = event.target.closest("[data-details-code]");
      if (details) {
        openProductDetails(details.dataset.detailsCode);
        return;
      }

      const save = event.target.closest("[data-save-code]");
      if (save) {
        const product = findProduct(save.dataset.saveCode);
        if (product) toggleWishlist(product);
        return;
      }

      const add = event.target.closest("[data-add-code]");
      if (add) {
        const product = findProduct(add.dataset.addCode);
        if (product) addSelected(product);
        return;
      }

      const compare = event.target.closest("[data-compare-code]");
      if (compare) toggleCompare(compare.dataset.compareCode);
    });

    els.compareClear?.addEventListener("click", () => {
      compareCodes = [];
      renderProducts();
      showToast("Comparison selection cleared.", "info");
    });

    els.compareOpen?.addEventListener("click", openCompareModal);
  }

  function updateFilterButtons() {
    els.filterButtons.forEach((button) => {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function setupRoutine() {
    const handleStepChange = (event) => {
      const input = event.target.closest("[data-step-id]");
      if (!input) return;
      toggleRoutineStep(input.dataset.stepId, input.checked);
    };

    els.morningRoutine?.addEventListener("change", handleStepChange);
    els.nightRoutine?.addEventListener("change", handleStepChange);

    els.selectedProducts?.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-remove-code]");
      if (remove) removeSelected(remove.dataset.removeCode);
    });
  }

  function setupChecker() {
    els.checkerChips?.addEventListener("change", (event) => {
      const input = event.target.closest('input[name="checker"]');
      if (!input) return;
      if (input.checked) checkerSelected.add(input.value);
      else checkerSelected.delete(input.value);
      renderCheckerSelection();
    });

    els.checkerSelected?.addEventListener("click", (event) => {
      const remove = event.target.closest("[data-checker-remove]");
      if (!remove) return;
      checkerSelected.delete(remove.dataset.checkerRemove);
      renderChecker();
    });

    els.checkerCheck?.addEventListener("click", runChecker);

    els.checkerClear?.addEventListener("click", () => {
      checkerSelected.clear();
      renderChecker();
      els.checkerResults.textContent = "Select ingredients to begin.";
    });
  }

  function setupJournal() {
    els.journalForm?.addEventListener("submit", saveJournalEntry);

    els.journalList?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-journal-delete]");
      if (!button) return;
      const id = button.dataset.journalDelete;
      state.journal = state.journal.filter((entry) => entry.id !== id);
      saveState();
      renderJournal();
      renderDashboard();
      showToast("Journal entry deleted.", "info");
    });
  }

  function setupModals() {
    els.productModalClose?.addEventListener("click", closeModal);
    els.compareClose?.addEventListener("click", closeModal);
    els.wishlistBtn?.addEventListener("click", openWishlist);
    els.wishlistClose?.addEventListener("click", closeWishlist);
    els.drawerBackdrop?.addEventListener("click", closeWishlist);

    [els.compareModal, els.productModal].forEach((overlay) => {
      overlay?.addEventListener("click", (event) => {
        if (event.target === overlay) closeModal();
      });
    });

    els.productModalBody?.addEventListener("click", (event) => {
      const add = event.target.closest("[data-add-code]");
      if (add) {
        const product = findProduct(add.dataset.addCode);
        if (product) addSelected(product);
        return;
      }

      const save = event.target.closest("[data-save-code]");
      if (save) {
        const product = findProduct(save.dataset.saveCode);
        if (product) toggleWishlist(product);
        const saved = state.wishlist.some((item) => item.code === save.dataset.saveCode);
        save.classList.toggle("is-saved", saved);
        save.setAttribute("aria-pressed", String(saved));
        save.textContent = saved ? "Saved" : "Save product";
      }
    });

    els.wishlistList?.addEventListener("click", (event) => {
      const details = event.target.closest("[data-details-code]");
      if (details) {
        closeWishlist();
        openProductDetails(details.dataset.detailsCode);
        return;
      }

      const remove = event.target.closest("[data-wishlist-remove]");
      if (remove) {
        const product = findProduct(remove.dataset.wishlistRemove);
        if (product) toggleWishlist(product);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (currentModal) closeModal();
        else if (els.wishlistDrawer?.classList.contains("is-open")) closeWishlist();
        else if (els.header?.classList.contains("nav-open")) {
          els.header.classList.remove("nav-open");
          els.menuToggle?.setAttribute("aria-expanded", "false");
        }
      }

      if (event.key === "Tab" && (currentModal || els.wishlistDrawer?.classList.contains("is-open"))) {
        trapFocus(event, currentModal || els.wishlistDrawer);
      }
    });
  }

  function trapFocus(event, container) {
    const focusable = Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.offsetParent !== null);

    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function setupShortcuts() {
    document.querySelectorAll("[data-query]").forEach((tile) => {
      tile.addEventListener("click", () => {
        els.productSearch.value = tile.dataset.query;
        activeFilter = "all";
        state.filter = "all";
        saveState();
        updateFilterButtons();
        loadProducts();
        document.querySelector("#products")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    els.libraryFilters?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-lib]");
      if (!button) return;
      libraryFilter = LIBRARY_FILTERS.includes(button.dataset.lib) ? button.dataset.lib : "All";
      renderLibrary();
    });

    els.libraryGrid?.addEventListener("click", (event) => {
      const card = event.target.closest("[data-library-key]");
      if (card) openLibraryEntry(card.dataset.libraryKey);
    });
  }

  function setupImageFallbacks() {
    document.addEventListener(
      "error",
      (event) => {
        const image = event.target;
        if (!image || image.tagName !== "IMG" || image.dataset.failed || !image.dataset.fallback) return;
        image.dataset.failed = "1";
        image.src = image.dataset.fallback;
      },
      true
    );
  }

  function setupToast() {
    els.toastStack?.setAttribute("aria-live", "polite");
  }

  function showToast(message, tone = "info") {
    if (!els.toastStack) return;
    const toast = document.createElement("div");
    toast.className = `toast toast--${tone}`;
    toast.setAttribute("role", "status");

    const text = document.createElement("span");
    text.textContent = message;

    const close = document.createElement("button");
    close.type = "button";
    close.className = "toast-close";
    close.setAttribute("aria-label", "Dismiss message");
    close.textContent = "×";
    close.addEventListener("click", () => toast.remove());

    toast.append(text, close);
    els.toastStack.append(toast);
    window.setTimeout(() => toast.remove(), 5200);
  }

  function updateCounts() {
    if (els.wishlistCount) els.wishlistCount.textContent = String(state.wishlist.length);
    if (els.routineCount) els.routineCount.textContent = String(state.selected.length);
  }

  function debounce(callback, wait) {
    let timer;
    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => callback(...args), wait);
    };
  }

  function dateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDate(value) {
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function capitalize(value) {
    const text = String(value || "");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
  }

  function safeUrl(value) {
    const url = String(value || "").trim();
    if (!url) return "";
    if (url.startsWith("/") || url.startsWith("assets/")) return url;
    try {
      const parsed = new URL(url);
      return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replaceAll("`", "&#096;");
  }

  function initialize() {
    setupHeader();
    setupWizard();
    setupProducts();
    setupRoutine();
    setupChecker();
    setupJournal();
    setupModals();
    setupShortcuts();
    setupImageFallbacks();
    setupToast();
    setupHero();

    if (state.profile) applyProfileToForm(state.profile);
    else setWizardStep(0, false);

    activeFilter = state.filter || "all";
    updateFilterButtons();
    renderFocus(state.profile || getFormProfile());
    renderDashboard();
    renderRoutine();
    renderSelectedProducts(false);
    renderWishlist();
    renderChecker();
    renderJournal();
    renderLibrary();
    updateCounts();
    loadProducts();
  }

  initialize();
})();
