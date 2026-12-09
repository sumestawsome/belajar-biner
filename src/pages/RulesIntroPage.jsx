import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Equal,
  Package,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AudioControlButton from '@/components/AudioControlButton';
import { soundManager } from '@/utils/soundManager';
import {
  Badge,
  BinaryDigit,
  Button,
  Card,
  CardBody,
  ContainerCard,
  ContainerIllustration,
  Heading,
  ProgressBar,
  Text,
} from '@/components/ui';

const STEP_LABELS = {
  1: 'Cerita & Persamaan Wadah',
  2: '4 Wadah Nilai Tempat',
  3: 'Aturan Kode Biner 1 & 0',
};

const EQUATION_CARDS = [
  {
    id: 'eq-1',
    leftBit: 1,
    rightBit: 2,
    caption: '2 Biji = 1 Plastik',
    hint: '2 buah jambu satuan dikemas jadi 1 plastik.',
  },
  {
    id: 'eq-2',
    leftBit: 2,
    rightBit: 4,
    caption: '2 Plastik = 1 Kantong',
    hint: '2 plastik jambu dimasukkan ke 1 kantong.',
  },
  {
    id: 'eq-3',
    leftBit: 4,
    rightBit: 8,
    caption: '2 Kantong = 1 Boks',
    hint: '2 kantong jambu disusun ke dalam 1 boks.',
  },
];

const PLACE_VALUE_CONTAINERS = [
  {
    bitValue: 8,
    label: 'Boks (8)',
    equivalent: 'Berisi 2 kantong jambu (artinya 4 plastik atau 8 biji jambu).',
  },
  {
    bitValue: 4,
    label: 'Kantong (4)',
    equivalent: 'Berisi 2 plastik jambu (artinya 4 biji jambu).',
  },
  {
    bitValue: 2,
    label: 'Plastik (2)',
    equivalent: 'Berisi 2 biji jambu.',
  },
  {
    bitValue: 1,
    label: 'Biji (1)',
    equivalent: '1 biji jambu satuan (satuan terkecil).',
  },
];

/**
 * Kartu persamaan animasi otomatis 2 siklus, lalu diam menampilkan persamaan lengkap.
 * Klik seluruh area kartu untuk memutar ulang 2 siklus animasi dari awal.
 */
