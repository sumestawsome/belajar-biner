import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const version = process.argv[2] || 'v5';
const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const pageUrl = pathToFileURL(path.resolve('index.html')).href;

const viewports = [
  // Desktop (penuh + realistis dengan chrome/address bar/scaling 125%)
  { name: 'desktop-1920x1080', group: 'Desktop', width: 1920, height: 1080, hasTouch: false, expectedCols: 4, ref: 'referensi/tampilan desktop.png' },
  { name: 'desktop-1920x870',  group: 'Desktop', width: 1920, height: 870,  hasTouch: false, expectedCols: 4, ref: null },
  { name: 'desktop-1536x730',  group: 'Desktop', width: 1536, height: 730,  hasTouch: false, expectedCols: 4, ref: null },
  { name: 'desktop-1440x700',  group: 'Desktop', width: 1440, height: 700,  hasTouch: false, expectedCols: 4, ref: null },
  { name: 'desktop-1366x650',  group: 'Desktop', width: 1366, height: 650,  hasTouch: false, expectedCols: 4, ref: null },
  { name: 'desktop-1280x600',  group: 'Desktop', width: 1280, height: 600,  hasTouch: false, expectedCols: 4, ref: null },

  // Tablet (portrait & landscape termasuk landscape pendek)
  { name: 'tablet-820x1180',   group: 'Tablet',  width: 820,  height: 1180, hasTouch: true,  expectedCols: 4, ref: 'referensi/tampilan tablet.png' },
  { name: 'tablet-1180x820',   group: 'Tablet',  width: 1180, height: 820,  hasTouch: true,  expectedCols: 4, ref: null },
  { name: 'tablet-1024x700',   group: 'Tablet',  width: 1024, height: 700,  hasTouch: true,  expectedCols: 4, ref: null },

  // Mobile
  { name: 'mobile-390x844',    group: 'Mobile',  width: 390,  height: 844,  hasTouch: true,  expectedCols: 2, ref: 'referensi/tampilan hp.png' },
  { name: 'mobile-390x700',    group: 'Mobile',  width: 390,  height: 700,  hasTouch: true,  expectedCols: 2, ref: null },
  { name: 'mobile-360x640',    group: 'Mobile',  width: 360,  height: 640,  hasTouch: true,  expectedCols: 2, ref: null }
];

function resizePngNearest(src, targetW, targetH) {
  if (src.width === targetW && src.height === targetH) return src;
  const dst = new PNG({ width: targetW, height: targetH });
  for (let y = 0; y < targetH; y++) {
    const sy = Math.min(src.height - 1, Math.floor((y * src.height) / targetH));
    for (let x = 0; x < targetW; x++) {
      const sx = Math.min(src.width - 1, Math.floor((x * src.width) / targetW));
      const sIdx = (sy * src.width + sx) * 4;
      const dIdx = (y * targetW + x) * 4;
      dst.data[dIdx] = src.data[sIdx];
      dst.data[dIdx + 1] = src.data[sIdx + 1];
      dst.data[dIdx + 2] = src.data[sIdx + 2];
      dst.data[dIdx + 3] = src.data[sIdx + 3];
    }
  }
  return dst;
}

const browser = await chromium.launch();
const results = [];

