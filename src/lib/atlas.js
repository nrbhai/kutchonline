// Data for the homepage atlas: every place page on the site, sorted into five
// areas of Kutch, with a map position where we have a reliable one.
import { allPlaces, resolveImg, placeTitle } from "./places.js";
import { gems, gemImages, gemCoords } from "../data/hidden-gems.js";
import { gemSlug } from "./places.js";
import { project, MAP_W, MAP_H } from "../data/kutch-outline.js";

// Areas in the order the page walks through them: a loop that starts in Bhuj,
// goes north to the Rann, west to the border, down the coast and back east.
// `ink` is used on the light page, `pin` on the dark map panel.
export const areas = [
  {
    id: "centre",
    name: "Bhuj and the heartland",
    note: "The old capital, the craft villages on its edge and the hills around Nakhatrana.",
    photo: "/images/bhuj/bhuj-aerial.webp",
    photoAlt: "Hamirsar lake in Bhuj",
    ink: "#23306B",
    pin: "#F4F1E8"
  },
  {
    id: "rann",
    name: "The Great Rann and Banni",
    note: "Salt flats, the Banni grasslands, Kalo Dungar and the Harappan city on Khadir island.",
    photo: "/images/dhordo-white-rann/HERO-1400.webp",
    photoAlt: "Camel and handler on the White Rann at sunset",
    ink: "#5B4A9E",
    pin: "#C3B6F2"
  },
  {
    id: "west",
    name: "The far west",
    note: "Lakhpat's walls, the sacred lakes at India's western tip and the bustard grasslands of Abdasa.",
    photo: "/images/lakhpat/lakhpat4.webp",
    photoAlt: "Lakhpat",
    ink: "#9B2335",
    pin: "#F39A9A"
  },
  {
    id: "coast",
    name: "The southern coast",
    note: "Mandvi's dhow yard and palace, Jain temples and the quiet beaches of the Arabian Sea.",
    photo: "/images/mandvi/mandvi19.webp",
    photoAlt: "Decorated camel on Mandvi beach",
    ink: "#1F6F78",
    pin: "#72D4CF"
  },
  {
    id: "east",
    name: "Vagad and the east",
    note: "Old Anjar, the port towns, and the rocky forts, stepwells and shrines of Vagad.",
    photo: "/images/anjar/anjar-hero.webp",
    photoAlt: "Anjar",
    ink: "#86600F",
    pin: "#F2C25C"
  }
];

const BHUJ = [23.2472, 69.6683];

// Map positions from OpenStreetMap (Nominatim), checked by hand against the
// place's own guide. Places missing here have no pin rather than a guessed one.
const coords = {
  bhuj: BHUJ,
  mandvi: [22.8314, 69.3508],
  mundra: [22.8393, 69.7249],
  gandhidham: [23.0719, 70.1317],
  dhordo: [23.7585, 69.5106],
  roadtoheaven: [23.8267, 70.0719],
  adipur: [23.0734, 70.0906],
  andhau: [23.7159, 69.8651],
  anjar: [23.1194, 70.0364],
  bhadreshwar: [22.9102, 69.8994],
  bidada: [22.9, 69.4779],
  dholavira: [23.875, 70.218],
  "dhosa-mahadev": [23.3231, 69.6151],
  "dhrang-mekan-dada": [23.3928, 69.8421],
  "hanuman-tekri-kodki": [23.2416, 69.5569],
  jadura: [23.1577, 69.6908],
  jakhau: [23.2198, 68.7142],
  kandla: [23.0178, 70.2096],
  kera: [23.0807, 69.5951],
  "kotay-surya-mandir": [23.3906, 69.7859],
  "kothara-jain-temple": [23.1264, 68.944],
  madhapar: [23.2404, 69.7076],
  "mamaymora-dham": [23.0711, 69.4193],
  "nanamo-hill---roha": [23.2007, 69.2724],
  "ravechi-ma-temple": [23.6706, 70.6099],
  "vandhay-deshalpar": [23.1879, 69.4499],
  "vithon-khetabapa-temple": [23.3213, 69.3503],
  "yaksh-bautera-big-yaksh": [23.2727, 69.3551],
  "yaksh-bautera-small-yaksh": [23.2727, 69.3551],
  "windmill-coastline": [22.822, 69.345]
};

// Area for places with no map position. Entries marked "?" are best guesses
// from the place name alone; move them if they're in the wrong area.
const areaOverride = {
  "abjibapa-chatardi": "centre",
  "asar-mata-beach": "coast",
  "chhari-dhandh---nakhatrana": "rann",
  "ekal-mata-mandir": "east",
  "gangeshwar-mahadev": "centre",
  "ghorad-sanctuary": "west",
  "ghudkhar-little-rann": "east",
  "gulf-of-kutch": "coast",
  "haji-pir": "rann",
  "hiralaxmi-memorial-park": "centre",
  kadiadhrow: "centre",
  "kashi-vishwanath-beach": "coast",
  "matang-matiya-dev": "centre", // ?
  kalpvruksh: "centre", // ?
  "maniyaro-gadh": "east", // ?
  "bileshwar-mahadev": "centre", // ?
  "zara-hill-zara-no-dungar": "west", // ?
  "pingleshwar-mahadev": "west",
  "punreshwar-mahadev": "centre",
  "shyamji-krishna-varma-memorial": "coast",
  "tapkeshwari-hills": "centre",
  "chattardi-cenotaphs": "centre",
  "ramkund-stepwell": "centre",
  "rudramata-dam": "centre",
  "dhinodhar-hills": "centre",
  "trambau-beach": "coast",
  "flamingo-city": "rann",
  "ekal-ka-rann": "rann",
  "india-bridge": "rann",
  "fossil-park-near-dholavira": "rann",
  "khadir-bet-viewpoints": "rann",
  nirona: "centre",
  "rapar-stepwells": "east",
  "vrajvani-caves": "east",
  desalpar: "centre" // ?
};

