import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const DOMAIN = 'https://belajarbiner.sumestawsome.xyz';

const EXPECTED_ROUTES = [
  {
    path: '/',
    title: 'Tantangan Kartu Biner 4-Bit | Media Belajar Biner Interaktif SMP',
    canonical: `${DOMAIN}/`,
    robots: 'index, follow',
  },
  {
    path: '/aturan',
    title: 'Aturan Kemas Wadah Biner (8-4-2-1) | Tantangan Kartu Biner 4-Bit',
    canonical: `${DOMAIN}/aturan`,
    robots: 'index, follow',
  },
  {
    path: '/simulasi',
    title: 'Simulasi Kemas Biner Bertahap | Tantangan Kartu Biner 4-Bit',
    canonical: `${DOMAIN}/simulasi`,
    robots: 'index, follow',
  },
  {
    path: '/sandbox',
    title: 'Ruang Simulasi Bebas Kartu Biner | Tantangan Kartu Biner 4-Bit',
    canonical: `${DOMAIN}/sandbox`,
    robots: 'index, follow',
  },
  {
    path: '/kuis',
    title: 'Tantangan Kuis Biner 4-Bit (5 Soal) | Tantangan Kartu Biner 4-Bit',
    canonical: `${DOMAIN}/kuis`,
    robots: 'index, follow',
  },
  {
    path: '/design-system',
    title: 'Design System Reference | Tantangan Kartu Biner 4-Bit',
    canonical: `${DOMAIN}/design-system`,
    robots: 'noindex, nofollow',
  },
];

// 1. Verifikasi aset statis SEO di dalam dist/
const distDir = path.resolve('dist');
const requiredFiles = [
  'index.html',
  'robots.txt',
  'sitemap.xml',
  '_redirects',
  'og-image.png',
  'favicon.svg',
  'site.webmanifest',
];
const distFilesOk = requiredFiles.every((f) => fs.existsSync(path.join(distDir, f)));

const distHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const distRobots = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf-8');
const distSitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf-8');
const distRedirects = fs.readFileSync(path.join(distDir, '_redirects'), 'utf-8');

const descMatch = distHtml.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
const descLength = descMatch ? descMatch[1].length : 0;

const staticChecks = {
  distFilesOk,
  langId: distHtml.includes('<html lang="id">'),
  descLengthOk: descLength >= 140 && descLength <= 155,
  descLength,
  hasKeywords: distHtml.includes('name="keywords"'),
  hasAuthor: distHtml.includes('Putu Agus Sumerta Yasa'),
  hasOgTags:
    distHtml.includes('property="og:locale" content="id_ID"') &&
    distHtml.includes('property="og:image:width" content="1200"') &&
    distHtml.includes('property="og:image:height" content="630"') &&
    distHtml.includes('name="twitter:card" content="summary_large_image"'),
  hasJsonLd:
    distHtml.includes('application/ld+json') &&
    distHtml.includes('WebApplication') &&
    distHtml.includes('LearningResource') &&
    distHtml.includes('EducationalApplication') &&
    distHtml.includes('SMP Kelas VII'),
  robotsOk:
    distRobots.includes('Allow: /') &&
    distRobots.includes('Disallow: /design-system') &&
    distRobots.includes(`Sitemap: ${DOMAIN}/sitemap.xml`),
  sitemapOk:
    ['/', '/aturan', '/simulasi', '/sandbox', '/kuis'].every((r) =>
      distSitemap.includes(`<loc>${DOMAIN}${r}</loc>`)
    ) && !distSitemap.includes('/design-system'),
  redirectsOk: distRedirects.includes('/*') && distRedirects.includes('/index.html') && distRedirects.includes('200'),
};

// 2. Verifikasi dynamic SEO & noindex per rute lewat Playwright
const previewServer = await preview({
  preview: { port: 4179, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4179/';

const browser = await chromium.launch();
const errors = [];
const routeResults = [];

try {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  for (const route of EXPECTED_ROUTES) {
    const targetUrl = route.path === '/' ? baseUrl : `${baseUrl}${route.path.slice(1)}`;
    await page.goto(targetUrl, { waitUntil: 'networkidle' });
    await page.waitForTimeout(100);

    const actual = await page.evaluate(() => ({
      title: document.title,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      description: document.querySelector('meta[name="description"]')?.getAttribute('content'),
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
      ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute('content'),
      ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute('content'),
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content'),
    }));

    const pass =
      actual.title === route.title &&
      actual.canonical === route.canonical &&
      actual.robots === route.robots &&
      actual.ogTitle === route.title &&
      actual.ogUrl === route.canonical &&
      actual.ogImage === `${DOMAIN}/og-image.png` &&
      Boolean(actual.description && actual.description.length > 40);

    routeResults.push({
      path: route.path,
      titleOk: actual.title === route.title,
      canonicalOk: actual.canonical === route.canonical,
      robots: actual.robots,
      status: pass ? 'PASS' : 'FAIL',
    });
  }

  console.log('\n=== VERIFIKASI STATIS DIST/ SEO ===');
  console.log(staticChecks);
  console.log('\n=== VERIFIKASI DINAMIS SEO PER RUTE ===');
  console.table(routeResults);
  console.log('Console errors:', errors.length);

  const staticAllOk = Object.values(staticChecks).every((v) => v === true || typeof v === 'number');
  const routesAllOk = routeResults.every((r) => r.status === 'PASS');

  if (!staticAllOk || !routesAllOk || errors.length > 0) {
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
