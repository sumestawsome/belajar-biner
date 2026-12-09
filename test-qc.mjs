import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const outDir = path.resolve('docs', 'quality-control');
fs.mkdirSync(outDir, { recursive: true });

// Peta kunci jawaban untuk menguji bank 10 soal acak secara otomatis
const BANK_ANSWERS = {
  'Nyalakan kartu wadah untuk mengemas 13 biji jambu!': { type: 'cards', bits: [1, 1, 0, 1], wrongBits: [0, 0, 0, 0] },
  'Nyalakan kartu wadah untuk mengemas 9 biji jambu!': { type: 'cards', bits: [1, 0, 0, 1], wrongBits: [0, 1, 0, 0] },
  'Nyalakan kartu wadah untuk mengemas 11 biji jambu!': { type: 'cards', bits: [1, 0, 1, 1], wrongBits: [0, 0, 0, 1] },
  'Nyalakan kartu wadah untuk mengemas 14 biji jambu!': { type: 'cards', bits: [1, 1, 1, 0], wrongBits: [1, 0, 0, 0] },
  'Berapa total jambu dari susunan kartu biner 0110?': { type: 'choice', right: '6', wrong: '8' },
  'Berapa total jambu dari susunan kartu biner 1010?': { type: 'choice', right: '10', wrong: '6' },
  'Berapa total jambu dari susunan kartu biner 1111?': { type: 'choice', right: '15', wrong: '11' },
  'Berapa total jambu dari susunan kartu biner 0101?': { type: 'choice', right: '5', wrong: '3' },
  'Kode biner 1000 berarti saklar wadah mana saja yang menyala (ON = 1)?': {
    type: 'choice',
    right: 'Boks (8)',
    wrong: 'Biji (1)',
  },
  'Jika hanya saklar Plastik (2) dan Biji (1) yang ON (0011), berapa total jambu?': {
    type: 'choice',
    right: '3',
    wrong: '2',
  },
};

const CARD_NAMES = [/Boks nilai 8/i, /Kantong nilai 4/i, /Plastik nilai 2/i, /Biji nilai 1/i];

async function answerCurrentQuestion(page, wantCorrect) {
  await page.locator('#quiz-check-btn').waitFor();
  const prompt = (await page.getByTestId('quiz-question-prompt').innerText()).trim();
  const cfg = BANK_ANSWERS[prompt];
  if (!cfg) {
    throw new Error(`Soal tidak dikenal di BANK_ANSWERS: "${prompt}"`);
  }

  if (cfg.type === 'cards') {
    const bitsToSet = wantCorrect ? cfg.bits : cfg.wrongBits;
    for (let i = 0; i < 4; i += 1) {
      if (bitsToSet[i] === 1) {
        await page.getByRole('button', { name: CARD_NAMES[i] }).click();
      }
    }
  } else {
    const pick = wantCorrect ? cfg.right : cfg.wrong;
    await page.getByTestId(`quiz-option-${pick}`).click();
  }

  await page.locator('#quiz-check-btn').click();
  const statusText = await page.locator('[role="status"]').innerText();
  return { prompt, statusText };
}

async function runQuizSession(page, targetCorrectCount) {
  const prompts = [];
  for (let q = 0; q < 5; q += 1) {
    const wantCorrect = q < targetCorrectCount;
    const { prompt, statusText } = await answerCurrentQuestion(page, wantCorrect);
    prompts.push({ q: q + 1, prompt, wantCorrect, feedbackOk: wantCorrect ? statusText.includes('Tepat!') : statusText.includes('Belum tepat') });
    if (q < 4) {
      await page.getByRole('button', { name: /Soal Berikutnya/i }).click();
    } else {
      await page.getByRole('button', { name: 'Lihat Skor Akhir' }).click();
    }
  }
  await page.getByTestId('quiz-scoreboard').waitFor();
  const title = await page.getByTestId('scoreboard-title').innerText();
  const stars = await page.locator('[aria-label*="bintang"]').getAttribute('aria-label');
  return { prompts, title, stars };
}

