const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const DATA = require("./data.js");

const root = __dirname;
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "0.0.0.0";
const beautyBase = process.env.OBF_BASE || "https://world.openbeautyfacts.org";
const CACHE_TTL_MS = 1000 * 60 * 20;
const CACHE_MAX_ENTRIES = 80;
const MAX_BODY_BYTES = 64 * 1024;
const UPSTREAM_TIMEOUT_MS = 9000;
const cache = new Map();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

const allowedFilters = ["all", "cleanser", "treatment", "moisturizer", "sunscreen"];

const validValues = {
  skinType: ["oily", "dry", "combination", "normal", "sensitive"],
  concern: Object.keys(DATA.CONCERNS),
  sensitivity: ["low", "medium", "high"],
  climate: Object.keys(DATA.CLIMATES),
  budget: Object.keys(DATA.BUDGETS),
  routine: Object.keys(DATA.ROUTINE_LEVELS)
};

const validActives = DATA.ACTIVE_OPTIONS.map((option) => option.value);

const concernTerms = {
  acne: ["salicylic acid cleanser", "niacinamide serum", "acne treatment"],
  dullness: ["vitamin c serum", "exfoliating cleanser", "brightening serum"],
  spots: ["azelaic acid", "vitamin c serum", "dark spot"],
  barrier: ["ceramide moisturizer", "sensitive skin", "barrier cream"],
  aging: ["retinol serum", "peptide serum", "anti aging"],
  redness: ["azelaic acid", "centella serum", "sensitive skin"]
};

const categoryTerms = {
  all: ["cleanser", "serum", "moisturizer", "sunscreen"],
  cleanser: ["cleanser", "cleansing gel", "cleansing milk"],
  treatment: ["serum", "salicylic acid", "retinol", "vitamin c"],
  moisturizer: ["moisturizer", "face cream", "lotion"],
  sunscreen: ["sunscreen", "spf", "sun cream"]
};

const nonSkincareTerms = [
  "shampoo",
  "conditioner",
  "haircare",
  "hair care",
  "hair mask",
  "makeup",
  "mascara",
  "eyeshadow",
  "eyeliner",
  "lipstick",
  "lip gloss",
  "foundation",
  "concealer",
  "perfume",
  "fragrance spray",
  "nail polish",
  "deodorant",
  "toothpaste",
  "mouthwash",
  "shaving cream",
  "razor",
  "laundry",
  "detergent",
  "cleaning product",
  "pet food",
  "candle",
  "supplement"
];

const skincareHints = [
  "face",
  "facial",
  "skin",
  "cleanser",
  "cleansing",
  "serum",
  "moistur",
  "sunscreen",
  "sun screen",
  "spf",
  "acne",
  "toner",
  "essence",
  "ampoule",
  "peeling",
  "exfoliant",
  "mask",
  "eye cream",
  "eye serum",
  "lotion",
  "cream",
  "bha",
  "aha",
  "retinol",
  "niacinamide",
  "azelaic",
  "ceramide",
  "hyaluronic"
];

const fallbackProducts = [
  {
    code: "fallback-cleanser",
    name: "Gentle Gel Cleanser",
    brand: "DermaCare example",
    category: "cleanser",
    categoryLabel: "GEL",
    ingredients: "glycerin, panthenol, niacinamide",
    image: "/assets/product-cleanser.jpg",
    source: "Local example",
    sourceUrl: "",
    sourceRating: null,
    modifiedAt: null
  },
  {
    code: "fallback-bha",
    name: "BHA Pore Care Treatment",
    brand: "DermaCare example",
    category: "treatment",
    categoryLabel: "BHA",
    ingredients: "salicylic acid, niacinamide, green tea",
    image: "/assets/product-serum.jpg",
    source: "Local example",
    sourceUrl: "",
    sourceRating: null,
    modifiedAt: null
  },
  {
    code: "fallback-cream",
    name: "Ceramide Barrier Cream",
    brand: "DermaCare example",
    category: "moisturizer",
    categoryLabel: "CRM",
    ingredients: "ceramide, glycerin, panthenol, squalane",
    image: "/assets/product-moisturizer.jpg",
    source: "Local example",
    sourceUrl: "",
    sourceRating: null,
    modifiedAt: null
  },
  {
    code: "fallback-vitamin-c",
    name: "Vitamin C Brightening Serum",
    brand: "DermaCare example",
    category: "treatment",
    categoryLabel: "C",
    ingredients: "vitamin c, ferulic acid, glycerin",
    image: "/assets/products-pink-flatlay.jpg",
    source: "Local example",
    sourceUrl: "",
    sourceRating: null,
    modifiedAt: null
  },
  {
    code: "fallback-serum",
    name: "Barrier Support Serum",
    brand: "DermaCare example",
    category: "treatment",
    categoryLabel: "SER",
    ingredients: "niacinamide, panthenol, ceramide",
    image: "/assets/product-serum.jpg",
    source: "Local example",
    sourceUrl: "",
    sourceRating: null,
    modifiedAt: null
  },
  {
    code: "fallback-spf",
    name: "Daily Broad Spectrum SPF",
    brand: "DermaCare example",
    category: "sunscreen",
    categoryLabel: "SPF",
    ingredients: "zinc oxide, glycerin",
    image: "/assets/product-spf.jpg",
    source: "Local example",
    sourceUrl: "",
    sourceRating: null,
    modifiedAt: null
  }
];

