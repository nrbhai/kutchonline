# Category Page SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every Bhuj and Mundra category page say only what is true, with unique titles, descriptions, copy and structured data, driven from one shared module.

**Architecture:** A pure JS module `src/lib/category-seo.js` builds title, description, About text, FAQ and JSON-LD from a category's name, the city and its providers. Both `[category].astro` pages and the sitemap generator import it. A `node --test` suite pins the module; a post-build script checks the real built pages and sitemaps.

**Tech Stack:** Astro 7 static site, Node >= 22 (`node:test`, `node:assert`), no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-11-category-page-seo-design.md`

## Global Constraints

- Work on branch `seo-category-pages`. Do not push, merge or deploy.
- URLs stay `/xyz-in-bhuj/` and `/xyz-in-mundra/`; no change to listing data, provider cards, search box or visual design.
- No claim of "verified", "ratings", "top-rated" or a neighbourhood list unless backed by that page's data. "Verified" appears only with a real count.
- `MIN_INDEXABLE_LISTINGS = 1`: every category with at least 1 listing stays indexed and in the sitemap; only empty ones are `noindex, follow`.
- Title is at most 65 characters (brand `| Bhuj Online` / `| Mundra Online` dropped when it would exceed that); description is at most 160 characters.
- Keep the Gujarati line on each page (existing wording minus "Trusted" and "Verified").
- Providers are verified when `verified` is `"Yes"`, `"true"`, `1` or `true` (same rule as the pages' `isTruthy`).

## Review Focus

- Singular count (1 listing): "1 Listing", never "1 Listings"; covered in Task 1.
- Category names with `&`, `/`, quotes and odd spacing (`Hair Stylist ( M / F )`, `Astrologer & Vaastu`): clean spacing, JSON-LD still valid JSON; Task 1.
- Long category names: title stays at most 65 chars, description at most 160; Tasks 1 and 4.
- Zero-verified category: the words "verified" never appear in title, description or About, and the FAQ says none are verified; Task 1.
- The three Bhuj long-tail pages (wedding/sangeet choreographer, dance classes) reuse the `choreographers-dance` provider list under different names: titles and descriptions must still be unique; Task 4.

---

### Task 1: Shared module with tests

**Files:**
- Create: `src/lib/category-seo.js`
- Create: `tests/category-seo.test.mjs`
- Modify: `package.json` (add script `"test": "node --test tests/"`)
- Add to the commit: `docs/superpowers/specs/2026-12-11-category-page-seo-design.md`, this plan

**Interfaces:**
- Produces (all named exports of `src/lib/category-seo.js`):
  - `CITIES: { bhuj: {key,name:'Bhuj',host:'bhuj.kutchonline.com',brand:'Bhuj Online',gu:'ભુજ'}, mundra: {key,name:'Mundra',host:'mundra.kutchonline.com',brand:'Mundra Online',gu:'મુન્દ્રા'} }` (confirm each `brand` matches the `og:site_name` in `src/layouts/BhujLayout.astro` / `MundraLayout.astro`)
  - `MIN_INDEXABLE_LISTINGS = 1`
  - `cleanName(name: string): string` collapses whitespace and removes spaces just inside parentheses
  - `isVerified(provider): boolean`
  - `categoryStats(providers): {total, verified, withAddress, withPhone}`
  - `isIndexable(providers): boolean`
  - `categoryTitle(name, cityKey, stats): string`
  - `categoryDescription(name, cityKey, stats): string`
  - `categoryAbout(name, cityKey, stats): [english: string, gujarati: string]`
  - `categoryFaq(name, cityKey, stats): {q: string, a: string}[]` (4 items)
  - `categorySchema({name, cityKey, url, providers, faq}): object` returns the JSON-LD object (not a string): `{"@context":"https://schema.org","@graph":[CollectionPage, BreadcrumbList, ItemList (only if providers.length), FAQPage]}`. `providers` is already in display order; the ItemList holds the first 20 as `LocalBusiness` items with name, telephone (`+91` + last 10 digits), address (streetAddress, addressLocality = `area || city`, addressRegion Gujarat, addressCountry IN) and `url` when `webpage` is set. `faq` is the output of `categoryFaq`. No top-level `LocalBusiness`, `Service`, phone, postal code or geo.

- [ ] **Step 1: Write the failing tests** in `tests/category-seo.test.mjs` (`node:test`, `node:assert/strict`), each with the exact assertion:
  - `cleanName('Hair Stylist ( M / F )') === 'Hair Stylist (M / F)'`
  - `categoryTitle('Electrician','bhuj',{total:27,verified:2,withAddress:20,withPhone:27}) === 'Electrician in Bhuj: 27 Listings with Phone Numbers | Bhuj Online'`
  - singular: `categoryTitle('Tattoo Shop','bhuj',{total:1,verified:0,withAddress:1,withPhone:1}) === 'Tattoo Shop in Bhuj: 1 Listing with Phone Number | Bhuj Online'`
  - phones missing: with `withPhone: 3, total: 5` the title ends `with Contact Details` instead of `with Phone Numbers`
  - long name: `categoryTitle('Doctors MD Physician Specialist Consultants','mundra',{total:12,verified:0,withAddress:12,withPhone:12}).length <= 65` and contains no `|`
  - `categoryDescription('Electrician','bhuj',{total:27,verified:2,...})` contains `Browse 27 Electrician listings in Bhuj` and `2 listings are verified`; with `verified:0` it does not match `/verified/i`; with `verified:1` it contains `1 listing is verified`; for a 45-character name its length is `<= 160` and it no longer ends with `Call or WhatsApp a business directly.`; never matches `/rating/i`
  - `categoryAbout('Bakery','bhuj',{total:5,verified:0,withAddress:4,withPhone:5})[0]` matches `/5 Bakery listings/` and not `/verified/i`; `[1]` contains `ભુજ` and not `Verified`
  - `categoryFaq(..., verified:0)` has 4 items, one answer matches `/none of these listings/i`; with `verified:3` an answer contains `3 of these listings`
  - `isIndexable([])` is `false`, `isIndexable([{name:'x'}])` is `true`
  - `categoryStats([{verified:'Yes',address:'a',phone:'1'},{verified:'',address:'',phone:''}])` equals `{total:2,verified:1,withAddress:1,withPhone:1}`
  - schema: `JSON.parse(JSON.stringify(categorySchema({name:'Astrologer & Vaastu',cityKey:'bhuj',url:'https://bhuj.kutchonline.com/astrologer-vaastu-in-bhuj/',providers:[{name:'A "Quoted" Name',phone:'9825034580',area:'Bhuj',address:'Road 1'}],faq})))['@graph'].map(n=>n['@type'])` equals `['CollectionPage','BreadcrumbList','ItemList','FAQPage']`; with `providers: []` the `ItemList` is absent; the FAQPage `mainEntity` question texts equal the `q` values from `categoryFaq`; the ItemList item telephone is `+919825034580`
- [ ] **Step 2: Run** `node --test tests/` — Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `src/lib/category-seo.js` per the Interfaces block. Wording is pinned by the tests above plus: description = `Browse {n} {name} {listing|listings} in {City}, Kutch with phone numbers and addresses where available.` + (verified > 0 ? ` {v} {listing is|listings are} verified.` : '') + ` Call or WhatsApp a business directly.`; About[0] states the count, how many show a street address and how many are verified (omit the verified sentence when 0; say the others are shown as submitted); About[1] is `{host} એ {gu}, કચ્છ માટેની Local Directory છે. {name} શોધો, Contact Details ચેક કરો અને સીધો Call કરો.`; FAQ questions: `How many {name} are listed in {City}?`, `How do I contact {name} in {City}?`, `What does the Verified badge mean?`, `Which areas are covered?`; the badge answer for 0 verified says none of these listings carry the badge yet and details are shown as submitted, so confirm by phone; the areas answer names no neighbourhoods.
- [ ] **Step 4: Run** `node --test tests/` — Expected: all PASS.
- [ ] **Step 5: Commit** `git add src/lib/category-seo.js tests package.json docs && git commit -m "feat(seo): shared category page SEO module with tests"` (end with the Co-Authored-By trailer from the session instructions).

### Task 2: Wire the Bhuj category page

**Files:**
- Modify: `src/pages/bhuj/[category].astro` (frontmatter around the `title`, `description`, `buildKeywords`, `structuredData` constants; the `robots` prop on `<BhujLayout>`; the About and FAQ sections in the SEO block)

**Interfaces:**
- Consumes: everything from Task 1.

- [ ] **Step 1:** In the frontmatter import `cleanName, categoryStats, categoryTitle, categoryDescription, categoryAbout, categoryFaq, categorySchema, isIndexable` from `../../lib/category-seo.js`. Compute `stats = categoryStats(providers)`, `faq = categoryFaq(categoryData.name, 'bhuj', stats)`.
- [ ] **Step 2:** Replace the `title` and `description` constants with `categoryTitle` and `categoryDescription`; replace the whole `structuredData` object with `JSON.stringify(categorySchema({name: categoryData.name, cityKey: 'bhuj', url: 'https://bhuj.kutchonline.com/' + canonicalPath, providers: sortedProviders, faq}))`; in `buildKeywords` drop the two `verified ... near me` phrases; set `robots={isIndexable(providers) ? undefined : "noindex, follow"}`.
- [ ] **Step 3:** Replace the About section's two `<p>` elements with `categoryAbout(...)` output (keep the `info-p` / `info-gu` classes) and the FAQ `<details>` list with a loop over `faq` (keep the `faq-item`, `faq-q`, `faq-a` classes). Use `cleanName` for the visible `<h1>` text and the "About ..." heading.
- [ ] **Step 4: Verify** `npm run build` completes; then check `dist/bhuj/electrician-in-bhuj/index.html`: `<title>` is `Electrician in Bhuj: 27 Listings with Phone Numbers | Bhuj Online` (or the same with the real count), the page contains no `Sanskar Nagar` and no `"@type":"LocalBusiness","name":"Electrician in Bhuj"`.
- [ ] **Step 5: Commit** `feat(bhuj): honest titles, copy and structured data on category pages`.

### Task 3: Wire the Mundra category page

**Files:**
- Modify: `src/pages/mundra/[category].astro` (same places as Task 2)

**Interfaces:**
- Consumes: Task 1 exports with `cityKey 'mundra'`.

- [ ] **Step 1:** Make the same four changes as Task 2 Steps 1-3, using `'mundra'`, `https://mundra.kutchonline.com/` and `<MundraLayout>`; remove the hard-coded "Zarpara, Baroi, Navinal" copy.
- [ ] **Step 2: Verify** `npm run build`, then `dist/mundra/electrician-in-mundra/index.html` has a title starting `Electrician in Mundra:` and no `Zarpara`.
- [ ] **Step 3: Commit** `feat(mundra): honest titles, copy and structured data on category pages`.

