import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Flame,
  HelpCircle,
  Home,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Badge,
  BinaryDigit,
  Button,
  Card,
  CardBody,
  CardHeader,
  ContainerCard,
  CopyButton,
  Divider,
  FeedbackBanner,
  FormulaBoard,
  Heading,
  IconButton,
  ProgressBar,
  StarRating,
  Text,
} from '@/components/ui';

const JUMP_SECTIONS = [
  { id: 'tokens', label: 'Palet & Token' },
  { id: 'typography', label: 'Tipografi & Bit' },
  { id: 'buttons', label: 'Tombol & Salin' },
  { id: 'indicators', label: 'Indikator & Banner' },
  { id: 'binary-game', label: 'Wadah & Papan Rumus' },
];

const COLOR_TOKENS = [
  { name: 'Canvas Utama', token: '--bg-canvas', hex: '#F8FAFC', border: '#CBD5E1', desc: 'Latar halaman belajar & katalog' },
  { name: 'Canvas Subtle', token: '--bg-canvas-subtle', hex: '#F1F5F9', border: '#CBD5E1', desc: 'Panel sekunder & track bar' },
  { name: 'Surface Card', token: '--bg-surface', hex: '#FFFFFF', border: '#CBD5E1', desc: 'Permukaan kartu bersih' },
  { name: 'Primary Orange', token: '--color-primary', hex: '#FF8F00', border: '#B45309', desc: 'Aksi utama & tombol 3D', darkText: false },
  { name: 'Primary Vivid', token: '--color-primary-vivid', hex: '#F97316', border: '#B45309', desc: 'Hover & highlight oranye', darkText: false },
  { name: 'Primary Shadow', token: '--color-primary-shadow', hex: '#B45309', border: '#78350F', desc: 'Stroke & bayangan 3D oranye', darkText: false },
  { name: 'Success Green', token: '--color-success', hex: '#22C55E', border: '#15803D', desc: 'Status benar (shadow #15803D)', darkText: false },
  { name: 'Danger Red', token: '--color-danger', hex: '#EF4444', border: '#B91C1C', desc: 'Status salah (shadow #B91C1C)', darkText: false },
  { name: 'Gold Badge & Star', token: '--color-gold', hex: '#FACC15', border: '#CA8A04', desc: 'Lencana nilai tempat & bintang' },
  { name: 'Muted OFF Slate', token: '--color-off', hex: '#94A3B8', border: '#64748B', desc: 'Status saklar OFF / mati', darkText: false },
];

