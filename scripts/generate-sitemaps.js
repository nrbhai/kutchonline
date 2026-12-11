import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Set up ESM equivalents for __filename and __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, '../public');
const today = new Date().toISOString().split('T')[0];

// 1. Generate Sitemap for kutchonline.com
// Built from the same data the pages are built from, so it can't drift.
const { allPlaces } = await import('../src/lib/places.js');
const { isIndexable } = await import('../src/lib/category-seo.js');
const crafts = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/crafts.json'), 'utf8'));
const SITE = 'https://kutchonline.com';

// lastmod = when the data behind a page last changed, not the build date
const modified = (...files) => new Date(Math.max(...files.map((f) => fs.statSync(path.join(__dirname, '..', f)).mtimeMs)))
  .toISOString().split('T')[0];
const homeModified = modified('src/pages/index.astro', 'src/data/hidden-gems.js', 'src/data/crafts.json', 'src/data/destinations.json');
const placesModified = modified('src/data/destinations.json', 'src/data/hidden-gems.js', 'src/components/explore/DestinationNeu.astro');
const craftsModified = modified('src/data/crafts.json', 'src/components/crafts/CraftPage.astro');
const mapModified = modified('src/pages/map.astro');
const aboutModified = modified('src/pages/about.astro');
const bookingModified = modified('src/pages/booking.astro');

// Pages with no guide text yet only show "Guide coming soon"; keep them out until they have content
const stripTags = (html = '') => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').trim();
const hasContent = (place) =>
  stripTags(place.leadText).length > 0 ||
  ['landmarks', 'eats', 'shopping', 'howToReach', 'whoShouldVisit', 'tips', 'gallery'].some((key) => place[key]?.length) ||
  Boolean(place.plan?.length);

const places = allPlaces().filter((p) => p.slug !== 'destination-slug');
const listed = places.filter(hasContent);
const skipped = places.filter((p) => !hasContent(p)).map((p) => p.slug);

const mainUrls = [
  { loc: `${SITE}/`, lastmod: homeModified, changefreq: 'weekly', priority: '1.0' },
  ...listed.map((p) => ({ loc: `${SITE}/explore/${p.slug}/`, lastmod: placesModified, changefreq: 'monthly', priority: p.landmarks?.length ? '0.8' : '0.7' })),
  ...crafts.map((c) => ({ loc: `${SITE}/crafts/${c.slug}/`, lastmod: craftsModified, changefreq: 'monthly', priority: '0.7' })),
  { loc: `${SITE}/about/`, lastmod: aboutModified, changefreq: 'yearly', priority: '0.5' },
  { loc: `${SITE}/booking/`, lastmod: bookingModified, changefreq: 'weekly', priority: '0.9' },
  { loc: `${SITE}/map/`, lastmod: mapModified, changefreq: 'monthly', priority: '0.5' }
];

const mainSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${mainUrls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), mainSitemap);
console.log(`Generated kutchonline.com sitemap with ${mainUrls.length} URLs in public/sitemap.xml`);
if (skipped.length) console.log(`  Left out ${skipped.length} pages with no guide content yet: ${skipped.join(', ')}`);

// 2. Generate a sitemap per city subdomain (<city>.kutchonline.com)
const CITIES = {
  bhuj: {
    // Long-tail pages (from [category].html.astro)
    longTail: [
      'wedding-choreographer-in-bhuj/',
      'sangeet-choreographer-in-bhuj/',
      'dance-classes-in-bhuj/'
    ],
    staticPages: [
      '', 'about/', 'about-bhuj/', 'create-digital-card/', 'create-webpage/',
      'form/', 'jobs/', 'offers/', 'haritech.html', 'pioneer.html',
      'ca-ritu-thacker.html', 'dwarka.html', 'jdconsultant.html', 'liberty-computers.html'
    ]
  },
  mundra: {
    longTail: [],
    staticPages: [
      '', 'about/', 'about-mundra/', 'create-digital-card/', 'create-webpage/',
      'form/', 'jobs/', 'offers/'
    ]
  }
};

for (const [city, cfg] of Object.entries(CITIES)) {
  const dataPath = path.join(__dirname, `../src/data/${city}/data.json`);
  const cityPublicDir = path.join(PUBLIC_DIR, city);
  fs.mkdirSync(cityPublicDir, { recursive: true });

  // Only categories that are indexable (have listings) get a sitemap entry
  let categories = [];
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    if (Array.isArray(data)) {
      categories = data.filter(cat => isIndexable(cat.providers || [])).map(cat => `${cat.id}-in-${city}/`);
    } else {
      console.error(`Error: ${dataPath} is not an array.`);
    }
  } catch (err) {
    console.error(`Error reading or parsing ${dataPath}:`, err);
  }

  const urls = [
    ...cfg.staticPages.map(p => ({ path: p, priority: p === '' ? '1.0' : '0.8', changefreq: 'weekly' })),
    ...categories.map(c => ({ path: c, priority: '0.6', changefreq: 'weekly' })),
    ...cfg.longTail.map(l => ({ path: l, priority: '0.5', changefreq: 'weekly' }))
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(urlObj => `  <url>
    <loc>https://${city}.kutchonline.com/${urlObj.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${urlObj.changefreq}</changefreq>
    <priority>${urlObj.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  fs.writeFileSync(path.join(cityPublicDir, 'sitemap.xml'), sitemap);
  console.log(`Generated ${city}.kutchonline.com sitemap with ${urls.length} URLs in public/${city}/sitemap.xml`);
}
