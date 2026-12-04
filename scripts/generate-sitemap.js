import fs from 'node:fs';
import path from 'node:path';

const DOMAIN = 'https://belajarbiner.sumestawsome.xyz';
const TODAY = new Date().toISOString().slice(0, 10);

const PUBLIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/aturan', changefreq: 'monthly', priority: '0.9' },
  { path: '/simulasi', changefreq: 'monthly', priority: '0.9' },
  { path: '/sandbox', changefreq: 'monthly', priority: '0.8' },
  { path: '/kuis', changefreq: 'monthly', priority: '0.8' },
];

const entries = PUBLIC_ROUTES.map(
  (route) => `  <url>
    <loc>${DOMAIN}${route.path}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;

const outputPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
fs.writeFileSync(outputPath, xml, 'utf-8');
console.log(`Generated sitemap.xml at ${outputPath} (${PUBLIC_ROUTES.length} URLs).`);