export default function DesignSystemPage() {
  const [sampleDigit, setSampleDigit] = useState(1);
  const [progressVal, setProgressVal] = useState(3);
  const [starScore, setStarScore] = useState(4);
  const [fixedBanner, setFixedBanner] = useState(null);

  // State interaktif untuk Sandbox Game Biner (8 + 0 + 2 + 1 = 11)
  const [bits, setBits] = useState([1, 0, 1, 1]);
  const [gameStatus, setGameStatus] = useState('default');
  const [cardSize, setCardSize] = useState('md');
  const [cardMode, setCardMode] = useState('interactive');
  const [cardsDisabled, setCardsDisabled] = useState(false);

  const toggleBit = (index) => {
    setBits((prev) => prev.map((b, i) => (i === index ? (b ? 0 : 1) : b)));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24">
      {/* Top Sticky Subheader */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#FF8F00] border-2 border-[#B45309] shadow-[0_3px_0_#B45309] text-[#2B1400] font-mono font-black text-sm group-hover:-translate-y-0.5 transition-transform">
                4B
              </span>
              <span className="font-black text-slate-900 tracking-tight">
                Kartu Biner UI Kit
              </span>
            </Link>
            <Badge variant="primary" size="sm">
              Rounded Neo-Brutalism
            </Badge>
            <Badge variant="gold" size="sm">
              /design-system
            </Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex flex-wrap gap-1">
              {JUMP_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-extrabold text-slate-600 hover:bg-[#FFF7ED] hover:text-[#B45309] transition-colors"
                >
                  {sec.label}
                </a>
              ))}
            </nav>
            <Link to="/">
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}>
                Beranda
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Hero / Section Header */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-[#F1F5F9] border-2 border-slate-200 rounded-3xl p-6 sm:p-7">
          <div className="space-y-1.5 max-w-3xl">
            <Text variant="label" className="text-[#B45309]">
              Design System Reference
            </Text>
            <Heading as="h1">Katalog UI Kit — Tantangan Kartu Biner 4-Bit</Heading>
            <Text variant="muted">
              Fondasi komponen modular di <code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-slate-200">@/components/ui</code>.
              Tema lautan hanya digunakan pada halaman beranda; seluruh antarmuka belajar menggunakan latar terang bersih dengan tombol dan kartu taktil 3D.
            </Text>
          </div>
          <div className="shrink-0">
            <CopyButton
              size="md"
              label="Salin Semua Impor UI"
              text={`import { Badge, BinaryDigit, Button, Card, ContainerCard, CopyButton, FeedbackBanner, FormulaBoard, Heading, IconButton, ProgressBar, StarRating, Text } from '@/components/ui';`}
            />
          </div>
        </section>

        {/* 1. PALET WARNA & TOKENS */}
        <section id="tokens" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading as="h2">1. Palet Warna &amp; Design Tokens</Heading>
            <CopyButton label="Salin Token CSS" text="@import '@/styles/index.css';" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {COLOR_TOKENS.map((item) => (
              <Card key={item.token} className="overflow-hidden">
                <div
                  className="h-20 p-3 flex items-end justify-between border-b-2 border-slate-100"
                  style={{ backgroundColor: item.hex }}
                >
                  <span
                    className={`font-mono text-xs font-extrabold px-2 py-0.5 rounded-lg bg-white/90 text-slate-900 border border-slate-200`}
                  >
                    {item.hex}
                  </span>
                </div>
                <CardBody className="p-3.5 space-y-2">
                  <div>
                    <p className="text-sm font-black text-slate-900">{item.name}</p>
                    <p className="text-xs font-medium text-slate-500">{item.desc}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <code className="text-xs font-mono font-bold text-slate-600 truncate">
                      {item.token}
                    </code>
                    <CopyButton label="Salin" text={item.hex} />
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </section>

        {/* 2. TIPOGRAFI & BINARY DIGIT */}
        <section id="typography" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading as="h2">2. Tipografi &amp; BinaryDigit</Heading>
            <CopyButton text="import { Heading, Text, BinaryDigit } from '@/components/ui';" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex items-center justify-between">
                <Heading as="h4">Hierarki Heading (Dela Gothic) &amp; Text (Nunito + Mono)</Heading>
                <Badge variant="neutral" size="sm">font-display / sans / mono</Badge>
              </CardHeader>
              <CardBody className="space-y-3">
                <Heading as="h1">Heading H1 — Tantangan Biner</Heading>
                <Heading as="h2">Heading H2 — Misi Mengemas Jambu</Heading>
                <Heading as="h3">Heading H3 — Nilai Tempat 4-Bit</Heading>
                <Heading as="h4">Heading H4 — Ringkasan Skor Siswa</Heading>
                <Divider label="Varian Text" />
                <Text variant="body">
                  Body: Ubah kode rahasia komputer (biner 4-bit) menjadi angka biasa lewat misi mengemas buah jambu!
                </Text>
                <Text variant="muted">
                  Muted: Petunjuk tambahan atau keterangan langkah belajar untuk siswa SMP.
                </Text>
                <Text variant="label">Label: Nilai Tempat Biner • Langkah 1 dari 5</Text>
                <Text variant="mono">Mono: 8 + 0 + 2 + 1 = 11 (biner: 1011)</Text>
              </CardBody>
            </Card>

            <Card>
              <CardHeader className="flex items-center justify-between">
                <Heading as="h4">BinaryDigit — Ukuran &amp; Status</Heading>
                <CopyButton text="<BinaryDigit value={1} placeValue={8} state='on' size='md' />" />
              </CardHeader>
              <CardBody className="space-y-5">
                <div>
                  <Text variant="label" className="mb-2.5">Status Visual (ON, OFF, Benar, Salah)</Text>
                  <div className="flex flex-wrap items-end gap-4">
                    <BinaryDigit value={1} placeValue={8} state="on" />
                    <BinaryDigit value={0} placeValue={4} state="off" />
                    <BinaryDigit value={1} placeValue={2} state="correct" />
                    <BinaryDigit value={0} placeValue={1} state="wrong" />
                  </div>
                </div>

                <Divider label="Variasi Ukuran (sm / md / lg)" />

                <div className="flex flex-wrap items-end gap-4">
                  <BinaryDigit value={1} size="sm" placeValue="sm" />
                  <BinaryDigit value={1} size="md" placeValue="md" />
                  <BinaryDigit value={1} size="lg" placeValue="lg" />
                </div>

                <Divider label="Demo Klik Interaktif" />

                <div className="flex items-center gap-4 bg-[#F1F5F9] rounded-2xl p-3.5 border-2 border-slate-200">
                  <BinaryDigit
                    value={sampleDigit}
                    placeValue="Klik bit"
                    onClick={() => setSampleDigit((v) => (v ? 0 : 1))}
                  />
                  <Text variant="muted">
                    Klik kotak angka di samping untuk membalik status <span className="font-mono font-bold text-slate-800">ON (1)</span> dan <span className="font-mono font-bold text-slate-800">OFF (0)</span>.
                  </Text>
                </div>
              </CardBody>
            </Card>
          </div>
        </section>

        {/* 3. TOMBOL & AKSI */}
        <section id="buttons" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading as="h2">3. Tombol 3D Tactile, IconButton &amp; CopyButton</Heading>
            <CopyButton text="import { Button, IconButton, CopyButton } from '@/components/ui';" />
          </div>

          <Card>
            <CardBody className="space-y-6">
              <div>
                <Text variant="label" className="mb-3">5 Varian Tombol 3D (Tekan untuk melihat efek membal :active)</Text>
                <div className="flex flex-wrap items-center gap-3">
                  <Button variant="primary" leftIcon={<Play className="w-4 h-4 fill-current" />}>
                    Mulai Misi (Primary)
                  </Button>
                  <Button variant="success" leftIcon={<Check className="w-4 h-4" />}>
                    Cek Jawaban (Success)
                  </Button>
                  <Button variant="danger" leftIcon={<RotateCcw className="w-4 h-4" />}>
                    Ulangi (Danger)
                  </Button>
                  <Button variant="outline" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Petunjuk (Outline)
                  </Button>
                  <Button variant="ghost">Lewati (Ghost)</Button>
                </div>
              </div>

              <Divider label="Ukuran (sm / md / lg) & Status (Active / Loading / Disabled)" />

              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">Kecil (sm)</Button>
                <Button size="md">Sedang (md)</Button>
                <Button size="lg">Besar (lg)</Button>
                <Button isLoading>Memeriksa...</Button>
                <Button disabled>Terkunci (Disabled)</Button>
                <Button variant="success" disabled>Success Disabled</Button>
              </div>

              <Divider label="IconButton & CopyButton" />

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <IconButton variant="primary" size="md" ariaLabel="Beranda" icon={<Home className="w-5 h-5" />} />
                  <IconButton variant="success" size="md" ariaLabel="Selesai" icon={<Check className="w-5 h-5" />} />
                  <IconButton variant="danger" size="md" ariaLabel="Reset" icon={<RotateCcw className="w-5 h-5" />} />
                  <IconButton variant="outline" size="sm" ariaLabel="Suara" icon={<Volume2 className="w-4 h-4" />} />
                  <IconButton variant="ghost" size="sm" ariaLabel="Bantuan" icon={<HelpCircle className="w-4 h-4" />} />
                  <IconButton variant="outline" size="lg" disabled ariaLabel="Nonaktif" icon={<Award className="w-5 h-5" />} />
                </div>

                <div className="flex flex-wrap items-center gap-2.5 bg-[#F1F5F9] px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 max-w-full">
                  <code className="font-mono text-xs font-bold text-slate-700 break-all">
                    {'<Button variant="primary">Cek</Button>'}
                  </code>
                  <CopyButton text='<Button variant="primary">Cek</Button>' label="Salin JSX" />
                </div>
              </div>
            </CardBody>
          </Card>
        </section>

        {/* 4. INDIKATOR & UMPAN BALIK */}
        <section id="indicators" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading as="h2">4. Badge, ProgressBar, StarRating &amp; FeedbackBanner</Heading>
            <CopyButton text="import { Badge, ProgressBar, StarRating, FeedbackBanner } from '@/components/ui';" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="flex items-center justify-between">
                <Heading as="h4">Badge Nilai Tempat &amp; Status Misi</Heading>
                <CopyButton text="<Badge variant='placeValue'>8</Badge>" />
              </CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <Text variant="label" className="mb-2">Lencana Nilai Tempat (8 - 4 - 2 - 1)</Text>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge variant="placeValue" size="lg">8</Badge>
                    <Badge variant="placeValue" size="lg">4</Badge>
                    <Badge variant="placeValue" size="lg">2</Badge>
                    <Badge variant="placeValue" size="lg">1</Badge>
                  </div>
                </div>

                <Divider label="Varian Status Misi" />

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary" icon={<Flame className="w-3.5 h-3.5" />}>Misi Aktif</Badge>
                  <Badge variant="gold" icon={<Sparkles className="w-3.5 h-3.5" />}>Bonus +50 XP</Badge>
                  <Badge variant="success">Jawaban Benar</Badge>
                  <Badge variant="danger">Perlu Perbaikan</Badge>
                  <Badge variant="off">Saklar OFF (0)</Badge>
                  <Badge variant="neutral">Level 1 • Pemula</Badge>
                </div>

                <Divider label="ProgressBar & StarRating Interaktif" />

                <div className="space-y-3">
                  <ProgressBar
                    value={progressVal}
                    max={5}
                    label="Progres Tantangan Kuis"
                    showRatio
                    size="md"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    {[1, 2, 3, 4, 5].map((step) => (
                      <Button
                        key={step}
                        size="sm"
                        variant={progressVal === step ? 'primary' : 'outline'}
                        onClick={() => setProgressVal(step)}
                      >
                        Soal {step}/5
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 bg-[#F1F5F9] rounded-2xl p-3.5 border-2 border-slate-200">
                  <StarRating score={starScore} size="lg" showLabel />
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[0, 1, 2, 3, 4, 5].map((s) => (
                      <Button
                        key={s}
                        size="sm"
                        variant={starScore === s ? 'primary' : 'ghost'}
                        onClick={() => setStarScore(s)}
                      >
                        {s}★
                      </Button>
                    ))}
                  </div>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader className="flex items-center justify-between">
                <Heading as="h4">FeedbackBanner (Benar &amp; Salah ala Duolingo)</Heading>
                <CopyButton text="<FeedbackBanner variant='correct' title='Hebat!' message='1011 = 11 jambu.' onAction={next} />" />
              </CardHeader>
              <CardBody className="space-y-4">
                <FeedbackBanner
                  variant="correct"
                  title="Tepat Sekali! 1011 = 11 Buah Jambu"
                  message="Kamu menyalakan Boks (8) + Plastik (2) + Biji (1) = 11."
                  actionLabel="Soal Berikutnya"
                  onAction={() => setFixedBanner('correct')}
                />

                <FeedbackBanner
                  variant="wrong"
                  title="Hampir Tepat! Jumlahnya Masih 10"
                  message="Targetnya 11 buah jambu. Coba nyalakan wadah bernilai 1!"
                  actionLabel="Coba Lagi"
                  onAction={() => setFixedBanner('wrong')}
                />

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Text variant="muted" className="text-xs">
                    Klik tombol pada banner di atas atau tombol berikut untuk pratinjau banner fixed bawah layar:
                  </Text>
                  <Button size="sm" variant="success" onClick={() => setFixedBanner('correct')}>
                    Preview Banner Benar (Bawah)
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setFixedBanner('wrong')}>
                    Preview Banner Salah (Bawah)
                  </Button>
                </div>
              </CardBody>
            </Card>
          </div>
        </section>

        {/* 5. KOMPONEN KHUSUS GAME BINER */}
        <section id="binary-game" className="scroll-mt-24 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Heading as="h2">5. Komponen Game Biner: ContainerCard &amp; FormulaBoard</Heading>
            <CopyButton text="import { ContainerCard, FormulaBoard } from '@/components/ui';" />
          </div>

          <Card variant="tactile">
            <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <Heading as="h4">Sandbox Interaktif — Klik Kartu Wadah atau Kotak Bit</Heading>
                <Text variant="muted">
                  Uji seluruh status (aktif/ON, nonaktif/OFF, benar, salah, disabled) dan variasi ukuran secara langsung.
                </Text>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(['default', 'correct', 'wrong']).map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant={gameStatus === st ? (st === 'correct' ? 'success' : st === 'wrong' ? 'danger' : 'primary') : 'outline'}
                    onClick={() => setGameStatus(st)}
                  >
                    Status: {st}
                  </Button>
                ))}
                {(['sm', 'md', 'lg']).map((sz) => (
                  <Button
                    key={sz}
                    size="sm"
                    variant={cardSize === sz ? 'primary' : 'ghost'}
                    onClick={() => setCardSize(sz)}
                  >
                    {sz}
                  </Button>
                ))}
                <Button
                  size="sm"
                  variant={cardMode === 'display' ? 'primary' : 'outline'}
                  onClick={() => setCardMode((m) => (m === 'interactive' ? 'display' : 'interactive'))}
                >
                  Mode: {cardMode}
                </Button>
                <Button
                  size="sm"
                  variant={cardsDisabled ? 'danger' : 'outline'}
                  onClick={() => setCardsDisabled((v) => !v)}
                >
                  {cardsDisabled ? 'Disabled: ON' : 'Disabled: OFF'}
                </Button>
              </div>
            </CardHeader>

            <CardBody className="space-y-6 bg-[#F8FAFC] rounded-b-3xl">
              {/* 4 Kartu Wadah (8 - 4 - 2 - 1) */}
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
                {[8, 4, 2, 1].map((pv, idx) => (
                  <ContainerCard
                    key={pv}
                    bitValue={pv}
                    mode={cardMode}
                    isOn={Boolean(bits[idx])}
                    onToggle={() => toggleBit(idx)}
                    status={gameStatus}
                    size={cardSize}
                    disabled={cardsDisabled}
                  />
                ))}
              </div>

              {/* Papan Rumus Otomatis */}
              <FormulaBoard
                bits={bits}
                targetDecimal={11}
                status={gameStatus}
                onBitClick={cardsDisabled ? undefined : toggleBit}
              />
            </CardBody>
          </Card>
        </section>
      </main>

      {fixedBanner ? (
        <FeedbackBanner
          fixed
          variant={fixedBanner}
          title={
            fixedBanner === 'correct'
              ? 'Pratinjau Fixed Banner: Jawaban Benar!'
              : 'Pratinjau Fixed Banner: Jawaban Belum Tepat!'
          }
          message="Banner ini menempel di bagian bawah layar selama sesi kuis."
          actionLabel="Tutup"
          onAction={() => setFixedBanner(null)}
          onClose={() => setFixedBanner(null)}
        />
      ) : null}
    </div>
  );
}
