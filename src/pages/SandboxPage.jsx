import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AudioControlButton from '@/components/AudioControlButton';
import { soundManager } from '@/utils/soundManager';
import {
  Badge,
  Button,
  Card,
  CardBody,
  ContainerCard,
  FormulaBoard,
  Heading,
  ProgressBar,
  Text,
} from '@/components/ui';

const PLACE_VALUES = [8, 4, 2, 1];
const INITIAL_BITS = [0, 0, 0, 0];

export default function SandboxPage() {
  const navigate = useNavigate();
  const [bits, setBits] = useState(INITIAL_BITS);

  const handleToggleBit = (index) => {
    soundManager.playSfx('switch-toggle');
    setBits((prev) => prev.map((bit, idx) => (idx === index ? (bit ? 0 : 1) : bit)));
  };

  const handleReset = () => {
    soundManager.playSfx('click-start');
    setBits(INITIAL_BITS);
  };

  const totalJambu = PLACE_VALUES.reduce((sum, pv, idx) => sum + (bits[idx] ? pv : 0), 0);
  const binaryCode = bits.join('');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24 sm:pb-14">
      {/* Header Atas */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-2.5">
            <Link to="/simulasi" onClick={() => soundManager.playSfx('click-start')}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Simulasi Bertahap
              </Button>
            </Link>
            <Badge variant="primary" size="md" icon={<SlidersHorizontal className="w-3.5 h-3.5" />}>
              Ruang Bebas
            </Badge>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="flex-1 sm:w-72">
              <ProgressBar
                value={3}
                max={4}
                label="Tahap 3/4 - Ruang Simulasi Bebas"
                showRatio
                size="md"
              />
            </div>
            <AudioControlButton inline />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* 1. Kartu Instruksi Eksplorasi */}
        <Card variant="tactile">
          <CardBody className="p-4 sm:p-6 space-y-2.5">
            <Badge variant="gold" size="md" icon={<Compass className="w-3.5 h-3.5" />}>
              Eksplorasi Mandiri
            </Badge>
            <Heading as="h1" className="text-slate-900">
              Ruang Simulasi Bebas
            </Heading>
            <Text variant="body" className="text-slate-600">
              Sekarang giliranmu! Klik saklar pada keempat kartu wadah di bawah bersama teman
              sebangkumu, lalu amati bagaimana hitungan total jambu dan kode binernya berubah
              otomatis.
            </Text>
          </CardBody>
        </Card>

        {/* 2. Deretan 4 Kartu Wadah Interaktif (8 - 4 - 2 - 1) */}
        <section aria-label="Kartu wadah interaktif 4 bit">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {PLACE_VALUES.map((bitValue, idx) => (
              <ContainerCard
                key={bitValue}
                bitValue={bitValue}
                mode="interactive"
                size="fluid"
                isOn={Boolean(bits[idx])}
                onToggle={() => handleToggleBit(idx)}
              />
            ))}
          </div>
        </section>

        {/* 3. Papan Rumus Dua Arah & Tombol Reset (0000) */}
        <section aria-label="Papan rumus biner otomatis" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
            <div className="flex flex-wrap items-center gap-2">
              <Text variant="label" className="text-slate-700">
                Papan Kode Biner &amp; Hitung Total
              </Text>
              <Badge variant="neutral" size="sm" data-testid="sandbox-live-summary">
                Kode: <span className="font-mono font-black ml-1">{binaryCode}</span>
                <span className="mx-1.5 text-slate-400">•</span>
                Total: <span className="font-mono font-black ml-1">{totalJambu} jambu</span>
              </Badge>
            </div>

            <Button
              variant="outline"
              size="sm"
              id="sandbox-reset-btn"
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleReset}
            >
              Reset (0000)
            </Button>
          </div>

          <FormulaBoard bits={bits} onBitClick={handleToggleBit} />
        </section>

        {/* 4. Bar Tombol Aksi Bawah */}
        <div className="flex items-center justify-end pt-2">
          <Button
            variant="primary"
            size="lg"
            id="sandbox-quiz-btn"
            rightIcon={<ArrowRight className="w-5 h-5" />}
            onClick={() => {
              soundManager.playSfx('click-start');
              navigate('/kuis');
            }}
            className="w-full sm:w-auto"
          >
            Mulai Tantangan Kuis
          </Button>
        </div>
      </main>
    </div>
  );
}
