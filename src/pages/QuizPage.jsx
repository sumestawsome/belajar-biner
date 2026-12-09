import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Home,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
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
  FeedbackBanner,
  Heading,
  ProgressBar,
  StarRating,
  Text,
} from '@/components/ui';

const PLACE_VALUES = [
  { bitValue: 8, name: 'Boks' },
  { bitValue: 4, name: 'Kantong' },
  { bitValue: 2, name: 'Plastik' },
  { bitValue: 1, name: 'Biji' },
];

const INITIAL_BITS = [0, 0, 0, 0];

const QUIZ_QUESTION_BANK = [
  {
    id: 'bank-dec-13',
    category: 'cards',
    type: 'decimal-to-cards',
    prompt: 'Nyalakan kartu wadah untuk mengemas 13 biji jambu!',
    targetDecimal: 13,
    answerBits: [1, 1, 0, 1],
    answerLabel: '1101 (13)',
    explanation: 'Boks (8) + Kantong (4) + Biji (1) = 13.',
  },
  {
    id: 'bank-dec-9',
    category: 'cards',
    type: 'decimal-to-cards',
    prompt: 'Nyalakan kartu wadah untuk mengemas 9 biji jambu!',
    targetDecimal: 9,
    answerBits: [1, 0, 0, 1],
    answerLabel: '1001 (9)',
    explanation: 'Boks (8) + Biji (1) = 9.',
  },
  {
    id: 'bank-dec-11',
    category: 'cards',
    type: 'decimal-to-cards',
    prompt: 'Nyalakan kartu wadah untuk mengemas 11 biji jambu!',
    targetDecimal: 11,
    answerBits: [1, 0, 1, 1],
    answerLabel: '1011 (11)',
    explanation: 'Boks (8) + Plastik (2) + Biji (1) = 11.',
  },
  {
    id: 'bank-dec-14',
    category: 'cards',
    type: 'decimal-to-cards',
    prompt: 'Nyalakan kartu wadah untuk mengemas 14 biji jambu!',
    targetDecimal: 14,
    answerBits: [1, 1, 1, 0],
    answerLabel: '1110 (14)',
    explanation: 'Boks (8) + Kantong (4) + Plastik (2) = 14.',
  },
  {
    id: 'bank-bin-0110',
    category: 'binary-to-decimal',
    type: 'binary-to-decimal',
    badgeLabel: 'Hitung Kode Biner',
    prompt: 'Berapa total jambu dari susunan kartu biner 0110?',
    bits: [0, 1, 1, 0],
    options: [4, 6, 8, 12],
    answerDecimal: 6,
    answerLabel: '0110 = 6',
    explanation: 'Kode 0110 menyalakan Kantong (4) + Plastik (2) = 6.',
  },
  {
    id: 'bank-bin-1010',
    category: 'binary-to-decimal',
    type: 'binary-to-decimal',
    badgeLabel: 'Hitung Kode Biner',
    prompt: 'Berapa total jambu dari susunan kartu biner 1010?',
    bits: [1, 0, 1, 0],
    options: [6, 8, 10, 12],
    answerDecimal: 10,
    answerLabel: '1010 = 10',
    explanation: 'Kode 1010 menyalakan Boks (8) + Plastik (2) = 10.',
  },
  {
    id: 'bank-bin-1111',
    category: 'binary-to-decimal',
    type: 'binary-to-decimal',
    badgeLabel: 'Hitung Kode Biner',
    prompt: 'Berapa total jambu dari susunan kartu biner 1111?',
    bits: [1, 1, 1, 1],
    options: [11, 13, 14, 15],
    answerDecimal: 15,
    answerLabel: '1111 = 15',
    explanation: 'Kode 1111 menyalakan Boks (8) + Kantong (4) + Plastik (2) + Biji (1) = 15.',
  },
  {
    id: 'bank-bin-0101',
    category: 'binary-to-decimal',
    type: 'binary-to-decimal',
    badgeLabel: 'Hitung Kode Biner',
    prompt: 'Berapa total jambu dari susunan kartu biner 0101?',
    bits: [0, 1, 0, 1],
    options: [3, 5, 7, 9],
    answerDecimal: 5,
    answerLabel: '0101 = 5',
    explanation: 'Kode 0101 menyalakan Kantong (4) + Biji (1) = 5.',
  },
  {
    id: 'bank-switch-1000',
    category: 'switch-concept',
    type: 'binary-to-decimal',
    badgeLabel: 'Konsep Saklar ON/OFF',
    prompt: 'Kode biner 1000 berarti saklar wadah mana saja yang menyala (ON = 1)?',
    bits: [1, 0, 0, 0],
    options: ['Biji (1)', 'Plastik (2)', 'Kantong (4)', 'Boks (8)'],
    answerDecimal: 'Boks (8)',
    answerLabel: '1000 = Boks (8)',
    explanation: 'Bit ke-1 dari kiri bernilai 1 untuk Boks (8), sedangkan 4, 2, dan 1 padam (OFF).',
  },
  {
    id: 'bank-switch-0011',
    category: 'switch-concept',
    type: 'binary-to-decimal',
    badgeLabel: 'Konsep Saklar ON/OFF',
    prompt: 'Jika hanya saklar Plastik (2) dan Biji (1) yang ON (0011), berapa total jambu?',
    bits: [0, 0, 1, 1],
    options: [2, 3, 5, 6],
    answerDecimal: 3,
    answerLabel: '0011 = 3',
    explanation: 'Plastik (2) + Biji (1) = 3 biji jambu, sementara Boks dan Kantong bernilai 0.',
  },
];

