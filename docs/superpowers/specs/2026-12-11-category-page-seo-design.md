# Category page SEO (Bhuj and Mundra): design

Status: awaiting approval (revised: all non-empty category pages stay indexed). Branch: `seo-category-pages`.

## Intent and why

bhuj.kutchonline.com and mundra.kutchonline.com are found through Google searches such as
"electrician in Bhuj". The 208 Bhuj and 152 Mundra category pages are the pages that can
rank for those searches. They already have a provider list, an intro, FAQs and structured
data, but several things on them are untrue or generic, which risks a quality demotion for the
whole subdomain:

- Titles say "Verified Listings" and descriptions promise "ratings". Only 35 of 1,631 Bhuj
  listings and 1 of 972 Mundra listings are verified, and there are no ratings in the data.
- All 208 descriptions say "serving Madhapar, Sanskar Nagar" (hard-coded).
- Every page declares itself a `LocalBusiness` with the directory's own phone number, a fixed
  postal code and fixed map coordinates.
- The visible About text and FAQ answers are the same paragraph on every page with only the
  category name swapped.
- 30 Bhuj and 47 Mundra categories have only 1 or 2 listings. Short lists are normal for a
  local directory and still answer niche searches, so they stay indexed; what hurts is the
  repeated boilerplate text, which step A removes.

The decision (user): put the SEO effort into category pages only, not into a page per
business. Business pages would hold only name, phone and address, no ratings, hours or
descriptions, and cannot beat a business's own Google Maps listing.

## Goals

1. Titles, descriptions, visible copy and structured data say only what is true for that page
   (real listing count, real verified count, no ratings claim, no fixed neighbourhood list).
2. Titles and descriptions are unique per category and carry the real search phrase
   ("{category} in Bhuj").
3. Every category with at least 1 listing stays indexed and in the sitemap (all 208 Bhuj and
   152 Mundra pages get the fixes). Only empty categories (0 listings) are `noindex` and
   left out of the sitemap.
4. The Bhuj and Mundra pages use one shared module, so the rules cannot drift apart again.

## Non-goals and anti-goals

- No page per business, no area or locality pages (1,617 of 1,631 Bhuj listings have the
  area "Bhuj"; the address text is too messy to split reliably).
- No fabricated ratings, reviews, opening hours or addresses.
- No change to listing data, the provider cards, the search box or the visual design.
- Failure even if it "works": a page that still claims "verified" or "ratings" it cannot back up.

## Constraints

- Static Astro site, one Worker for all hosts, build output must stay URL-compatible
  (`/xyz-in-bhuj/` stays as is).
- No test framework in the repo; verification is a build plus a checking script over the
  built pages.
- Nothing is deployed or pushed without the user asking.

## Approaches considered

- **A. Clean-up (chosen, first).** Fix the untrue claims, make copy and schema honest and
  per-category, hold thin pages back. Small, low risk, removes the main quality risk.
- **B. A plus written intros for the top ~40 categories (chosen, second, separate step).**
  Real written text for the categories people search most, picked by keyword research. Adds
  genuine unique content. Keyword research costs OpenSEO credits, so it needs a separate go-ahead.
- **C. Area pages derived from addresses (rejected).** Address text is free-form; the pages
  would be unreliable and thin.

## Design (approach A)

**Shared module** `src/lib/category-seo.js`, imported by both
`src/pages/bhuj/[category].astro` and `src/pages/mundra/[category].astro` and by
`scripts/generate-sitemaps.js`. It exports:

- `MIN_INDEXABLE_LISTINGS = 1`
- `categoryStats(providers)`: total, verified count, count with an address
- `categoryTitle(name, city, stats)`: e.g. `Electrician in Bhuj: 27 Listings with Phone Numbers`.
  Adds the word "verified" only when at least one listing is verified, with the real number.
- `categoryDescription(name, city, stats)`: states the real count, phone numbers and addresses,
  call or WhatsApp; mentions verified only with a real count; never mentions ratings.
- `categoryAbout(...)`: the visible intro, built from the same facts (count, verified count,
  how many show a street address) instead of the boilerplate paragraph.
- `categoryFaq(...)`: three to four questions whose answers use the real numbers; the same
  list feeds both the visible FAQ and the `FAQPage` JSON-LD so they always match.
- `categorySchema(...)`: `CollectionPage`, `BreadcrumbList`, `ItemList` of the real listings
  (name, phone, address only), `FAQPage`. The fabricated `LocalBusiness` node and the
  directory-as-provider `Service` node are removed.
- `isIndexable(providers)`: true when listings >= `MIN_INDEXABLE_LISTINGS` (1).

**Pages:** `robots` becomes `noindex, follow` when `!isIndexable` (empty categories only). Titles, description, About,
FAQ and JSON-LD come from the module. The Gujarati line stays.

**Sitemap:** `scripts/generate-sitemaps.js` skips categories that are not indexable, using the
same function.

**Verification script** `scripts/check-category-seo.mjs`, run after a build, fails if any
category page has: a title or description claiming "verified" or "ratings" with no backing
data, a duplicate title or description, invalid JSON-LD, a `LocalBusiness` node that is not a
listing, an empty page without `noindex`, an empty page in the sitemap, or a page with listings missing from the sitemap.

## Calls I made (change any of these)

1. Threshold is 1 listing: every non-empty category page stays indexed (changed at the
   user's request; my first draft hid pages with 1 or 2 listings). If Search Console later
   shows many of the small pages as "Crawled, currently not indexed", revisit with real data.
2. The brand in the title is dropped when it would push the title past about 60 characters.
3. "Verified" appears in copy only with a real count, never as a general claim.
4. The home pages' "650+ verified providers" claim is a separate, similar problem. I will
   list it but not change it in this step.

## Left to the builder

Exact wording of titles, descriptions and FAQ answers (English and Gujarati line kept),
exact sizes of the title and description, and how the verification script reports failures.

## After this

Step B (written intros for the top categories) starts only after A is reviewed and live, and
only with a separate go-ahead for the keyword research credits.
