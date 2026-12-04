import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const previewServer = await preview({
  preview: { port: 4173, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4173/';

const browser = await chromium.launch();
const errors = [];

const landingViewports = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1536x730', width: 1536, height: 730 },
  { name: '1280x600', width: 1280, height: 600 },
  { name: '820x1180', width: 820, height: 1180 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x640', width: 360, height: 640 },
];

try {
  const ctx = await browser.newContext({
    viewport: { width: 1536, height: 730 },
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // 1. Cek halaman Beranda (/) beserta rangkaian koreografi animasi pembuka pada seluruh viewport kunci
  let choreoCheck = null;
  const landingResults = [];
  for (const vp of landingViewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    if (vp.name === '1536x730') {
      await page.locator('.landing-root[data-stage="title-typing"]').waitFor({ timeout: 6000 });
      await page.waitForTimeout(450);
      choreoCheck = await page.evaluate(() => {
        const titleRect = document.querySelector('.hero-title').getBoundingClientRect();
        const vhCenter = window.innerHeight / 2;
        const titleCenter = titleRect.top + titleRect.height / 2;
        return {
          stage: document.querySelector('.landing-root').dataset.stage,
          titleNearScreenCenter: Math.abs(titleCenter - vhCenter) <= 24,
          titleCenterY: Math.round(titleCenter),
          screenCenterY: Math.round(vhCenter),
          cardsOpacityDuringTyping: getComputedStyle(document.querySelector('.cards-grid > div')).opacity,
        };
      });
      await page.screenshot({ path: path.join(outDir, 'landing-choreo-typing.png'), fullPage: false });
    }

    await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);

    if (vp.name === '1536x730' || vp.name === '390x844' || vp.name === '360x640') {
      await page.screenshot({ path: path.join(outDir, `landing-rev-${vp.name}.png`), fullPage: false });
    }

    const stats = await page.evaluate(() => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const se = document.scrollingElement;
      const btn = document.getElementById('start-btn')?.getBoundingClientRect();
      const titleEl = document.querySelector('.hero-title');
      const badgeEl = document.getElementById('goal-heading');
      const cards = Array.from(document.querySelectorAll('.cards-grid > div'));
      const delaLoaded = Array.from(document.fonts).some(
        (f) => f.family.replace(/['"]/g, '') === 'Dela Gothic' && f.status === 'loaded'
      );

      // Verifikasi teks SVG Boks dan Kantong tidak meluber keluar bidang gambar wadah
      const svgFits = cards.slice(0, 2).map((card) => {
        const svg = card.querySelector('svg');
        const bodyShape = svg.querySelector('rect, polygon:nth-of-type(2)');
        const texts = Array.from(svg.querySelectorAll('text'));
        if (!bodyShape || texts.length === 0) return false;
        const bodyBox = bodyShape.getBBox();
        return texts.every((t) => {
          const tb = t.getBBox();
          return tb.x >= bodyBox.x + 2 && tb.x + tb.width <= bodyBox.x + bodyBox.width - 2;
        });
      });

      return {
        delaLoaded,
        titleFont: getComputedStyle(titleEl).fontFamily,
        btnFont: getComputedStyle(document.getElementById('start-btn')).fontFamily,
        badgeFont: getComputedStyle(badgeEl).fontFamily,
        btnVisible: btn && btn.top >= 0 && btn.bottom <= vh,
        btnBottom: btn ? Math.round(btn.bottom) : null,
        scrollOk: se.scrollHeight <= vh && se.scrollWidth <= vw,
        scrollH: se.scrollHeight,
        cardCount: cards.length,
        svgTextFits: svgFits.every(Boolean),
      };
    });

    const pass =
      stats.delaLoaded &&
      stats.titleFont.includes('Dela Gothic') &&
      stats.btnFont.includes('Dela Gothic') &&
      stats.badgeFont.includes('Nunito') &&
      !stats.badgeFont.includes('Dela Gothic') &&
      stats.btnVisible &&
      stats.scrollOk &&
      stats.cardCount === 4 &&
      stats.svgTextFits;

    landingResults.push({
      viewport: vp.name,
      btnBottom: `${stats.btnBottom}/${vp.height}`,
      scroll: `${stats.scrollH}/${vp.height}`,
      delaLoaded: stats.delaLoaded,
      svgFits: stats.svgTextFits,
      status: pass ? 'PASS' : 'FAIL',
    });
  }

  console.log('\n=== VERIFIKASI KOREOGRAFI PEMBUKA BERANDA ===');
  console.log(choreoCheck);

  console.log('\n=== VERIFIKASI BERANDA (/) ===');
  console.table(landingResults);

  // 2. Pastikan tombol Design System tidak tampil di Beranda, lalu buka /design-system langsung
  const dsLinkOnLandingCount = await page.getByRole('link', { name: /Design System/i }).count();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${baseUrl}design-system`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(outDir, 'design-system-rev-desktop.png'), fullPage: true });

  const dsCheck = await page.evaluate(() => {
    const h1Font = getComputedStyle(document.querySelector('h1')).fontFamily;
    const primaryBtn = Array.from(document.querySelectorAll('#buttons button')).find((el) =>
      el.textContent.includes('Mulai Misi')
    );
    const btnFont = getComputedStyle(primaryBtn).fontFamily;
    const badgeFont = getComputedStyle(document.querySelector('#indicators span')).fontFamily;
    const formulaFont = getComputedStyle(document.querySelector('#binary-game .font-mono')).fontFamily;

    const svgFits = Array.from(document.querySelectorAll('#binary-game svg')).slice(0, 2).map((svg) => {
      const bodyShape = svg.querySelector('rect, polygon:nth-of-type(2)');
      const texts = Array.from(svg.querySelectorAll('text'));
      const bodyBox = bodyShape.getBBox();
      return texts.every((t) => {
        const tb = t.getBBox();
        return tb.x >= bodyBox.x + 2 && tb.x + tb.width <= bodyBox.x + bodyBox.width - 2;
      });
    });

    return {
      h1Dela: h1Font.includes('Dela Gothic'),
      btnDela: btnFont.includes('Dela Gothic'),
      badgeNunito: badgeFont.includes('Nunito') && !badgeFont.includes('Dela Gothic'),
      formulaMono: formulaFont.includes('JetBrains Mono'),
      svgFitsAll: svgFits.every(Boolean),
    };
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, 'design-system-rev-mobile.png'), fullPage: false });
  const dsMobileCheck = await page.evaluate(() => {
    const vw = window.innerWidth;
    const offenders = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1) {
        offenders.push(`${el.tagName}.${String(el.className).slice(0, 40)} right=${Math.round(r.right)}`);
      }
    }
    return {
      overflow: document.scrollingElement.scrollWidth > vw,
      scrollW: document.scrollingElement.scrollWidth,
      offenders: offenders.slice(0, 8),
    };
  });

  console.log('\n=== VERIFIKASI DESIGN SYSTEM (/design-system) ===');
  console.log({ dsLinkOnLandingCount, ...dsCheck, ...dsMobileCheck, errorsCount: errors.length });

  const anyFail =
    dsLinkOnLandingCount !== 0 ||
    !choreoCheck?.titleNearScreenCenter ||
    Number(choreoCheck?.cardsOpacityDuringTyping) > 0.05 ||
    landingResults.some((r) => r.status !== 'PASS') ||
    !dsCheck.h1Dela ||
    !dsCheck.btnDela ||
    !dsCheck.badgeNunito ||
    !dsCheck.svgFitsAll ||
    dsMobileCheck.overflow ||
    errors.length > 0;

  if (anyFail) {
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
