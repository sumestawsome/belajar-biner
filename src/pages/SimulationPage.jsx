import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Gauge,
  Layers,
  Pause,
  Play,
  RotateCcw,
  StepForward,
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
  ContainerIllustration,
  Heading,
  ProgressBar,
  Text,
} from '@/components/ui';

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8];

const SPEEDS = {
  slow: { label: 'Pelan', ms: 2500 },
  normal: { label: 'Normal', ms: 1400 },
};

const BINARY_COLUMNS = [
  { bitValue: 8, name: 'Boks', index: 0 },
  { bitValue: 4, name: 'Kantong', index: 1 },
  { bitValue: 2, name: 'Plastik', index: 2 },
  { bitValue: 1, name: 'Biji', index: 3 },
];

/**
 * Menyusun daftar langkah simulasi pengemasan bertahap untuk angka 1..8.
 */
function buildSimulationSteps(targetCount) {
  let seeds = Array.from({ length: targetCount }, (_, i) => `seed-${targetCount}-${i + 1}`);
  let plastics = [];
  let bags = [];
  let boxes = [];

  let plasticSeq = 0;
  let bagSeq = 0;
  let boxSeq = 0;

  const steps = [
    {
      id: 'init',
      label: `Langkah 1: Siapkan ${targetCount} biji jambu`,
      seeds: [...seeds],
      plastics: [],
      bags: [],
      boxes: [],
      binaryDone: false,
      finalBits: [0, 0, 0, 0],
    },
  ];

  let stepCounter = 2;

  while (seeds.length >= 2) {
    seeds = seeds.slice(2);
    plasticSeq += 1;
    plastics = [...plastics, `plastic-${targetCount}-${plasticSeq}`];

    steps.push({
      id: `pack-plastic-${plasticSeq}`,
      label: `Langkah ${stepCounter}: Kemas 2 biji menjadi 1 plastik`,
      seeds: [...seeds],
      plastics: [...plastics],
      bags: [...bags],
      boxes: [...boxes],
      binaryDone: false,
      finalBits: [0, 0, 0, 0],
    });
    stepCounter += 1;

    if (plastics.length === 2) {
      plastics = [];
      bagSeq += 1;
      bags = [...bags, `bag-${targetCount}-${bagSeq}`];

      steps.push({
        id: `merge-bag-${bagSeq}`,
        label: `Langkah ${stepCounter}: Gabungkan 2 plastik menjadi 1 kantong`,
        seeds: [...seeds],
        plastics: [...plastics],
        bags: [...bags],
        boxes: [...boxes],
        binaryDone: false,
        finalBits: [0, 0, 0, 0],
      });
      stepCounter += 1;

      if (bags.length === 2) {
        bags = [];
        boxSeq += 1;
        boxes = [...boxes, `box-${targetCount}-${boxSeq}`];

        steps.push({
          id: `merge-box-${boxSeq}`,
          label: `Langkah ${stepCounter}: Gabungkan 2 kantong menjadi 1 boks`,
          seeds: [...seeds],
          plastics: [...plastics],
          bags: [...bags],
          boxes: [...boxes],
          binaryDone: false,
          finalBits: [0, 0, 0, 0],
        });
        stepCounter += 1;
      }
    }
  }

  const finalBits = [boxes.length, bags.length, plastics.length, seeds.length];

  steps.push({
    id: 'done',
    label: 'Selesai: Susun hasil ke papan biner!',
    seeds: [...seeds],
    plastics: [...plastics],
    bags: [...bags],
    boxes: [...boxes],
    binaryDone: true,
    finalBits,
  });

  return steps;
}