function shuffleArray(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Pengacakan terstratifikasi menjadi 5 soal tiap sesi:
 * 2 soal susun kartu (angka >= 9), 2 soal konversi biner->desimal, dan 1 soal konsep saklar ON/OFF.
 */
function pickSessionQuestions() {
  const cardQuestions = shuffleArray(
    QUIZ_QUESTION_BANK.filter((q) => q.category === 'cards')
  ).slice(0, 2);
  const conversionQuestions = shuffleArray(
    QUIZ_QUESTION_BANK.filter((q) => q.category === 'binary-to-decimal')
  ).slice(0, 2);
  const switchQuestions = shuffleArray(
    QUIZ_QUESTION_BANK.filter((q) => q.category === 'switch-concept')
  ).slice(0, 1);
  return shuffleArray([...cardQuestions, ...conversionQuestions, ...switchQuestions]);
}

function evaluateAnswer(question, selectedBits, selectedOption) {
  if (question.type === 'decimal-to-cards') {
    const isCorrect = question.answerBits.every((bit, idx) => bit === selectedBits[idx]);
    const userSum = PLACE_VALUES.reduce(
      (sum, pv, idx) => sum + (selectedBits[idx] ? pv.bitValue : 0),
      0
    );
    return {
      isCorrect,
      message: isCorrect
        ? `Tepat! ${question.explanation}`
        : `Belum tepat (pilihanmu bernilai ${userSum}). Seharusnya ${question.explanation}`,
    };
  }

  const isCorrect = selectedOption === question.answerDecimal;
  return {
    isCorrect,
    message: isCorrect
      ? `Tepat! ${question.explanation}`
      : `Belum tepat. ${question.explanation}`,
  };
}

function resolveCardStatus(question, idx, selectedBits, checkedResult) {
  if (!checkedResult) return 'default';
  if (question.type === 'binary-to-decimal') {
    if (!question.bits[idx]) return 'default';
    return checkedResult.isCorrect ? 'correct' : 'wrong';
  }
  const userBit = selectedBits[idx];
  const expectedBit = question.answerBits[idx];
  if (checkedResult.isCorrect) {
    return userBit ? 'correct' : 'default';
  }
  if (userBit !== expectedBit) return 'wrong';
  return userBit ? 'correct' : 'default';
}

export default function QuizPage() {
  const navigate = useNavigate();
  const [sessionQuestions, setSessionQuestions] = useState(() => pickSessionQuestions());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedBits, setSelectedBits] = useState(INITIAL_BITS);
  const [selectedOption, setSelectedOption] = useState(null);
  const [checkedResult, setCheckedResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQuestion = sessionQuestions[questionIndex];
  const correctCount = history.filter((item) => item.isCorrect).length;
  const canCheck =
    !checkedResult &&
    (currentQuestion.type === 'decimal-to-cards' || selectedOption !== null);
  const isLastQuestion = questionIndex === sessionQuestions.length - 1;
  const passedMission = correctCount >= 4;

  const handleToggleBit = (index) => {
    if (checkedResult) return;
    soundManager.playSfx('switch-toggle');
    setSelectedBits((prev) => prev.map((bit, idx) => (idx === index ? (bit ? 0 : 1) : bit)));
  };

  const handleCheckAnswer = () => {
    if (!canCheck) return;
    const evaluation = evaluateAnswer(currentQuestion, selectedBits, selectedOption);
    soundManager.playSfx(evaluation.isCorrect ? 'answer-correct' : 'answer-wrong');
    setCheckedResult(evaluation);
    setHistory((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        questionNumber: questionIndex + 1,
        answerLabel: currentQuestion.answerLabel,
        isCorrect: evaluation.isCorrect,
      },
    ]);
  };

  const handleAdvance = () => {
    soundManager.playSfx('click-start');
    if (isLastQuestion) {
      soundManager.playSfx(correctCount >= 4 ? 'mission-win' : 'mission-retry');
      setIsCompleted(true);
      return;
    }
    setQuestionIndex((prev) => prev + 1);
    setSelectedBits(INITIAL_BITS);
    setSelectedOption(null);
    setCheckedResult(null);
  };

  const handleReplay = () => {
    soundManager.playSfx('click-start');
    setSessionQuestions(pickSessionQuestions());
    setQuestionIndex(0);
    setSelectedBits(INITIAL_BITS);
    setSelectedOption(null);
    setCheckedResult(null);
    setHistory([]);
    setIsCompleted(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24 sm:pb-14">
      {/* Header Atas */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b-2 border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-2.5">
            <Link to="/sandbox" onClick={() => soundManager.playSfx('click-start')}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Ruang Bebas
              </Button>
            </Link>
            <Badge variant="primary" size="md" icon={<Trophy className="w-3.5 h-3.5" />}>
              Tantangan Kuis
            </Badge>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="flex-1 sm:w-72">
              <ProgressBar
                value={4}
                max={4}
                label="Tahap 4/4 - Tantangan Kuis"
                showRatio
                size="md"
              />
            </div>
            <AudioControlButton inline />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
        <AnimatePresence mode="wait">
          {!isCompleted ? (
            <motion.div
              key={`quiz-q-${currentQuestion.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="space-y-5"
            >
              {/* Progres Kuis & Skor Sementara */}
              <Card variant="default">
                <CardBody className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="w-full sm:flex-1">
                    <ProgressBar
                      value={questionIndex + 1}
                      max={sessionQuestions.length}
                      label={`Soal ${questionIndex + 1}/${sessionQuestions.length}`}
                      showRatio
                      size="sm"
                    />
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <Badge
                      variant={correctCount > 0 ? 'success' : 'neutral'}
                      size="md"
                      icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      data-testid="quiz-live-correct"
                    >
                      Benar: {correctCount}/{sessionQuestions.length}
                    </Badge>
                  </div>
                </CardBody>
              </Card>

              {/* Kartu Soal Utama */}
              <Card variant="tactile">
                <CardBody className="p-5 sm:p-6 space-y-6">
                  <div className="space-y-2 text-center sm:text-left">
                    <Badge
                      variant={currentQuestion.type === 'decimal-to-cards' ? 'gold' : 'primary'}
                      size="md"
                      icon={<Sparkles className="w-3.5 h-3.5" />}
                    >
                      {currentQuestion.type === 'decimal-to-cards'
                        ? 'Susun Kartu Wadah'
                        : currentQuestion.badgeLabel || 'Hitung Kode Biner'}
                    </Badge>
                    <Heading as="h1" data-testid="quiz-question-prompt">
                      {currentQuestion.prompt}
                    </Heading>
                    <Text variant="muted" className="text-sm">
                      {currentQuestion.type === 'decimal-to-cards'
                        ? 'Klik saklar ON (1) / OFF (0) pada wadah yang dibutuhkan, lalu tekan Cek Jawaban.'
                        : 'Amati wadah yang menyala dan pilih total buah jambu yang tepat.'}
                    </Text>
                  </div>

                  {/* Deretan 4 Kartu Wadah (8 - 4 - 2 - 1) */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                    {PLACE_VALUES.map((pv, idx) => {
                      const activeBit =
                        currentQuestion.type === 'decimal-to-cards'
                          ? Boolean(selectedBits[idx])
                          : Boolean(currentQuestion.bits[idx]);

                      return (
                        <ContainerCard
                          key={pv.bitValue}
                          bitValue={pv.bitValue}
                          mode={
                            currentQuestion.type === 'decimal-to-cards'
                              ? 'interactive'
                              : 'display'
                          }
                          size="fluid"
                          isOn={activeBit}
                          disabled={Boolean(checkedResult)}
                          status={resolveCardStatus(
                            currentQuestion,
                            idx,
                            selectedBits,
                            checkedResult
                          )}
                          onToggle={
                            currentQuestion.type === 'decimal-to-cards'
                              ? () => handleToggleBit(idx)
                              : undefined
                          }
                        />
                      );
                    })}
                  </div>

                  {/* Tampilan Tambahan Khusus Soal Pilihan Biner -> Desimal */}
                  {currentQuestion.type === 'binary-to-decimal' ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 p-3.5">
                        {currentQuestion.bits.map((bit, idx) => (
                          <BinaryDigit
                            key={PLACE_VALUES[idx].bitValue}
                            value={bit}
                            placeValue={PLACE_VALUES[idx].bitValue}
                            size="md"
                            state={
                              checkedResult && bit
                                ? checkedResult.isCorrect
                                  ? 'correct'
                                  : 'wrong'
                                : bit
                                  ? 'on'
                                  : 'off'
                            }
                          />
                        ))}
                      </div>

                      <div
                        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                        role="group"
                        aria-label="Pilihan total jambu"
                      >
                        {currentQuestion.options.map((opt) => {
                          const isSelected = selectedOption === opt;
                          let btnVariant = isSelected ? 'primary' : 'outline';
                          if (checkedResult) {
                            if (opt === currentQuestion.answerDecimal) {
                              btnVariant = 'success';
                            } else if (isSelected && !checkedResult.isCorrect) {
                              btnVariant = 'danger';
                            } else {
                              btnVariant = 'outline';
                            }
                          }

                          return (
                            <Button
                              key={opt}
                              variant={btnVariant}
                              size="lg"
                              disabled={Boolean(checkedResult)}
                              aria-pressed={isSelected}
                              data-testid={`quiz-option-${opt}`}
                              onClick={() => {
                                soundManager.playSfx('switch-toggle');
                                setSelectedOption(opt);
                              }}
                              className="w-full px-2 text-sm sm:text-base"
                            >
                              {opt}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {/* Tombol Cek Jawaban / Banner Umpan Balik Duolingo */}
                  {!checkedResult ? (
                    <div className="flex justify-end pt-1">
                      <Button
                        variant="primary"
                        size="lg"
                        id="quiz-check-btn"
                        disabled={!canCheck}
                        onClick={handleCheckAnswer}
                        className="w-full sm:w-auto"
                      >
                        Cek Jawaban
                      </Button>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    >
                      <FeedbackBanner
                        variant={checkedResult.isCorrect ? 'success' : 'danger'}
                        message={checkedResult.message}
                        actionLabel={isLastQuestion ? 'Lihat Skor Akhir' : 'Soal Berikutnya ->'}
                        onAction={handleAdvance}
                      />
                    </motion.div>
                  )}
                </CardBody>
              </Card>
            </motion.div>
          ) : (
            /* Layar 5b: Papan Skor Akhir */
            <motion.div
              key="quiz-scoreboard"
              initial={{ opacity: 0, scale: 0.9, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="max-w-2xl mx-auto"
            >
              <Card variant="tactile" data-testid="quiz-scoreboard">
                <CardBody className="p-6 sm:p-8 flex flex-col items-center text-center gap-5">
                  <span
                    className={`inline-flex items-center justify-center w-20 h-20 rounded-3xl border-[3px] ${
                      passedMission
                        ? 'bg-[#DCFCE7] border-[#15803D] shadow-[0_5px_0_#15803D] text-[#15803D]'
                        : 'bg-[#FFF7ED] border-[#B45309] shadow-[0_5px_0_#B45309] text-[#B45309]'
                    }`}
                  >
                    <Trophy className="w-10 h-10" strokeWidth={2.3} />
                  </span>

                  <Badge variant={passedMission ? 'success' : 'danger'} size="lg">
                    {passedMission ? 'Misi Selesai Dengan Baik' : 'Latihan Lagi Yuk'}
                  </Badge>

                  <div className="space-y-3">
                    <div className="flex justify-center">
                      <StarRating score={correctCount} max={5} size="lg" />
                    </div>
                    <Heading as="h1" data-testid="scoreboard-title">
                      {passedMission
                        ? `Skor: ${correctCount}/5 - LULUS MISI!`
                        : `Skor: ${correctCount}/5 - AYO COBA LAGI!`}
                    </Heading>
                    <Text variant="body" className="text-slate-600 max-w-lg mx-auto">
                      {passedMission
                        ? 'Hebat! Kamu sudah menguasai cara mengubah buah jambu menjadi kode biner 4-bit dan sebaliknya.'
                        : 'Jangan menyerah! Diskusikan kembali catatan soal di bawah bersama teman sebangkumu lalu coba lagi.'}
                    </Text>
                  </div>

                  {/* Ringkasan Status Soal 1-5 */}
                  <div className="w-full rounded-2xl bg-[#F8FAFC] border-2 border-slate-200 p-4 space-y-2.5 text-left">
                    <Text variant="label" className="text-slate-600">
                      Ringkasan Jawaban (Bahan Diskusi)
                    </Text>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {history.map((item) => (
                        <div
                          key={item.questionId}
                          className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2 text-xs font-extrabold ${
                            item.isCorrect
                              ? 'bg-[#F0FDF4] border-[#22C55E] text-[#14532D]'
                              : 'bg-[#FEF2F2] border-[#EF4444] text-[#7F1D1D]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            {item.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 shrink-0" />
                            )}
                            <span>Soal {item.questionNumber}</span>
                          </span>
                          <span className="font-mono font-black">{item.answerLabel}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dua Tombol Aksi Akhir */}
                  <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
                    <Button
                      variant="outline"
                      size="lg"
                      id="quiz-replay-btn"
                      leftIcon={<RotateCcw className="w-4 h-4" />}
                      onClick={handleReplay}
                      className="sm:flex-1"
                    >
                      Main Lagi
                    </Button>
                    <Button
                      variant="primary"
                      size="lg"
                      id="quiz-finish-btn"
                      leftIcon={<Home className="w-4 h-4" />}
                      onClick={() => {
                        soundManager.playSfx('click-start');
                        navigate('/');
                      }}
                      className="sm:flex-1"
                    >
                      Selesai
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