### Task 4: Sitemap rule and post-build check

**Files:**
- Modify: `scripts/generate-sitemaps.js` (the city loop's `categories` filter)
- Create: `scripts/check-category-seo.mjs`
- Modify: `package.json` (add script `"check:seo": "node scripts/check-category-seo.mjs"`)

**Interfaces:**
- Consumes: `isIndexable`, `categoryStats` from Task 1.
- Produces: exit code 0 when all checks pass, 1 with one line per failure.

- [ ] **Step 1:** In `generate-sitemaps.js` replace the inline `cat.providers && cat.providers.length` filter with `isIndexable(cat.providers || [])`.
- [ ] **Step 2:** Write `scripts/check-category-seo.mjs`. For both cities it reads `src/data/<city>/data.json` and every built `dist/<city>/*-in-<city>/index.html` plus `public/<city>/sitemap.xml`, and reports a failure when: a title is over 65 or a description over 160 characters; title or description matches `/rating/i`; `verified` appears in a title or description for a page whose category has zero verified listings (map the three Bhuj long-tail slugs to `choreographers-dance`); two pages in the same city share a title or a description; JSON-LD does not parse or any `@graph` node type is outside `CollectionPage, BreadcrumbList, ItemList, FAQPage`; the visible FAQ questions differ from the JSON-LD FAQ questions; a page with listings is `noindex` or missing from the sitemap; a page with no listings is not `noindex` or is in the sitemap.
- [ ] **Step 3: Verify** `npm run build && npm run check:seo` — Expected: exit 0 and a summary line such as `Checked 208 bhuj pages and 152 mundra pages: OK`. Fix any real failure it reports in the module or pages (not by loosening the check).
- [ ] **Step 4: Run** `node --test tests/` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(seo): sitemap uses the shared indexing rule; add post-build category SEO check`.