try {
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: vp.hasTouch,
      isMobile: vp.group === 'Mobile',
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.goto(pageUrl, { waitUntil: 'load' });

    await page.evaluate(async () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete && img.naturalWidth > 0
            ? Promise.resolve()
            : new Promise((res, rej) => {
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', () => rej(new Error(`Gagal memuat ${img.src}`)), { once: true });
              })
        )
      );
      await document.fonts?.ready;
    });
    await page.waitForTimeout(350);

    const shotPath = path.join(outDir, `${vp.name}-${version}.png`);
    await page.screenshot({ path: shotPath, fullPage: false });

    const m = await page.evaluate(() => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const se = document.scrollingElement;
      const main = document.querySelector('main');
      const mainRect = main.getBoundingClientRect();

      const titleEl = document.querySelector('.hero-title');
      const titleRect = titleEl.getBoundingClientRect();
      const titleText = titleEl.innerText.replace(/\s+/g, ' ').trim();

      const cards = Array.from(document.querySelectorAll('.bit-card')).map((el) => {
        const r = el.getBoundingClientRect();
        const img = el.querySelector('img');
        return {
          src: decodeURIComponent(img.getAttribute('src') || ''),
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height
        };
      });

      const goalPill = document.querySelector('.goal-pill').getBoundingClientRect();
      const goalCard = document.querySelector('.goal-card').getBoundingClientRect();
      const btn = document.getElementById('start-btn').getBoundingClientRect();

      const sky = document.querySelector('.layer-sky img').getBoundingClientRect();
      const hill = document.querySelector('.layer-hill img').getBoundingClientRect();
      const coral = document.querySelector('.layer-coral img').getBoundingClientRect();

      const inside = (r) => r.top >= -1 && r.left >= -1 && r.bottom <= vh + 1 && r.right <= vw + 1;

      const cardOrderOk =
        cards.length === 4 &&
        cards[0].src.includes('satu box.png') &&
        cards[1].src.includes('satu kantong.png') &&
        cards[2].src.includes('satu plastik.png') &&
        cards[3].src.includes('satu jambu.png');

      // Cek baris kartu (4 kolom -> 1 baris; 2x2 -> 2 baris)
      const rowCount = new Set(cards.map((c) => Math.round(c.top / 20))).size;

      return {
        vw,
        vh,
        scrollW: se.scrollWidth,
        scrollH: se.scrollHeight,
        mainH: Math.round(mainRect.height),
        titleText,
        titleOk: titleText === 'Tantangan Kartu Biner 4 Bit' && inside(titleRect),
        cardsOk: cardOrderOk && cards.every(inside),
        rowCount,
        cardW: Math.round(cards[0].width),
        cardH: Math.round(cards[0].height),
        cardsRight: Math.round(Math.max(...cards.map((c) => c.right))),
        goalOk: inside(goalPill) && inside(goalCard),
        btnOk: inside(btn),
        btnTop: Math.round(btn.top),
        btnBottom: Math.round(btn.bottom),
        noVScroll: se.scrollHeight <= vh && Math.round(mainRect.height) <= vh,
        noHScroll: se.scrollWidth <= vw,
        skyCovers: sky.left <= 0 && sky.top <= 0 && sky.right >= vw && sky.bottom >= vh,
        hillCovers: hill.left <= 0 && hill.right >= vw && hill.bottom >= vh,
        coralLeftOk: coral.left <= 0 && coral.bottom >= vh - 2,
        hillRect: `${Math.round(hill.left)},${Math.round(hill.top)}..${Math.round(hill.right)},${Math.round(hill.bottom)}`
      };
    });

    let diffPct = null;
    if (vp.ref && fs.existsSync(vp.ref)) {
      const actualPng = PNG.sync.read(fs.readFileSync(shotPath));
      const refRaw = PNG.sync.read(fs.readFileSync(vp.ref));
      const refPng = resizePngNearest(refRaw, actualPng.width, actualPng.height);
      const diffPng = new PNG({ width: actualPng.width, height: actualPng.height });
      const numDiff = pixelmatch(actualPng.data, refPng.data, diffPng.data, actualPng.width, actualPng.height, { threshold: 0.15 });
      diffPct = ((numDiff / (actualPng.width * actualPng.height)) * 100).toFixed(2);
      fs.writeFileSync(path.join(outDir, `diff-${vp.name}-${version}.png`), PNG.sync.write(diffPng));
    }

    const expectedRows = vp.expectedCols === 4 ? 1 : 2;
    const gridOk = m.rowCount === expectedRows;
    const pass = m.titleOk && m.cardsOk && gridOk && m.goalOk && m.btnOk && m.noVScroll && m.noHScroll && m.skyCovers && m.hillCovers && m.coralLeftOk;

    const reasons = [];
    if (!m.titleOk) reasons.push('title');
    if (!m.cardsOk) reasons.push('cards');
    if (!gridOk) reasons.push(`rows=${m.rowCount}!=${expectedRows}`);
    if (!m.goalOk) reasons.push('goal');
    if (!m.btnOk) reasons.push(`btn(${m.btnTop}..${m.btnBottom}>${vp.height})`);
    if (!m.noVScroll) reasons.push(`vScroll(${m.scrollH}/${vp.height},main=${m.mainH})`);
    if (!m.noHScroll) reasons.push(`hScroll(${m.scrollW}/${vp.width})`);
    if (!m.skyCovers) reasons.push('skyGap');
    if (!m.hillCovers) reasons.push(`hillGap(${m.hillRect})`);
    if (!m.coralLeftOk) reasons.push('coralGap');

    results.push({
      name: vp.name,
      group: vp.group,
      size: `${vp.width}x${vp.height}`,
      card: `${m.cardW}x${m.cardH}`,
      btn: `${m.btnTop}..${m.btnBottom}`,
      scroll: `${m.scrollH}/${vp.height}`,
      diff: diffPct ? `${diffPct}%` : '-',
      status: pass ? 'PASS' : `FAIL (${reasons.join(', ')})`
    });

    await context.close();
  }

  // Interactive check on realistic desktop 1536x730
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 730 }, reducedMotion: 'no-preference' });
  const dPage = await ctx.newPage();
  await dPage.goto(pageUrl, { waitUntil: 'load' });
  await dPage.waitForTimeout(250);
  const btnBox = await dPage.locator('#start-btn').boundingBox();
  await dPage.mouse.move(btnBox.x + btnBox.width / 2, btnBox.y + btnBox.height / 2);
  await dPage.mouse.down();
  await dPage.waitForTimeout(120);
  const activeTransform = await dPage.locator('#start-btn').evaluate((el) => getComputedStyle(el).transform);
  await dPage.mouse.up();
  await dPage.mouse.move(100, 100);
  await dPage.waitForTimeout(300);
  const px = await dPage.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--px').trim());
  await ctx.close();

  console.log(`\n=== HASIL TES MATRIX (${version}) ===`);
  console.table(results);
  console.log(`Interactive (1536x730): activeTransform=${activeTransform}, parallaxPx=${px}`);

  const failCount = results.filter((r) => !r.status.startsWith('PASS')).length;
  if (failCount > 0) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
