// Titles, descriptions, copy and structured data for the Bhuj and Mundra category pages.
// Everything is built from a category's own listings, so a page never claims more than
// its data backs up ("verified" appears only with a real count; there are no ratings).

export const CITIES = {
  bhuj: { key: "bhuj", name: "Bhuj", host: "bhuj.kutchonline.com", brand: "Bhuj Online", gu: "ભુજ" },
  mundra: { key: "mundra", name: "Mundra", host: "mundra.kutchonline.com", brand: "Mundra Online", gu: "મુન્દ્રા" }
};

// Every category with at least this many listings stays indexed and in the sitemap
export const MIN_INDEXABLE_LISTINGS = 1;

const MAX_TITLE = 65;
const MAX_DESCRIPTION = 160;

const filled = (value) => String(value ?? "").trim() !== "";
const noun = (n) => (n === 1 ? "listing" : "listings");

export function cleanName(name) {
  return String(name ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")");
}

export function isVerified(provider) {
  const v = provider?.verified;
  if (typeof v === "boolean") return v;
  if (typeof v === "number") return v === 1;
  return ["yes", "true", "1"].includes(String(v ?? "").toLowerCase().trim());
}

export function categoryStats(providers = []) {
  return {
    total: providers.length,
    verified: providers.filter(isVerified).length,
    withAddress: providers.filter((p) => filled(p.address)).length,
    withPhone: providers.filter((p) => filled(p.phone)).length
  };
}

export function isIndexable(providers = []) {
  return providers.length >= MIN_INDEXABLE_LISTINGS;
}

export function categoryTitle(name, cityKey, stats) {
  const city = CITIES[cityKey];
  const n = cleanName(name);
  const label = stats.total === 1 ? "Listing" : "Listings";
  const contact =
    stats.withPhone === stats.total
      ? stats.total === 1 ? "Phone Number" : "Phone Numbers"
      : "Contact Details";
  const head = `${n} in ${city.name}`;
  if (stats.total === 0) return `${head}: Listings Coming Soon`;
  const full = `${head}: ${stats.total} ${label} with ${contact}`;
  const candidates = [
    `${full} | ${city.brand}`,
    full,
    `${head}: ${stats.total} ${label}`,
    head
  ];
  return candidates.find((t) => t.length <= MAX_TITLE) ?? head;
}

export function categoryDescription(name, cityKey, stats) {
  const city = CITIES[cityKey];
  const n = cleanName(name);
  if (stats.total === 0) return `${n} listings for ${city.name}, Kutch are being collected and none are published yet. Check back soon.`;
  const intro = `Browse ${stats.total} ${n} ${noun(stats.total)} in ${city.name}, Kutch with phone numbers and addresses`;
  const verified =
    stats.verified > 0 ? ` ${stats.verified} ${stats.verified === 1 ? "listing is" : "listings are"} verified.` : "";
  const closing = " Call or WhatsApp a business directly.";
  const candidates = [
    `${intro} where available.${verified}${closing}`,
    `${intro} where available.${verified}`,
    `${intro} where available.`,
    `${intro}.`
  ];
  return candidates.find((d) => d.length <= MAX_DESCRIPTION) ?? candidates[candidates.length - 1];
}

export function categoryAbout(name, cityKey, stats) {
  const city = CITIES[cityKey];
  const n = cleanName(name);
  if (stats.total === 0) {
    return [
      `${city.host} has no ${n} listings for ${city.name} yet.`,
      `${city.host} એ ${city.gu}, કચ્છ માટેની Local Directory છે. ${n} ની યાદી હજી ઉમેરાઈ રહી છે.`
    ];
  }
  const address =
    stats.withAddress === 0
      ? "None shows a street address."
      : `${stats.withAddress} ${stats.withAddress === 1 ? "shows" : "show"} a street address.`;
  const checked =
    stats.verified > 0
      ? `${stats.verified} ${stats.verified === 1 ? "is" : "are"} marked verified; the rest are listed as submitted, so check details before you visit.`
      : "Listings are shown as submitted, so check details before you visit.";
  return [
    `${city.host} lists ${stats.total} ${n} ${noun(stats.total)} for ${city.name}. ${address} ${checked}`,
    `${city.host} એ ${city.gu}, કચ્છ માટેની Local Directory છે. ${n} શોધો, Contact Details ચેક કરો અને સીધો Call કરો.`
  ];
}

export function categoryFaq(name, cityKey, stats) {
  const city = CITIES[cityKey];
  const n = cleanName(name);
  const addressSentence =
    stats.withAddress === 0
      ? "None show a street address."
      : `${stats.withAddress} of them ${stats.withAddress === 1 ? "shows" : "show"} a street address.`;
  const phoneNote = stats.withPhone < stats.total ? " that shows a phone number" : "";
  return [
    {
      q: `How many ${n} listings are there in ${city.name}?`,
      a:
        stats.total === 0
          ? `No listings are published under ${n} for ${city.name} yet.`
          : `The directory lists ${stats.total} ${noun(stats.total)} under ${n} for ${city.name}. ${addressSentence}`
    },
    {
      q: `How do I contact ${n} listings in ${city.name}?`,
      a: `Use the Call or WhatsApp button on a listing${phoneNote}, or open its map link to see where it is.`
    },
    {
      q: "What does the Verified badge mean?",
      a:
        stats.verified > 0
          ? `${stats.verified} of these listings ${stats.verified === 1 ? "carries" : "carry"} the Verified badge, which the directory gives to businesses whose contact details it has confirmed. The rest are shown as submitted, so confirm details by phone before you visit.`
          : "None of these listings carry the Verified badge yet. Details are shown as submitted, so confirm by phone before you visit."
    },
    {
      q: "Which areas are covered?",
      a: `Listings are for ${city.name} and nearby parts of Kutch. Check a listing's address or map link to see exactly where the business is.`
    }
  ];
}

export function categorySchema({ name, cityKey, url, providers = [], faq }) {
  const city = CITIES[cityKey];
  const n = cleanName(name);
  const site = `https://${city.host}/`;
  const listItem = (p, i) => {
    const digits = String(p.phone ?? "").replace(/\D/g, "").slice(-10);
    return {
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "LocalBusiness",
        name: p.name,
        ...(digits ? { telephone: `+91${digits}` } : {}),
        address: {
          "@type": "PostalAddress",
          ...(filled(p.address) ? { streetAddress: p.address } : {}),
          addressLocality: p.area || city.name,
          addressRegion: "Gujarat",
          addressCountry: "IN"
        },
        ...(filled(p.webpage) ? { url: p.webpage } : {})
      }
    };
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${n} in ${city.name}`,
        url,
        isPartOf: { "@type": "WebSite", name: city.brand, url: site }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site },
          { "@type": "ListItem", position: 2, name: `${n} in ${city.name}`, item: url }
        ]
      },
      ...(providers.length
        ? [
            {
              "@type": "ItemList",
              name: `${n} in ${city.name}`,
              numberOfItems: providers.length,
              itemListElement: providers.slice(0, 20).map(listItem)
            }
          ]
        : []),
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a }
        }))
      }
    ]
  };
}
