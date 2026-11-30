// Builds the list of destination pages rendered at /explore/<slug>/:
// every entry in destinations.json, plus a page for each hidden gem that has
// no guide of its own. Destination pages that match a gem borrow its text
// when their own is missing.
import fs from "node:fs";
import path from "node:path";
import destinations from "../data/destinations.json" with { type: "json" };
import { gems, gemImages, regions } from "../data/hidden-gems.js";
import { disabledPlaces } from "../data/disabled-places.js";

// Gem id -> destination slug, where a guide already exists for the same place
const gemDestination = {
  1: "lakhpat",
  2: "narayansarovar",
  3: "narayansarovar",
  4: "chhari-dhandh---nakhatrana",
  5: "vrajvani",
  6: "matanamadh",
  9: "tera-fort",
  16: "bhujodi",
  18: "rudramata-dam",
  22: "72-jinalaya",
  24: "kanthkot-fort",
  30: "vijay-vilas-palace",
  33: "pingleshwar-mahadev",
  36: "dholavira",
  41: "kalo-dungar"
};

// Photo folders under public/images for gems that have more than one photo
const gemGalleries = {
  7: "harappan-settlement",
  10: "kutch-bustard-bird-watching-site",
  21: "dhinodhar",
  23: "roha",
  27: "kutch-bustard-bird-watching-site"
};

const slugify = (text) =>
  text.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const stripParens = (name) => name.replace(/\s*\(.*?\)\s*/g, " ").trim();

const regionName = (id) => regions.find((r) => r.id === id)?.name || "Kutch";

const textLength = (html = "") => html.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "").trim().length;

export const gemSlug = (gem) => gemDestination[gem.id] || slugify(stripParens(gem.name));

export const gemHref = (gem) => `/explore/${gemSlug(gem)}/`;

// Hidden gems that are switched on (see src/data/disabled-places.js)
export const enabledGems = gems.filter((g) => !disabledPlaces.has(gemSlug(g)));

// True for a link to a switched-off place, in old or new URL form
const linksToDisabled = (link = "") => {
  const slug = link.match(/(?:\/explore\/|destinations\/)([^/.#?]+)/)?.[1];
  return Boolean(slug && disabledPlaces.has(slug));
};

function folderGallery(folder, name) {
  const dir = path.join(process.cwd(), "public", "images", folder);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".webp"))
    .sort()
    .map((file, i) => ({ src: `/images/${folder}/${file}`, alt: `${name}, photo ${i + 1}` }));
}

// Up to four other gems from the same region, starting after this one
function regionNeighbours(gem) {
  const sameRegion = gems.filter((g) => g.region === gem.region);
  const start = sameRegion.findIndex((g) => g.id === gem.id);
  const ordered = [...sameRegion.slice(start + 1), ...sameRegion.slice(0, start)];
  const seen = new Set([gemSlug(gem)]);
  const picks = [];
  for (const g of ordered) {
    const slug = gemSlug(g);
    if (seen.has(slug) || disabledPlaces.has(slug)) continue;
    seen.add(slug);
    picks.push({ title: stripParens(g.name), desc: g.category, link: gemHref(g), img: gemImages[g.id]?.[0] });
    if (picks.length === 4) break;
  }
  return picks;
}

const mapFor = (name) =>
  `https://www.google.com/maps?q=${encodeURIComponent(`${name}, Kutch, Gujarat`)}&output=embed`;

function gemFacts(gem) {
  return [
    { label: "Region", value: regionName(gem.region) },
    { label: "Type", value: gem.category }
  ];
}

function gemPlace(gem) {
  const name = stripParens(gem.name);
  const region = regionName(gem.region);
  const [img, alt] = gemImages[gem.id] || [];
  return {
    slug: gemSlug(gem),
    heroTitle: `${name} — ${gem.category}, ${region}`,
    metaDesc: gem.desc,
    heroImage: img,
    heroAlt: alt,
    leadText: gem.desc,
    whyVisit: gem.whyVisit,
    facts: gemFacts(gem),
    landmarks: [],
    eats: [],
    shopping: [],
    howToReach: [],
    whoShouldVisit: [],
    tips: [],
    whenToVisit: "",
    itinerary: "",
    gallery: gemGalleries[gem.id] ? folderGallery(gemGalleries[gem.id], name) : [],
    mapIframe: mapFor(name),
    nearby: regionNeighbours(gem),
    nearbyTitle: `More hidden places in ${region}`,
    nearbyDeck: `Other places worth the detour in ${region}.`
  };
}

function enrichDestination(dest) {
  const gem = gems.find((g) => gemDestination[g.id] === dest.slug);
  if (!gem) return dest;
  const region = regionName(gem.region);
  return {
    ...dest,
    leadText: textLength(dest.leadText) > 0 ? dest.leadText : gem.desc,
    metaDesc: dest.metaDesc || gem.desc,
    whyVisit: dest.whyVisit || gem.whyVisit,
    facts: dest.facts || gemFacts(gem),
    nearby: dest.nearby?.length ? dest.nearby : regionNeighbours(gem),
    nearbyTitle: dest.nearby?.length ? dest.nearbyTitle : `More hidden places in ${region}`,
    nearbyDeck: dest.nearby?.length ? dest.nearbyDeck : `Other places worth the detour in ${region}.`
  };
}

// Every place that gets a page, minus the ones switched off in
// src/data/disabled-places.js. Other guides' "nearby" lists drop them too.
export function allPlaces() {
  const destinationPages = destinations.map(enrichDestination);
  const taken = new Set(destinationPages.map((d) => d.slug));
  const gemPages = gems.filter((g) => !taken.has(gemSlug(g))).map(gemPlace);
  return [...destinationPages, ...gemPages]
    .filter((p) => !disabledPlaces.has(p.slug))
    .map((p) => (p.nearby?.some((n) => linksToDisabled(n.link)) ? { ...p, nearby: p.nearby.filter((n) => !linksToDisabled(n.link)) } : p));
}

const onDisk = (p) => fs.existsSync(path.join(process.cwd(), "public", p));

// Prefer the copy under /images when an old /assets/images path has one.
// Local images that don't exist at all are dropped rather than shown broken.
export function resolveImg(src) {
  if (!src) return "";
  if (/^https?:\/\//.test(src)) return src;
  let clean = decodeURI(src);
  if (clean.startsWith("/assets/images/")) {
    const candidate = clean.replace("/assets/images/", "/images/");
    if (onDisk(candidate)) clean = candidate;
  }
  return onDisk(clean) ? encodeURI(clean) : "";
}

// "Bhuj — The Cultural Heart of Kutch" -> { name: "Bhuj", tagline: "The Cultural Heart of Kutch" }
export function placeTitle(place) {
  const decoded = (place.heroTitle || "").replace(/&amp;/g, "&");
  const [rawName, ...rest] = decoded.split(/\s+[—-]\s+/);
  const tagline = rest.join(" — ").trim();
  return {
    name: rawName.replace(/\s+/g, " ").trim(),
    tagline: /Tourist Attraction|MyKutch/i.test(tagline) ? "" : tagline
  };
}
