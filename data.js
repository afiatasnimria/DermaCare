/*
 * DermaCare shared skincare knowledge.
 *
 * This file is used by both the browser (window.DC_DATA) and the Node server
 * (module.exports), so recommendation, routine and compatibility logic can rely
 * on one source of truth without a build step.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.DC_DATA = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SKIN_TYPES = [
    { value: "oily", label: "Oily", hint: "Shiny by midday, visible pores, frequent breakouts." },
    { value: "dry", label: "Dry", hint: "Tight or flaky patches, rough texture, dull finish." },
    { value: "combination", label: "Combination", hint: "Oily T-zone with normal-to-dry cheeks." },
    { value: "normal", label: "Normal", hint: "Mostly balanced, few reactions, comfortable skin." },
    { value: "sensitive", label: "Sensitive", hint: "Stings, flushes, or reacts to many products." }
  ];

  const CONCERNS = {
    acne: {
      value: "acne",
      label: "Acne & clogged pores",
      short: "Acne",
      focus: "Oil control with gentle acne support",
      summary: "Keep pores clear and calm redness without stripping the skin barrier.",
      ingredients: [
        { name: "Salicylic acid (BHA)", why: "Oil-soluble, so it can help loosen clogged pores and blackheads." },
        { name: "Niacinamide", why: "Supports oil balance and visibly calmer redness." },
        { name: "Light gel moisturizer", why: "Keeps hydration steady without a heavy, pore-clogging finish." }
      ],
      morningSerum: "Niacinamide 5%",
      night: { title: "BHA treatment", beginner: "once weekly", regular: "2–3 nights weekly", sensitive: "once weekly, over moisturizer" },
      avoid: ["Harsh scrubs", "Layering BHA with retinoids on the same night"],
      tips: [
        "Do not pick or scrub active breakouts — it slows healing.",
        "Keep sunscreen daily; acne treatments can increase sun sensitivity."
      ]
    },
    dullness: {
      value: "dullness",
      label: "Dullness & texture",
      short: "Dullness",
      focus: "Glow support and smoother texture",
      summary: "Encourage gentle turnover and daily protection so skin looks brighter over time.",
      ingredients: [
        { name: "Vitamin C", why: "Antioxidant support for dullness and uneven tone." },
        { name: "Lactic acid (PHA/AHA)", why: "A gentler exfoliating option for surface texture." },
        { name: "Daily SPF", why: "Protects progress from UV-triggered dullness and darkening." }
      ],
      morningSerum: "Vitamin C 10–15%",
      night: { title: "Gentle exfoliant", beginner: "1 night weekly", regular: "1–2 nights weekly", sensitive: "PHA once weekly" },
      avoid: ["Over-exfoliating", "Skipping sunscreen"],
      tips: [
        "Exfoliate at night, never on sore or broken skin.",
        "Consistency beats strength — one gentle active used well is enough."
      ]
    },
    spots: {
      value: "spots",
      label: "Dark spots & pigmentation",
      short: "Dark spots",
      focus: "Dark spot support and sun protection",
      summary: "Sun protection is the foundation; brightening actives work slowly and need patience.",
      ingredients: [
        { name: "Azelaic acid", why: "Supports blemish marks and uneven tone." },
        { name: "Vitamin C", why: "Brightening support for the morning routine." },
        { name: "Broad-spectrum sunscreen", why: "The single most important step for discoloration." }
      ],
      morningSerum: "Vitamin C or azelaic acid",
      night: { title: "Azelaic acid or retinoid", beginner: "2–3 nights weekly", regular: "most nights", sensitive: "azelaic acid, 2 nights weekly" },
      avoid: ["Skipping SPF", "Layering many brightening acids at once"],
      tips: [
        "Visible change usually takes 8–12 weeks — photograph progress in similar light.",
        "Sunscreen reapplication matters more than the brand you choose."
      ]
    },
    barrier: {
      value: "barrier",
      label: "Barrier repair & dryness",
      short: "Barrier",
      focus: "Barrier repair and irritation control",
      summary: "Simplify the routine and rebuild comfort before adding strong actives.",
      ingredients: [
        { name: "Ceramides", why: "Help support the skin barrier and reduce water loss." },
        { name: "Panthenol", why: "Comforting hydration for stressed or tight skin." },
        { name: "Fragrance-free basics", why: "Reduces avoidable irritation triggers." }
      ],
      morningSerum: "Hydrating serum (glycerin or hyaluronic acid)",
      night: { title: "Barrier serum", beginner: "every night", regular: "every night", sensitive: "every night" },
      avoid: ["Strong acids while irritated", "Fragrance-heavy products"],
      tips: [
        "If skin stings with water, pause actives for 1–2 weeks.",
        "Moisturise on damp skin to lock in water."
      ]
    },
    aging: {
      value: "aging",
      label: "Fine lines & firmness",
      short: "Fine lines",
      focus: "Fine-line support with steady protection",
      summary: "Retinoids and sunscreen do most of the work; more actives are not automatically better.",
      ingredients: [
        { name: "Retinoid", why: "Night active with the strongest evidence for fine lines and texture." },
        { name: "Peptides", why: "Supportive, well-tolerated option for a smoother look." },
        { name: "SPF 50", why: "Daily protection is essential for visible aging concerns." }
      ],
      morningSerum: "Peptide or antioxidant serum",
      night: { title: "Retinoid", beginner: "1–2 nights weekly", regular: "3–4 nights weekly", sensitive: "1 night weekly, buffered" },
      avoid: ["Layering retinoid with strong acids", "Increasing frequency too quickly"],
      tips: [
        "Apply retinoid to dry skin and moisturise after if needed.",
        "Do not use retinoid on the same night as AHA/BHA."
      ]
    },
    redness: {
      value: "redness",
      label: "Redness & reactivity",
      short: "Redness",
      focus: "Calming support for redness-prone skin",
      summary: "Favour soothing, fragrance-free formulas and avoid stacking irritants.",
      ingredients: [
        { name: "Azelaic acid", why: "Useful for redness, blemishes, and uneven tone." },
        { name: "Centella (cica)", why: "Comforting support for reactive skin." },
        { name: "Mineral sunscreen", why: "Often easier for sensitive skin to tolerate." }
      ],
      morningSerum: "Azelaic acid or centella serum",
      night: { title: "Calming serum", beginner: "every night", regular: "every night", sensitive: "every night" },
      avoid: ["Strong acids during flare-ups", "Fragrance and essential-oil heavy products"],
      tips: [
        "Patch test new products on the jawline for 3 nights.",
        "If redness is persistent, painful, or one-sided, see a dermatologist."
      ]
    }
  };

  const CLIMATES = {
    humid: { label: "Humid", note: "Choose lightweight gels and avoid heavy occlusives during the day." },
    dry: { label: "Dry", note: "Layer hydrating ingredients and seal with a cream." },
    cold: { label: "Cold", note: "Use a richer moisturizer and protect against wind and indoor heating." },
    variable: { label: "Variable", note: "Keep a light gel and a richer cream, and adjust day to day." }
  };

  const BUDGETS = {
    budget: { label: "Budget", note: "Three core steps — gentle cleanser, moisturizer, sunscreen — cover most needs." },
    mid: { label: "Mid-range", note: "Add one targeted treatment to the core three steps." },
    premium: { label: "Premium", note: "You can add treatments, but more products are not automatically better." }
  };

  const ROUTINE_LEVELS = {
    none: { label: "Not yet", note: "Start with cleanse, moisturize, and SPF before adding actives." },
    minimal: { label: "Cleanse + moisturize", note: "Add sunscreen daily, then one targeted treatment." },
    consistent: { label: "Consistent basic routine", note: "You have room for one focused active at a time." },
    advanced: { label: "Multiple actives", note: "Do not stack another strong active — focus on barrier support." }
  };

  const ACTIVE_OPTIONS = [
    { value: "retinoid", label: "Retinoid (retinol, adapalene)", keys: ["retinoid"] },
    { value: "aha", label: "AHA (glycolic, lactic)", keys: ["aha"] },
    { value: "bha", label: "BHA (salicylic acid)", keys: ["bha"] },
    { value: "vitamin_c", label: "Vitamin C", keys: ["vitamin_c"] },
    { value: "benzoyl_peroxide", label: "Benzoyl peroxide", keys: ["benzoyl_peroxide"] },
    { value: "azelaic", label: "Azelaic acid", keys: ["azelaic"] }
  ];

  const INGREDIENT_LIBRARY = [
    {
      key: "niacinamide",
      name: "Niacinamide",
      category: "Actives",
      what: "A form of vitamin B3 used in many skin-care formulas.",
      helps: "Oil balance, visible redness, and supporting the barrier at 2–5%.",
      how: "Apply a few drops after cleansing, before moisturizer. Can be used morning or night.",
      caution: "Higher percentages are not automatically better; 2–5% is usually well tolerated.",
      pairs: ["Hyaluronic acid", "Ceramides", "Sunscreen"]
    },
    {
      key: "hyaluronic",
      name: "Hyaluronic acid",
      category: "Hydration",
      what: "A humectant that attracts and holds water.",
      helps: "Plumping hydration and a softer surface.",
      how: "Apply to slightly damp skin, then seal with moisturizer.",
      caution: "In very dry climates, always follow with an emollient or cream.",
      pairs: ["Ceramides", "Panthenol", "Squalane"]
    },
    {
      key: "bha",
      name: "Salicylic acid (BHA)",
      category: "Actives",
      what: "An oil-soluble exfoliating acid.",
      helps: "Clogged pores, blackheads, and oily texture.",
      how: "Start once or twice weekly at night. Apply, wait, then moisturise.",
      caution: "Can dry or sting. Do not layer with retinoids or other exfoliants on the same night.",
      pairs: ["Niacinamide", "Ceramides", "Gentle cleanser"]
    },
    {
      key: "aha",
      name: "AHA (glycolic / lactic)",
      category: "Actives",
      what: "Water-soluble exfoliating acids.",
      helps: "Surface texture, dullness, and uneven tone.",
      how: "Use at night, 1–2 times weekly to start. Always use sunscreen the next morning.",
      caution: "Overuse damages the barrier. Avoid on irritated or broken skin.",
      pairs: ["Sunscreen", "Ceramides", "Panthenol"]
    },
    {
      key: "pha",
      name: "PHA (gluconolactone)",
      category: "Actives",
      what: "A larger-molecule exfoliating acid.",
      helps: "Gentle texture support with less irritation than AHAs for many people.",
      how: "Start once weekly at night, then increase slowly if comfortable.",
      caution: "Still an exfoliant — do not stack with AHA/BHA or retinoids.",
      pairs: ["Ceramides", "Hyaluronic acid", "Sunscreen"]
    },
    {
      key: "retinoid",
      name: "Retinoids (retinol, adapalene)",
      category: "Actives",
      what: "Vitamin A derivatives that speed up skin renewal.",
      helps: "Fine lines, texture, and clogged pores with consistent use.",
      how: "Start 1–2 nights weekly. Apply to dry skin, then moisturise. Use sunscreen daily.",
      caution: "Expect some dryness or flaking when starting. Avoid combining with strong acids or benzoyl peroxide on the same night. Not for pregnancy without medical advice.",
      pairs: ["Ceramides", "Panthenol", "Sunscreen"]
    },
    {
      key: "vitamin_c",
      name: "Vitamin C",
      category: "Actives",
      what: "An antioxidant, often L-ascorbic acid.",
      helps: "Dullness, uneven tone, and antioxidant protection.",
      how: "Use in the morning before moisturizer and sunscreen. Introduce every other day if sensitive.",
      caution: "Can sting on sensitive skin. Store away from heat and light.",
      pairs: ["Sunscreen", "Vitamin E", "Ferulic acid"]
    },
    {
      key: "azelaic",
      name: "Azelaic acid",
      category: "Actives",
      what: "A multi-tasking acid available in cosmetic and prescription strengths.",
      helps: "Redness, blemish marks, and mild acne.",
      how: "Apply a thin layer at night, 2–3 times weekly to start.",
      caution: "Can cause temporary tingling. Prescription strengths should be guided by a clinician.",
      pairs: ["Niacinamide", "Ceramides", "Mineral sunscreen"]
    },
    {
      key: "benzoyl_peroxide",
      name: "Benzoyl peroxide",
      category: "Actives",
      what: "An antibacterial acne treatment.",
      helps: "Inflamed acne and acne-causing bacteria.",
      how: "Use as a thin spot treatment or short-contact wash, as directed.",
      caution: "Bleaches fabric. Can dry skin and conflict with retinoids and vitamin C. Do not use on the same night as a retinoid.",
      pairs: ["Non-comedogenic moisturizer", "Sunscreen"]
    },
    {
      key: "ceramide",
      name: "Ceramides",
      category: "Barrier",
      what: "Lipids naturally found in the skin barrier.",
      helps: "Barrier support, comfort, and reduced water loss.",
      how: "Apply with your moisturizer morning and/or night.",
      caution: "Very well tolerated. Choose fragrance-free versions if sensitive.",
      pairs: ["Hyaluronic acid", "Panthenol", "Squalane"]
    },
    {
      key: "panthenol",
      name: "Panthenol (provitamin B5)",
      category: "Soothing",
      what: "A humectant and skin-conditioning ingredient.",
      helps: "Comfort and hydration for stressed skin.",
      how: "Found in serums and moisturizers; apply as part of your routine.",
      caution: "Well tolerated. Patch test if you have known allergies.",
      pairs: ["Ceramides", "Centella", "Hyaluronic acid"]
    },
    {
      key: "centella",
      name: "Centella asiatica (cica)",
      category: "Soothing",
      what: "A plant extract used in calming formulas.",
      helps: "Comfort for reactive or redness-prone skin.",
      how: "Use in a serum or moisturizer, morning or night.",
      caution: "Plant extracts can still cause reactions. Patch test first.",
      pairs: ["Panthenol", "Ceramides", "Mineral sunscreen"]
    },
    {
      key: "squalane",
      name: "Squalane",
      category: "Hydration",
      what: "A lightweight, skin-friendly emollient.",
      helps: "Softness and sealing in hydration without a heavy feel.",
      how: "Use as the last step at night, or a few drops in moisturizer.",
      caution: "Generally well tolerated; avoid if you prefer oil-free formulas.",
      pairs: ["Hyaluronic acid", "Ceramides"]
    },
    {
      key: "mineral_spf",
      name: "Mineral sunscreen (zinc / titanium)",
      category: "Protection",
      what: "Sunscreen filters that sit on the skin surface.",
      helps: "Broad-spectrum UV protection, often tolerated by sensitive skin.",
      how: "Apply generously every morning; reapply every two hours outdoors.",
      caution: "Can leave a white cast on deeper skin tones. Choose tinted options if preferred.",
      pairs: ["Niacinamide", "Vitamin C", "Ceramides"]
    },
    {
      key: "chemical_spf",
      name: "Chemical sunscreen filters",
      category: "Protection",
      what: "Organic UV filters that absorb UV radiation.",
      helps: "Lightweight broad-spectrum protection with less white cast.",
      how: "Apply generously every morning; reapply every two hours outdoors.",
      caution: "Some filters may irritate sensitive skin. Choose fragrance-free formulas.",
      pairs: ["Niacinamide", "Moisturizer"]
    },
    {
      key: "peptide",
      name: "Peptides",
      category: "Actives",
      what: "Short chains of amino acids used in anti-aging formulas.",
      helps: "Supportive care for firmness and texture with good tolerability.",
      how: "Use morning or night before moisturizer.",
      caution: "Evidence varies by peptide. They are supportive, not a replacement for sunscreen or retinoids.",
      pairs: ["Niacinamide", "Hyaluronic acid", "Sunscreen"]
    },
    {
      key: "urea",
      name: "Urea",
      category: "Hydration",
      what: "A humectant that can also soften rough texture at higher strengths.",
      helps: "Dryness and rough patches; higher percentages can gently exfoliate.",
      how: "Use in a cream on dry areas. Start with lower percentages.",
      caution: "Higher strengths can sting. Avoid on broken skin.",
      pairs: ["Ceramides", "Panthenol"]
    }
  ];

  const INGREDIENT_MATCHERS = [
    { key: "retinoid", terms: ["retinoid", "retinol", "retinal", "tretinoin", "adapalene", "tazarotene", "retinyl"] },
    { key: "aha", terms: ["glycolic", "lactic acid", "lactic", "mandelic", "alpha hydroxy", "aha"] },
    { key: "bha", terms: ["salicylic", "beta hydroxy", "bha"] },
    { key: "pha", terms: ["gluconolactone", "lactobionic", "polyhydroxy", "pha"] },
    { key: "vitamin_c", terms: ["vitamin c", "ascorbic", "ascorbyl", "ethyl ascorbic"] },
    { key: "niacinamide", terms: ["niacinamide", "nicotinamide"] },
    { key: "benzoyl_peroxide", terms: ["benzoyl peroxide", "benzoyl", "bpo"] },
    { key: "azelaic", terms: ["azelaic"] },
    { key: "hyaluronic", terms: ["hyaluronic", "hyaluronate", "hyaluron"] },
    { key: "ceramide", terms: ["ceramide", "ceramides"] },
    { key: "panthenol", terms: ["panthenol", "provitamin b5"] },
    { key: "centella", terms: ["centella", "cica", "madecassoside", "asiaticoside"] },
    { key: "peptide", terms: ["peptide", "peptides"] },
    { key: "squalane", terms: ["squalane"] },
    { key: "urea", terms: ["urea"] },
    { key: "mineral_spf", terms: ["zinc oxide", "titanium dioxide"] },
    { key: "chemical_spf", terms: ["avobenzone", "octocrylene", "oxybenzone", "homosalate", "octisalate", "ensulizole"] }
  ];

  const COMPATIBILITY_RULES = [
    {
      id: "retinoid-aha",
      a: "retinoid",
      b: "aha",
      level: "caution",
      title: "Retinoid + AHA can overwhelm the barrier",
      detail: "Used on the same night, these increase the risk of stinging, peeling, and irritation.",
      advice: "Alternate nights, or use the AHA in the morning and the retinoid at night. Moisturise well."
    },
    {
      id: "retinoid-bha",
      a: "retinoid",
      b: "bha",
      level: "caution",
      title: "Retinoid + BHA can be drying",
      detail: "Both speed up turnover, so layering them raises the chance of dryness and redness.",
      advice: "Use BHA on non-retinoid nights, or ask a dermatologist how to alternate them."
    },
    {
      id: "retinoid-vitc",
      a: "retinoid",
      b: "vitamin_c",
      level: "caution",
      title: "Retinoid + vitamin C is often better split by time",
      detail: "Not a dangerous combination, but some people find it irritating when layered together.",
      advice: "Use vitamin C in the morning and the retinoid at night. Introduce one at a time."
    },
    {
      id: "retinoid-bpo",
      a: "retinoid",
      b: "benzoyl_peroxide",
      level: "avoid",
      title: "Retinoid + benzoyl peroxide on the same night",
      detail: "Benzoyl peroxide can break down some retinoids and the pair is very drying.",
      advice: "Use them on separate nights, or as a morning benzoyl peroxide wash and a night retinoid. Ask a pharmacist if unsure."
    },
    {
      id: "bpo-vitc",
      a: "benzoyl_peroxide",
      b: "vitamin_c",
      level: "avoid",
      title: "Benzoyl peroxide + vitamin C can oxidise",
      detail: "Benzoyl peroxide may degrade vitamin C and increase irritation.",
      advice: "Keep them in separate routines (for example, vitamin C in the morning and benzoyl peroxide at night)."
    },
    {
      id: "aha-bha",
      a: "aha",
      b: "bha",
      level: "avoid",
      title: "AHA + BHA on the same night is usually over-exfoliation",
      detail: "Two exfoliating acids together raise the risk of barrier damage.",
      advice: "Choose one exfoliant at a time, or alternate nights with recovery days between."
    },
    {
      id: "aha-pha",
      a: "aha",
      b: "pha",
      level: "caution",
      title: "AHA + PHA are both exfoliants",
      detail: "The combination can still be too much for many skin types.",
      advice: "Use one exfoliant at a time, 1–2 nights weekly to start."
    },
    {
      id: "bha-pha",
      a: "bha",
      b: "pha",
      level: "caution",
      title: "BHA + PHA are both exfoliants",
      detail: "Layering them increases the chance of dryness and irritation.",
      advice: "Alternate nights rather than layering."
    },
    {
      id: "vitc-aha",
      a: "vitamin_c",
      b: "aha",
      level: "caution",
      title: "Vitamin C + AHA can sting",
      detail: "Both can be acidic and irritating when used together, especially on sensitive skin.",
      advice: "Separate them by time of day, or alternate days if you notice stinging."
    },
    {
      id: "vitc-bha",
      a: "vitamin_c",
      b: "bha",
      level: "caution",
      title: "Vitamin C + BHA can be irritating",
      detail: "The combination is not dangerous, but sensitive skin may sting or flush.",
      advice: "Use vitamin C in the morning and BHA at night, and reduce frequency if irritated."
    },
    {
      id: "bpo-aha",
      a: "benzoyl_peroxide",
      b: "aha",
      level: "caution",
      title: "Benzoyl peroxide + AHA can be very drying",
      detail: "Both can strip moisture and increase sensitivity.",
      advice: "Use on separate nights and add a barrier moisturizer."
    },
    {
      id: "bpo-bha",
      a: "benzoyl_peroxide",
      b: "bha",
      level: "caution",
      title: "Benzoyl peroxide + BHA can be very drying",
      detail: "The pair is often too irritating for daily use.",
      advice: "Alternate nights and keep the rest of the routine simple and hydrating."
    },
    {
      id: "niacinamide-vitc",
      a: "niacinamide",
      b: "vitamin_c",
      level: "ok",
      title: "Niacinamide + vitamin C are generally fine together",
      detail: "The old concern about mixing them is largely outdated in modern formulas.",
      advice: "If your skin flushes, separate them by time of day; otherwise layering is acceptable."
    },
  ];

  function hasTerm(text, term) {
    if (term.length <= 3) {
      return new RegExp("(^|[^a-z0-9])" + term + "([^a-z0-9]|$)", "i").test(text);
    }
    return text.includes(term);
  }

  function matchKeys(value) {
    const text = String(value || "").toLowerCase();
    if (!text) return [];
    const keys = [];
    INGREDIENT_MATCHERS.forEach((matcher) => {
      if (matcher.terms.some((term) => hasTerm(text, term))) {
        keys.push(matcher.key);
      }
    });
    return Array.from(new Set(keys));
  }

  function checkStack(inputKeys) {
    const keys = Array.from(
      new Set((Array.isArray(inputKeys) ? inputKeys : []).map((key) => String(key).toLowerCase()))
    ).filter(Boolean);

    if (keys.length < 2) {
      return {
        level: "none",
        pairs: [],
        summary: "Select at least two ingredients to check."
      };
    }

    const has = (key) => keys.includes(key);
    const pairs = COMPATIBILITY_RULES
      .filter((rule) => has(rule.a) && has(rule.b))
      .map((rule) => ({ ...rule }));

    const exfoliants = ["aha", "bha", "pha"].filter(has);
    if (exfoliants.length > 1 && !pairs.some((pair) => pair.id === "multiple-exfoliants")) {
      pairs.push({
        id: "multiple-exfoliants",
        level: "caution",
        title: "More than one exfoliant selected",
        detail: "Using several exfoliating acids in one routine increases the risk of barrier damage.",
        advice: "Pick one exfoliant and use it 1–2 times weekly to start.",
        a: exfoliants[0],
        b: exfoliants[1]
      });
    }

    const deduped = [];
    const seen = new Set();
    pairs.forEach((pair) => {
      if (seen.has(pair.id)) return;
      seen.add(pair.id);
      deduped.push(pair);
    });

    const worst = deduped.some((pair) => pair.level === "avoid")
      ? "avoid"
      : deduped.some((pair) => pair.level === "caution")
        ? "caution"
        : "ok";

    const summary =
      worst === "avoid"
        ? "These ingredients are usually best kept apart. Review the notes below."
        : worst === "caution"
          ? "Use with care — separate them by time or alternate nights."
          : "No major conflicts found in this check, but patch test and introduce one product at a time.";

    return { level: worst, pairs: deduped, summary };
  }

  return {
    SKIN_TYPES,
    CONCERNS,
    CLIMATES,
    BUDGETS,
    ROUTINE_LEVELS,
    ACTIVE_OPTIONS,
    INGREDIENT_LIBRARY,
    COMPATIBILITY_RULES,
    matchKeys,
    checkStack
  };
});
