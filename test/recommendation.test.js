const test = require("node:test");
const assert = require("node:assert/strict");
const DATA = require("../data.js");
const {
  createServer,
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
  matchesQuery
} = require("../server.js");

function listen(server) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

test("profile sanitization clamps invalid, duplicate, and overflowing values", () => {
  const profile = sanitizeProfile({
    skinType: "alien",
    concern: "acne",
    sensitivity: "high",
    climate: "dry",
    budget: "premium",
    routine: "advanced",
    actives: ["retinoid", "retinoid", "aha", "bha", "vitamin_c", "azelaic", "benzoyl_peroxide", "invalid"],
    secondaryConcerns: ["spots", "spots", "acne", "barrier", "aging", "redness"]
  });

  assert.equal(profile.skinType, "oily");
  assert.equal(profile.concern, "acne");
  assert.equal(profile.sensitivity, "high");
  assert.deepEqual(profile.actives, ["retinoid", "aha", "bha", "vitamin_c", "azelaic", "benzoyl_peroxide"]);
  assert.deepEqual(profile.secondaryConcerns, ["spots", "barrier", "aging"]);
  assert.equal(profile.usesActives, true);
});

test("filters and queries reject unsupported values and trim long input", () => {
  assert.equal(sanitizeFilter("sunscreen"), "sunscreen");
  assert.equal(sanitizeFilter("makeup"), "all");
  assert.equal(sanitizeQuery("  niacinamide  "), "niacinamide");
  assert.equal(sanitizeQuery("x".repeat(120)).length, 80);
});

test("search terms combine category, concern, skin type, and climate", () => {
  const profile = sanitizeProfile({
    skinType: "dry",
    concern: "barrier",
    climate: "cold",
    sensitivity: "high",
    secondaryConcerns: ["redness"]
  });
  const terms = buildSearchTerms(profile, "moisturizer", "");
  assert.ok(terms.includes("moisturizer"));
  assert.ok(terms.some((term) => /barrier|ceramide|hydrating/i.test(term)));
  assert.ok(terms.length <= 5);
});

test("compatibility checker identifies avoid, caution, and safe combinations", () => {
  const avoid = DATA.checkStack(["retinoid", "aha", "bha"]);
  assert.equal(avoid.level, "avoid");
  assert.ok(avoid.pairs.length >= 2);

  const caution = DATA.checkStack(["aha", "pha"]);
  assert.equal(caution.level, "caution");
  assert.ok(caution.pairs.some((pair) => pair.id === "multiple-exfoliants"));

  const safe = DATA.checkStack(["niacinamide", "hyaluronic"]);
  assert.equal(safe.level, "ok");
  assert.equal(safe.pairs.length, 0);
});

test("ingredient matching avoids short-word false positives", () => {
  assert.ok(DATA.matchKeys("salicylic acid cleanser").includes("bha"));
  assert.ok(DATA.matchKeys("retinol night serum").includes("retinoid"));
  assert.ok(!DATA.matchKeys("trail mix with raisins").includes("retinoid"));
});

test("Open Beauty Facts normalization keeps source facts and marks missing price/rating", () => {
  const product = normalizeOpenBeautyProduct({
    code: "123456",
    product_name: "Gentle Foaming Cleanser",
    brands: "Example Lab",
    categories: "Face cleansers",
    ingredients_text: "Aqua, Glycerin, Niacinamide",
    image_front_url: "https://images.example.test/cleanser.jpg",
    last_modified_t: 1700000000
  });

  assert.equal(product.code, "123456");
  assert.equal(product.name, "Gentle Foaming Cleanser");
  assert.equal(product.category, "cleanser");
  assert.equal(product.categoryLabel, "Cleanser");
  assert.equal(product.source, "Open Beauty Facts");
  assert.equal(product.dataQuality.price, false);
  assert.equal(product.dataQuality.rating, false);
  assert.equal(product.sourceRating, null);
  assert.match(product.sourceUrl, /123456$/);
});

