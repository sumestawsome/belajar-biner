import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const previewServer = await preview({
  preview: { port: 4178, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4178/';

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

  // 1. Alur navigasi: /sandbox -> /kuis
  await page.goto(`${baseUrl}sandbox`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#sandbox-quiz-btn').click();
  await page.waitForURL('**/kuis');
  await page.getByText('Tahap 4/4 - Tantangan Kuis').waitFor();

  const headerText = await page.locator('header').innerText();

  // Soal 1 (13 -> 1101)
  const q1Prompt = await page.getByTestId('quiz-question-prompt').innerText();
  await page.getByRole('button', { name: /Boks nilai 8/i }).click();
  await page.getByRole('button', { name: /Kantong nilai 4/i }).click();
  await page.getByRole('button', { name: /Biji nilai 1/i }).click();
  await page.locator('#quiz-check-btn').click();
  const q1Banner = await page.locator('[role="status"]').innerText();
  const scoreAfterQ1 = await page.getByTestId('quiz-live-correct').innerText();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Soal 2 (0110 -> 6), uji jawaban SALAH (pilih 8) dulu
  await page.getByText('Berapa total jambu dari susunan kartu biner 0110?').waitFor();
  const q2CheckDisabledBeforePick = await page.locator('#quiz-check-btn').isDisabled();
  await page.getByTestId('quiz-option-8').click();
  await page.locator('#quiz-check-btn').click();
  const q2BannerWrong = await page.locator('[role="status"]').innerText();
  const q2OptionLockedAfterCheck = await page.getByTestId('quiz-option-6').isDisabled();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, 'layar5-q2-wrong-desktop.png'), fullPage: false });
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Soal 3 (1010 -> 10)
  await page.getByText('Berapa total jambu dari susunan kartu biner 1010?').waitFor();
  await page.getByTestId('quiz-option-10').click();
  await page.locator('#quiz-check-btn').click();
  const q3Banner = await page.locator('[role="status"]').innerText();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Soal 4 (9 -> 1001)
  await page.getByText('Nyalakan kartu wadah untuk mengemas 9 buah jambu!').waitFor();
  await page.getByRole('button', { name: /Boks nilai 8/i }).click();
  await page.getByRole('button', { name: /Biji nilai 1/i }).click();
  await page.locator('#quiz-check-btn').click();
  const q4Banner = await page.locator('[role="status"]').innerText();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Soal 5 (1111 -> 15)
  await page.getByText('Berapa total jambu dari susunan kartu biner 1111?').waitFor();
  await page.getByTestId('quiz-option-15').click();
  await page.locator('#quiz-check-btn').click();
  const q5Banner = await page.locator('[role="status"]').innerText();
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, 'layar5-q5-correct-desktop.png'), fullPage: false });
  await page.getByRole('button', { name: 'Lihat Skor Akhir' }).click();

  // Papan Skor Akhir (4/5 - LULUS MISI!)
  await page.getByTestId('quiz-scoreboard').waitFor();
  await page.waitForTimeout(250);
  const scoreboardTitlePass = await page.getByTestId('scoreboard-title').innerText();
  const scoreboardTextPass = await page.getByTestId('quiz-scoreboard').innerText();
  const starAriaPass = await page.locator('[aria-label*="bintang"]').getAttribute('aria-label');
  await page.screenshot({ path: path.join(outDir, 'layar5-scoreboard-desktop.png'), fullPage: false });
  const desktopOverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  // Uji tombol Main Lagi -> kembali ke Soal 1/5 dengan skor 0/5
  await page.locator('#quiz-replay-btn').click();
  await page.getByText('Soal 1/5').waitFor();
  const scoreAfterReplay = await page.getByTestId('quiz-live-correct').innerText();

  // Uji Mobile 390x844 + alur skor < 4 ("AYO COBA LAGI!") + tombol Selesai -> /
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('#quiz-check-btn').click(); // Q1 kosong -> salah
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  await page.getByText('Berapa total jambu dari susunan kartu biner 0110?').waitFor();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, 'layar5-mobile-q2-390x844.png'), fullPage: true });
  const mobileQ2OverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  await page.getByTestId('quiz-option-4').click(); // Q2 salah
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  await page.getByTestId('quiz-option-6').click(); // Q3 salah
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  await page.getByRole('button', { name: /Boks nilai 8/i }).click();
  await page.getByRole('button', { name: /Biji nilai 1/i }).click();
  await page.locator('#quiz-check-btn').click(); // Q4 benar
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  await page.getByTestId('quiz-option-15').click(); // Q5 benar
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: 'Lihat Skor Akhir' }).click();

  await page.getByTestId('quiz-scoreboard').waitFor();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(250);
  const scoreboardTitleRetry = await page.getByTestId('scoreboard-title').innerText();
  const starAriaRetry = await page.locator('[aria-label*="bintang"]').getAttribute('aria-label');
  await page.screenshot({ path: path.join(outDir, 'layar5-mobile-scoreboard-390x844.png'), fullPage: true });
  const mobileScoreOverflowX = await page.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth);

  // Uji tombol Selesai -> kembali ke /
  await page.locator('#quiz-finish-btn').click();
  await page.waitForURL(`${baseUrl}`);
  const finishedToHomeOk = page.url() === baseUrl;

  const headerOk =
    headerText.includes('Ruang Bebas') &&
    headerText.includes('Tantangan Kuis') &&
    headerText.includes('Tahap 4/4') &&
    headerText.includes('100%');

  const ok =
    headerOk &&
    q1Prompt.includes('13 buah jambu') &&
    q1Banner.includes('Tepat!') &&
    scoreAfterQ1.includes('1/5') &&
    q2CheckDisabledBeforePick &&
    q2BannerWrong.includes('Belum tepat') &&
    q2OptionLockedAfterCheck &&
    q3Banner.includes('Tepat!') &&
    q4Banner.includes('Tepat!') &&
    q5Banner.includes('Tepat!') &&
    scoreboardTitlePass === 'Skor: 4/5 - LULUS MISI!' &&
    scoreboardTextPass.includes('Soal 1') &&
    scoreboardTextPass.includes('Soal 5') &&
    starAriaPass === 'Skor 4 dari 5 bintang' &&
    scoreAfterReplay.includes('0/5') &&
    scoreboardTitleRetry === 'Skor: 2/5 - AYO COBA LAGI!' &&
    starAriaRetry === 'Skor 2 dari 5 bintang' &&
    finishedToHomeOk &&
    !desktopOverflowX &&
    !mobileQ2OverflowX &&
    !mobileScoreOverflowX &&
    errors.length === 0;

  console.log('\n=== VERIFIKASI LAYAR 5 (/kuis) ===');
  console.log({
    headerOk,
    scoreAfterQ1,
    q2CheckDisabledBeforePick,
    q2OptionLockedAfterCheck,
    scoreboardTitlePass,
    starAriaPass,
    scoreAfterReplay,
    scoreboardTitleRetry,
    starAriaRetry,
    finishedToHomeOk,
    desktopOverflowX,
    mobileQ2OverflowX,
    mobileScoreOverflowX,
    errorsCount: errors.length,
  });

  if (!ok) {
    console.error('Debug failure:', { q1Banner, q2BannerWrong, scoreboardTitlePass, scoreboardTitleRetry });
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
