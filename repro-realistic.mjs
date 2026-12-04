import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const outDir = path.resolve('hasil-tes', 'realistis');
fs.mkdirSync(outDir, { recursive: true });
const pageUrl = pathToFileURL(path.resolve('index.html')).href;

const realisticViewports = [
  { name: '1920x870', width: 1920, height: 870 },
  { name: '1536x730', width: 1536, height: 730 },
  { name: '1440x700', width: 1440, height: 700 },
  { name: '1366x650', width: 1366, height: 650 },
  { name: '1280x600', width: 1280, height: 600 }
];

const browser = await chromium.launch();
try {
  for (const vp of realisticViewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.goto(pageUrl, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await Promise.all(
        Array.from(document.querySelectorAll('img')).map((img) =>
          img.complete ? Promise.resolve() : new Promise((r) => img.addEventListener('load', r, { once: true }))
        )
      );
      await document.fonts?.ready;
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(outDir, `repro-${vp.name}.png`), fullPage: false });

    const info = await page.evaluate(() => {
      const h = window.innerHeight;
      const w = window.innerWidth;
      const se = document.scrollingElement;
      const main = document.querySelector('main');
      const title = document.querySelector('.hero-title').getBoundingClientRect();
      const cards = Array.from(document.querySelectorAll('.bit-card')).map((c) => c.getBoundingClientRect());
      const goal = document.querySelector('.goal-wrapper').getBoundingClientRect();
      const btn = document.getElementById('start-btn').getBoundingClientRect();
      const cardsMaxBottom = Math.max(...cards.map((r) => r.bottom));
      return {
        innerW: w,
        innerH: h,
        scrollH: se.scrollHeight,
        mainH: Math.round(main.getBoundingClientRect().height),
        titleTop: Math.round(title.top),
        cardsSize: `${Math.round(cards[0].width)}x${Math.round(cards[0].height)}`,
        cardsBottom: Math.round(cardsMaxBottom),
        goalBottom: Math.round(goal.bottom),
        btnTop: Math.round(btn.top),
        btnBottom: Math.round(btn.bottom),
        btnVisibleFully: btn.top >= 0 && btn.bottom <= h,
        noVerticalScroll: se.scrollHeight <= h
      };
    });
    console.log(`[REPRO ${vp.name}] scrollH=${info.scrollH}/${info.innerH} mainH=${info.mainH} card=${info.cardsSize} btn=${info.btnTop}..${info.btnBottom} PASS=${info.btnVisibleFully && info.noVerticalScroll}`);
    await context.close();
  }
} finally {
  await browser.close();
}
