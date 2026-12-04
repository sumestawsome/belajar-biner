const STORAGE_KEY_MUTE = 'belajarbiner:muted';
const SFX_REF_GAIN = 0.85; // Referensi volume X

export const SOUND_DEFS = {
  'bubble-ambient-looping': {
    url: '/sounds/bubble-ambient-looping.mp3',
    category: 'ambient',
    gainMultiplier: 0.65,
    loop: true,
  },
  'bubble-jarang-50persen': {
    url: '/sounds/bubble-jarang-50persen.mp3',
    category: 'ambient',
    gainMultiplier: 0.5, // 50% dari X
    loop: false,
  },
  'bubble-jarang-60persen': {
    url: '/sounds/bubble-jarang-60persen.mp3',
    category: 'ambient',
    gainMultiplier: 0.6, // 60% dari X
    loop: false,
  },
  'music-game-loop': {
    url: '/sounds/music-game-loop.mp3',
    category: 'bgm',
    gainMultiplier: 0.25, // 25% dari X
    loop: true,
  },
  'click-start': {
    url: '/sounds/click-start.mp3',
    category: 'sfx',
    gainMultiplier: 1.0,
    fadeOutSec: 0.03,
  },
  'swish-kemas': {
    url: '/sounds/swish-kemas.mp3',
    category: 'sfx',
    gainMultiplier: 1.0,
    fadeOutSec: 0.03,
  },
  'switch-toggle': {
    url: '/sounds/switch-toggle.mp3',
    category: 'sfx',
    gainMultiplier: 1.0,
    fadeOutSec: 0.025,
  },
  'answer-correct': {
    url: '/sounds/answer-correct.mp3',
    category: 'sfx',
    gainMultiplier: 0.9,
    fadeOutSec: 0.03,
  },
  'answer-wrong': {
    url: '/sounds/answer-wrong.mp3',
    category: 'sfx',
    gainMultiplier: 0.9,
    fadeOutSec: 0.03,
  },
  'mission-win': {
    url: '/sounds/mission-win.mp3',
    category: 'sfx',
    gainMultiplier: 1.0,
    fadeOutSec: 0.04,
  },
  'mission-retry': {
    url: '/sounds/mission-retry.mp3',
    category: 'sfx',
    gainMultiplier: 1.0,
    fadeOutSec: 0.03,
  },
};

const RARE_FORMATIONS = [
  ['bubble-jarang-60persen', 'bubble-jarang-50persen'],
  ['bubble-jarang-50persen', 'bubble-jarang-60persen'],
  ['bubble-jarang-60persen'],
  ['bubble-jarang-50persen'],
];

const RARE_BUBBLE_GAP_MS = 15000;

/**
 * Memindai AudioBuffer untuk memangkas keheningan awal (leading silence)
 * dan ekor hening berlebih di akhir (trailing silence).
 */
function analyzeAudioBuffer(buffer, meta) {
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) =>
    buffer.getChannelData(c)
  );

  let peak = 0;
  for (let i = 0; i < len; i += 1) {
    for (let c = 0; c < channels.length; c += 1) {
      const amp = Math.abs(channels[c][i]);
      if (amp > peak) peak = amp;
    }
  }

  const startThresh = Math.max(0.012, peak * 0.04);
  const endThresh = meta.loop
    ? Math.max(0.002, peak * 0.008)
    : Math.max(0.005, peak * 0.018);

  let firstSample = 0;
  for (let i = 0; i < len; i += 1) {
    let hit = false;
    for (let c = 0; c < channels.length; c += 1) {
      if (Math.abs(channels[c][i]) >= startThresh) {
        hit = true;
        break;
      }
    }
    if (hit) {
      firstSample = i;
      break;
    }
  }

  let lastSample = len - 1;
  for (let i = len - 1; i >= firstSample; i -= 1) {
    let hit = false;
    for (let c = 0; c < channels.length; c += 1) {
      if (Math.abs(channels[c][i]) >= endThresh) {
        hit = true;
        break;
      }
    }
    if (hit) {
      lastSample = i;
      break;
    }
  }

  // Sedikit bantalan 2ms agar tidak memotong transien pertama secara kasar
  const trimStart = Math.max(0, firstSample / sr - 0.002);
  const rawEnd = Math.min(buffer.duration, (lastSample + 1) / sr + 0.025);
  const trimEnd = Math.max(trimStart + 0.06, rawEnd);

  return {
    duration: Number(buffer.duration.toFixed(3)),
    trimStart: Number(trimStart.toFixed(4)),
    trimEnd: Number(trimEnd.toFixed(4)),
    activeDuration: Number((trimEnd - trimStart).toFixed(4)),
    peak: Number(peak.toFixed(4)),
  };
}

class SoundManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.buffers = new Map();
    this.analysis = {};
    this.loadingPromises = new Map();
    this.preloadPromise = null;

    this.muted = this.readInitialMuted();
    this.mode = 'idle'; // 'idle' | 'landing' | 'game'
    this.ambientLoopNode = null;
    this.ambientLoopGain = null;
    this.gameBgmNode = null;
    this.gameBgmGain = null;

    this.rareTimers = [];
    this.rareNodes = new Set();
    this.lastFormationIndex = -1;

    this.listeners = new Set();
    this.unlockBound = false;
    this.lastPlayed = [];
  }

  readInitialMuted() {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY_MUTE) === 'true';
    } catch {
      return false;
    }
  }

  notify() {
    const snapshot = this.getStatus();
    if (typeof window !== 'undefined') {
      window.__soundManagerStatus = snapshot;
    }
    this.listeners.forEach((fn) => fn(snapshot));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  attachUnlockListeners() {
    if (typeof window === 'undefined' || this.unlockBound) return;
    this.unlockBound = true;

    const handleFirstGesture = () => {
      this.unlock().then(() => {
        if (this.ctx && this.ctx.state === 'running') {
          window.removeEventListener('pointerdown', handleFirstGesture, true);
          window.removeEventListener('keydown', handleFirstGesture, true);
          this.unlockBound = false;
        }
      });
    };

    window.addEventListener('pointerdown', handleFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleFirstGesture, { capture: true, passive: true });
  }

  async unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (ctx.state === 'running') {
      // Aktifkan mode audio yang tertunda karena kebijakan autoplay browser
      if (this.mode === 'landing' && !this.ambientLoopNode) {
        this.startLandingStreams();
      } else if (this.mode === 'game' && !this.gameBgmNode) {
        this.startGameBgmStream();
      }
      this.notify();
      return true;
    }
    return false;
  }

  async loadSound(name) {
    const def = SOUND_DEFS[name];
    if (!def) return null;
    if (this.buffers.has(name)) return this.buffers.get(name);
    if (this.loadingPromises.has(name)) return this.loadingPromises.get(name);

    const ctx = this.ensureContext();
    if (!ctx) return null;

    const promise = fetch(def.url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${def.url}`);
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        const metrics = analyzeAudioBuffer(decoded, def);
        this.buffers.set(name, decoded);
        this.analysis[name] = metrics;
        this.notify();
        return decoded;
      })
      .catch((err) => {
        console.warn(`[SoundManager] Gagal memuat ${name}:`, err);
        return null;
      });

    this.loadingPromises.set(name, promise);
    return promise;
  }

  preloadAll() {
    if (this.preloadPromise) return this.preloadPromise;
    const keys = Object.keys(SOUND_DEFS);
    this.preloadPromise = Promise.all(keys.map((key) => this.loadSound(key))).then(() => {
      this.notify();
      return this.analysis;
    });
    return this.preloadPromise;
  }

  isMuted() {
    return this.muted;
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY_MUTE, String(this.muted));
      } catch {
        // Abaikan jika penyimpanan dibatasi
      }
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.025);
    }
    this.notify();
  }

  toggleMute() {
    this.unlock();
    this.setMuted(!this.muted);
    return this.muted;
  }

  triggerBufferedSfx(name, buffer) {
    const def = SOUND_DEFS[name];
    if (!def || !buffer || !this.ctx || !this.masterGain) return;
    if (this.ctx.state !== 'running') return;

    const metrics = this.analysis[name] || {
      trimStart: 0,
      trimEnd: buffer.duration,
      activeDuration: buffer.duration,
    };

    const now = this.ctx.currentTime;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const gainNode = this.ctx.createGain();
    const targetGain = SFX_REF_GAIN * def.gainMultiplier;
    const duration = Math.max(0.05, metrics.activeDuration);
    const fadeOut = Math.min(def.fadeOutSec || 0.03, duration * 0.4);

    gainNode.gain.setValueAtTime(targetGain, now);
    gainNode.gain.setValueAtTime(targetGain, now + Math.max(0, duration - fadeOut));
    gainNode.gain.linearRampToValueAtTime(0.0001, now + duration);

    source.connect(gainNode);
    gainNode.connect(this.masterGain);
    source.start(now, metrics.trimStart, duration);
    source.onended = () => {
      source.disconnect();
      gainNode.disconnect();
    };
  }

  playSfx(name) {
    const def = SOUND_DEFS[name];
    if (!def) return;

    this.lastPlayed = [...this.lastPlayed.slice(-29), { name, mode: this.mode, at: Date.now() }];
    this.notify();

    // Jalur cepat sinkron tanpa jeda jika AudioContext aktif & buffer sudah termuat
    const cachedBuffer = this.buffers.get(name);
    if (this.ctx && this.ctx.state === 'running' && cachedBuffer) {
      this.triggerBufferedSfx(name, cachedBuffer);
      return;
    }

    this.unlock().then((ok) => {
      if (!ok) return;
      this.loadSound(name).then((buffer) => {
        this.triggerBufferedSfx(name, buffer);
      });
    });
  }

  stopNodeWithFade(node, gainNode, fadeSec = 0.14) {
    if (!node || !gainNode || !this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      if (typeof gainNode.gain.cancelAndHoldAtTime === 'function') {
        gainNode.gain.cancelAndHoldAtTime(now);
      } else {
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
      }
      gainNode.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      node.stop(now + fadeSec + 0.02);
    } catch {
      try {
        node.stop();
      } catch {
        // Sudah berhenti
      }
    }
  }

  clearRareSchedule() {
    this.rareTimers.forEach((id) => window.clearTimeout(id));
    this.rareTimers = [];
    this.rareNodes.forEach(({ node, gainNode }) => {
      this.stopNodeWithFade(node, gainNode, 0.1);
    });
    this.rareNodes.clear();
  }

  pickNextFormation() {
    let idx = Math.floor(Math.random() * RARE_FORMATIONS.length);
    if (idx === this.lastFormationIndex) {
      idx = (idx + 1) % RARE_FORMATIONS.length;
    }
    this.lastFormationIndex = idx;
    return RARE_FORMATIONS[idx];
  }

  scheduleNextRareCycle(initialDelayMs = 900) {
    if (this.mode !== 'landing') return;
    const timerId = window.setTimeout(() => {
      if (this.mode !== 'landing') return;
      const formation = this.pickNextFormation();
      this.playRareFormation(formation, 0);
    }, initialDelayMs);
    this.rareTimers.push(timerId);
  }

  playRareFormation(formation, stepIdx) {
    if (this.mode !== 'landing') return;
    if (stepIdx >= formation.length) {
      // Setelah satu formasi selesai, beri jeda hening 15 detik lalu acak formasi berikutnya
      this.scheduleNextRareCycle(RARE_BUBBLE_GAP_MS);
      return;
    }

    const soundName = formation[stepIdx];
    const def = SOUND_DEFS[soundName];

    this.loadSound(soundName).then((buffer) => {
      if (this.mode !== 'landing' || !buffer || !this.ctx || !this.masterGain) return;
      if (this.ctx.state !== 'running') return;

      const metrics = this.analysis[soundName] || {
        trimStart: 0,
        activeDuration: buffer.duration,
      };
      const duration = Math.max(0.1, metrics.activeDuration);
      const now = this.ctx.currentTime;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      const gainNode = this.ctx.createGain();
      const targetGain = SFX_REF_GAIN * def.gainMultiplier;
      gainNode.gain.setValueAtTime(targetGain, now);
      gainNode.gain.setValueAtTime(targetGain, now + Math.max(0, duration - 0.03));
      gainNode.gain.linearRampToValueAtTime(0.0001, now + duration);

      source.connect(gainNode);
      gainNode.connect(this.masterGain);

      const ref = { node: source, gainNode };
      this.rareNodes.add(ref);

      source.start(now, metrics.trimStart, duration);
      source.onended = () => {
        this.rareNodes.delete(ref);
        source.disconnect();
        gainNode.disconnect();
      };

      const nextTimer = window.setTimeout(() => {
        this.playRareFormation(formation, stepIdx + 1);
      }, Math.round(duration * 1000) + 120);
      this.rareTimers.push(nextTimer);
    });
  }

  startLandingStreams() {
    if (this.mode !== 'landing' || !this.ctx || this.ctx.state !== 'running') return;

    if (!this.ambientLoopNode) {
      this.loadSound('bubble-ambient-looping').then((buffer) => {
        if (this.mode !== 'landing' || this.ambientLoopNode || !buffer || !this.ctx) return;
        const metrics = this.analysis['bubble-ambient-looping'];
        const now = this.ctx.currentTime;

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.loopStart = metrics ? metrics.trimStart : 0;
        source.loopEnd = metrics ? metrics.trimEnd : buffer.duration;

        const gainNode = this.ctx.createGain();
        const targetGain = SFX_REF_GAIN * SOUND_DEFS['bubble-ambient-looping'].gainMultiplier;
        gainNode.gain.setValueAtTime(0.0001, now);
        gainNode.gain.linearRampToValueAtTime(targetGain, now + 0.35);

        source.connect(gainNode);
        gainNode.connect(this.masterGain);
        source.start(now, source.loopStart);

        this.ambientLoopNode = source;
        this.ambientLoopGain = gainNode;
      });
    }

    if (this.rareTimers.length === 0) {
      this.scheduleNextRareCycle(900);
    }
  }

  startGameBgmStream() {
    if (this.mode !== 'game' || !this.ctx || this.ctx.state !== 'running') return;
    if (this.gameBgmNode) return;

    this.loadSound('music-game-loop').then((buffer) => {
      if (this.mode !== 'game' || this.gameBgmNode || !buffer || !this.ctx) return;
      const metrics = this.analysis['music-game-loop'];
      const now = this.ctx.currentTime;

      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = metrics ? metrics.trimStart : 0;
      source.loopEnd = metrics ? metrics.trimEnd : buffer.duration;

      const gainNode = this.ctx.createGain();
      const targetGain = SFX_REF_GAIN * SOUND_DEFS['music-game-loop'].gainMultiplier;
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(targetGain, now + 0.45);

      source.connect(gainNode);
      gainNode.connect(this.masterGain);
      source.start(now, source.loopStart);

      this.gameBgmNode = source;
      this.gameBgmGain = gainNode;
    });
  }

  stopLandingStreams() {
    this.clearRareSchedule();
    if (this.ambientLoopNode && this.ambientLoopGain) {
      this.stopNodeWithFade(this.ambientLoopNode, this.ambientLoopGain, 0.16);
      this.ambientLoopNode = null;
      this.ambientLoopGain = null;
    }
  }

  stopGameBgmStream() {
    if (this.gameBgmNode && this.gameBgmGain) {
      this.stopNodeWithFade(this.gameBgmNode, this.gameBgmGain, 0.2);
      this.gameBgmNode = null;
      this.gameBgmGain = null;
    }
  }

  enterLandingMode() {
    this.mode = 'landing';
    this.stopGameBgmStream();
    this.ensureContext();
    this.attachUnlockListeners();
    this.preloadAll();

    this.unlock().then((ok) => {
      if (ok && this.mode === 'landing') {
        this.startLandingStreams();
      }
    });
    this.notify();
  }

  enterGameMode() {
    const alreadyInGame = this.mode === 'game';
    this.mode = 'game';
    this.stopLandingStreams();
    this.ensureContext();
    this.attachUnlockListeners();
    this.preloadAll();

    if (!alreadyInGame || !this.gameBgmNode) {
      this.unlock().then((ok) => {
        if (ok && this.mode === 'game') {
          this.startGameBgmStream();
        }
      });
    }
    this.notify();
  }

  enterIdleMode() {
    this.mode = 'idle';
    this.stopLandingStreams();
    this.stopGameBgmStream();
    this.notify();
  }

  getStatus() {
    return {
      mode: this.mode,
      muted: this.muted,
      contextState: this.ctx?.state || 'uninitialized',
      loadedCount: this.buffers.size,
      totalCount: Object.keys(SOUND_DEFS).length,
      analysis: { ...this.analysis },
      ambientLoopActive: Boolean(this.ambientLoopNode),
      gameBgmActive: Boolean(this.gameBgmNode),
      lastPlayed: [...this.lastPlayed],
    };
  }
}

export const soundManager = new SoundManager();

if (typeof window !== 'undefined') {
  window.__soundManager = soundManager;
  window.__soundManagerStatus = soundManager.getStatus();
}