function relativeLuminance([r, g, b]) {
  const conv = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * conv(r) + 0.7152 * conv(g) + 0.0722 * conv(b);
}

function parseRgb(str) {
  const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

function contrastRatio(fgStr, bgStr) {
  const l1 = relativeLuminance(parseRgb(fgStr));
  const l2 = relativeLuminance(parseRgb(bgStr));
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

const previewServer = await preview({
  preview: { port: 4181, strictPort: true },
});
const baseUrl = previewServer.resolvedUrls?.local?.[0] || 'http://localhost:4181/';

// Browser TANPA flag --autoplay-policy agar menguji kebijakan autoplay browser nyata!
const browser = await chromium.launch();

const report = {
  audioAutoplayDefaultPolicy: {},
  functional: {},
  responsive: [],
  accessibility: {},
  offlinePwa: {},
  productionComparison: {},
  localErrors: { consoleErrors: [], pageErrors: [], failedRequests: [], unhandledRejections: 0 },
};

try {
  // =========================================================================
  // 1. TAHAP 1: Pengujian Kebijakan Autoplay Nyata di Sesi Browser Baru
  // =========================================================================
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__unhandledRejections = 0;
      window.addEventListener('unhandledrejection', () => {
        window.__unhandledRejections += 1;
      });
    });
    page.on('pageerror', (e) => report.localErrors.pageErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') report.localErrors.consoleErrors.push(m.text());
    });
    page.on('response', (r) => {
      if (r.status() >= 400 && r.url().startsWith(baseUrl)) {
        report.localErrors.failedRequests.push(`${r.status()} ${r.url()}`);
      }
    });

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
    await page.waitForFunction(() => window.__soundManager?.getStatus().loadedCount === 11, { timeout: 10000 });
    await page.waitForTimeout(300);

    const beforeClickBtn = await page.evaluate(() => {
      const btn = document.getElementById('audio-mute-btn');
      return {
        muted: btn?.getAttribute('data-muted'),
        audioActive: btn?.getAttribute('data-audio-active'),
        ctxState: btn?.getAttribute('data-context-state'),
        ariaLabel: btn?.getAttribute('aria-label'),
        smStatus: window.__soundManager.getStatus(),
      };
    });

    // Klik tombol "Mulai Sekarang" sebagai interaksi pengguna pertama di sesi baru
    await page.locator('#start-btn').click();
    await page.waitForURL('**/aturan');
    await page.waitForTimeout(450);

    const afterStartClick = await page.evaluate(() => {
      const btn = document.getElementById('audio-mute-btn');
      const st = window.__soundManager.getStatus();
      return {
        muted: btn?.getAttribute('data-muted'),
        audioActive: btn?.getAttribute('data-audio-active'),
        ctxState: btn?.getAttribute('data-context-state'),
        mode: st.mode,
        gameBgmActive: st.gameBgmActive,
        ambientLoopActive: st.ambientLoopActive,
        lastPlayedNames: st.lastPlayed.map((p) => p.name),
      };
    });

    // Uji kepatuhan preferensi mute di localStorage setelah reload
    await page.locator('#audio-mute-btn').click(); // Set muted=true
    await page.waitForTimeout(120);
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
    await page.locator('#start-btn').click();
    await page.waitForURL('**/aturan');
    await page.waitForTimeout(300);
    const respectedMutePref = await page.evaluate(() => {
      const st = window.__soundManager.getStatus();
      return {
        muted: st.muted,
        gameBgmActive: st.gameBgmActive,
        ambientLoopActive: st.ambientLoopActive,
        audioPlaying: st.audioPlaying,
      };
    });

    report.localErrors.unhandledRejections += await page.evaluate(() => window.__unhandledRejections);
    report.audioAutoplayDefaultPolicy = {
      beforeFirstGesture: {
        indicatorHonestNotPlaying: beforeClickBtn.audioActive === 'false',
        ctxState: beforeClickBtn.ctxState,
        muted: beforeClickBtn.muted,
        loaded11: beforeClickBtn.smStatus.loadedCount === 11,
      },
      afterFirstStartClick: {
        ctxRunning: afterStartClick.ctxState === 'running',
        gameBgmActive: afterStartClick.gameBgmActive,
        ambientStopped: !afterStartClick.ambientLoopActive,
        indicatorActive: afterStartClick.audioActive === 'true',
        clickStartTriggered: afterStartClick.lastPlayedNames.includes('click-start'),
      },
      respectedSavedMutePreference:
        respectedMutePref.muted === true &&
        !respectedMutePref.gameBgmActive &&
        !respectedMutePref.ambientLoopActive &&
        !respectedMutePref.audioPlaying,
    };
    await ctx.close();
  }

  // =========================================================================
  // 2. TAHAP 2: Functional Testing Lengkap (Lokal)
  // =========================================================================
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => report.localErrors.pageErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') report.localErrors.consoleErrors.push(m.text());
    });

    // Landing + Kredit modal
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
    await page.locator('#credits-btn').click();
    await page.locator('[role="dialog"]').waitFor();
    const creditsText = await page.locator('[role="dialog"]').innerText();
    await page.screenshot({ path: path.join(outDir, '01-landing-credits-desktop.png') });
    await page.locator('#credits-close-btn').click();
    await page.locator('[role="dialog"]').waitFor({ state: 'detached' });

    await page.locator('#start-btn').click();
    await page.waitForURL('**/aturan');

    // Layar 2: Sub-langkah 1 -> 2 -> 3 -> /simulasi
    await page.locator('#next-step-btn').click();
    await page.locator('#step2-heading').waitFor();
    await page.screenshot({ path: path.join(outDir, '02-rules-step2-desktop.png') });
    await page.locator('#next-step-btn').click();
    await page.locator('#toggle-demo-btn').click();
    await page.locator('#next-step-btn').click();
    await page.waitForURL('**/simulasi');

    // Layar 3: Uji angka 1..8, Jeda/Lanjut, Ulangi Animasi, label Zona 2 penuh
    const simResults = {};
    const expectedBins = {
      1: '0001', 2: '0010', 3: '0011', 4: '0100',
      5: '0101', 6: '0110', 7: '0111', 8: '1000',
    };
    for (let n = 1; n <= 8; n += 1) {
      await page.getByRole('button', { name: `Pilih angka ${n}` }).click();
      while (!(await page.locator('#manual-next-btn').isDisabled())) {
        await page.locator('#manual-next-btn').click();
        await page.waitForTimeout(20);
      }
      const sumText = await page.getByTestId('binary-summary').innerText();
      simResults[n] = sumText.includes(expectedBins[n]);
    }
    await page.getByRole('button', { name: 'Pilih angka 5' }).click();
    await page.locator('#toggle-autoplay-btn').click(); // Jeda
    const pausedLabel = await page.locator('#toggle-autoplay-btn').innerText();
    await page.waitForTimeout(1600);
    const captionWhilePaused = await page.getByTestId('step-caption').innerText();
    await page.locator('#toggle-autoplay-btn').click(); // Lanjut
    const zone2BadgeText = await page.locator('main').innerText();
    await page.locator('#manual-next-btn').click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(outDir, '03-simulation-desktop.png') });
    await page.locator('#replay-sim-btn').click();
    const afterReplayCaption = await page.getByTestId('step-caption').innerText();

    await page.locator('#sim-finish-btn').click();
    await page.waitForURL('**/sandbox');

    // Layar 4: Uji SELURUH 16 kombinasi biner 0000..1111 (0..15)
    const sandbox16 = [];
    const cards = [
      page.getByRole('button', { name: CARD_NAMES[0] }),
      page.getByRole('button', { name: CARD_NAMES[1] }),
      page.getByRole('button', { name: CARD_NAMES[2] }),
      page.getByRole('button', { name: CARD_NAMES[3] }),
    ];
    for (let dec = 0; dec < 16; dec += 1) {
      await page.locator('#sandbox-reset-btn').click();
      const targetBits = [8, 4, 2, 1].map((pv) => (dec & pv ? 1 : 0));
      for (let i = 0; i < 4; i += 1) {
        if (targetBits[i]) await cards[i].click();
      }
      const summary = await page.getByTestId('sandbox-live-summary').innerText();
      const binCode = targetBits.join('');
      const ok = summary.includes(binCode) && summary.includes(`${dec} jambu`);
      sandbox16.push({ dec, binCode, ok });
      if (dec === 11) {
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(outDir, '04-sandbox-1011-desktop.png') });
      }
    }
    await page.locator('#sandbox-reset-btn').click();

    // Layar 5: Uji Kuis 5/5 (Lulus), 4/5 (Lulus parsial), 2/5 (Gagal/Retry), & bank soal acak
    await page.locator('#sandbox-quiz-btn').click();
    await page.waitForURL('**/kuis');

    const runPassAll = await runQuizSession(page, 5);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(outDir, '05-quiz-score-5of5.png') });

    await page.locator('#quiz-replay-btn').click();
    const runPassPartial = await runQuizSession(page, 4);

    await page.locator('#quiz-replay-btn').click();
    const runFailRetry = await runQuizSession(page, 2);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(outDir, '06-quiz-score-retry.png') });

    // Pastikan bank soal acak menghasilkan susunan/soal yang berbeda minimal antar sesi
    const set1 = runPassAll.prompts.map((p) => p.prompt).join('|');
    const set2 = runPassPartial.prompts.map((p) => p.prompt).join('|');
    const set3 = runFailRetry.prompts.map((p) => p.prompt).join('|');
    const randomizationObserved = set1 !== set2 || set2 !== set3 || set1 !== set3;

    await page.locator('#quiz-finish-btn').click();
    await page.waitForURL(baseUrl);

    report.functional = {
      creditsModalOk: creditsText.includes('SIL Open Font License') && creditsText.includes('Informatika SMP Kelas VII'),
      simNumbers1to8Ok: Object.values(simResults).every(Boolean),
      simPauseResumeOk: pausedLabel.includes('Lanjut') && captionWhilePaused.includes('Langkah 1'),
      simZone2FullLabelOk: zone2BadgeText.includes('Boks') && zone2BadgeText.includes('Kantong') && zone2BadgeText.includes('Plastik') && !zone2BadgeText.includes('0B •'),
      simReplayOk: afterReplayCaption.includes('Langkah 1'),
      sandboxAll16Ok: sandbox16.every((s) => s.ok),
      quiz5of5Ok: runPassAll.title === 'Skor: 5/5 - LULUS MISI!' && runPassAll.stars === 'Skor 5 dari 5 bintang',
      quiz4of5Ok: runPassPartial.title === 'Skor: 4/5 - LULUS MISI!' && runPassPartial.prompts[4].feedbackOk,
      quiz2of5Ok: runFailRetry.title === 'Skor: 2/5 - AYO COBA LAGI!',
      randomizationObserved,
      finishBackHomeOk: page.url() === baseUrl,
    };

    // Uji kontras warna WCAG AA tombol utama, tombol hijau, ON badge, dan angka 0 papan rumus
    await page.goto(`${baseUrl}sandbox`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: CARD_NAMES[0] }).click();
    await page.goto(`${baseUrl}design-system`, { waitUntil: 'networkidle' });
    const contrastMetrics = await page.evaluate(() => {
      const btnPrimary = Array.from(document.querySelectorAll('#buttons button')).find((b) =>
        b.textContent.includes('Mulai Misi')
      );
      const btnSuccess = Array.from(document.querySelectorAll('#buttons button')).find((b) =>
        b.textContent.includes('Cek Jawaban')
      );
      const zeroTerm = Array.from(document.querySelectorAll('#binary-game span')).find(
        (s) => s.textContent.trim() === '0' && s.className.includes('text-[#64748B]')
      );
      const onSpan = Array.from(document.querySelectorAll('#binary-game span')).find(
        (s) => s.textContent.trim() === 'ON'
      );
      const onBar = onSpan?.parentElement;
      return {
        primary: { fg: getComputedStyle(btnPrimary).color, bg: getComputedStyle(btnPrimary).backgroundColor },
        success: { fg: getComputedStyle(btnSuccess).color, bg: getComputedStyle(btnSuccess).backgroundColor },
        zeroFormula: { fg: getComputedStyle(zeroTerm).color, bg: '#F8FAFC' },
        onBar: { fg: getComputedStyle(onBar).color, bg: getComputedStyle(onBar).backgroundColor },
      };
    });

    // Uji keyboard Tab & Enter + mode muted di /sandbox
    await page.goto(`${baseUrl}sandbox`, { waitUntil: 'networkidle' });
    await page.locator('#audio-mute-btn').click(); // Pastikan muted
    await page.getByRole('button', { name: CARD_NAMES[0] }).focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(100);
    const keyboardSum = await page.getByTestId('sandbox-live-summary').innerText();

    report.accessibility = {
      contrastPrimary: contrastRatio(contrastMetrics.primary.fg, contrastMetrics.primary.bg),
      contrastSuccess: contrastRatio(contrastMetrics.success.fg, contrastMetrics.success.bg),
      contrastZeroFormula: contrastRatio(contrastMetrics.zeroFormula.fg, 'rgb(248, 250, 252)'),
      contrastOnBar: contrastRatio(contrastMetrics.onBar.fg, contrastMetrics.onBar.bg),
      keyboardEnterWorkedWhileMuted: keyboardSum.includes('1000') && keyboardSum.includes('8 jambu'),
    };

    await ctx.close();
  }

  // =========================================================================
  // 3. TAHAP 3: Responsive Testing (6 Viewport) + Mobile Screenshots
  // =========================================================================
  const viewports = [
    { name: '1920x1080', width: 1920, height: 1080 },
    { name: '1366x768', width: 1366, height: 768 },
    { name: '1024x768', width: 1024, height: 768 },
    { name: '768x1024', width: 768, height: 1024 },
    { name: '390x844', width: 390, height: 844 },
    { name: '360x800', width: 360, height: 800 },
  ];
  const routesToCheck = ['/', '/aturan', '/simulasi', '/sandbox', '/kuis'];

  for (const vp of viewports) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await ctx.newPage();
    for (const r of routesToCheck) {
      await page.goto(r === '/' ? baseUrl : `${baseUrl}${r.slice(1)}`, { waitUntil: 'networkidle' });
      if (r === '/') {
        await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
      }
      await page.waitForTimeout(150);
      const check = await page.evaluate((routePath) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const overflowX = document.scrollingElement.scrollWidth > vw;
        const muteRect = Array.from(document.querySelectorAll('#audio-mute-btn'))
          .map((el) => el.getBoundingClientRect())
          .find((r) => r.width > 0 && r.height > 0);
        const startRect = document.getElementById('start-btn')?.getBoundingClientRect();
        const creditsRect = document.getElementById('credits-btn')?.getBoundingClientRect();
        const mainRect = document.querySelector('main')?.getBoundingClientRect();
        const overlaps = (a, b) =>
          a && b ? !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) : false;
        const overlapHeader = routePath !== '/' ? overlaps(muteRect, mainRect) : overlaps(muteRect, creditsRect);
        const overlapStart = overlaps(muteRect, startRect);
        return {
          overflowX,
          fit1ScreenLanding: routePath === '/' ? document.scrollingElement.scrollHeight <= vh : true,
          overlapHeader,
          overlapStart,
        };
      }, r);

      report.responsive.push({ viewport: vp.name, route: r, ...check });

      if (vp.name === '390x844' && (r === '/' || r === '/sandbox' || r === '/kuis')) {
        const fname = r === '/' ? '07-mobile-390-landing.png' : r === '/sandbox' ? '08-mobile-390-sandbox.png' : '09-mobile-390-kuis.png';
        await page.screenshot({ path: path.join(outDir, fname), fullPage: r !== '/' });
      }
      if (vp.name === '1366x768' && r === '/') {
        await page.screenshot({ path: path.join(outDir, '10-desktop-1366-landing.png') });
      }
    }
    await ctx.close();
  }

  // =========================================================================
  // 4. Uji Mode Offline Nyata via PWA Service Worker (context.setOffline(true))
  // =========================================================================
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    const swRegistered = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return false;
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((res) => setTimeout(() => res(null), 6000)),
      ]);
      return Boolean(reg && reg.active);
    });

    let offlineRoutesOk = false;
    let offlineError = null;
    if (swRegistered) {
      await page.waitForTimeout(800);
      await ctx.setOffline(true);
      try {
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.locator('.landing-root').waitFor({ timeout: 5000 });
        await page.goto(`${baseUrl}sandbox`, { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: 'Ruang Simulasi Bebas' }).waitFor({ timeout: 5000 });
        await page.goto(`${baseUrl}kuis`, { waitUntil: 'domcontentloaded' });
        await page.getByText('Tahap 4/4 - Tantangan Kuis').waitFor({ timeout: 5000 });
        offlineRoutesOk = true;
      } catch (err) {
        offlineError = err.message;
      }
      await ctx.setOffline(false);
    }
    report.offlinePwa = { swRegistered, offlineRoutesOk, offlineError };
    await ctx.close();
  }

  // =========================================================================
  // 5. Uji Versi Production Live (https://belajarbiner.sumestawsome.xyz)
  // =========================================================================
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    const prodConsoleErrors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') prodConsoleErrors.push(m.text());
    });
    try {
      const resp = await page.goto('https://belajarbiner.sumestawsome.xyz/', {
        waitUntil: 'domcontentloaded',
        timeout: 20000,
      });
      await page.waitForTimeout(3500);
      const prodState = await page.evaluate(() => ({
        title: document.title,
        hasReadyAttr: document.querySelector('.landing-root')?.getAttribute('data-ready'),
        hasCreditsBtn: Boolean(document.getElementById('credits-btn')),
        hasAudioBtn: Boolean(document.getElementById('audio-mute-btn')),
        audioActiveAttr: document.getElementById('audio-mute-btn')?.getAttribute('data-audio-active'),
        audioMutedAttr: document.getElementById('audio-mute-btn')?.getAttribute('data-muted'),
        smStatus: window.__soundManager?.getStatus() || null,
      }));
      await page.screenshot({ path: path.join(outDir, '11-production-live-desktop.png') });
      report.productionComparison = {
        reachable: true,
        httpStatus: resp?.status(),
        prodState,
        prodConsoleErrorsCount: prodConsoleErrors.length,
        prodConsoleErrors: prodConsoleErrors.slice(0, 5),
      };
    } catch (err) {
      report.productionComparison = { reachable: false, error: err.message };
    }
    await ctx.close();
  }

  console.log(JSON.stringify(report, null, 2));

  const responsiveClean = report.responsive.every(
    (r) => !r.overflowX && r.fit1ScreenLanding && !r.overlapHeader && !r.overlapStart
  );
  const allLocalPass =
    report.audioAutoplayDefaultPolicy.beforeFirstGesture.indicatorHonestNotPlaying &&
    report.audioAutoplayDefaultPolicy.afterFirstStartClick.ctxRunning &&
    report.audioAutoplayDefaultPolicy.afterFirstStartClick.gameBgmActive &&
    report.audioAutoplayDefaultPolicy.respectedSavedMutePreference &&
    Object.values(report.functional).every(Boolean) &&
    report.accessibility.contrastPrimary >= 4.5 &&
    report.accessibility.contrastSuccess >= 4.5 &&
    report.accessibility.contrastZeroFormula >= 4.5 &&
    report.accessibility.contrastOnBar >= 4.5 &&
    report.accessibility.keyboardEnterWorkedWhileMuted &&
    responsiveClean &&
    report.offlinePwa.swRegistered &&
    report.offlinePwa.offlineRoutesOk &&
    report.localErrors.consoleErrors.length === 0 &&
    report.localErrors.pageErrors.length === 0 &&
    report.localErrors.unhandledRejections === 0;

  if (!allLocalPass) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
  previewServer.httpServer.closeAllConnections?.();
  previewServer.httpServer.close();
}
