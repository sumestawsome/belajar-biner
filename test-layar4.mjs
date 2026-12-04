import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const previewServer = await preview({
  preview: { port: 4177, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4177/';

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

  // 1. Alur navigasi: /simulasi -> /sandbox
  await page.goto(`${baseUrl}simulasi`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const normalDefaultOnSim = await page.getByRole('button', { name: 'Normal' }).getAttribute('aria-pressed');

  await page.locator('#sim-finish-btn').click();
  await page.waitForURL('**/sandbox');
  await page.getByText('Tahap 3/4 - Ruang Simulasi Bebas').waitFor();

  const headerText = await page.locator('header').innerText();
  const mainInitialText = await page.locator('main').innerText();
  const initialSummary = await page.getByTestId('sandbox-live-summary').innerText();
  const hasTargetBadge = mainInitialText.includes('Target:');

  // 2. Uji kombinasi 1011 = 11 lewat klik saklar ContainerCard (Boks 8, Plastik 2, Biji 1)
  const cardBoks = page.getByRole('button', { name: /Boks nilai 8/i });
  const cardKantong = page.getByRole('button', { name: /Kantong nilai 4/i });
  const cardPlastik = page.getByRole('button', { name: /Plastik nilai 2/i });
  const cardBiji = page.getByRole('button', { name: /Biji nilai 1/i });

  await cardBoks.click();
  await cardPlastik.click();
  await cardBiji.click();

  const summary1011 = await page.getByTestId('sandbox-live-summary').innerText();
  const formula1011Text = await page.locator('[aria-label="Papan rumus biner otomatis"]').innerText();
  await page.screenshot({ path: path.join(outDir, 'layar4-1011-desktop.png'), fullPage: false });

  // 3. Tambah Kantong (4) -> kombinasi 1111 = 15
  await cardKantong.click();
  const summary1111 = await page.getByTestId('sandbox-live-summary').innerText();
  const formula1111Text = await page.locator('[aria-label="Papan rumus biner otomatis"]').innerText();

  // 4. Uji sinkronisasi dua arah: klik kotak bit '8' di FormulaBoard -> Boks jadi OFF (0111 = 7)
  const formulaBoardDigits = page.locator('[aria-label="Papan rumus biner otomatis"] button');
  // Index 0 = Reset (0000), Index 1..4 = BinaryDigit (8, 4, 2, 1)
  await formulaBoardDigits.nth(1).click();
  const cardBoksAfterBitClick = await cardBoks.getAttribute('aria-pressed');
  const summary0111 = await page.getByTestId('sandbox-live-summary').innerText();

  // 5. Uji tombol Reset (0000)
  await page.locator('#sandbox-reset-btn').click();
  const summaryAfterReset = await page.getByTestId('sandbox-live-summary').innerText();
  const boksResetPressed = await cardBoks.getAttribute('aria-pressed');

  // 6. Uji desktop overflow sebelum uji mobile
  const desktopOverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  // 7. Uji Mobile 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await cardBoks.click();
  await cardPlastik.click();
  await cardBiji.click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(outDir, 'layar4-mobile-390x844.png'), fullPage: true });
  const mobileOverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  // 8. Uji tombol "Mulai Tantangan Kuis ->" langsung berpindah ke /kuis
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#sandbox-quiz-btn').click();
  await page.waitForURL('**/kuis');
  const navigatedToKuis = page.url().endsWith('/kuis');

  // 9. Kembali ke /sandbox lalu uji tombol kembali ke /simulasi
  await page.getByRole('button', { name: 'Ruang Bebas' }).click();
  await page.waitForURL('**/sandbox');
  await page.getByRole('button', { name: 'Simulasi Bertahap' }).click();
  await page.waitForURL('**/simulasi');
  const backToSimOk = page.url().endsWith('/simulasi');

  const ok1011 = summary1011.includes('1011') && summary1011.includes('11 jambu') && formula1011Text.includes('11');
  const ok1111 = summary1111.includes('1111') && summary1111.includes('15 jambu') && formula1111Text.includes('15');
  const okTwoWaySync = cardBoksAfterBitClick === 'false' && summary0111.includes('0111') && summary0111.includes('7 jambu');
  const okReset = summaryAfterReset.includes('0000') && summaryAfterReset.includes('0 jambu') && boksResetPressed === 'false';
  const headerOk =
    headerText.includes('Simulasi Bertahap') &&
    headerText.includes('Ruang Bebas') &&
    headerText.includes('Tahap 3/4') &&
    headerText.includes('75%');

  console.log('\n=== VERIFIKASI LAYAR 4 (/sandbox) ===');
  console.log({
    normalDefaultOnSim,
    headerOk,
    hasTargetBadge,
    initialSummary,
    ok1011,
    ok1111,
    okTwoWaySync,
    okReset,
    navigatedToKuis,
    backToSimOk,
    desktopOverflowX,
    mobileOverflowX,
    errorsCount: errors.length,
  });

  if (
    normalDefaultOnSim !== 'true' ||
    !headerOk ||
    hasTargetBadge ||
    !ok1011 ||
    !ok1111 ||
    !okTwoWaySync ||
    !okReset ||
    !navigatedToKuis ||
    !backToSimOk ||
    desktopOverflowX ||
    mobileOverflowX ||
    errors.length > 0
  ) {
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
