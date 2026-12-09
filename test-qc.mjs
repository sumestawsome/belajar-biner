import fs from 'node:fs';
import path from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { preview } from 'vite';

const qcDir = path.resolve('docs', 'quality-control');
const finalDir = path.resolve('docs', 'final-product');
fs.mkdirSync(qcDir, { recursive: true });
fs.mkdirSync(finalDir, { recursive: true });

// Peta kunci jawaban & kategori stratifikasi untuk menguji bank 10 soal acak
const BANK_ANSWERS = {
  'Nyalakan kartu wadah untuk mengemas 13 biji jambu!': { category: 'cards', type: 'cards', bits: [1, 1, 0, 1], wrongBits: [0, 0, 0, 0] },
  'Nyalakan kartu wadah untuk mengemas 9 biji jambu!': { category: 'cards', type: 'cards', bits: [1, 0, 0, 1], wrongBits: [0, 1, 0, 0] },
  'Nyalakan kartu wadah untuk mengemas 11 biji jambu!': { category: 'cards', type: 'cards', bits: [1, 0, 1, 1], wrongBits: [0, 0, 0, 1] },
  'Nyalakan kartu wadah untuk mengemas 14 biji jambu!': { category: 'cards', type: 'cards', bits: [1, 1, 1, 0], wrongBits: [1, 0, 0, 0] },
  'Berapa total jambu dari susunan kartu biner 0110?': { category: 'binary-to-decimal', type: 'choice', right: '6', wrong: '8' },
  'Berapa total jambu dari susunan kartu biner 1010?': { category: 'binary-to-decimal', type: 'choice', right: '10', wrong: '6' },
  'Berapa total jambu dari susunan kartu biner 1111?': { category: 'binary-to-decimal', type: 'choice', right: '15', wrong: '11' },
  'Berapa total jambu dari susunan kartu biner 0101?': { category: 'binary-to-decimal', type: 'choice', right: '5', wrong: '3' },
  'Kode biner 1000 berarti saklar wadah mana saja yang menyala (ON = 1)?': {
    category: 'switch-concept',
    type: 'choice',
    right: 'Boks (8)',
    wrong: 'Biji (1)',
  },
  'Jika hanya saklar Plastik (2) dan Biji (1) yang ON (0011), berapa total jambu?': {
    category: 'switch-concept',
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
  return { prompt, category: cfg.category, statusText };
}

async function runQuizSession(page, targetCorrectCount, captureQuestionShot = null) {
  const prompts = [];
  for (let q = 0; q < 5; q += 1) {
    if (captureQuestionShot && q === 0) {
      await page.locator('#quiz-check-btn').waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await page.screenshot({ path: captureQuestionShot, fullPage: true });
    }
    const wantCorrect = q < targetCorrectCount;
    const { prompt, category, statusText } = await answerCurrentQuestion(page, wantCorrect);
    prompts.push({
      q: q + 1,
      category,
      prompt,
      wantCorrect,
      feedbackOk: wantCorrect ? statusText.includes('Tepat!') : statusText.includes('Belum tepat'),
    });
    if (q < 4) {
      await page.getByRole('button', { name: /Soal Berikutnya/i }).click();
    } else {
      await page.getByRole('button', { name: 'Lihat Skor Akhir' }).click();
    }
  }
  await page.getByTestId('quiz-scoreboard').waitFor();
  const title = await page.getByTestId('scoreboard-title').innerText();
  const stars = await page.locator('[aria-label*="bintang"]').getAttribute('aria-label');

  const counts = prompts.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  const stratifiedOk = counts.cards === 2 && counts['binary-to-decimal'] === 2 && counts['switch-concept'] === 1;

  return { prompts, title, stars, counts, stratifiedOk };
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

const browser = await chromium.launch();

const report = {
  audioAutoplayDefaultPolicy: {},
  functional: {},
  responsive: [],
  accessibility: {},
  offlinePwa: {},
  crossBrowser: {},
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
        smStatus: window.__soundManager.getStatus(),
      };
    });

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

    await page.locator('#audio-mute-btn').click();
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
  // 2. TAHAP 2 & 6: Functional Testing + Clean Final Product Screenshots (1366x768)
  // =========================================================================
  {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => report.localErrors.pageErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') report.localErrors.consoleErrors.push(m.text());
    });

    // Beranda (01-beranda.png) & Modal Kredit (07-kredit-dan-referensi.png)
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(finalDir, '01-beranda.png') });

    await page.locator('#credits-btn').click();
    await page.locator('[role="dialog"]').waitFor();
    await page.waitForTimeout(250);
    const creditsText = await page.locator('[role="dialog"]').innerText();
    await page.screenshot({ path: path.join(finalDir, '07-kredit-dan-referensi.png') });
    await page.locator('details summary').click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: path.join(qcDir, '01-landing-credits-desktop.png') });
    await page.locator('#credits-close-btn').click();
    await page.locator('[role="dialog"]').waitFor({ state: 'detached' });

    await page.locator('#start-btn').click();
    await page.waitForURL('**/aturan');

    // Layar 2: Pengenalan Materi (02-pengenalan-materi.png)
    await page.locator('#next-step-btn').click();
    await page.locator('#step2-heading').waitFor();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(finalDir, '02-pengenalan-materi.png'), fullPage: true });
    await page.screenshot({ path: path.join(qcDir, '02-rules-step2-desktop.png') });
    await page.locator('#next-step-btn').click();
    await page.locator('#toggle-demo-btn').click();
    await page.locator('#next-step-btn').click();
    await page.waitForURL('**/simulasi');

    // Layar 3: Simulasi Angka 1..8, Jeda/Lanjut, Replay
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
    await page.waitForTimeout(1550);
    const captionWhilePaused = await page.getByTestId('step-caption').innerText();
    await page.locator('#toggle-autoplay-btn').click(); // Lanjut
    const zone2BadgeText = await page.locator('main').innerText();
    await page.locator('#manual-next-btn').click();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(finalDir, '03-simulasi-pengemasan.png'), fullPage: true });
    await page.screenshot({ path: path.join(qcDir, '03-simulation-desktop.png') });
    await page.locator('#replay-sim-btn').click();
    const afterReplayCaption = await page.getByTestId('step-caption').innerText();

    await page.locator('#sim-finish-btn').click();
    await page.waitForURL('**/sandbox');

    // Layar 4: Ruang Simulasi Bebas (semua 16 kombinasi 0000..1111)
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
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(finalDir, '04-ruang-simulasi-bebas.png'), fullPage: true });
        await page.screenshot({ path: path.join(qcDir, '04-sandbox-1011-desktop.png') });
      }
    }
    await page.locator('#sandbox-reset-btn').click();

    // Layar 5: Kuis acak terstratifikasi (5/5, 4/5, 2/5)
    await page.locator('#sandbox-quiz-btn').click();
    await page.waitForURL('**/kuis');

    const runPassAll = await runQuizSession(
      page,
      5,
      path.join(finalDir, '05-tantangan-kuis.png')
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(finalDir, '06-papan-skor-akhir.png'), fullPage: true });
    await page.screenshot({ path: path.join(qcDir, '05-quiz-score-5of5.png') });

    await page.locator('#quiz-replay-btn').click();
    const runPassPartial = await runQuizSession(page, 4);

    await page.locator('#quiz-replay-btn').click();
    const runFailRetry = await runQuizSession(page, 2);
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(qcDir, '06-quiz-score-retry.png') });

    const set1 = runPassAll.prompts.map((p) => p.prompt).join('|');
    const set2 = runPassPartial.prompts.map((p) => p.prompt).join('|');
    const set3 = runFailRetry.prompts.map((p) => p.prompt).join('|');
    const randomizationObserved = set1 !== set2 || set2 !== set3 || set1 !== set3;

    await page.locator('#quiz-finish-btn').click();
    await page.waitForURL(baseUrl);

    report.functional = {
      creditsModalOk:
        creditsText.includes('SIL OFL 1.1') &&
        creditsText.includes('978-602-244-428-2') &&
        creditsText.includes('Pixabay Content License') &&
        creditsText.includes('Ilustrasi SVG dikembangkan oleh Putu Agus Sumerta Yasa'),
      simNumbers1to8Ok: Object.values(simResults).every(Boolean),
      simPauseResumeOk: pausedLabel.includes('Lanjut') && captionWhilePaused.includes('Langkah 1'),
      simZone2FullLabelOk:
        zone2BadgeText.includes('Boks') &&
        zone2BadgeText.includes('Kantong') &&
        zone2BadgeText.includes('Plastik') &&
        !zone2BadgeText.includes('0B •'),
      simReplayOk: afterReplayCaption.includes('Langkah 1'),
      sandboxAll16Ok: sandbox16.every((s) => s.ok),
      quiz5of5Ok: runPassAll.title === 'Skor: 5/5 - LULUS MISI!' && runPassAll.stars === 'Skor 5 dari 5 bintang',
      quiz4of5Ok: runPassPartial.title === 'Skor: 4/5 - LULUS MISI!' && runPassPartial.prompts[4].feedbackOk,
      quiz2of5Ok: runFailRetry.title === 'Skor: 2/5 - AYO COBA LAGI!',
      quizStratifiedAll3SessionsOk:
        runPassAll.stratifiedOk && runPassPartial.stratifiedOk && runFailRetry.stratifiedOk,
      randomizationObserved,
      finishBackHomeOk: page.url() === baseUrl,
    };

    // Kontras warna WCAG AA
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

    // Aksesibilitas Keyboard Tab & Enter dalam mode mute
    await page.goto(`${baseUrl}sandbox`, { waitUntil: 'networkidle' });
    await page.locator('#audio-mute-btn').click();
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
  // 3. TAHAP 3: Responsive Testing (6 Viewport x 5 Rute)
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
      await page.waitForTimeout(200);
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

      if (vp.name === '390x844' && r === '/') {
        await page.screenshot({ path: path.join(finalDir, '08-tampilan-mobile.png') });
        await page.screenshot({ path: path.join(qcDir, '07-mobile-390-landing.png') });
      } else if (vp.name === '390x844' && r === '/sandbox') {
        await page.screenshot({ path: path.join(qcDir, '08-mobile-390-sandbox.png'), fullPage: true });
      } else if (vp.name === '390x844' && r === '/kuis') {
        await page.screenshot({ path: path.join(qcDir, '09-mobile-390-kuis.png'), fullPage: true });
      } else if (vp.name === '1366x768' && r === '/') {
        await page.screenshot({ path: path.join(qcDir, '10-desktop-1366-landing.png') });
      }
    }
    await ctx.close();
  }

  // =========================================================================
  // 4. TAHAP 5: Uji Mode Offline PWA Lengkap (5 Rute + Font + Gambar + Audio)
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

    const offlineRouteStatus = {};
    let offlineResourcesOk = false;
    let offlineError = null;

    if (swRegistered) {
      await page.waitForTimeout(1000);
      await ctx.setOffline(true);
      try {
        // Uji seluruh 5 rute utama offline + cek gambar, font, SVG, & audio cache
        await page.reload({ waitUntil: 'domcontentloaded' });
        await page.locator('.landing-root').waitFor({ timeout: 5000 });
        const homeOffline = await page.evaluate(async () => {
          await document.fonts.ready;
          const imgsOk = Array.from(document.querySelectorAll('img')).every(
            (img) => img.complete && img.naturalWidth > 0
          );
          const svgsOk = document.querySelectorAll('svg').length >= 4;
          const fontsLoaded = Array.from(document.fonts)
            .filter((f) => f.status === 'loaded')
            .map((f) => f.family.replace(/['"]/g, ''));
          const audioRes = await Promise.all([
            fetch('/sounds/click-start.mp3').then((r) => r.ok),
            fetch('/sounds/music-game-loop.mp3').then((r) => r.ok),
            fetch('/sounds/answer-correct.mp3').then((r) => r.ok),
          ]);
          return {
            imgsOk,
            svgsOk,
            hasDela: fontsLoaded.includes('Dela Gothic'),
            hasNunito: fontsLoaded.includes('Nunito'),
            audioCached: audioRes.every(Boolean),
          };
        });
        offlineRouteStatus['/'] = homeOffline.imgsOk && homeOffline.svgsOk;
        offlineResourcesOk =
          homeOffline.imgsOk &&
          homeOffline.svgsOk &&
          homeOffline.hasDela &&
          homeOffline.hasNunito &&
          homeOffline.audioCached;

        await page.goto(`${baseUrl}aturan`, { waitUntil: 'domcontentloaded' });
        await page.locator('#step1-heading').waitFor({ timeout: 5000 });
        offlineRouteStatus['/aturan'] = true;

        await page.goto(`${baseUrl}simulasi`, { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: 'Simulasi Kemas Bertahap' }).waitFor({ timeout: 5000 });
        offlineRouteStatus['/simulasi'] = true;

        await page.goto(`${baseUrl}sandbox`, { waitUntil: 'domcontentloaded' });
        await page.getByRole('heading', { name: 'Ruang Simulasi Bebas' }).waitFor({ timeout: 5000 });
        offlineRouteStatus['/sandbox'] = true;

        await page.goto(`${baseUrl}kuis`, { waitUntil: 'domcontentloaded' });
        await page.getByText('Tahap 4/4 - Tantangan Kuis').waitFor({ timeout: 5000 });
        offlineRouteStatus['/kuis'] = true;
      } catch (err) {
        offlineError = err.message;
      }
      await ctx.setOffline(false);
    }

    report.offlinePwa = {
      swRegistered,
      offlineRouteStatus,
      offlineAll5RoutesOk:
        Object.keys(offlineRouteStatus).length === 5 && Object.values(offlineRouteStatus).every(Boolean),
      offlineResourcesOk,
      offlineError,
    };
    await ctx.close();
  }

  // =========================================================================
  // 5. Cross-Browser Smoke Check (Firefox & WebKit jika tersedia di mesin)
  // =========================================================================
  for (const [name, engine] of [
    ['firefox', firefox],
    ['webkit', webkit],
  ]) {
    try {
      const b = await engine.launch();
      try {
        const c = await b.newContext({ viewport: { width: 1366, height: 768 } });
        const p = await c.newPage();
        const errs = [];
        p.on('pageerror', (e) => errs.push(e.message));
        await p.goto(baseUrl, { waitUntil: 'networkidle' });
        await p.locator('.landing-root[data-ready="true"]').waitFor({ timeout: 15000 });
        await p.locator('#start-btn').click();
        await p.waitForURL('**/aturan');
        await p.goto(`${baseUrl}sandbox`, { waitUntil: 'networkidle' });
        await p.getByRole('button', { name: CARD_NAMES[0] }).click();
        const sum = await p.getByTestId('sandbox-live-summary').innerText();
        report.crossBrowser[name] = {
          tested: true,
          navigatedAndSandboxOk: sum.includes('1000') && sum.includes('8 jambu'),
          pageErrorsCount: errs.length,
        };
        await c.close();
      } finally {
        await b.close();
      }
    } catch (err) {
      report.crossBrowser[name] = {
        tested: false,
        reason: err.message.split('\n')[0],
      };
    }
  }

  // =========================================================================
  // 6. Cek Production Live (https://belajarbiner.sumestawsome.xyz)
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
      await page.screenshot({ path: path.join(qcDir, '11-production-live-desktop.png') });
      report.productionComparison = {
        reachable: true,
        httpStatus: resp?.status(),
        prodState,
        prodConsoleErrorsCount: prodConsoleErrors.length,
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
    report.offlinePwa.offlineAll5RoutesOk &&
    report.offlinePwa.offlineResourcesOk &&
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
