import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Set up ESM equivalents for __filename and __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_DIR = path.join(__dirname, '../public');
const today = new Date().toISOString().split('T')[0];

// 1. Generate Sitemap for kutchonline.com
const mainSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://kutchonline.com/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;

fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), mainSitemap);
console.log('Generated kutchonline.com sitemap in public/sitemap.xml');

// 2. Generate a sitemap per city subdomain (<city>.kutchonline.com)
const CITIES = {
  bhuj: {
    // Long-tail pages (from [category].html.astro)
    longTail: [
      'wedding-choreographer-in-bhuj.html',
      'sangeet-choreographer-in-bhuj.html',
      'dance-classes-in-bhuj.html'
    ],
    staticPages: [
      '', 'about', 'about-bhuj', 'create-digital-card', 'create-webpage',
      'form', 'jobs', 'offers', 'haritech.html', 'pioneer.html'
    ]
  },
  mundra: {
    longTail: [],
    staticPages: [
      '', 'about', 'about-mundra', 'create-digital-card', 'create-webpage',
      'form', 'jobs', 'offers'
    ]
  }
};

for (const [city, cfg] of Object.entries(CITIES)) {
  const dataPath = path.join(__dirname, `../src/data/${city}/data.json`);
  const cityPublicDir = path.join(PUBLIC_DIR, city);
  fs.mkdirSync(cityPublicDir, { recursive: true });

  // Only categories that have providers get a page
  let categories = [];
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    if (Array.isArray(data)) {
      categories = data.filter(cat => cat.providers && cat.providers.length).map(cat => `${cat.id}-in-${city}.html`);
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