function createServer() {
  const server = http.createServer(async (request, response) => {
    setSecurityHeaders(response);

    try {
      const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

      if (url.pathname === "/api/health" && request.method === "GET") {
        sendJson(response, { ok: true, source: "DermaCare API", time: new Date().toISOString() });
        return;
      }

      if (url.pathname === "/api/recommendations" && request.method === "POST") {
        const body = await readJson(request);
        const payload = await getRecommendations(body);
        sendJson(response, payload);
        return;
      }

      if (url.pathname === "/api/compatibility" && request.method === "POST") {
        const body = await readJson(request);
        const keys = Array.isArray(body.keys) ? body.keys.slice(0, 12) : [];
        sendJson(response, { result: DATA.checkStack(keys) });
        return;
      }

      if (url.pathname === "/api/library" && request.method === "GET") {
        sendJson(response, {
          ingredients: DATA.INGREDIENT_LIBRARY,
          rules: DATA.COMPATIBILITY_RULES
        });
        return;
      }

      if (url.pathname.startsWith("/api/")) {
        sendJson(response, { error: "Unknown API endpoint." }, 404);
        return;
      }

      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { "Content-Type": "text/plain; charset=utf-8", Allow: "GET, HEAD" });
        response.end("Method not allowed");
        return;
      }

      await serveStatic(url.pathname, response, request.method === "HEAD");
    } catch (error) {
      const status = Number(error.status) || 500;
      sendJson(response, { error: error.message || "Server error" }, status);
    }
  });

  return server;
}

async function getRecommendations(body) {
  const safeBody = body && typeof body === "object" ? body : {};
  const profile = sanitizeProfile(safeBody.profile);
  const filter = sanitizeFilter(safeBody.filter);
  const query = sanitizeQuery(safeBody.query);
  const terms = buildSearchTerms(profile, filter, query);

  let products = [];
  let usedFallback = false;

  try {
    const resultSets = await Promise.allSettled(terms.map((term) => searchOpenBeautyFacts(term)));
    products = resultSets
      .filter((result) => result.status === "fulfilled")
      .flatMap((result) => result.value);

    if (!products.length) {
      throw new Error("No live source results.");
    }
  } catch {
    usedFallback = true;
  }

  let normalized = products
    .map(normalizeOpenBeautyProduct)
    .filter((product) => product.name)
    .filter((product) => isSkincareProduct(product))
    .filter((product) => filter === "all" || product.category === filter)
    .map((product) => enrichProduct(product, profile, filter));

  normalized = dedupeProducts(normalized)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 24);

  if (!normalized.length) {
    const fallback = fallbackProducts
      .filter((product) => filter === "all" || product.category === filter)
      .filter((product) => !query || matchesQuery(product, query))
      .map((product) => enrichProduct(product, profile, filter))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 24);

    if (fallback.length) {
      normalized = fallback;
      usedFallback = true;
    }
  } else if (normalized.length < 4 && !query) {
    const existing = new Set(normalized.map((product) => product.code));
    const fallbackMatches = fallbackProducts
      .filter((product) => (filter === "all" || product.category === filter) && !existing.has(product.code))
      .map((product) => enrichProduct(product, profile, filter));

    normalized = [...normalized, ...fallbackMatches]
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 24);
  }

  const sourceNote = buildSourceNote({ usedFallback, query, terms, count: normalized.length });

  return {
    products: normalized,
    sourceNote,
    fallbackUsed: usedFallback,
    filter,
    query,
    profile
  };
}

function buildSourceNote({ usedFallback, query, terms, count }) {
  if (query && !count) {
    return `No live products matched "${query}". Try a simpler term such as cleanser, serum, or SPF.`;
  }

  if (usedFallback) {
    return "Live product data is unavailable right now, so these are clearly-labelled local examples.";
  }

  return `Live data from Open Beauty Facts for ${terms.join(", ")}. Ingredient lists and images come from the source; price is not provided.`;
}

