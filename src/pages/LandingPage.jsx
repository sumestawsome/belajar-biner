import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, ContainerCard, Heading, Modal, Text } from '@/components/ui';
import { soundManager } from '@/utils/soundManager';
import skyImg from '../assets/Underwater Flower Light Rays.png';
import hillImg from '../assets/Pineapple House on a Grassy Hill.png';
import coralImg from '../assets/Vibrant Underwater Coral Border.png';
import './LandingPage.css';

const AUDIO_CREDITS = [
  {
    file: 'music-game-loop.mp3',
    title: 'Game Music Loop 7',
    creator: 'XtremeFreddy',
    id: '145285',
    url: 'https://pixabay.com/music/search/145285/',
    role: 'Musik latar layar permainan',
  },
  {
    file: 'bubble-ambient-looping.mp3',
    title: 'Loop Air Bubbles',
    creator: 'soundshmyak',
    id: '159283',
    url: 'https://pixabay.com/sound-effects/search/159283/',
    role: 'Ambient gelembung Beranda',
  },
  {
    file: 'bubble-jarang-50persen.mp3',
    title: 'Bubble FX',
    creator: 'SoundReality',
    id: '343684',
    url: 'https://pixabay.com/sound-effects/search/343684/',
    role: 'Efek gelembung selang-seling (50%)',
  },
  {
    file: 'bubble-jarang-60persen.mp3',
    title: 'Popping',
    creator: 'DRAGON-STUDIO',
    id: '406641',
    url: 'https://pixabay.com/sound-effects/search/406641/',
    role: 'Efek gelembung selang-seling (60%)',
  },
  {
    file: 'click-start.mp3',
    title: 'Game Start',
    creator: 'freesound_community',
    id: '6104',
    url: 'https://pixabay.com/sound-effects/game-start-6104/',
    role: 'Tombol mulai & navigasi utama',
  },
  {
    file: 'swish-kemas.mp3',
    title: 'Long Medium Swish',
    creator: 'freesound_community',
    id: '44324',
    url: 'https://pixabay.com/sound-effects/long-medium-swish-44324/',
    role: 'Animasi pengemasan wadah',
  },
  {
    file: 'switch-toggle.mp3',
    title: 'UI Toggle Switch On',
    creator: 'chisper',
    id: '634794',
    url: 'https://pixabay.com/sound-effects/search/634794/',
    role: 'Saklar kartu ON/OFF & pilihan opsi',
  },
  {
    file: 'answer-correct.mp3',
    title: 'Correct',
    creator: 'DRAGON-STUDIO',
    id: '472358',
    url: 'https://pixabay.com/sound-effects/search/472358/',
    role: 'Umpan balik jawaban kuis benar',
  },
  {
    file: 'answer-wrong.mp3',
    title: 'Error / Mistake Sound Effect | Incorrect Answer',
    creator: 'Lesiakower',
    id: '437420',
    url: 'https://pixabay.com/sound-effects/search/437420/',
    role: 'Umpan balik jawaban kuis keliru',
  },
  {
    file: 'mission-win.mp3',
    title: 'Win Jingle',
    creator: 'chisper',
    id: '638340',
    url: 'https://pixabay.com/sound-effects/search/638340/',
    role: 'Papan skor LULUS MISI (>= 4/5)',
  },
  {
    file: 'mission-retry.mp3',
    title: 'UI Mission Complete Chime',
    creator: 'SoundShelfStudio',
    id: '527522',
    url: 'https://pixabay.com/sound-effects/search/527522/',
    role: 'Papan skor AYO COBA LAGI (< 4/5)',
  },
];

const TITLE_LINE_1 = 'Tantangan';
const TITLE_LINE_2 = 'Kartu Biner 4-Bit';
const TOTAL_TITLE_CHARS = TITLE_LINE_1.length + TITLE_LINE_2.length;