export default function SimulationPage() {
  const navigate = useNavigate();
  const [selectedNumber, setSelectedNumber] = useState(5);
  const [speedKey, setSpeedKey] = useState('normal');
  const [stepIndex, setStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [replayNonce, setReplayNonce] = useState(0);

  const steps = useMemo(() => buildSimulationSteps(selectedNumber), [selectedNumber]);
  const currentStep = steps[Math.min(stepIndex, steps.length - 1)];
  const isFinished = stepIndex >= steps.length - 1;

  useEffect(() => {
    if (!isAutoPlaying || isFinished) return undefined;

    const timerId = setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, SPEEDS[speedKey].ms);

    return () => clearTimeout(timerId);
  }, [isAutoPlaying, isFinished, stepIndex, speedKey, steps.length, replayNonce]);

  // Putar swish-kemas setiap memasuki tahap pengemasan atau penggabungan wadah
  useEffect(() => {
    if (currentStep.id.startsWith('pack-') || currentStep.id.startsWith('merge-')) {
      soundManager.playSfx('swish-kemas');
    }
  }, [currentStep.id, replayNonce]);

  const handleSelectNumber = (num) => {
    soundManager.playSfx('click-start');
    setSelectedNumber(num);
    setStepIndex(0);
    setIsAutoPlaying(true);
    setReplayNonce((n) => n + 1);
  };

  const handleReplay = () => {
    soundManager.playSfx('click-start');
    setStepIndex(0);
    setIsAutoPlaying(true);
    setReplayNonce((n) => n + 1);
  };

  const handleNextStepManual = () => {
    soundManager.playSfx('click-start');
    setIsAutoPlaying(false);
    setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const handleToggleAutoPlay = () => {
    soundManager.playSfx('click-start');
    if (isFinished) {
      setStepIndex(0);
      setIsAutoPlaying(true);
      setReplayNonce((n) => n + 1);
      return;
    }
    setIsAutoPlaying((prev) => !prev);
  };

  const displayedBits = currentStep.binaryDone ? currentStep.finalBits : [0, 0, 0, 0];
  const binaryCode = displayedBits.join('');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24 sm:pb-14">
      {/* Header Atas */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-2.5">
            <Link to="/aturan" onClick={() => soundManager.playSfx('click-start')}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Aturan Wadah
              </Button>
            </Link>
            <Badge variant="primary" size="md" icon={<Layers className="w-3.5 h-3.5" />}>
              Simulasi Bertahap
            </Badge>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="flex-1 sm:w-72">
              <ProgressBar
                value={2}
                max={4}
                label="Tahap 2/4 - Simulasi Kemas Bertahap"
                showRatio
                size="md"
              />
            </div>
            <AudioControlButton inline />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* 1. Panel Pemilih Angka (1-8) & Kecepatan */}
        <Card variant="tactile">
          <CardBody className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <Text variant="label" className="text-[#B45309]">
                  Pilih Jumlah Buah Jambu (1–8)
                </Text>
                <Heading as="h1">Simulasi Kemas Bertahap</Heading>
              </div>

              {/* Toggle Kecepatan Animasi */}
              <div className="inline-flex items-center gap-1.5 self-start sm:self-auto bg-[#F1F5F9] border-2 border-slate-200 rounded-2xl p-1">
                <span className="inline-flex items-center gap-1 px-2 text-xs font-extrabold text-slate-500">
                  <Gauge className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>Kecepatan:</span>
                </span>
                {(['slow', 'normal']).map((key) => (
                  <Button
                    key={key}
                    size="sm"
                    variant={speedKey === key ? 'primary' : 'ghost'}
                    onClick={() => setSpeedKey(key)}
                    aria-pressed={speedKey === key}
                  >
                    {SPEEDS[key].label}
                  </Button>
                ))}
              </div>
            </div>

            {/* 8 Tombol Angka 3D (1 sampai 8) */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-2.5">
              {NUMBERS.map((num) => (
                <Button
                  key={num}
                  size="md"
                  variant={selectedNumber === num ? 'primary' : 'outline'}
                  onClick={() => handleSelectNumber(num)}
                  aria-pressed={selectedNumber === num}
                  aria-label={`Pilih angka ${num}`}
                  className="w-full px-0"
                >
                  {num}
                </Button>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* 2. Panggung Simulasi Kemas Bertahap */}
        <section aria-label="Panggung simulasi pengemasan" className="space-y-4">
          {/* Keterangan Langkah Aktif */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-2xl px-4 py-3 shadow-[0_3px_0_#E2E8F0]">
            <div className="flex items-center gap-2.5 min-w-0">
              <Badge variant={currentStep.binaryDone ? 'success' : 'gold'} size="md">
                {stepIndex + 1}/{steps.length}
              </Badge>
              <p
                data-testid="step-caption"
                className="text-sm sm:text-base font-black text-slate-900 font-sans"
              >
                {currentStep.label}
              </p>
            </div>
            <Badge variant="neutral" size="sm" className="font-mono">
              Target: {selectedNumber} biji jambu
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Zona Atas / Kiri: Meja Panen Biji */}
            <Card className="bg-white">
              <CardBody className="p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Text variant="label" className="text-[#15803D]">
                    Zona 1 • Meja Panen Biji
                  </Text>
                  <Badge variant="neutral" size="sm" className="font-mono">
                    Sisa: {currentStep.seeds.length} biji
                  </Badge>
                </div>

                <div
                  data-testid="harvest-zone"
                  className="min-h-[116px] rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 p-3 flex flex-wrap items-center justify-center gap-2"
                >
                  <AnimatePresence mode="popLayout">
                    {currentStep.seeds.map((seedId) => (
                      <motion.div
                        key={seedId}
                        layout
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          layout: { type: 'spring', stiffness: 360, damping: 26 },
                          duration: 0.28,
                        }}
                        className="flex flex-col items-center"
                      >
                        <ContainerIllustration bitValue={1} size="xs" isOn />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {currentStep.seeds.length === 0 && (
                    <p className="text-xs font-bold text-slate-500">
                      Semua biji di meja panen sudah dikemas!
                    </p>
                  )}
                </div>
              </CardBody>
            </Card>

            {/* Zona Tengah / Kanan: Area Hasil Kemasan */}
            <Card className="bg-white">
              <CardBody className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Text variant="label" className="text-[#B45309]">
                    Zona 2 • Area Hasil Kemasan
                  </Text>
                  <Badge variant="primary" size="sm" className="font-mono">
                    {currentStep.boxes.length} Boks • {currentStep.bags.length} Kantong •{' '}
                    {currentStep.plastics.length} Plastik
                  </Badge>
                </div>

                <div
                  data-testid="packed-zone"
                  className="min-h-[116px] rounded-2xl bg-[#FFF7ED]/50 border-2 border-[#FF8F00]/30 p-3 flex flex-wrap items-center justify-center gap-3"
                >
                  <AnimatePresence mode="popLayout">
                    {currentStep.boxes.map((boxId) => (
                      <motion.div
                        key={boxId}
                        layout
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [0, 1.15, 1], opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                        className="flex flex-col items-center gap-1 bg-white border-2 border-[#B45309] rounded-2xl px-2.5 py-1.5 shadow-[0_3px_0_#B45309]"
                      >
                        <ContainerIllustration bitValue={8} size="xs" isOn />
                        <span className="text-xs font-black text-[#B45309]">1 Boks (8)</span>
                      </motion.div>
                    ))}

                    {currentStep.bags.map((bagId) => (
                      <motion.div
                        key={bagId}
                        layout
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [0, 1.15, 1], opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                        className="flex flex-col items-center gap-1 bg-white border-2 border-[#B45309] rounded-2xl px-2.5 py-1.5 shadow-[0_3px_0_#B45309]"
                      >
                        <ContainerIllustration bitValue={4} size="xs" isOn />
                        <span className="text-xs font-black text-[#B45309]">1 Kantong (4)</span>
                      </motion.div>
                    ))}

                    {currentStep.plastics.map((plasticId) => (
                      <motion.div
                        key={plasticId}
                        layout
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [0, 1.15, 1], opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                        className="flex flex-col items-center gap-1 bg-white border-2 border-[#38BDF8] rounded-2xl px-2.5 py-1.5 shadow-[0_3px_0_#0284C7]"
                      >
                        <ContainerIllustration bitValue={2} size="xs" isOn />
                        <span className="text-xs font-black text-sky-700">1 Plastik (2)</span>
                      </motion.div>
                    ))}

                  </AnimatePresence>
                  {currentStep.boxes.length === 0 &&
                    currentStep.bags.length === 0 &&
                    currentStep.plastics.length === 0 && (
                      <p className="text-xs font-bold text-slate-500">
                        Wadah hasil kemasan akan muncul di sini...
                      </p>
                    )}
                </div>
              </CardBody>
            </Card>
          </div>

          {/* Zona Bawah: Papan Hasil Biner 8 - 4 - 2 - 1 */}
          <Card
            className={
              currentStep.binaryDone
                ? 'border-[#15803D] bg-[#F0FDF4]/60 shadow-[0_5px_0_#15803D]'
                : 'border-slate-200 bg-white'
            }
          >
            <CardBody className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Text variant="label" className="text-slate-700">
                  Zona 3 • Papan Hasil Biner (8 - 4 - 2 - 1)
                </Text>
                <Badge variant={currentStep.binaryDone ? 'success' : 'off'} size="sm">
                  {currentStep.binaryDone ? 'Hasil Akhir Tersusun' : 'Sedang Mengemas...'}
                </Badge>
              </div>

              <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-2xl mx-auto">
                {BINARY_COLUMNS.map((col) => {
                  const bit = displayedBits[col.index];
                  return (
                    <div
                      key={col.bitValue}
                      className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 py-2.5 px-1.5"
                    >
                      <span className="text-xs font-extrabold text-slate-700 font-sans">
                        {col.name}
                      </span>
                      <BinaryDigit
                        value={bit}
                        placeValue={col.bitValue}
                        state={bit ? 'on' : 'off'}
                        size="md"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Ringkasan teks hasil di bawah kotak bit */}
              <div
                data-testid="binary-summary"
                className="rounded-2xl bg-[#F1F5F9] border-2 border-slate-200 px-4 py-2.5 text-center font-mono text-xs sm:text-sm font-extrabold text-slate-800"
              >
                {displayedBits[0]} Boks, {displayedBits[1]} Kantong, {displayedBits[2]} Plastik,{' '}
                {displayedBits[3]} Biji ={' '}
                <span
                  className={`inline-block px-2 py-0.5 rounded-lg border-2 ml-1 ${
                    currentStep.binaryDone
                      ? 'bg-[#FACC15] text-[#422006] border-[#B45309]'
                      : 'bg-white text-slate-500 border-slate-300'
                  }`}
                >
                  {binaryCode}
                </span>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* 3. Bar Tombol Kontrol Bawah */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5">
            <Button
              variant="outline"
              size="md"
              id="toggle-autoplay-btn"
              disabled={isFinished}
              leftIcon={isAutoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              onClick={handleToggleAutoPlay}
              aria-pressed={!isAutoPlaying}
            >
              {isAutoPlaying ? 'Jeda' : 'Lanjut'}
            </Button>
            <Button
              variant="outline"
              size="md"
              id="replay-sim-btn"
              leftIcon={<RotateCcw className="w-4 h-4" />}
              onClick={handleReplay}
            >
              Ulangi Animasi
            </Button>
            <Button
              variant="outline"
              size="md"
              id="manual-next-btn"
              disabled={isFinished}
              leftIcon={<StepForward className="w-4 h-4" />}
              onClick={handleNextStepManual}
            >
              Langkah Berikutnya
            </Button>
          </div>

          <Button
            variant="primary"
            size="lg"
            id="sim-finish-btn"
            rightIcon={<ArrowRight className="w-5 h-5" />}
            onClick={() => {
              soundManager.playSfx('click-start');
              navigate('/sandbox');
            }}
          >
            Selanjutnya
          </Button>
        </div>
      </main>
    </div>
  );
}