// Shared stock photos that some guides use as a placeholder hero
const placeholderImages = new Set([
  "/assets/images/hero.webp",
  "/assets/images/bhuj/bhuj1.webp",
  "/assets/images/bhuj/bhuj2.webp",
  "/assets/images/bhuj/bhuj3.webp",
  "/assets/images/mandvi/mandvi1.webp",
  "/assets/images/mandvi/mandvi2.webp"
]);
const ownPlaceholder = { bhuj: "/assets/images/bhuj/", mandvi: "/assets/images/mandvi/" };

function pickImage(place) {
  const allowed = (src) =>
    src && (!placeholderImages.has(src) || (ownPlaceholder[place.slug] && src.startsWith(ownPlaceholder[place.slug])));
  const candidates = [place.heroImage, ...(place.gallery || []).map((g) => (typeof g === "string" ? g : g.src))];
  for (const src of candidates) {
    if (!allowed(src)) continue;
    const resolved = resolveImg(src);
    if (resolved) return resolved;
  }
  return "";
}

// Area from a map position. Lines follow lng/lat, not taluka borders.
function areaFor(lat, lng) {
  if (lat >= 23.55 && lng >= 69.4 && lng < 70.45) return "rann";
  if (lng < 69.2) return "west";
  if (lat < 22.98) return "coast";
  if (lng >= 70.0) return "east";
  return "centre";
}

const toRad = (d) => (d * Math.PI) / 180;
const compass = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

// "62 km north-west of Bhuj", as the crow flies
function fromBhuj(lat, lng) {
  const [la1, lo1] = BHUJ.map(toRad);
  const [la2, lo2] = [lat, lng].map(toRad);
  const km = 6371 * 2 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2));
  if (km < 1.5) return "In Bhuj";
  const y = Math.sin(lo2 - lo1) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(lo2 - lo1);
  const bearing = (Math.atan2(y, x) * 180) / Math.PI + 360;
  return `${Math.round(km)} km ${compass[Math.round(bearing / 45) % 8]} of Bhuj`;
}

const plain = (html = "") =>
  html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\*\*/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;|&rsquo;/g, "’")
    .replace(/\s+/g, " ")
    .trim();

// First sentences up to about `max` characters
function excerpt(text, max = 230) {
  if (!text || /content unavailable/i.test(text)) return "";
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
  let out = "";
  for (const s of sentences) {
    if ((out + s).length > max && out) break;
    out += s;
  }
  return out.length > max + 60 ? out.slice(0, max).replace(/\s+\S*$/, "") + "…" : out.trim();
}

const genericTagline = /^(explore the unseen|india)$/i;

export function atlasPlaces() {
  const gemBySlug = new Map(gems.map((g) => [gemSlug(g), g]));

  return allPlaces()
    .filter((p) => p.slug !== "destination-slug")
    .map((p) => {
      const gem = gemBySlug.get(p.slug);
      const { name, tagline } = placeTitle(p);
      const pos = coords[p.slug] || (gem && gemCoords[gem.id]) || null;
      const area = pos ? areaFor(pos[0], pos[1]) : areaOverride[p.slug] || "centre";
      const xy = pos ? project(pos[0], pos[1]) : null;
      const img = pickImage(p) || (gem && gemImages[gem.id] ? encodeURI(gemImages[gem.id][0]) : "");
      const shortTagline = tagline.split(" — ").pop();
      const kind = gem ? gem.category : genericTagline.test(shortTagline) ? "" : shortTagline;
      const text = excerpt(plain(p.leadText)) || excerpt(plain(p.metaDesc)) || (gem ? gem.desc : "");
      return {
        slug: p.slug,
        name: name.replace(/\s*\(.*?\)\s*/g, " ").trim(),
        kind,
        text,
        img,
        alt: gem && gemImages[gem.id] ? gemImages[gem.id][1] : p.heroAlt || name,
        href: `/explore/${p.slug}/`,
        area,
        distance: pos ? fromBhuj(pos[0], pos[1]) : "",
        x: xy ? +xy[0].toFixed(1) : null,
        y: xy ? +xy[1].toFixed(1) : null,
        depth: (p.gallery?.length || 0) + (text ? 4 : 0) + (img ? 4 : 0)
      };
    });
}

// Places grouped by area: full entries first (richest guides on top),
// then the short list of places whose guides are still thin.
export function atlasAreas() {
  const places = atlasPlaces();
  return areas.map((area) => {
    const own = places.filter((p) => p.area === area.id).sort((a, b) => b.depth - a.depth || a.name.localeCompare(b.name));
    const full = own.filter((p) => p.img && p.text);
    const brief = own.filter((p) => !(p.img && p.text)).sort((a, b) => a.name.localeCompare(b.name));
    return { ...area, places: own, full, brief, view: frame(own, 70, 2.6) };
  });
}

// Map zoom (z) and offset (tx, ty) that fit these places' pins in view
export function frame(places, pad, maxZoom) {
  const pinned = places.filter((p) => p.x !== null);
  const xs = pinned.map((p) => p.x);
  const ys = pinned.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad];
  const z = Math.min(MAP_W / (x1 - x0), MAP_H / (y1 - y0), maxZoom);
  return {
    z: +z.toFixed(3),
    tx: +(MAP_W / 2 - ((x0 + x1) / 2) * z).toFixed(1),
    ty: +(MAP_H / 2 - ((y0 + y1) / 2) * z).toFixed(1)
  };
}
