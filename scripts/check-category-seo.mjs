// Post-build check for the Bhuj and Mundra category pages.
// Run after `npm run build`:  npm run check:seo
// It reads the built pages in dist/ and the sitemaps in public/ and fails (exit 1)
// if any page claims more than its data backs up, repeats another page's title or
// description, has broken structured data, or is indexed/listed wrongly.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { categoryStats, isIndexable } from "../src/lib/category-seo.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CITIES = ["bhuj", "mundra"];
// Bhuj long-tail pages reuse another category's listings under a different name
const LONG_TAIL = { "wedding-choreographer": "choreographers-dance", "sangeet-choreographer": "choreographers-dance", "dance-classes": "choreographers-dance" };
const ALLOWED_TYPES = new Set(["CollectionPage", "BreadcrumbList", "ItemList", "FAQPage"]);
const MAX_TITLE = 65;
const MAX_DESCRIPTION = 160;

const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const failures = [];
const fail = (city, slug, message) => failures.push(`${city}/${slug}: ${message}`);
const counts = {};

for (const city of CITIES) {
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, `src/data/${city}/data.json`), "utf8"));
  const byId = new Map(data.map((c) => [c.id, c]));
  const sitemap = fs.readFileSync(path.join(ROOT, `public/${city}/sitemap.xml`), "utf8");
  const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));

  const dir = path.join(ROOT, "dist", city);
  const slugs = fs.readdirSync(dir).filter((d) => d.endsWith(`-in-${city}`) && fs.existsSync(path.join(dir, d, "index.html")));
  const titles = new Map();
  const descriptions = new Map();

  for (const slug of slugs) {
    const id = slug.replace(new RegExp(`-in-${city}$`), "");
    const category = byId.get(id) ?? byId.get(LONG_TAIL[id]);
    if (!category) { fail(city, slug, "no matching category in data.json"); continue; }
    const providers = category.providers || [];
    const stats = categoryStats(providers);
    const html = fs.readFileSync(path.join(dir, slug, "index.html"), "utf8");

    const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "").trim();
    const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "").trim();
    const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? "";

    if (!title) fail(city, slug, "missing <title>");
    if (title.length > MAX_TITLE) fail(city, slug, `title is ${title.length} characters (max ${MAX_TITLE}): ${title}`);
    if (description.length > MAX_DESCRIPTION) fail(city, slug, `description is ${description.length} characters (max ${MAX_DESCRIPTION})`);
    for (const [label, text] of [["title", title], ["description", description]]) {
      if (/rating/i.test(text)) fail(city, slug, `${label} mentions ratings`);
      if (stats.verified === 0 && /verified/i.test(text)) fail(city, slug, `${label} says "verified" but no listing is verified`);
    }
    for (const [label, text, seen] of [["title", title, titles], ["description", description, descriptions]]) {
      if (seen.has(text)) fail(city, slug, `${label} is the same as ${seen.get(text)}`);
      else seen.set(text, slug);
    }

    // structured data
    const graphs = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    let jsonFaq = null;
    for (const g of graphs) {
      let parsed;
      try { parsed = JSON.parse(g[1]); } catch { fail(city, slug, "JSON-LD does not parse"); continue; }
      for (const node of parsed["@graph"] ?? [parsed]) {
        if (!ALLOWED_TYPES.has(node["@type"])) fail(city, slug, `unexpected JSON-LD type ${node["@type"]}`);
        if (node["@type"] === "FAQPage") jsonFaq = node.mainEntity.map((e) => e.name);
      }
    }
    if (!graphs.length) fail(city, slug, "no JSON-LD");
    const visibleFaq = [...html.matchAll(/<summary class="faq-q">([\s\S]*?)<\/summary>/g)].map((m) => decode(m[1]).trim());
    if (jsonFaq && JSON.stringify(jsonFaq) !== JSON.stringify(visibleFaq)) fail(city, slug, "visible FAQ differs from the FAQ in the JSON-LD");

    // indexing
    const indexable = isIndexable(providers);
    const noindex = /noindex/i.test(robots);
    const listed = inSitemap.has(`/${slug}/`);
    if (indexable && noindex) fail(city, slug, "has listings but is marked noindex");
    if (!indexable && !noindex) fail(city, slug, "has no listings but is not marked noindex");
    if (indexable && !listed) fail(city, slug, "has listings but is missing from the sitemap");
    if (!indexable && listed) fail(city, slug, "has no listings but is in the sitemap");
  }
  counts[city] = slugs.length;
}

if (failures.length) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} problem(s) found.`);
  process.exit(1);
}
console.log(`Checked ${counts.bhuj} bhuj pages and ${counts.mundra} mundra pages: OK`);