const PHASE_ORDER = {
  loading: 0,
  'bg-enter': 1,
  'title-typing': 2,
  'title-moving': 3,
  cards: 4,
  goal: 5,
  cta: 6,
  ready: 7,
};

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    const finish = () => resolve();
    img.onload = finish;
    img.onerror = finish;
    img.src = src;
    if (img.complete) {
      finish();
    }
  });
}

export default function LandingPage() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const titleRef = useRef(null);
  const navigate = useNavigate();

  const [phase, setPhase] = useState('loading');
  const [typedCount, setTypedCount] = useState(0);
  const [centerOffsetY, setCenterOffsetY] = useState(0);
  const [showCreditsModal, setShowCreditsModal] = useState(false);

  const phaseRank = PHASE_ORDER[phase];
  const bgActive = phaseRank >= PHASE_ORDER['bg-enter'];
  const titleStarted = phaseRank >= PHASE_ORDER['title-typing'];
  const titleAtTop = phaseRank >= PHASE_ORDER['title-moving'];
  const cardsActive = phaseRank >= PHASE_ORDER.cards;
  const goalActive = phaseRank >= PHASE_ORDER.goal;
  const ctaActive = phaseRank >= PHASE_ORDER.cta;
  const isReady = phaseRank >= PHASE_ORDER.ready;

  // 1. Preload gambar latar + font lalu jalankan koreografi animasi pembuka
  useEffect(() => {
    let cancelled = false;
    const timers = [];
    let typeIntervalId = null;

    const addTimer = (fn, delay) => {
      const id = window.setTimeout(() => {
        if (!cancelled) fn();
      }, delay);
      timers.push(id);
      return id;
    };

    Promise.all([
      preloadImage(skyImg),
      preloadImage(hillImg),
      preloadImage(coralImg),
      document.fonts?.ready ?? Promise.resolve(),
    ]).then(() => {
      if (cancelled) return;

      // Lapisan latar & parallax mulai masuk
      setPhase('bg-enter');

      // Setelah latar berada di posisinya, judul mulai mengetik di tengah layar
      addTimer(() => {
        setPhase('title-typing');

        let count = 0;
        typeIntervalId = window.setInterval(() => {
          if (cancelled) return;
          count += 1;
          setTypedCount(count);

          if (count >= TOTAL_TITLE_CHARS) {
            window.clearInterval(typeIntervalId);
            typeIntervalId = null;

            // Jeda 0.45s setelah selesai mengetik, lalu judul naik ke atas (~1.0s)
            addTimer(() => {
              setPhase('title-moving');

              // Setelah judul tiba di atas, munculkan 4 kartu satu per satu
              addTimer(() => {
                setPhase('cards');

                // Setelah 4 kartu muncul (3*0.32s + 0.65s), tampilkan kartu tujuan
                addTimer(() => {
                  setPhase('goal');

                  // Setelah kartu tujuan terpasang, pop-up tombol Mulai Sekarang
                  addTimer(() => {
                    setPhase('cta');

                    addTimer(() => {
                      setPhase('ready');
                    }, 680);
                  }, 580);
                }, 1580);
              }, 1020);
            }, 450);
          }
        }, 55);
      }, 1800);
    });

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      if (typeIntervalId) window.clearInterval(typeIntervalId);
    };
  }, []);

  // Ukur jarak vertikal dari posisi akhir judul ke tengah layar agar naik mulus
  useLayoutEffect(() => {
    const updateCenterOffset = () => {
      const el = titleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const targetCenterY = window.innerHeight / 2;
      const currentCenterY = rect.top + rect.height / 2;
      setCenterOffsetY(Math.round(targetCenterY - currentCenterY));
    };

    updateCenterOffset();
    window.addEventListener('resize', updateCenterOffset);
    return () => window.removeEventListener('resize', updateCenterOffset);
  }, []);

  // 2. Canvas gelembung realistis (aktif setelah terumbu karang mulai muncul)
  useEffect(() => {
    const rootEl = rootRef.current;
    const canvas = canvasRef.current;
    if (!rootEl || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let width = 0;
    let height = 0;
    let bubbles = [];
    let rafId = 0;
    let lastTime = performance.now();

    const randomDiameter = () => {
      return Math.random() < 0.55
        ? 8 + Math.random() * 5
        : 18 + Math.random() * 8;
    };

    const createBubble = (initialSpread) => {
      const radius = randomDiameter() / 2;
      const topLimit = height * 0.5 + radius;
      const bottomStart = height + radius + 8;
      const minInitialY = topLimit + (bottomStart - topLimit) * 0.12;

      return {
        x: Math.random() * width,
        y: initialSpread
          ? minInitialY + Math.random() * (bottomStart - minInitialY)
          : bottomStart + Math.random() * 45,
        r: radius,
        speedY: 0.45 + Math.random() * 0.55,
        swayAmp: 6 + Math.random() * 14,
        swaySpeed: 0.015 + Math.random() * 0.02,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.76 + Math.random() * 0.08,
      };
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.max(10, Math.min(14, Math.round(width / 110)));
      if (bubbles.length === 0) {
        bubbles = Array.from({ length: targetCount }, () => createBubble(true));
      } else if (bubbles.length !== targetCount) {
        if (bubbles.length < targetCount) {
          while (bubbles.length < targetCount) {
            bubbles.push(createBubble(true));
          }
        } else {
          bubbles = bubbles.slice(0, targetCount);
        }
      }
    };

    const computeOpacity = (b) => {
      const topLimit = height * 0.5 + b.r;
      const fadeStart = height * 0.76;
      if (b.y <= topLimit) return 0;
      if (b.y >= fadeStart) return b.baseAlpha;
      const t = (b.y - topLimit) / Math.max(1, fadeStart - topLimit);
      return b.baseAlpha * (t * t * (3 - 2 * t));
    };

    const drawBubble = (b, drawX, alpha) => {
      if (alpha <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.beginPath();
      ctx.arc(drawX, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12, 58, 88, 0.16)';
      ctx.fill();

      ctx.lineWidth = Math.max(1.2, b.r * 0.14);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(
        drawX - b.r * 0.34,
        b.y - b.r * 0.34,
        Math.max(1.4, b.r * 0.24),
        0,
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.fill();

      ctx.restore();
    };

    const renderFrame = (now) => {
      const dtScale = Math.min(2.5, Math.max(0.2, (now - lastTime) / 16.6667));
      lastTime = now;

      if (hasFinePointer) {
        currentX += (targetX - currentX) * 0.07;
        currentY += (targetY - currentY) * 0.07;
        rootEl.style.setProperty('--px', currentX.toFixed(4));
        rootEl.style.setProperty('--py', currentY.toFixed(4));
      } else {
        rootEl.style.setProperty('--px', '0');
        rootEl.style.setProperty('--py', '0');
      }

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < bubbles.length; i += 1) {
        const b = bubbles[i];
        b.y -= b.speedY * dtScale;
        b.phase += b.swaySpeed * dtScale;

        if (b.y <= height * 0.5 + b.r) {
          bubbles[i] = createBubble(false);
          continue;
        }

        const alpha = computeOpacity(b);
        const drawX = b.x + Math.sin(b.phase) * b.swayAmp;
        drawBubble(b, drawX, alpha);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const onMouseMove = (event) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * -2;
      targetY = (event.clientY / window.innerHeight - 0.5) * -2;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    if (hasFinePointer) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }
    lastTime = performance.now();
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  // Aktifkan ambient gelembung beranda setelah preloading gambar & font selesai
  useEffect(() => {
    if (bgActive) {
      soundManager.enterLandingMode();
    }
  }, [bgActive]);

  const handleStartClick = () => {
    soundManager.playSfx('click-start');
    soundManager.enterGameMode();
    navigate('/aturan');
  };

  const typedLine1 = TITLE_LINE_1.slice(0, Math.min(typedCount, TITLE_LINE_1.length));
  const typedLine2 =
    typedCount > TITLE_LINE_1.length
      ? TITLE_LINE_2.slice(0, typedCount - TITLE_LINE_1.length)
      : '';
  const showCursor = phase === 'title-typing' || phase === 'title-moving';
  const cursorOnLine1 = typedCount <= TITLE_LINE_1.length;

  return (
    <div
      ref={rootRef}
      className="landing-root"
      data-stage={phase}
      data-ready={isReady ? 'true' : 'false'}
    >
      {/* Indikator Loading di tengah layar saat preload */}
      <AnimatePresence>
        {phase === 'loading' ? (
          <motion.div
            key="landing-preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeOut' } }}
            className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-2.5 pointer-events-none select-none"
            role="status"
            aria-label="Memuat halaman"
          >
            <span className="font-display text-2xl sm:text-3xl text-white tracking-wide drop-shadow-[0_3px_0_rgba(12,58,88,0.45)]">
              Loading...
            </span>
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  className="w-2.5 h-2.5 rounded-full bg-[#FFD400] border-2 border-[#9A4D00]"
                  animate={{ y: [0, -6, 0], opacity: [0.55, 1, 0.55] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay: dot * 0.16,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Lapisan 1: Langit biru bunga-bunga (zoom scale 1.14 -> 1) */}
      <div className="bg-layer layer-sky" aria-hidden="true">
        <motion.div
          className="w-full h-full"
          initial={{ scale: 1.14 }}
          animate={{ scale: bgActive ? 1 : 1.14 }}
          transition={{ duration: 2.2, ease: 'easeOut' }}
        >
          <img src={skyImg} alt="" />
        </motion.div>
      </div>

      {/* Lapisan 2: Bukit hijau + rumah nanas (naik dari bawah) */}
      <div className="bg-layer layer-hill" aria-hidden="true">
        <motion.div
          className="w-full h-full"
          initial={{ y: '110%' }}
          animate={{ y: bgActive ? '0%' : '110%' }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        >
          <img src={hillImg} alt="" />
        </motion.div>
      </div>

      {/* Lapisan 3: Canvas gelembung (aktif lembut di balik karang setelah latar naik) */}
      <motion.canvas
        ref={canvasRef}
        id="bubbles-canvas"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: bgActive ? 1 : 0 }}
        transition={{ delay: 1.0, duration: 0.7, ease: 'easeOut' }}
      />

      {/* Lapisan 4: Terumbu karang (menyusul naik dengan jeda 0.25s untuk parallax berlapis) */}
      <div className="bg-layer layer-coral" aria-hidden="true">
        <motion.div
          className="w-full h-full"
          initial={{ y: '115%' }}
          animate={{ y: bgActive ? '0%' : '115%' }}
          transition={{ delay: bgActive ? 0.25 : 0, duration: 1.4, ease: 'easeOut' }}
        >
          <img src={coralImg} alt="" />
        </motion.div>
      </div>

      {/* Lapisan 5: Konten utama */}
      <main className="page-content">
        {/* Tahap 3: Judul mengetik di tengah layar lalu naik mulus ke atas */}
        <motion.h1
          ref={titleRef}
          className="hero-title"
          aria-label="Tantangan Kartu Biner 4-Bit"
          initial={{ opacity: 0, y: centerOffsetY }}
          animate={
            titleStarted
              ? { opacity: 1, y: titleAtTop ? 0 : centerOffsetY }
              : { opacity: 0, y: centerOffsetY }
          }
          transition={{
            opacity: { duration: 0.2, ease: 'easeOut' },
            y: { duration: titleAtTop ? 1.0 : 0, ease: 'easeInOut' },
          }}
        >
          <span className="hero-title-reserve" aria-hidden="true">
            <span>{TITLE_LINE_1}</span>
            <span>{TITLE_LINE_2}</span>
          </span>

          <span className="hero-title-typed">
            <span className="hero-title-line">
              {typedLine1}
              {showCursor && cursorOnLine1 ? (
                <motion.span
                  className="hero-caret"
                  aria-hidden="true"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.75, repeat: Infinity }}
                />
              ) : null}
            </span>
            <span className="hero-title-line">
              {typedLine2}
              {showCursor && !cursorOnLine1 ? (
                <motion.span
                  className="hero-caret"
                  aria-hidden="true"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.75, repeat: Infinity }}
                />
              ) : null}
            </span>
          </span>
        </motion.h1>

        {/* Tahap 4: 4 Kartu Wadah muncul satu per satu dari kiri ke kanan */}
        <section
          className="cards-grid"
          aria-label="Kartu nilai tempat biner 4 bit"
          style={{ pointerEvents: cardsActive ? 'auto' : 'none' }}
        >
          {[8, 4, 2, 1].map((bitValue, idx) => (
            <motion.div
              key={bitValue}
              className="w-full flex justify-center"
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={
                cardsActive
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 24, scale: 0.92 }
              }
              transition={{
                delay: cardsActive ? idx * 0.32 : 0,
                duration: 0.65,
                ease: 'easeOut',
              }}
            >
              <ContainerCard
                bitValue={bitValue}
                mode="display"
                isOn
                size="fluid"
              />
            </motion.div>
          ))}
        </section>

        {/* Tahap 5a: Kartu Tujuan Pembelajaran */}
        <motion.section
          className="goal-wrapper"
          aria-labelledby="goal-heading"
          initial={{ opacity: 0, y: 22 }}
          animate={goalActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          style={{ pointerEvents: goalActive ? 'auto' : 'none' }}
        >
          <div className="goal-pill-slot">
            <Badge
              id="goal-heading"
              variant="gold"
              size="lg"
              className="goal-badge"
            >
              Tujuan Pembelajaran
            </Badge>
          </div>
          <div className="goal-card">
            <p>
              Ubah kode rahasia komputer (biner 4-bit) menjadi angka biasa lewat misi mengemas buah
              jambu!
            </p>
          </div>
        </motion.section>

        {/* Tahap 5b: Pop-Up membal lembut Tombol Mulai Sekarang */}
        <motion.div
          initial={{ opacity: 0, scale: 0.75 }}
          animate={
            ctaActive
              ? { opacity: [0, 1, 1], scale: [0.75, 1.04, 1] }
              : { opacity: 0, scale: 0.75 }
          }
          transition={{
            duration: 0.65,
            times: [0, 0.65, 1],
            ease: 'easeOut',
          }}
          style={{ pointerEvents: ctaActive ? 'auto' : 'none' }}
        >
          <Button
            variant="primary"
            size="lg"
            id="start-btn"
            onClick={handleStartClick}
            leftIcon={<Play className="w-5 h-5 fill-current" />}
            className="landing-cta-btn"
          >
            Mulai Sekarang
          </Button>
        </motion.div>
      </main>

      {/* Tombol Kredit di pojok kiri atas agar tidak memengaruhi tinggi 1 layar Beranda */}
      <motion.div
        className="fixed top-3 left-3 sm:top-4 sm:left-4 z-30"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: goalActive ? 1 : 0, y: goalActive ? 0 : -10 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        style={{ pointerEvents: goalActive ? 'auto' : 'none' }}
      >
        <Button
          variant="outline"
          size="sm"
          id="credits-btn"
          leftIcon={<Info className="w-4 h-4" />}
          onClick={() => {
            soundManager.playSfx('click-start');
            setShowCreditsModal(true);
          }}
        >
          Kredit
        </Button>
      </motion.div>

      {/* Modal Kredit, Lisensi, & Rujukan Materi */}
      <Modal
        open={showCreditsModal}
        onClose={() => setShowCreditsModal(false)}
        titleId="credits-modal-title"
        className="max-w-lg text-left"
      >
        <div className="space-y-4 max-h-[75dvh] overflow-y-auto pr-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FACC15] border-2 border-[#B45309] shadow-[0_3px_0_#B45309] text-[#2B1400] shrink-0">
              <Info className="w-5 h-5" />
            </span>
            <div>
              <Heading as="h2" id="credits-modal-title" className="text-slate-900">
                Kredit &amp; Rujukan Materi
              </Heading>
              <Text variant="small" className="text-slate-600">
                Tantangan Kartu Biner 4-Bit • Informatika SMP Kelas VII
              </Text>
            </div>
          </div>

          <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
            <div className="rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 p-3 space-y-1">
              <p className="font-black text-slate-900">Pengembang &amp; Sasaran Media</p>
              <p>
                Putu Agus Sumerta Yasa • Media edukasi Informatika kelas VII SMP Negeri 4 Singaraja
                (<span className="font-mono text-xs">belajarbiner.sumestawsome.xyz</span>).
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 p-3 space-y-1">
              <p className="font-black text-slate-900">Ilustrasi Visual &amp; Ikon Antarmuka</p>
              <p>
                Ilustrasi SVG dikembangkan oleh Putu Agus Sumerta Yasa dengan bantuan kecerdasan
                buatan generatif dan diimplementasikan melalui komponen React. Ikon antarmuka
                menggunakan pustaka <strong>Lucide React</strong> (lisensi ISC).
              </p>
              <p className="text-xs text-slate-600">
                Ketiga gambar latar PNG bertema bawah laut (<em>Underwater Flower Light Rays</em>,{' '}
                <em>Pineapple House on a Grassy Hill</em>, dan{' '}
                <em>Vibrant Underwater Coral Border</em>) dibuat dengan bantuan AI generatif untuk
                kebutuhan visual media pembelajaran.
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 p-3 space-y-1">
              <p className="font-black text-slate-900">Lisensi Tipografi (SIL OFL 1.1)</p>
              <p>
                <strong>Dela Gothic One</strong> (SIL OFL 1.1, arsip di <code>public/fonts/OFL.txt</code>),{' '}
                <strong>Nunito</strong> &amp; <strong>JetBrains Mono</strong> (SIL OFL 1.1 via bundel
                luring <code>@fontsource</code>).
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 p-3 space-y-1.5">
              <p className="font-black text-slate-900">Musik &amp; Efek Suara (Pixabay)</p>
              <p>
                Seluruh 11 berkas audio berasal dari{' '}
                <a
                  href="https://pixabay.com/service/license-summary/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#9A4D00] underline hover:text-[#2B1400]"
                >
                  Pixabay Content License
                </a>{' '}
                (bebas royalti, boleh disunting/loop untuk media non-komersial &amp; edukasi).
              </p>
              <details className="pt-1">
                <summary className="cursor-pointer font-extrabold text-[#9A4D00] select-none hover:underline">
                  Lihat Rincian 11 Sumber Audio Pixabay
                </summary>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-700 border-t border-slate-200 pt-2">
                  {AUDIO_CREDITS.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-1">
                      <span>
                        <strong>{item.title}</strong> ({item.creator}, ID {item.id}) — {item.role}
                      </span>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono font-bold text-[#9A4D00] underline shrink-0"
                      >
                        Pixabay ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </div>

            <div className="rounded-2xl bg-[#FFF7ED] border-2 border-[#FF8F00]/40 p-3 space-y-1">
              <p className="font-black text-[#9A4D00]">Rujukan Materi Pembelajaran</p>
              <ul className="list-disc pl-4 space-y-1 text-xs">
                <li>
                  Wijanto, Maresha Caroline, dkk. (2021).{' '}
                  <strong>Informatika untuk SMP Kelas VII</strong>. Pusat Kurikulum dan Perbukuan
                  Kemendikbudristek. ISBN 978-602-244-428-2 (Jilid 1) / 978-602-244-427-5.
                </li>
                <li>
                  Bell, Tim, Ian H. Witten, &amp; Mike Fellows.{' '}
                  <a
                    href="https://csunplugged.org/en/topics/binary-numbers/"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-[#9A4D00] underline"
                  >
                    CS Unplugged: Binary Numbers
                  </a>{' '}
                  (Lisensi CC BY-NC-SA).
                </li>
              </ul>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            fullWidth
            id="credits-close-btn"
            onClick={() => {
              soundManager.playSfx('click-start');
              setShowCreditsModal(false);
            }}
          >
            Tutup
          </Button>
        </div>
      </Modal>
    </div>
  );
}