function AnimatedEquationCard({ eq, index }) {
  const [runId, setRunId] = useState(0);
  const [phase, setPhase] = useState('left-1');

  useEffect(() => {
    let cancelled = false;
    let timerId = null;

    const schedule = (delay, fn) => {
      timerId = setTimeout(() => {
        if (!cancelled) fn();
      }, delay);
    };

    const runCycle = (cycleNumber, startDelay) => {
      schedule(startDelay, () => {
        // a. Awal siklus: wadah kanan kosong, muncul wadah kiri ke-1
        setPhase('left-1');
        // b. Jeda 0.35s, muncul wadah kiri ke-2
        schedule(350, () => {
          setPhase('left-2');
          // c. Jeda tahan 1.5s agar kedua wadah kiri terlihat jelas
          schedule(1500, () => {
            // d. Kedua wadah kiri mengecil & menghilang (0.4s)
            setPhase('packing');
            soundManager.playSfx('swish-kemas');
            schedule(400, () => {
              // Wadah hasil di kanan muncul membal (0 -> 1.15 -> 1)
              setPhase('packed');
              // e. Jeda tahan wadah kanan selama 2.5s
              schedule(2500, () => {
                if (cycleNumber < 2) {
                  runCycle(cycleNumber + 1, 0);
                } else {
                  setPhase('done');
                }
              });
            });
          });
        });
      });
    };

    if (runId === 0) {
      runCycle(1, index * 450);
    } else {
      setPhase('reset');
      runCycle(1, 220);
    }

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, [runId, index]);

  const showLeft1 = phase === 'done' || phase === 'left-1' || phase === 'left-2';
  const showLeft2 = phase === 'done' || phase === 'left-2';
  const showRight = phase === 'done' || phase === 'packed';
  const isDone = phase === 'done';

  const handleReplay = () => {
    setRunId((n) => n + 1);
  };

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={eq.caption}
      onClick={handleReplay}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleReplay();
        }
      }}
      className="bg-white border-2 border-[#B45309]/40 shadow-[0_4px_0_#E2E8F0] hover:border-[#FF8F00] transition-colors cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FF8F00]/30"
    >
      <CardBody className="p-4 sm:p-5 flex flex-col items-center text-center gap-3">
        <Badge variant="primary" size="sm">
          Persamaan {index + 1}
        </Badge>

        {/* Baris Ilustrasi: [Wadah Kiri 1 + Wadah Kiri 2] = [Wadah Kanan] */}
        <div className="w-full rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 px-2.5 py-4 flex items-center justify-center gap-2">
          <div className="w-[120px] sm:w-[134px] h-[46px] flex items-center justify-center gap-1">
            {/* Sub-slot Kiri 1 */}
            <div className="relative w-[58px] sm:w-[64px] h-[44px] flex items-center justify-center">
              <span
                className="absolute w-11 h-8 rounded-lg border-2 border-dashed border-amber-300/60 bg-amber-50/35"
                aria-hidden="true"
              />
              <AnimatePresence>
                {showLeft1 ? (
                  <motion.div
                    key={`${eq.id}-l1`}
                    initial={isDone ? { scale: 0.8, opacity: 0 } : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0, transition: { duration: 0.4, ease: 'easeIn' } }}
                    transition={{ duration: isDone ? 0.35 : 0.25, ease: 'easeOut' }}
                    className="relative z-10"
                  >
                    <ContainerIllustration bitValue={eq.leftBit} size="xs" isOn />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Sub-slot Kiri 2 */}
            <div className="relative w-[58px] sm:w-[64px] h-[44px] flex items-center justify-center">
              <span
                className="absolute w-11 h-8 rounded-lg border-2 border-dashed border-amber-300/60 bg-amber-50/35"
                aria-hidden="true"
              />
              <AnimatePresence>
                {showLeft2 ? (
                  <motion.div
                    key={`${eq.id}-l2`}
                    initial={isDone ? { scale: 0.8, opacity: 0 } : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0, transition: { duration: 0.4, ease: 'easeIn' } }}
                    transition={{ duration: isDone ? 0.35 : 0.25, ease: 'easeOut' }}
                    className="relative z-10"
                  >
                    <ContainerIllustration bitValue={eq.leftBit} size="xs" isOn />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>

          <span
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#FACC15] border-2 border-[#B45309] text-[#422006] shrink-0"
            aria-label="sama dengan"
          >
            <Equal className="w-3.5 h-3.5" strokeWidth={3} />
          </span>

          {/* Slot Kanan: Wadah Hasil Gabungan */}
          <div className="relative w-[62px] sm:w-[68px] h-[46px] flex items-center justify-center">
            <span
              className="absolute w-12 h-9 rounded-xl border-2 border-dashed border-slate-300/75 bg-white/70"
              aria-hidden="true"
            />
            <AnimatePresence>
              {showRight ? (
                <motion.div
                  key={`${eq.id}-right`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.15, 1], opacity: 1 }}
                  exit={{ scale: 0, opacity: 0, transition: { duration: 0.16 } }}
                  transition={{
                    scale: { type: 'spring', stiffness: 420, damping: 14, duration: 0.5 },
                    opacity: { duration: 0.18 },
                  }}
                  className="relative z-10 flex items-center justify-center"
                >
                  <ContainerIllustration bitValue={eq.rightBit} size="xs" isOn />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-base font-black text-slate-900 font-sans">{eq.caption}</p>
          <Text variant="muted" className="text-xs">
            {eq.hint}
          </Text>
        </div>
      </CardBody>
    </Card>
  );
}