test("non-skincare search results are filtered out", () => {
  assert.equal(isSkincareProduct({ name: "Chocolate snack bar", category: "Snacks", ingredients: "sugar, cocoa" }), false);
  assert.equal(isSkincareProduct({ name: "Facial serum", category: "Face care", ingredients: "aqua, niacinamide" }), true);
});

test("categories, match labels, query matching, and dedupe behave consistently", () => {
  assert.equal(inferCategory("SPF 50 sun cream"), "sunscreen");
  assert.equal(inferCategory("gentle face wash"), "cleanser");
  assert.equal(inferCategory("night retinol serum"), "treatment");
  assert.equal(inferCategory("barrier repair cream"), "moisturizer");

  assert.equal(getMatchLabel(82), "Strong match");
  assert.equal(getMatchLabel(68), "Good match");
  assert.equal(getMatchLabel(50), "Review ingredients");

  const product = { name: "Hydrating Serum", brand: "Acme", ingredients: "aqua, glycerin" };
  assert.equal(matchesQuery(product, "acme serum"), true);
  assert.equal(matchesQuery(product, "acme sunscreen"), false);

  const deduped = dedupeProducts([
    { code: "1", name: "Hydrating Serum", brand: "Acme" },
    { code: "1", name: "Hydrating Serum", brand: "Acme" },
    { code: "2", name: "Hydrating Serum", brand: "Acme" }
  ]);
  assert.equal(deduped.length, 1);
});

test("product scoring explains matches without inventing price or ratings", () => {
  const profile = sanitizeProfile({
    skinType: "oily",
    concern: "acne",
    sensitivity: "medium",
    climate: "humid",
    budget: "budget",
    routine: "minimal"
  });
  const product = enrichProduct(
    normalizeOpenBeautyProduct({
      code: "987",
      product_name: "Oil-Free Salicylic Gel Cleanser",
      brands: "Example Lab",
      categories: "Face cleansers",
      ingredients_text: "Aqua, salicylic acid, niacinamide, glycerin"
    }),
    profile,
    "cleanser"
  );

  assert.ok(product.matchScore >= 68);
  assert.ok(product.matchReasons.length > 0);
  assert.match(product.note, /Recommended because|Compare the ingredient list/);
  assert.equal(product.dataQuality.price, false);
  assert.equal(product.dataQuality.rating, false);
});

test("HTTP API serves health, library, compatibility, static files, and safe errors", async (t) => {
  const server = createServer();
  const port = await listen(server);
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${port}`;

  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  assert.match(health.headers.get("content-security-policy"), /default-src 'self'/);
  assert.equal((await health.json()).ok, true);

  const page = await fetch(`${base}/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-type"), /text\/html/);
  assert.match(await page.text(), /DermaCare/);

  const head = await fetch(`${base}/`, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.ok(Number(head.headers.get("content-length")) > 0);

  const library = await fetch(`${base}/api/library`);
  assert.equal(library.status, 200);
  assert.equal((await library.json()).ingredients.length, DATA.INGREDIENT_LIBRARY.length);

  const compat = await fetch(`${base}/api/compatibility`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keys: ["retinoid", "aha", "bha"] })
  });
  assert.equal(compat.status, 200);
  const compatBody = await compat.json();
  assert.equal(compatBody.result.level, "avoid");
  assert.ok(compatBody.result.pairs.length >= 2);

  const invalidJson = await fetch(`${base}/api/compatibility`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{"
  });
  assert.equal(invalidJson.status, 400);

  const oversized = await fetch(`${base}/api/compatibility`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keys: ["aha"], padding: "x".repeat(70000) })
  });
  assert.equal(oversized.status, 413);

  const invalidMethod = await fetch(`${base}/`, { method: "POST" });
  assert.equal(invalidMethod.status, 405);

  const missingApi = await fetch(`${base}/api/does-not-exist`);
  assert.equal(missingApi.status, 404);
  assert.match(missingApi.headers.get("content-type"), /application\/json/);

  const traversal = await fetch(`${base}/%2e%2e%2fserver.js`);
  assert.ok([403, 404].includes(traversal.status));

  const missingAsset = await fetch(`${base}/assets/does-not-exist.jpg`);
  assert.equal(missingAsset.status, 404);
});