function sanitizeProfile(profile) {
  const source = profile && typeof profile === "object" ? profile : {};
  const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

  const actives = Array.isArray(source.actives)
    ? Array.from(new Set(source.actives.filter((active) => validActives.includes(active)))).slice(0, 6)
    : [];

  const secondaryConcerns = Array.isArray(source.secondaryConcerns)
    ? Array.from(
        new Set(
          source.secondaryConcerns
            .filter((concern) => validValues.concern.includes(concern))
            .filter((concern) => concern !== source.concern)
        )
      ).slice(0, 3)
    : [];

  return {
    skinType: pick(source.skinType, validValues.skinType, "oily"),
    concern: pick(source.concern, validValues.concern, "acne"),
    sensitivity: pick(source.sensitivity, validValues.sensitivity, "medium"),
    climate: pick(source.climate, validValues.climate, "humid"),
    budget: pick(source.budget, validValues.budget, "budget"),
    routine: pick(source.routine, validValues.routine, "minimal"),
    actives,
    secondaryConcerns,
    usesActives: actives.length > 0 || Boolean(source.usesActives)
  };
}

function sanitizeFilter(filter) {
  return allowedFilters.includes(filter) ? filter : "all";
}

function sanitizeQuery(query) {
  return String(query || "").trim().slice(0, 80);
}

function buildSearchTerms(profile, filter, query) {
  if (query) {
    const scopedTerms = filter === "all" ? [] : categoryTerms[filter] || [];
    return [query, ...scopedTerms.map((term) => `${query} ${term}`)].slice(0, 4);
  }

  const terms = new Set();
  const category = categoryTerms[filter] || categoryTerms.all;
  category.slice(0, filter === "all" ? 4 : 3).forEach((term) => terms.add(term));

  (concernTerms[profile.concern] || []).slice(0, 2).forEach((term) => terms.add(term));

  (profile.secondaryConcerns || []).slice(0, 1).forEach((concern) => {
    const term = (concernTerms[concern] || [])[0];
    if (term) terms.add(term);
  });

  if (profile.skinType === "dry") terms.add("hydrating moisturizer");
  if (profile.skinType === "oily") terms.add("gel cleanser");
  if (profile.skinType === "sensitive" || profile.sensitivity === "high") terms.add("sensitive skin");
  if (profile.climate === "dry" || profile.climate === "cold") terms.add("hydrating serum");

  return Array.from(terms).slice(0, 5);
}

async function searchOpenBeautyFacts(term) {
  const cacheKey = term.toLowerCase();
  const cached = cache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.products;
  }

  const url = new URL("/cgi/search.pl", beautyBase);
  url.searchParams.set("search_terms", term);
  url.searchParams.set("search_simple", "1");
  url.searchParams.set("action", "process");
  url.searchParams.set("json", "1");
  url.searchParams.set("page_size", "24");
  url.searchParams.set(
    "fields",
    [
      "code",
      "product_name",
      "brands",
      "categories",
      "ingredients_text",
      "image_front_small_url",
      "image_front_url",
      "image_url",
      "labels",
      "last_modified_t"
    ].join(",")
  );

  const response = await fetch(url, {
    headers: { "User-Agent": "DermaCare/2.0 (educational skincare project)" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  });

  if (!response.ok) {
    throw new Error(`Open Beauty Facts returned ${response.status}`);
  }

  const data = await response.json();
  const products = (data.products || [])
    .filter((product) => product.product_name || product.brands)
    .map(normalizeOpenBeautyProduct)
    .filter((product) => isSkincareProduct(product));

  storeCache(cacheKey, products);
  return products;
}

function storeCache(key, products) {
  if (cache.size >= CACHE_MAX_ENTRIES) {
    let oldestKey = null;
    let oldestTime = Infinity;
    for (const [entryKey, entry] of cache.entries()) {
      if (entry.timestamp < oldestTime) {
        oldestTime = entry.timestamp;
        oldestKey = entryKey;
      }
    }
    if (oldestKey) cache.delete(oldestKey);
  }
  cache.set(key, { timestamp: Date.now(), products });
}

