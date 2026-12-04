import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const previewServer = await preview({
  preview: { port: 4176, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4176/';

const browser = await chromium.launch();
const errors = [];

const inspectCanvasAndLayers = async (page) => {
  return page.evaluate(() => {
    const skyZ = Number(getComputedStyle(document.querySelector('.layer-sky')).zIndex);
    const hillZ = Number(getComputedStyle(document.querySelector('.layer-hill')).zIndex);
    const canvasEl = document.querySelector('#bubbles-canvas');
    const canvasStyle = getComputedStyle(canvasEl);
    const bubblesZ = Number(canvasStyle.zIndex);
    const bubblesPointer = canvasStyle.pointerEvents;
    const coralZ = Number(getComputedStyle(document.querySelector('.layer-coral')).zIndex);
    const contentZ = Number(getComputedStyle(document.querySelector('.page-content')).zIndex);
    const navWrapZ = Number(getComputedStyle(document.querySelector('.landing-root > div.fixed')).zIndex);

    const startRect = document.querySelector('#start-btn').getBoundingClientRect();
    const hitStart = document.elementFromPoint(
      startRect.left + startRect.width / 2,
      startRect.top + startRect.height / 2
    );

    const ctx = canvasEl.getContext('2d');
    const w = canvasEl.width;
    const h = canvasEl.height;
    const halfH = Math.floor(h * 0.5);

    const topData = ctx.getImageData(0, 0, w, halfH).data;
    let topNonZero = 0;
    for (let i = 3; i < topData.length; i += 4) {
      if (topData[i] > 0) topNonZero += 1;
    }

    const bottomData = ctx.getImageData(0, halfH, w, h - halfH).data;
    let bottomNonZero = 0;
    let sumY = 0;
    const activeCoords = [];
    for (let y = 0; y < h - halfH; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const idx = (y * w + x) * 4 + 3;
        if (bottomData[idx] > 0) {
          bottomNonZero += 1;
          sumY += halfH + y;
          if (activeCoords.length < 2000) {
            activeCoords.push(`${x}:${y}`);
          }
        }
      }
    }

    return {
      layers: { skyZ, hillZ, bubblesZ, coralZ, contentZ, navWrapZ, bubblesPointer },
      startButtonOnTop: Boolean(hitStart && hitStart.closest('#start-btn')),
      canvasSize: { w, h, halfH },
      topNonZero,
      bottomNonZero,
      avgY: bottomNonZero > 0 ? Number((sumY / bottomNonZero).toFixed(2)) : null,
      signature: canvasEl.toDataURL(),
    };
  });
};

try {
  // Uji dengan prefers-reduced-motion: reduce aktif agar memastikan gelembung TETAP bergerak
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);

  const snap0 = await inspectCanvasAndLayers(page);
  await page.screenshot({ path: path.join(outDir, 'landing-bubbles-t0.png'), fullPage: false });

  await page.waitForTimeout(1500);
  const snap1 = await inspectCanvasAndLayers(page);
  await page.screenshot({ path: path.join(outDir, 'landing-bubbles-t1500.png'), fullPage: false });

  // Uji juga mode normal + viewport mobile 390x844
  const mobileCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'no-preference',
  });
  const mobilePage = await mobileCtx.newPage();
  mobilePage.on('pageerror', (err) => errors.push(`mobile pageerror: ${err.message}`));
  await mobilePage.goto(baseUrl, { waitUntil: 'networkidle' });
  await mobilePage.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
  await mobilePage.waitForTimeout(300);
  const mobileSnap0 = await inspectCanvasAndLayers(mobilePage);
  await mobilePage.waitForTimeout(1500);
  const mobileSnap1 = await inspectCanvasAndLayers(mobilePage);
  await mobilePage.screenshot({ path: path.join(outDir, 'landing-bubbles-mobile.png'), fullPage: false });

  const zOrderOk =
    snap0.layers.skyZ < snap0.layers.hillZ &&
    snap0.layers.hillZ < snap0.layers.bubblesZ &&
    snap0.layers.bubblesZ < snap0.layers.coralZ &&
    snap0.layers.coralZ < snap0.layers.contentZ &&
    snap0.layers.contentZ < snap0.layers.navWrapZ &&
    snap0.layers.bubblesPointer === 'none';

  const topHalfClearDesktop = snap0.topNonZero === 0 && snap1.topNonZero === 0;
  const topHalfClearMobile = mobileSnap0.topNonZero === 0 && mobileSnap1.topNonZero === 0;
  const movedDesktop = snap0.bottomNonZero > 0 && snap1.bottomNonZero > 0 && snap0.signature !== snap1.signature;
  const movedMobile =
    mobileSnap0.bottomNonZero > 0 &&
    mobileSnap1.bottomNonZero > 0 &&
    mobileSnap0.signature !== mobileSnap1.signature;

  console.log('\n=== VERIFIKASI GELEMBUNG BERANDA (/) ===');
  console.log({
    layers: snap0.layers,
    zOrderOk,
    startButtonOnTop: snap0.startButtonOnTop,
    desktopReducedMotion: {
      topNonZeroT0: snap0.topNonZero,
      topNonZeroT1500: snap1.topNonZero,
      bottomPixelsT0: snap0.bottomNonZero,
      bottomPixelsT1500: snap1.bottomNonZero,
      avgYT0: snap0.avgY,
      avgYT1500: snap1.avgY,
      movedDesktop,
      topHalfClearDesktop,
    },
    mobileNormal: {
      topNonZeroT0: mobileSnap0.topNonZero,
      topNonZeroT1500: mobileSnap1.topNonZero,
      bottomPixelsT0: mobileSnap0.bottomNonZero,
      bottomPixelsT1500: mobileSnap1.bottomNonZero,
      avgYT0: mobileSnap0.avgY,
      avgYT1500: mobileSnap1.avgY,
      movedMobile,
      topHalfClearMobile,
    },
    errorsCount: errors.length,
  });

  if (
    !zOrderOk ||
    !snap0.startButtonOnTop ||
    !topHalfClearDesktop ||
    !topHalfClearMobile ||
    !movedDesktop ||
    !movedMobile ||
    errors.length > 0
  ) {
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
  await mobileCtx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
