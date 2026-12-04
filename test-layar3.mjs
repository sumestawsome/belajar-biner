import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const previewServer = await preview({
  preview: { port: 4175, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4175/';

const browser = await chromium.launch();
const errors = [];

const EXPECTED_BINARY = {
  1: '0001',
  2: '0010',
  3: '0011',
  4: '0100',
  5: '0101',
  6: '0110',
  7: '0111',
  8: '1000',
};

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

  // 1. Alur navigasi: Beranda (/) -> Layar 2 (/aturan) -> Layar 3 (/simulasi)
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.locator('#start-btn').click();
  await page.waitForURL('**/aturan');
  await page.locator('#next-step-btn').click(); // Step 2
  await page.locator('#next-step-btn').click(); // Step 3
  await page.locator('#next-step-btn').click(); // -> /simulasi
  await page.waitForURL('**/simulasi');
  await page.getByText('Tahap 2/4 - Simulasi Kemas Bertahap').waitFor();
  await page.evaluate(() => document.fonts.ready);

  // Cek header, kecepatan default Normal, & state awal bawaan (angka 5, 0000 saat langkah 1)
  const initialHeader = await page.locator('header').innerText();
  const initialSummary = await page.getByTestId('binary-summary').innerText();
  const initialCaption = await page.getByTestId('step-caption').innerText();
  const normalDefaultPressed = await page.getByRole('button', { name: 'Normal' }).getAttribute('aria-pressed');

  // Tunggu auto-play Normal selesai untuk angka 5 (4 jeda * 1400ms = 5.6s + buffer)
  await page.waitForTimeout(6100);
  const summaryFive = await page.getByTestId('binary-summary').innerText();
  const captionFiveDone = await page.getByTestId('step-caption').innerText();
  await page.screenshot({ path: path.join(outDir, 'layar3-5-done-desktop.png'), fullPage: false });

  // 2. Uji tombol "Ulangi Animasi" & "Langkah Berikutnya" manual
  await page.locator('#replay-sim-btn').click();
  await page.waitForTimeout(100);
  const afterReplayCaption = await page.getByTestId('step-caption').innerText();
  const afterReplaySummary = await page.getByTestId('binary-summary').innerText();

  // Klik "Langkah Berikutnya" -> berhenti auto-play & maju ke Langkah 2 (3 biji sisa, 1 plastik)
  await page.locator('#manual-next-btn').click();
  await page.waitForTimeout(350);
  const manualStepCaption = await page.getByTestId('step-caption').innerText();
  const manualHarvestText = await page.locator('main').innerText();
  await page.screenshot({ path: path.join(outDir, 'layar3-5-mid-desktop.png'), fullPage: false });

  // Pastikan auto-play berhenti setelah klik Langkah Berikutnya (tunggu 1.6s, langkah tidak berubah)
  await page.waitForTimeout(1600);
  const manualHeldCaption = await page.getByTestId('step-caption').innerText();

  // 3. Uji kecepatan Pelan (2.5s): setelah 1.6s masih di Langkah 1 sebelum maju otomatis di ~2.5s
  await page.getByRole('button', { name: 'Pelan' }).click();
  await page.locator('#replay-sim-btn').click();
  await page.waitForTimeout(1600);
  const slowHeldAt1600 = (await page.getByTestId('step-caption').innerText()).includes('Siapkan 5 biji');
  await page.waitForTimeout(1150);
  const slowAdvancedAt2750 = (await page.getByTestId('step-caption').innerText()).includes('Kemas 2 biji');

  // Uji semua angka 1..8 lewat klik manual sampai selesai
  const numberResults = {};
  for (let num = 1; num <= 8; num += 1) {
    await page.getByRole('button', { name: `Pilih angka ${num}` }).click();
    await page.waitForTimeout(80);
    while (!(await page.locator('#manual-next-btn').isDisabled())) {
      await page.locator('#manual-next-btn').click();
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(250);
    const summaryText = await page.getByTestId('binary-summary').innerText();
    numberResults[num] = summaryText.includes(EXPECTED_BINARY[num]);
    if (num === 8) {
      await page.screenshot({ path: path.join(outDir, 'layar3-8-done-desktop.png'), fullPage: false });
    }
  }

  const desktopOverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  // 4. Uji Mobile 390x844
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Pilih angka 5' }).click();
  while (!(await page.locator('#manual-next-btn').isDisabled())) {
    await page.locator('#manual-next-btn').click();
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(outDir, 'layar3-mobile-390x844.png'), fullPage: true });
  const mobileOverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  // 5. Uji tombol "Selanjutnya ->" langsung berpindah ke /sandbox
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#sim-finish-btn').click();
  await page.waitForURL('**/sandbox');
  const navigatedToSandbox = page.url().endsWith('/sandbox');

  console.log('\n=== VERIFIKASI LAYAR 3 (/simulasi) ===');
  console.log({
    headerOk: initialHeader.includes('Aturan Wadah') && initialHeader.includes('Simulasi Bertahap') && initialHeader.includes('Tahap 2/4'),
    normalDefaultPressed,
    slowTimingOk: slowHeldAt1600 && slowAdvancedAt2750,
    initial5: { initialCaption, initialSummary },
    autoPlay5Done: { captionFiveDone, summaryFive },
    replayResetOk: afterReplayCaption.includes('Siapkan 5 biji') && afterReplaySummary.includes('0000'),
    manualStepOk: manualStepCaption.includes('Kemas 2 biji menjadi 1 plastik') && manualHarvestText.includes('Sisa: 3 biji') && manualStepCaption === manualHeldCaption,
    allNumbers1to8: numberResults,
    navigatedToSandbox,
    desktopOverflowX,
    mobileOverflowX,
    errorsCount: errors.length,
  });

  const allNumbersOk = Object.values(numberResults).every(Boolean);
  const ok =
    initialHeader.includes('Tahap 2/4') &&
    normalDefaultPressed === 'true' &&
    slowHeldAt1600 &&
    slowAdvancedAt2750 &&
    summaryFive.includes('0 Boks, 1 Kantong, 0 Plastik, 1 Biji') &&
    summaryFive.includes('0101') &&
    afterReplayCaption.includes('Siapkan 5 biji') &&
    manualStepCaption.includes('Kemas 2 biji') &&
    manualStepCaption === manualHeldCaption &&
    allNumbersOk &&
    navigatedToSandbox &&
    !desktopOverflowX &&
    !mobileOverflowX &&
    errors.length === 0;

  if (!ok) {
    console.error('Debug failure:', { initialHeader, slowHeldAt1600, slowAdvancedAt2750, navigatedToSandbox });
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