function normalizeOpenBeautyProduct(product) {
  const category = inferCategory(`${product.categories || ""} ${product.product_name || ""}`);
  const code = String(product.code || "").trim();
  const image = product.image_front_small_url || product.image_front_url || product.image_url || "";
  const ingredients = cleanText(product.ingredients_text);
  const name = cleanText(product.product_name) || "Unnamed skincare product";

  return {
    code,
    name,
    brand: cleanText(product.brands),
    category,
    categoryLabel: getCategoryLabel(category),
    ingredients,
    ingredientsPreview: "",
    image,
    source: "Open Beauty Facts",
    sourceUrl: code ? `${beautyBase}/product/${code}` : "",
    sourceRating: null,
    modifiedAt: product.last_modified_t || null,
    dataQuality: {
      ingredients: Boolean(ingredients),
      image: Boolean(image),
      price: false,
      rating: false
    }
  };
}

function isSkincareProduct(product) {
  const text = `${product.name || ""} ${product.category || ""} ${product.ingredients || ""}`.toLowerCase();
  if (!text.trim()) return false;

  if (nonSkincareTerms.some((term) => text.includes(term))) return false;
  if (skincareHints.some((hint) => text.includes(hint))) return true;

  return false;
}

function enrichProduct(product, profile, filter) {
  const text = `${product.name} ${product.category} ${product.ingredients}`.toLowerCase();
  const activeKeys = DATA.matchKeys(text);
  const reasons = [];
  let score = 54;

  if (filter !== "all" && product.category === filter) score += 10;

  if (profile.skinType === "oily" && hasAny(text, ["gel", "lightweight", "salicylic", "niacinamide", "foam", "oil-free"])) {
    score += 8;
    reasons.push("lightweight, oil-friendly texture");
  }
  if (profile.skinType === "dry" && hasAny(text, ["cream", "ceramide", "glycerin", "panthenol", "hyaluronic", "squalane"])) {
    score += 8;
    reasons.push("hydrating ingredients for dry skin");
  }
  if (profile.skinType === "combination" && hasAny(text, ["gel", "lightweight", "balancing"])) {
    score += 5;
    reasons.push("a balanced, lightweight texture");
  }
  if ((profile.skinType === "sensitive" || profile.sensitivity === "high") && hasAny(text, ["sensitive", "fragrance-free", "centella", "cica", "panthenol", "mineral"])) {
    score += 9;
    reasons.push("sensitive-skin friendly cues");
  }

  const concernMatchers = {
    acne: ["salicylic", "bha", "niacinamide", "acne", "pore"],
    dullness: ["vitamin c", "lactic", "glycolic", "bright", "glow", "pha"],
    spots: ["azelaic", "vitamin c", "dark spot", "bright", "tranexamic", "niacinamide"],
    barrier: ["ceramide", "barrier", "panthenol", "cica", "centella", "squalane"],
    aging: ["retinol", "retinal", "peptide", "anti-aging", "collagen"],
    redness: ["azelaic", "centella", "cica", "sensitive", "calm", "panthenol"]
  };

  if (hasAny(text, concernMatchers[profile.concern] || [])) {
    score += 12;
    reasons.push(`ingredients linked to ${DATA.CONCERNS[profile.concern]?.short || profile.concern} support`);
  }

  (profile.secondaryConcerns || []).forEach((concern) => {
    if (hasAny(text, concernMatchers[concern] || [])) {
      score += 4;
      reasons.push(`also useful for ${DATA.CONCERNS[concern]?.short || concern}`);
    }
  });

  if (profile.climate === "dry" || profile.climate === "cold") {
    if (hasAny(text, ["hydrating", "ceramide", "glycerin", "squalane", "cream"])) {
      score += 4;
      reasons.push("suits a drier or colder climate");
    }
  } else if (profile.climate === "humid") {
    if (hasAny(text, ["gel", "lightweight", "water", "fluid"])) {
      score += 4;
      reasons.push("suits humid weather");
    }
  }

  const strongActives = activeKeys.filter((key) => ["retinoid", "aha", "bha", "benzoyl_peroxide"].includes(key));
  if (strongActives.length) {
    if (profile.routine === "advanced" || profile.actives.length >= 2) {
      score -= 8;
      reasons.push("strong active — you already use several actives");
    }
    if (profile.concern === "barrier" || profile.concern === "redness") {
      score -= 8;
      reasons.push("strong active — may be too much for a calming routine");
    }
    if (profile.sensitivity === "high" || profile.skinType === "sensitive") {
      score -= 10;
      reasons.push("strong active — introduce slowly");
    }
  }

  if ((profile.sensitivity === "high" || profile.skinType === "sensitive") && hasAny(text, ["fragrance", "parfum", "essential oil", "alcohol denat"])) {
    score -= 8;
    reasons.push("contains fragrance or drying alcohol — patch test first");
  }

  const matchScore = Math.max(42, Math.min(98, score));
  const ingredientsPreview = product.ingredients
    ? product.ingredients.split(",").slice(0, 7).join(", ").trim()
    : "";

  const uniqueReasons = Array.from(new Set(reasons)).slice(0, 4);

  return {
    ...product,
    activeKeys,
    matchScore,
    matchLabel: getMatchLabel(matchScore),
    matchReasons: uniqueReasons,
    note: uniqueReasons.length
      ? `Recommended because of ${uniqueReasons.slice(0, 2).join(" and ")}.`
      : "Compare the ingredient list with your routine before adding it.",
    ingredientsPreview
  };
}

