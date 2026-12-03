# DermaCare

DermaCare is a static-first skincare guidance app with a small Node.js server. A short skin check builds an educational AM/PM routine, listens for conflicts between actives, and searches live skincare listings from Open Beauty Facts.

## Features

- Three-step skin check for skin type, concern, sensitivity, climate, budget, routine level, actives, and secondary concerns.
- Personalised ingredient focus with plain-language cautions.
- AM/PM routine, weekly routine grid, daily progress tracker, and 30-day consistency view.
- Live Open Beauty Facts product search with skincare filtering, match reasons, category filters, sorting, and source links.
- Product comparison, saved products drawer, and a local skin journal.
- Ingredient library with category filters and focused guides.
- Compatibility checker for common active combinations.
- Local-only persistence through `localStorage`; there is no account system or analytics.
- Responsive layout, keyboard-operable dialogs, reduced-motion support, and a no-JavaScript content fallback.

## Requirements

- Node.js 18 or newer (Node.js 22 is used for local verification).
- No package installation is required for normal use.

## Run Locally

```powershell
npm start
```

Open `http://localhost:4173`.

Chrome headless verification was run against the app with live Open Beauty Facts data.

## Test

```powershell
npm test
```

The test suite uses the built-in `node:test` runner and covers profile sanitization, search terms, compatibility rules, ingredient matching, product normalization, scoring, deduplication, static serving, security headers, and API error handling.

## API

### `GET /api/health`

Returns a basic service health response.

### `GET /api/library`

Returns the ingredient library, compatibility rules, active options, and concerns.

### `POST /api/compatibility`

```json
{
  "keys": ["retinoid", "aha", "bha"]
}
```

Returns the worst compatibility level, matching pairs, and summary.

### `POST /api/recommendations`

```json
{
  "profile": {
    "skinType": "combination",
    "concern": "acne",
    "sensitivity": "medium",
    "climate": "humid",
    "budget": "budget",
    "routine": "minimal",
    "actives": ["bha"],
    "secondaryConcerns": ["spots"]
  },
  "filter": "all",
  "query": ""
}
```

Returns live skincare products with transparent match scores and reasons. If upstream data is unavailable, the response uses clearly labelled local examples.

Unknown API routes return JSON `404` responses. Static methods other than `GET` and `HEAD` return `405`. Request bodies are capped at 64 KB, and upstream requests time out after nine seconds.

## Data and Honesty Rules

- Product names, brands, ingredient lists, and images come from Open Beauty Facts and link back to the source.
- Prices and ratings are not supplied by the source and are shown as unavailable rather than inferred.
- Recommendation scores explain observable matches from the listing text. They are not safety guarantees.
- DermaCare is educational guidance, not a diagnosis or prescription.
- Fallback products are explicitly labelled local examples.

## Architecture

- `index.html` - semantic page structure, sections, dialogs, and content.
- `styles.css` - design tokens, responsive layout, component styling, and motion preferences.
- `app.js` - browser state, wizard, dashboard, routine, product UI, wishlist, comparison, journal, checker, and library.
- `data.js` - shared skincare knowledge module for browser and server use.
- `server.js` - static serving, security headers, validation, Open Beauty Facts integration, caching, scoring, and APIs.
- `test/recommendation.test.js` - unit and HTTP integration tests.
- `assets/` - attributed skincare and lifestyle photos.

The browser and server share `data.js`. The server remains responsible for validation, fetching, filtering, caching, and scoring. The browser remains responsible for presentation and local interaction state.

## Privacy and Security

- Skin profile, routine ticks, saved products, and journal entries stay in the browser under `dermacare.v2`.
- No account, tracking pixel, or analytics service is included.
- Security headers include CSP, `X-Content-Type-Options`, `X-Frame-Options`, referrer policy, and a permissions policy.
- Static file resolution blocks path traversal, and unsupported methods and unknown API routes return safe errors.
- All upstream text inserted into generated markup is escaped.

## Known Limitations

- Live results depend on Open Beauty Facts availability and listing quality.
- Prices and ratings are not available, so budget choices only shape the number of suggested routine steps.
- Product photos may be missing or low quality upstream.
- Browser storage can be cleared by the user or by private-browsing rules.
- The app cannot verify a product's suitability for an individual beyond the information in its listing.
- Persistent, painful, one-sided, or rapidly changing skin concerns need a dermatologist.

## Imagery

Lifestyle and product imagery is stored under `assets/` and credited in the site footer. Image suitability was reviewed from source metadata; no browser-based visual review was possible in this environment.