export default function RulesIntroPage() {
  const navigate = useNavigate();
  const [subStep, setSubStep] = useState(1);
  const [demoOn, setDemoOn] = useState(true);

  const goToStep = (nextStep) => {
    soundManager.playSfx('click-start');
    setSubStep(nextStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24 sm:pb-16">
      {/* Header Top Bar: Kembali ke Beranda + Progres Sub-Langkah */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-2.5">
            <Link to="/" onClick={() => soundManager.playSfx('click-start')}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Beranda
              </Button>
            </Link>
            <Badge variant="primary" size="md" icon={<BookOpen className="w-3.5 h-3.5" />}>
              Aturan Wadah • {subStep}/3
            </Badge>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="flex-1 sm:w-72">
              <ProgressBar
                value={subStep}
                max={3}
                label={`Langkah ${subStep}/3 — ${STEP_LABELS[subStep]}`}
                showRatio
                size="md"
              />
            </div>
            <AudioControlButton inline />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* =====================================================
            SUB-LANGKAH 1: Cerita Pengantar & Animasi Persamaan
            ===================================================== */}
        {subStep === 1 ? (
          <section aria-labelledby="step1-heading" className="space-y-6">
            <Card variant="tactile">
              <CardBody className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#FFF7ED] border-2 border-[#FF8F00] text-[#B45309] shrink-0">
                      <Package className="w-5 h-5" />
                    </span>
                    <div>
                      <Text variant="label" className="text-[#B45309]">
                        Sub-Langkah 1 dari 3 • Cerita Pengantar
                      </Text>
                      <Heading as="h1" id="step1-heading">
                        Aturan Mengemas Buah Jambu
                      </Heading>
                    </div>
                  </div>
                  <Badge variant="gold" size="md" icon={<Sparkles className="w-3.5 h-3.5" />}>
                    Aturan ×2
                  </Badge>
                </div>

                <Text variant="body" className="text-slate-700 text-base">
                  Bayangkan kamu membantu mengemas panen buah jambu memakai{' '}
                  <strong>4 ukuran wadah</strong>. Setiap wadah hanya boleh diisi{' '}
                  <strong>2 kali lipat</strong> dari wadah sebelumnya: setiap{' '}
                  <strong>2 Biji</strong> dikemas menjadi <strong>1 Plastik</strong>,{' '}
                  <strong>2 Plastik</strong> menjadi <strong>1 Kantong</strong>, dan{' '}
                  <strong>2 Kantong</strong> menjadi <strong>1 Boks</strong>.
                </Text>
              </CardBody>
            </Card>

            {/* 3 Kartu Persamaan Visual (2 siklus otomatis) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {EQUATION_CARDS.map((eq, idx) => (
                <AnimatedEquationCard key={eq.id} eq={eq} index={idx} />
              ))}
            </div>
          </section>
        ) : null}

        {/* =====================================================
            SUB-LANGKAH 2: 4 Wadah Nilai Tempat (8 - 4 - 2 - 1)
            ===================================================== */}
        {subStep === 2 ? (
          <section aria-labelledby="step2-heading" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Text variant="label" className="text-[#B45309]">
                  Sub-Langkah 2 dari 3 • Nilai Tempat Biner
                </Text>
                <Heading as="h1" id="step2-heading">
                  4 Wadah Nilai Tempat <span className="whitespace-nowrap">(8 - 4 - 2 - 1)</span>
                </Heading>
                <Text variant="muted">
                  Dari kanan ke kiri, isi setiap wadah selalu dikali dua (
                  <span className="font-mono font-bold text-[#B45309]">×2</span>).
                </Text>
              </div>
              <Badge variant="gold" size="md">
                Urutan: 8 • 4 • 2 • 1
              </Badge>
            </div>

            <Card variant="tactile">
              <CardBody className="p-4 sm:p-6 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex lg:flex-row lg:items-center lg:justify-center gap-3.5 lg:gap-2.5">
                  {PLACE_VALUE_CONTAINERS.map((item, idx) => (
                    <div key={item.bitValue} className="flex items-center justify-center lg:gap-2.5">
                      <ContainerCard
                        bitValue={item.bitValue}
                        mode="display"
                        isOn
                        size="sm"
                        className="w-full max-w-[164px] lg:w-auto"
                      />
                      {idx < PLACE_VALUE_CONTAINERS.length - 1 ? (
                        <div className="hidden lg:flex items-center justify-center shrink-0">
                          <Badge
                            variant="gold"
                            size="md"
                            className="font-mono font-black tracking-tight"
                            aria-label="Kelipatan dua kali lipat dari kanan ke kiri"
                          >
                            ← ×2
                          </Badge>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>

                <div className="flex lg:hidden flex-wrap items-center justify-center gap-1.5">
                  <Badge variant="placeValue" size="sm">8 Boks</Badge>
                  <Badge variant="gold" size="sm" className="font-mono">← ×2</Badge>
                  <Badge variant="placeValue" size="sm">4 Kantong</Badge>
                  <Badge variant="gold" size="sm" className="font-mono">← ×2</Badge>
                  <Badge variant="placeValue" size="sm">2 Plastik</Badge>
                  <Badge variant="gold" size="sm" className="font-mono">← ×2</Badge>
                  <Badge variant="placeValue" size="sm">1 Biji</Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                  {PLACE_VALUE_CONTAINERS.map((item) => (
                    <div
                      key={item.bitValue}
                      className="rounded-2xl bg-[#F1F5F9] border-2 border-slate-200 p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-black text-slate-900 font-sans">
                          {item.label}
                        </span>
                        <Badge variant="placeValue" size="sm">
                          {item.bitValue}
                        </Badge>
                      </div>
                      <Text variant="small" className="text-slate-600 leading-snug">
                        {item.equivalent}
                      </Text>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          </section>
        ) : null}

        {/* =====================================================
            SUB-LANGKAH 3: Aturan Kode Biner 1 dan 0
            ===================================================== */}
        {subStep === 3 ? (
          <section aria-labelledby="step3-heading" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Text variant="label" className="text-[#B45309]">
                  Sub-Langkah 3 dari 3 • Saklar Biner
                </Text>
                <Heading as="h1" id="step3-heading">
                  Aturan Kode Biner 1 dan 0
                </Heading>
                <Text variant="muted">
                  Komputer hanya memakai dua angka:{' '}
                  <strong className="font-mono text-[#B45309]">1</strong> untuk menyala (ON) dan{' '}
                  <strong className="font-mono text-slate-600">0</strong> untuk padam (OFF).
                </Text>
              </div>
              <Button
                variant="outline"
                size="sm"
                id="toggle-demo-btn"
                onClick={() => {
                  soundManager.playSfx('switch-toggle');
                  setDemoOn((v) => !v);
                }}
                leftIcon={
                  demoOn ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />
                }
              >
                Coba Saklar: {demoOn ? 'ON (1)' : 'OFF (0)'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card
                className={`transition-all duration-150 ${
                  demoOn
                    ? 'border-[#B45309] bg-[#FFF7ED]/70 shadow-[0_4px_0_#B45309]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <CardBody className="p-5 flex items-center gap-4">
                  <BinaryDigit
                    value={1}
                    state="on"
                    size="lg"
                    onClick={() => {
                      soundManager.playSfx('switch-toggle');
                      setDemoOn(true);
                    }}
                    aria-label="Contoh bit 1 menyala"
                  />
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary" size="md">
                        ON (1)
                      </Badge>
                      <Text variant="label" className="text-[#B45309]">
                        Saklar Menyala
                      </Text>
                    </div>
                    <Text variant="body" className="text-sm">
                      Wadah terisi buah jambu, sehingga{' '}
                      <strong>nilai wadah ikut dijumlahkan ke total</strong>.
                    </Text>
                  </div>
                </CardBody>
              </Card>

              <Card
                className={`transition-all duration-150 ${
                  !demoOn
                    ? 'border-[#64748B] bg-[#F1F5F9] shadow-[0_4px_0_#64748B]'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <CardBody className="p-5 flex items-center gap-4">
                  <BinaryDigit
                    value={0}
                    state="off"
                    size="lg"
                    onClick={() => {
                      soundManager.playSfx('switch-toggle');
                      setDemoOn(false);
                    }}
                    aria-label="Contoh bit 0 padam"
                  />
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="off" size="md">
                        OFF (0)
                      </Badge>
                      <Text variant="label" className="text-slate-600">
                        Saklar Padam
                      </Text>
                    </div>
                    <Text variant="body" className="text-sm">
                      Wadah kosong (tidak dipakai), sehingga nilainya dianggap{' '}
                      <strong>0</strong> saat dijumlahkan.
                    </Text>
                  </div>
                </CardBody>
              </Card>
            </div>
          </section>
        ) : null}

        {/* Navigasi Sub-Langkah di Bagian Bawah */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <div>
            {subStep > 1 ? (
              <Button
                variant="outline"
                size="lg"
                id="prev-step-btn"
                leftIcon={<ArrowLeft className="w-5 h-5" />}
                onClick={() => goToStep(subStep - 1)}
                className="w-full sm:w-auto"
              >
                Sebelumnya
              </Button>
            ) : null}
          </div>

          <Button
            variant="primary"
            size="lg"
            id="next-step-btn"
            rightIcon={<ArrowRight className="w-5 h-5" />}
            onClick={() => {
              if (subStep < 3) {
                goToStep(subStep + 1);
              } else {
                soundManager.playSfx('click-start');
                navigate('/simulasi');
              }
            }}
            className="w-full sm:w-auto"
          >
            Selanjutnya
          </Button>
        </div>
      </main>
    </div>
  );
}