function dedupeProducts(products) {
  const seen = new Set();
  const unique = [];

  for (const product of products) {
    const codeKey = product.code ? `code:${product.code}` : "";
    const nameKey = `name:${slug(`${product.brand || ""}-${product.name || ""}`)}`;
    if (codeKey && seen.has(codeKey)) continue;
    if (seen.has(nameKey)) continue;
    if (codeKey) seen.add(codeKey);
    seen.add(nameKey);
    unique.push(product);
  }

  return unique;
}

function inferCategory(value) {
  const text = String(value || "").toLowerCase();
  if (hasAny(text, ["sunscreen", "sun screen", "spf", "sun cream", "uv"])) return "sunscreen";
  if (hasAny(text, ["cleanser", "cleansing", "face wash", "micellar", "foam"])) return "cleanser";
  if (hasAny(text, ["serum", "retinol", "retinal", "acid", "treatment", "ampoule", "essence", "toner", "peeling", "exfoliant", "mask"])) {
    return "treatment";
  }
  if (hasAny(text, ["cream", "moisturizer", "moisturiser", "lotion", "balm", "emulsion"])) {
    return "moisturizer";
  }
  return "treatment";
}

function getCategoryLabel(category) {
  return {
    cleanser: "Cleanser",
    treatment: "Treatment",
    moisturizer: "Moisturizer",
    sunscreen: "Sunscreen"
  }[category] || "Skincare";
}

function getMatchLabel(score) {
  if (score >= 82) return "Strong match";
  if (score >= 68) return "Good match";
  return "Review ingredients";
}

function matchesQuery(product, query) {
  const text = `${product.name} ${product.brand} ${product.ingredients}`.toLowerCase();
  return String(query)
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

function hasAny(text, terms) {
  return terms.some((term) => text.includes(term));
}

function slug(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cleanText(value) {
  return decodeHtml(String(value || "").replace(/\s+/g, " ").trim());
}

function decodeHtml(value) {
  return String(value)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function readJson(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error("Request body is too large.");
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  if (!raw) return {};

  try {
    return JSON.parse(raw);
  } catch {
    const error = new Error("Request body must be valid JSON.");
    error.status = 400;
    throw error;
  }
}

function setSecurityHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  response.setHeader(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "img-src 'self' https: data:",
      "style-src 'self' https://fonts.googleapis.com",
      "font-src https://fonts.gstatic.com",
      "script-src 'self'",
      "connect-src 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'"
    ].join("; ")
  );
}

function sendJson(response, payload, status = 200) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store"
  });
  response.end(body);
}

async function serveStatic(pathname, response, headOnly) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }

  if (decoded.includes("\0")) {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }

  const safePath = decoded === "/" ? "/index.html" : decoded;
  const filePath = path.resolve(root, "." + safePath);
  const relative = path.relative(root, filePath);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Forbidden");
    return;
  }

  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not found");
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    const headers = {
      "Content-Type": mimeTypes[extension] || "application/octet-stream",
      "Content-Length": stat.size,
      "Cache-Control": extension === ".html" ? "no-cache" : "public, max-age=86400"
    };

    response.writeHead(200, headers);
    if (headOnly) {
      response.end();
      return;
    }

    const file = await fs.readFile(filePath);
    response.end(file);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

if (require.main === module) {
  const server = createServer();
  server.listen(port, host, () => {
    console.log(`DermaCare running at http://localhost:${port}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Try PORT=4174 npm start.`);
      process.exit(1);
    }
    throw error;
  });
}

module.exports = {
  createServer,
  getRecommendations,
  sanitizeProfile,
  sanitizeFilter,
  sanitizeQuery,
  buildSearchTerms,
  normalizeOpenBeautyProduct,
  isSkincareProduct,
  enrichProduct,
  dedupeProducts,
  inferCategory,
  getMatchLabel,
  matchesQuery,
  fallbackProducts
};
