import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('hasil-tes');
fs.mkdirSync(outDir, { recursive: true });

const previewServer = await preview({
  preview: { port: 4180, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4180/';

const browser = await chromium.launch({
  args: ['--autoplay-policy=no-user-gesture-required'],
});
const errors = [];
const failedAudioRequests = [];

function rectsOverlap(a, b) {
  if (!a || !b) return false;
  return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
}

try {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('response', (res) => {
    if (res.url().includes('/sounds/') && res.status() >= 400) {
      failedAudioRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  // 1. Buka Beranda (/), tunggu animasi pembuka selesai & seluruh 11 audio dimuat
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
  await page.waitForFunction(
    () => window.__soundManager?.getStatus().loadedCount === 11,
    { timeout: 10000 }
  );
  await page.waitForTimeout(250);

  // Klik tombol Mute -> Unmute untuk menguji kontrol speaker & localStorage
  const muteBtn = page.locator('#audio-mute-btn');
  await muteBtn.waitFor();
  await muteBtn.click();
  const mutedState = await muteBtn.getAttribute('data-muted');
  const mutedStorage = await page.evaluate(() => localStorage.getItem('belajarbiner:muted'));

  await muteBtn.click();
  const unmutedState = await muteBtn.getAttribute('data-muted');
  const unmutedStorage = await page.evaluate(() => localStorage.getItem('belajarbiner:muted'));
  await page.waitForTimeout(200);

  const landingAudio = await page.evaluate(() => window.__soundManager.getStatus());
  const landingMuteOverlap = await page.evaluate(() => {
    const mute = document.getElementById('audio-mute-btn').getBoundingClientRect();
    const start = document.getElementById('start-btn').getBoundingClientRect();
    const title = document.querySelector('.hero-title').getBoundingClientRect();
    return !(mute.right <= start.left || mute.left >= start.right || mute.bottom <= start.top || mute.top >= start.bottom) ||
      !(mute.right <= title.left || mute.left >= title.right || mute.bottom <= title.top || mute.top >= title.bottom);
  });
  await page.screenshot({ path: path.join(outDir, 'audio-landing-desktop.png'), fullPage: false });

  // 2. Klik "Mulai Sekarang" -> masuk /aturan (BGM game nyala, ambient berhenti, click-start & swish-kemas jalan)
  await page.locator('#start-btn').click();
  await page.waitForURL('**/aturan');
  await page.waitForTimeout(1900); // Biarkan animasi Persamaan 1 mencapai tahap packing (swish-kemas)
  const rulesAudio = await page.evaluate(() => window.__soundManager.getStatus());

  // Maju ke Sub-Langkah 3/3 -> klik saklar (switch-toggle)
  await page.locator('#next-step-btn').click();
  await page.locator('#next-step-btn').click();
  await page.locator('#toggle-demo-btn').click();

  // Pindah ke Layar 3 (/simulasi) -> pilih angka 4 -> maju langkah manual (swish-kemas)
  await page.locator('#next-step-btn').click();
  await page.waitForURL('**/simulasi');
  await page.getByRole('button', { name: 'Pilih angka 4' }).click();
  await page.locator('#manual-next-btn').click();
  await page.waitForTimeout(150);
  const simAudio = await page.evaluate(() => window.__soundManager.getStatus());

  // Pindah ke Layar 4 (/sandbox) -> toggle kartu -> lanjut ke /kuis
  await page.locator('#sim-finish-btn').click();
  await page.waitForURL('**/sandbox');
  await page.getByRole('button', { name: /Boks nilai 8/i }).click();

  // Pindah ke Layar 5 (/kuis) -> uji answer-correct, answer-wrong, mission-win
  await page.locator('#sandbox-quiz-btn').click();
  await page.waitForURL('**/kuis');

  // Q1 benar (1101)
  await page.getByRole('button', { name: /Boks nilai 8/i }).click();
  await page.getByRole('button', { name: /Kantong nilai 4/i }).click();
  await page.getByRole('button', { name: /Biji nilai 1/i }).click();
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Q2 salah (8)
  await page.getByTestId('quiz-option-8').click();
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Q3 benar (10)
  await page.getByTestId('quiz-option-10').click();
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Q4 benar (1001)
  await page.getByRole('button', { name: /Boks nilai 8/i }).click();
  await page.getByRole('button', { name: /Biji nilai 1/i }).click();
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();

  // Q5 benar (15) -> Lihat Skor Akhir (4/5 -> mission-win)
  await page.getByTestId('quiz-option-15').click();
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: 'Lihat Skor Akhir' }).click();
  await page.getByTestId('quiz-scoreboard').waitFor();
  await page.waitForTimeout(150);
  const winPlayed = await page.evaluate(() =>
    window.__soundManager.getStatus().lastPlayed.map((p) => p.name)
  );

  // Main Lagi -> jawab salah agar skor < 4 -> mission-retry
  await page.locator('#quiz-replay-btn').click();
  await page.locator('#quiz-check-btn').click(); // Q1 salah
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();
  await page.getByTestId('quiz-option-4').click(); // Q2 salah
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();
  await page.getByTestId('quiz-option-6').click(); // Q3 salah
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();
  await page.locator('#quiz-check-btn').click(); // Q4 salah
  await page.getByRole('button', { name: /Soal Berikutnya/i }).click();
  await page.getByTestId('quiz-option-11').click(); // Q5 salah
  await page.locator('#quiz-check-btn').click();
  await page.getByRole('button', { name: 'Lihat Skor Akhir' }).click();
  await page.getByTestId('quiz-scoreboard').waitFor();
  await page.waitForTimeout(150);
  const retryAudio = await page.evaluate(() => window.__soundManager.getStatus());

  // 3. Uji tata letak mobile (390x844) tanpa overlap tombol audio pada / dan /kuis
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(150);
  const mobileQuizOverlap = await page.evaluate(() => {
    const mute = document.getElementById('audio-mute-btn').getBoundingClientRect();
    const finish = document.getElementById('quiz-finish-btn').getBoundingClientRect();
    const replay = document.getElementById('quiz-replay-btn').getBoundingClientRect();
    const hitFinish = !(mute.right <= finish.left || mute.left >= finish.right || mute.bottom <= finish.top || mute.top >= finish.bottom);
    const hitReplay = !(mute.right <= replay.left || mute.left >= replay.right || mute.bottom <= replay.top || mute.top >= replay.bottom);
    return hitFinish || hitReplay || document.scrollingElement.scrollWidth > window.innerWidth;
  });
  await page.screenshot({ path: path.join(outDir, 'audio-kuis-mobile.png'), fullPage: false });

  // Selesai -> kembali ke / -> BGM game berhenti, ambient beranda aktif lagi
  await page.locator('#quiz-finish-btn').click();
  await page.waitForURL(baseUrl);
  await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
  await page.waitForTimeout(250);
  const backHomeAudio = await page.evaluate(() => window.__soundManager.getStatus());
  const mobileLandingOverlap = await page.evaluate(() => {
    const mute = document.getElementById('audio-mute-btn').getBoundingClientRect();
    const start = document.getElementById('start-btn').getBoundingClientRect();
    const title = document.querySelector('.hero-title').getBoundingClientRect();
    return !(mute.right <= start.left || mute.left >= start.right || mute.bottom <= start.top || mute.top >= start.bottom) ||
      !(mute.right <= title.left || mute.left >= title.right || mute.bottom <= title.top || mute.top >= title.bottom) ||
      document.scrollingElement.scrollWidth > window.innerWidth;
  });
  await page.screenshot({ path: path.join(outDir, 'audio-landing-mobile.png'), fullPage: false });

  const allAnalysis = retryAudio.analysis;
  const trimmedCheck =
    allAnalysis['swish-kemas']?.trimStart > 0.3 &&
    allAnalysis['click-start']?.trimEnd < allAnalysis['click-start']?.duration - 0.5 &&
    allAnalysis['bubble-jarang-50persen']?.trimEnd < allAnalysis['bubble-jarang-50persen']?.duration - 1.0 &&
    allAnalysis['music-game-loop']?.trimEnd < allAnalysis['music-game-loop']?.duration;

  const playedSet = new Set([
    ...rulesAudio.lastPlayed.map((p) => p.name),
    ...simAudio.lastPlayed.map((p) => p.name),
    ...winPlayed,
    ...retryAudio.lastPlayed.map((p) => p.name),
  ]);
  const requiredSfxTriggered = [
    'click-start',
    'swish-kemas',
    'switch-toggle',
    'answer-correct',
    'answer-wrong',
    'mission-win',
    'mission-retry',
  ].every((k) => playedSet.has(k));

  const summary = {
    loaded11: landingAudio.loadedCount === 11 && landingAudio.totalCount === 11,
    failedAudioRequests: failedAudioRequests.length,
    trimmedCheck,
    muteFlowOk: mutedState === 'true' && mutedStorage === 'true' && unmutedState === 'false' && unmutedStorage === 'false',
    landingAmbientOk: landingAudio.mode === 'landing' && landingAudio.ambientLoopActive && !landingAudio.gameBgmActive,
    gameBgmOk: rulesAudio.mode === 'game' && rulesAudio.gameBgmActive && !rulesAudio.ambientLoopActive && simAudio.gameBgmActive,
    backHomeStopBgmOk: backHomeAudio.mode === 'landing' && !backHomeAudio.gameBgmActive && backHomeAudio.ambientLoopActive,
    requiredSfxTriggered,
    landingMuteOverlap,
    mobileQuizOverlap,
    mobileLandingOverlap,
    errorsCount: errors.length,
  };

  console.log('\n=== VERIFIKASI AUDIO WEB AUDIO API ===');
  console.log(summary);
  console.log('Calibration trim metrics:', allAnalysis);

  const allPass =
    summary.loaded11 &&
    summary.failedAudioRequests === 0 &&
    summary.trimmedCheck &&
    summary.muteFlowOk &&
    summary.landingAmbientOk &&
    summary.gameBgmOk &&
    summary.backHomeStopBgmOk &&
    summary.requiredSfxTriggered &&
    !summary.landingMuteOverlap &&
    !summary.mobileQuizOverlap &&
    !summary.mobileLandingOverlap &&
    summary.errorsCount === 0;

  if (!allPass) {
    console.error('Failed requests:', failedAudioRequests);
    console.error('Errors:', errors);
    process.exitCode = 1;
  }

  await ctx.close();
} finally {
  await browser.close();
  previewServer.httpServer.close();
}
