import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const previewServer = await preview({
  preview: { port: 4174, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4174/';

const browser = await chromium.launch();
const errors = [];

try {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // 1. Desktop: Beranda -> /aturan Sub-Langkah 1/3
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#start-btn').click();
  await page.waitForURL('**/aturan');
  await page.evaluate(() => document.fonts.ready);

  // Pastikan 0 badge/teks status animasi maupun petunjuk klik
  const statusBadgeCount = await page
    .getByText(/Animasi Aktif|Dijeda|Putar Ulang|menjeda|melanjutkan animasi/i)
    .count();

  // Cek pertengahan siklus 1 pada Persamaan 1 (~2.6s -> kanan terisi, kiri kosong -> 1 SVG di Persamaan 1)
  const eq1Card = page.getByRole('button', { name: /2 Biji = 1 Plastik/i });
  await page.waitForTimeout(2600);
  const eq1MidSvgs = await eq1Card.locator('svg[viewBox="0 0 160 112"]').count();
  await page.screenshot({ path: path.join(outDir, 'layar2-2cycle-mid-desktop.png'), fullPage: false });

  // Tunggu sampai 2 siklus selesai untuk semua 3 kartu (~11s dari awal -> total ~8.5s lagi)
  await page.waitForTimeout(8600);
  const totalSvgsAfter2Cycles = await page
    .locator('section[aria-labelledby="step1-heading"] svg[viewBox="0 0 160 112"]')
    .count();
  await page.screenshot({ path: path.join(outDir, 'layar2-2cycle-done-desktop.png'), fullPage: false });

  // Uji klik kartu Persamaan 1 setelah selesai -> memutar ulang 2 siklus (di t=460ms sedang fase left-1: 1 SVG kiri)
  await eq1Card.click();
  await page.waitForTimeout(460);
  const eq1ReplayStartSvgs = await eq1Card.locator('svg[viewBox="0 0 160 112"]').count();

  const step1Check = await page.evaluate(() => ({
    progress: document.querySelector('header')?.innerText.includes('1/3'),
    overflowX: document.scrollingElement.scrollWidth > window.innerWidth,
  }));

  // 2. Sub-Langkah 2/3 & 3/3 Modal
  await page.locator('#next-step-btn').click();
  await page.waitForTimeout(200);
  const step2Check = await page.evaluate(() => ({
    progress: document.querySelector('header')?.innerText.includes('2/3'),
    hasStep2: Boolean(document.getElementById('step2-heading')),
    overflowX: document.scrollingElement.scrollWidth > window.innerWidth,
  }));

  await page.locator('#next-step-btn').click();
  await page.waitForTimeout(200);
  const btnBefore = await page.locator('#next-step-btn').boundingBox();
  await page.locator('#next-step-btn').click();
  await page.waitForURL('**/simulasi');
  const navigatedToSimulasi = page.url().includes('/simulasi');
  await page.goBack();
  await page.waitForURL('**/aturan');

  // 3. Mobile 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#prev-step-btn').click();
  await page.locator('#prev-step-btn').click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, 'layar2-2cycle-mobile.png'), fullPage: true });
  const mobileOverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  console.log('\n=== VERIFIKASI 2 SIKLUS OTOMATIS LAYAR 2 ===');
  console.log({
    statusBadgeCount,
    eq1MidSvgs,
    totalSvgsAfter2Cycles,
    eq1ReplayStartSvgs,
    step1Check,
    step2Check,
    navigatedToSimulasi,
    btnYBefore: Math.round(btnBefore.y),
    mobileOverflowX,
    errorsCount: errors.length,
  });

  const ok =
    statusBadgeCount === 0 &&
    eq1MidSvgs === 1 &&
    totalSvgsAfter2Cycles === 9 &&
    eq1ReplayStartSvgs === 1 &&
    step1Check.progress &&
    !step1Check.overflowX &&
    step2Check.progress &&
    step2Check.hasStep2 &&
    !step2Check.overflowX &&
    navigatedToSimulasi &&
    !mobileOverflowX &&
    errors.length === 0;

  if (!ok) {
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
