import React, { useState, useEffect, useRef } from 'react';
import {
  GameItem,
  QuizAttemptQuestion,
  QuestionReviewResult,
  SubjectId,
} from '../types/game';
import { ASSETS } from '../data/assets';
import { QUESTION_TYPE_LABELS } from '../data/gamesData';
import {
  playCorrectSound,
  playWrongSound,
  playTickSound,
  playClickSound,
  playVictorySound,
  speakText,
} from '../utils/audio';
import {
  Sparkles,
  RotateCcw,
  Volume1,
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Trophy,
  Gift,
  Zap,
  Shield,
  Star,
  ArrowRight,
  Check,
  ArrowUp,
  ArrowDown,
  Link2,
} from 'lucide-react';

interface WheelSector {
  id: string;
  label: string;
  shortLabel: string;
  bonusType: 'multiplier' | 'points' | 'shield' | 'hint';
  multiplier: number;
  bonusPoints: number;
  color: string;
  textColor: string;
  icon: string;
}

const WHEEL_SECTORS: WheelSector[] = [
  { id: 's1', label: 'x2 Điểm Thưởng', shortLabel: 'x2 Điểm', bonusType: 'multiplier', multiplier: 2, bonusPoints: 0, color: '#EF4444', textColor: '#ffffff', icon: '⭐' },
  { id: 's2', label: '+200 Điểm Quà', shortLabel: '+200đ', bonusType: 'points', multiplier: 1, bonusPoints: 200, color: '#F59E0B', textColor: '#ffffff', icon: '🎁' },
  { id: 's3', label: 'Kim Cương x3', shortLabel: 'x3 Điểm', bonusType: 'multiplier', multiplier: 3, bonusPoints: 0, color: '#3B82F6', textColor: '#ffffff', icon: '💎' },
  { id: 's4', label: 'Khiên Chiến Binh', shortLabel: 'Khiên', bonusType: 'shield', multiplier: 1, bonusPoints: 50, color: '#10B981', textColor: '#ffffff', icon: '🛡️' },
  { id: 's5', label: '+150 Điểm Thưởng', shortLabel: '+150đ', bonusType: 'points', multiplier: 1, bonusPoints: 150, color: '#8B5CF6', textColor: '#ffffff', icon: '🚀' },
  { id: 's6', label: 'Ngôi Sao Tri Thức', shortLabel: '+100đ', bonusType: 'points', multiplier: 1, bonusPoints: 100, color: '#EC4899', textColor: '#ffffff', icon: '🌟' },
  { id: 's7', label: 'Mở Khóa Gợi Ý', shortLabel: 'Gợi ý', bonusType: 'hint', multiplier: 1, bonusPoints: 80, color: '#06B6D4', textColor: '#ffffff', icon: '💡' },
  { id: 's8', label: 'Vương Miện +250đ', shortLabel: '+250đ', bonusType: 'points', multiplier: 1, bonusPoints: 250, color: '#F97316', textColor: '#ffffff', icon: '👑' },
];

interface LuckyWheelGameProps {
  game: GameItem;
  questions: QuizAttemptQuestion[];
  activeGrade: number;
  activeSubject: SubjectId | 'all';
  onCompleteGame: (results: {
    score: number;
    reviewResults: QuestionReviewResult[];
    accuracy: number;
  }) => void;
  onRestart: () => void;
}

export const LuckyWheelGame: React.FC<LuckyWheelGameProps> = ({
  game,
  questions,
  activeGrade,
  activeSubject,
  onCompleteGame,
  onRestart,
}) => {
  const [currentRoundIdx, setCurrentRoundIdx] = useState(0);
  const [rotationDegrees, setRotationDegrees] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasSpunThisRound, setHasSpunThisRound] = useState(false);
  const [activeSector, setActiveSector] = useState<WheelSector | null>(null);
  const [spinAnnouncement, setSpinAnnouncement] = useState<string | null>(null);

  const [roundResults, setRoundResults] = useState<
    { roundIndex: number; isCorrect: boolean; studentAnswer: string; bonusPointsWon: number }[]
  >([]);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);

  // Question answering states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [blankInput, setBlankInput] = useState('');
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [userMatches, setUserMatches] = useState<Record<string, string>>({});
  const [userOrderItems, setUserOrderItems] = useState<string[]>([]);

  const totalRounds = questions.length;
  const currentQ = questions[currentRoundIdx];
  const isEnglishQuestion = currentQ?.subjectId === 'english';

  // Tick sound interval ref
  const tickIntervalRef = useRef<number | null>(null);

  // Reset per round
  useEffect(() => {
    if (!currentQ) return;
    setIsAnswered(false);
    setSelectedOption(null);
    setBlankInput('');
    setSelectedLeft(null);
    setUserMatches({});
    setHasSpunThisRound(false);
    setActiveSector(null);
    setSpinAnnouncement(null);

    if (currentQ.questionType === 'ordering' && currentQ.shuffledOrderingItems) {
      setUserOrderItems([...currentQ.shuffledOrderingItems]);
    } else {
      setUserOrderItems([]);
    }
  }, [currentRoundIdx, currentQ]);

  // Clean up sounds
  useEffect(() => {
    return () => {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    };
  }, []);

  // Spin the wheel
  const handleSpinWheel = () => {
    if (isSpinning || hasSpunThisRound) return;
    setIsSpinning(true);
    setSpinAnnouncement(null);

    // Play initial click
    playClickSound();

    // Random sector (0 to 7)
    const winningIndex = Math.floor(Math.random() * WHEEL_SECTORS.length);
    const winningSector = WHEEL_SECTORS[winningIndex];

    // Sector angle is 360 / 8 = 45 degrees
    const sectorAngle = 360 / WHEEL_SECTORS.length;
    // Target angle points top pointer (at 270 deg or 90 deg offset)
    const extraSpins = 5 * 360; // 5 full turns
    const targetOffset = 360 - winningIndex * sectorAngle - sectorAngle / 2;
    const finalAngle = rotationDegrees + extraSpins + (targetOffset - (rotationDegrees % 360));

    setRotationDegrees(finalAngle);

    // Play tick sound periodically
    let tickCount = 0;
    tickIntervalRef.current = window.setInterval(() => {
      playTickSound();
      tickCount++;
      if (tickCount > 25) {
        if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      }
    }, 120);

    // Stop after 3.2 seconds
    setTimeout(() => {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      setIsSpinning(false);
      setHasSpunThisRound(true);
      setActiveSector(winningSector);
      playCorrectSound();
      setSpinAnnouncement(`🎉 Bạn quay trúng: ${winningSector.label}! Giải câu đố để nhận thưởng!`);
    }, 3200);
  };

  // Answer Submit
  const handleAnswerSubmit = (studentAnswer: string, isCorrect: boolean) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setIsCurrentCorrect(isCorrect);

    let roundBonusEarned = 0;
    if (isCorrect) {
      playCorrectSound();
      const basePoints = 100;
      const multiplier = activeSector?.multiplier || 1;
      const extraPoints = activeSector?.bonusPoints || 0;
      roundBonusEarned = basePoints * multiplier + extraPoints;
      setScore((prev) => prev + roundBonusEarned);
    } else {
      playWrongSound();
    }

    setRoundResults((prev) => [
      ...prev,
      {
        roundIndex: currentRoundIdx,
        isCorrect,
        studentAnswer,
        bonusPointsWon: roundBonusEarned,
      },
    ]);
  };

  const handleSelectMultipleChoice = (index: number) => {
    if (!hasSpunThisRound) {
      playWrongSound();
      setSpinAnnouncement('⚠️ Bạn cần bấm nút "QUAY VÒNG QUAY MAY MẮN" ở trên trước khi chọn đáp án!');
      return;
    }
    if (isAnswered || !currentQ) return;
    setSelectedOption(index);
    const isCorrect = index === currentQ.correctIndex;
    handleAnswerSubmit(currentQ.options[index], isCorrect);
  };

  const handleSubmitBlank = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!hasSpunThisRound) {
      playWrongSound();
      setSpinAnnouncement('⚠️ Bạn cần bấm nút "QUAY VÒNG QUAY MAY MẮN" ở trên trước khi chốt đáp án!');
      return;
    }
    if (isAnswered || !blankInput.trim() || !currentQ) return;
    const cleanInput = blankInput.trim().toLowerCase();
    const cleanCorrect = currentQ.originalCorrectText.trim().toLowerCase();
    const isCorrect = cleanInput === cleanCorrect;
    handleAnswerSubmit(blankInput.trim(), isCorrect);
  };

  const handleMatchSelect = (leftText: string, rightText: string) => {
    if (!hasSpunThisRound) {
      playWrongSound();
      setSpinAnnouncement('⚠️ Bạn cần bấm nút "QUAY VÒNG QUAY MAY MẮN" ở trên trước khi nối cặp!');
      return;
    }
    if (isAnswered) return;
    playClickSound();
    const updated = { ...userMatches, [leftText]: rightText };
    setUserMatches(updated);
    setSelectedLeft(null);
  };

  const handleSubmitMatching = () => {
    if (!hasSpunThisRound || isAnswered || !currentQ?.matchingPairs) return;
    const allMatched = currentQ.matchingPairs.length === Object.keys(userMatches).length;
    if (!allMatched) return;

    let allCorrect = true;
    for (const pair of currentQ.matchingPairs) {
      if (userMatches[pair.left] !== pair.right) {
        allCorrect = false;
        break;
      }
    }
    const studentAns = Object.entries(userMatches)
      .map(([l, r]) => `${l} ➔ ${r}`)
      .join('; ');
    handleAnswerSubmit(studentAns, allCorrect);
  };

  const handleMoveOrderItem = (index: number, direction: 'up' | 'down') => {
    if (!hasSpunThisRound || isAnswered) return;
    playClickSound();
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= userOrderItems.length) return;
    const nextItems = [...userOrderItems];
    const temp = nextItems[index];
    nextItems[index] = nextItems[targetIndex];
    nextItems[targetIndex] = temp;
    setUserOrderItems(nextItems);
  };

  const handleSubmitOrdering = () => {
    if (!hasSpunThisRound || isAnswered || !currentQ?.correctOrderingItems) return;
    const isCorrect = userOrderItems.every((item, i) => item === currentQ.correctOrderingItems![i]);
    const studentAns = userOrderItems.join(' ➔ ');
    handleAnswerSubmit(studentAns, isCorrect);
  };

  // Keyboard navigation for Lucky Wheel game
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      // 1. If wheel not spun yet, Enter or Space spins it
      if (!hasSpunThisRound) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          handleSpinWheel();
        }
        return;
      }

      // 2. If answered, Enter advances to next round
      if (isAnswered) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleProceedNextRound();
        }
        return;
      }

      // 3. If spun and question is multiple choice, 1-4 or A-D chooses option
      if (currentQ?.questionType === 'multiple_choice') {
        const keyUpper = e.key.toUpperCase();
        if (['1', '2', '3', '4'].includes(keyUpper)) {
          e.preventDefault();
          const idx = Number(keyUpper) - 1;
          if (idx < currentQ.options.length) {
            handleSelectMultipleChoice(idx);
          }
        } else if (['A', 'B', 'C', 'D'].includes(keyUpper)) {
          e.preventDefault();
          const idx = ['A', 'B', 'C', 'D'].indexOf(keyUpper);
          if (idx < currentQ.options.length) {
            handleSelectMultipleChoice(idx);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasSpunThisRound, isSpinning, isAnswered, currentQ, currentRoundIdx]);

  // Next round or complete
  const handleProceedNextRound = () => {
    playClickSound();
    const nextIdx = currentRoundIdx + 1;

    if (nextIdx < totalRounds) {
      setCurrentRoundIdx(nextIdx);
    } else {
      playVictorySound();
      const reviewResults: QuestionReviewResult[] = questions.map((q, idx) => {
        const found = roundResults.find((r) => r.roundIndex === idx);
        return {
          question: q,
          selectedIndex: 0,
          studentAnswerText: found ? found.studentAnswer : '(Chưa hoàn thành)',
          isCorrect: found ? found.isCorrect : false,
        };
      });

      const accuracy = Math.round(
        (reviewResults.filter((r) => r.isCorrect).length / totalRounds) * 100
      );
      onCompleteGame({
        score,
        reviewResults,
        accuracy,
      });
    }
  };

  const handlePronounce = (text: string) => {
    speakText(text, 'en-US');
  };

  return (
    <div className="space-y-6">
      {/* LUCKY WHEEL ARENA TOP BANNER */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <img
              src={ASSETS.gameG06Wheel}
              alt="Vòng Quay May Mắn"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain filter drop-shadow-md shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-white">
                  Vòng Quay May Mắn
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-yellow-300 text-amber-950 text-xs font-extrabold">
                  Quay Thưởng &amp; Đố Vui
                </span>
              </div>
              <p className="text-xs sm:text-sm text-amber-100 font-medium mt-0.5">
                Bấm quay vòng quay để nhận điểm thưởng may mắn trước khi giải câu đố mỗi lượt!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-stretch sm:self-auto justify-around bg-black/20 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20">
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-amber-200">Lượt Chơi</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-yellow-300">
                {currentRoundIdx + 1} / {totalRounds}
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-amber-200">Phần Thưởng Lượt</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-white">
                {activeSector ? activeSector.shortLabel : 'Chờ quay'}
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-amber-200">Tổng Điểm</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-emerald-300">
                {score}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* INTERACTIVE PHYSICS WHEEL SECTION */}
      <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-center justify-around gap-6">
        {/* WHEEL CONTAINER WITH POINTER */}
        <div className="relative flex flex-col items-center">
          {/* Top Pointer Needle */}
          <div className="relative z-20 -mb-3 filter drop-shadow-md">
            <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[28px] border-t-amber-500 animate-pulse" />
          </div>

          {/* Rotating Wheel Canvas / SVG */}
          <div className="relative w-56 h-56 sm:w-68 sm:h-68 rounded-full border-4 border-amber-400 p-1 bg-amber-100 shadow-xl overflow-hidden">
            <div
              className="w-full h-full rounded-full relative transition-transform duration-[3200ms] ease-out"
              style={{
                transform: `rotate(${rotationDegrees}deg)`,
                transitionTimingFunction: 'cubic-bezier(0.15, 0.9, 0.2, 1)',
              }}
            >
              {/* 8 Segments using SVG */}
              <svg viewBox="0 0 100 100" className="w-full h-full rounded-full">
                {WHEEL_SECTORS.map((sector, i) => {
                  const angle = 360 / WHEEL_SECTORS.length;
                  const startAngle = i * angle;
                  const endAngle = (i + 1) * angle;

                  const x1 = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                  const y1 = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                  const x2 = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
                  const y2 = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

                  const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`;

                  // Text position
                  const midAngle = startAngle + angle / 2;
                  const textRadius = 34;
                  const tx = 50 + textRadius * Math.cos((Math.PI * (midAngle - 90)) / 180);
                  const ty = 50 + textRadius * Math.sin((Math.PI * (midAngle - 90)) / 180);

                  return (
                    <g key={sector.id}>
                      <path d={pathData} fill={sector.color} stroke="#ffffff" strokeWidth="0.8" />
                      <text
                        x={tx}
                        y={ty}
                        fill={sector.textColor}
                        fontSize="3.8"
                        fontWeight="bold"
                        textAnchor="middle"
                        dominantBaseline="central"
                        transform={`rotate(${midAngle}, ${tx}, ${ty})`}
                      >
                        {sector.icon} {sector.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Central hub with Golden Star */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 border-3 border-white shadow-lg flex items-center justify-center pointer-events-none">
              <span className="text-xl">⭐</span>
            </div>
          </div>
        </div>

        {/* SPIN CONTROLS & REWARD DISPLAY */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-3 max-w-sm">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Vòng Quay Lượt {currentRoundIdx + 1}</span>
          </div>

          <h4 className="font-heading font-extrabold text-xl text-[#183B72]">
            {isSpinning
              ? 'Đang quay vòng số phận...'
              : hasSpunThisRound
              ? `Đã nhận: ${activeSector?.label}`
              : 'Hãy quay để nhận điểm thưởng!'}
          </h4>

          <p className="text-xs text-[#6F8196] font-medium leading-relaxed">
            {hasSpunThisRound
              ? `Điểm thưởng ${activeSector?.label} đã được kích hoạt cho câu hỏi bên dưới. Hãy trả lời thật chính xác!`
              : 'Nhấn nút bên dưới để quay thưởng. Mỗi ô đều chứa các hệ số nhân x2, x3 hoặc điểm cộng khổng lồ!'}
          </p>

          {!hasSpunThisRound && (
            <button
              type="button"
              disabled={isSpinning}
              onClick={handleSpinWheel}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer btn-3d flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RotateCcw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
              <span>{isSpinning ? 'Đang quay thưởng...' : 'QUAY VÒNG QUAY MAY MẮN'}</span>
            </button>
          )}

          {spinAnnouncement && (
            <div className="p-3 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-900 text-xs font-extrabold animate-bounce">
              {spinAnnouncement}
            </div>
          )}
        </div>
      </div>

      {/* QUESTION CHALLENGE CARD (Unlocks or shows question) */}
      {currentQ && (
        <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[#DDE7F2] pb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-xl bg-amber-100 text-amber-900 text-xs font-extrabold flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-600" />
                <span>Thử Thách Lượt {currentRoundIdx + 1} / {totalRounds}</span>
              </span>
              {activeSector && (
                <span className="px-3 py-1 rounded-xl bg-rose-100 text-rose-800 text-xs font-extrabold">
                  {activeSector.icon} Thưởng: {activeSector.label}
                </span>
              )}
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${
                  QUESTION_TYPE_LABELS[currentQ.questionType].color
                }`}
              >
                {QUESTION_TYPE_LABELS[currentQ.questionType].badge}
              </span>
              <span className="text-xs font-bold text-[#6F8196]">
                Lớp {currentQ.grade} • {currentQ.topic}
              </span>
            </div>

            {isEnglishQuestion && (
              <button
                type="button"
                onClick={() => handlePronounce(currentQ.question)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-extrabold cursor-pointer transition-colors"
              >
                <Volume1 className="w-4 h-4 text-teal-600" />
                <span>Nghe câu hỏi</span>
              </button>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="font-heading font-extrabold text-lg sm:text-2xl text-[#183B72] leading-snug">
              {currentQ.question}
            </h3>
            {hasSpunThisRound && activeSector?.bonusType === 'hint' && currentQ.hint ? (
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-cyan-50 to-blue-50 border-2 border-cyan-400 text-cyan-950 font-bold text-xs sm:text-sm flex items-center gap-2 animate-fadeIn shadow-xs">
                <Sparkles className="w-5 h-5 text-cyan-600 shrink-0" />
                <span>💡 Gợi ý may mắn (Vừa quay trúng ô Mở Khóa Gợi Ý): {currentQ.hint}</span>
              </div>
            ) : null}

            {!hasSpunThisRound && (
              <div className="p-4 rounded-2xl bg-amber-50 border-2 border-dashed border-amber-400 text-amber-950 flex flex-col sm:flex-row items-center justify-between gap-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <span className="text-2xl shrink-0">🔒</span>
                  <div>
                    <div className="font-heading font-extrabold text-sm sm:text-base text-amber-950">
                      Bảng Câu Hỏi Đang Khóa: Phải Quay Thưởng Trước!
                    </div>
                    <div className="text-xs text-amber-800 font-medium mt-0.5">
                      Học sinh hãy nhấn nút <strong>&quot;QUAY VÒNG QUAY MAY MẮN&quot;</strong> (hoặc nhấn phím Cách / Enter) ở phía trên để quay trúng phần thưởng trước khi trả lời!
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSpinWheel}
                  disabled={isSpinning}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shrink-0 cursor-pointer shadow-md"
                >
                  Quay Thưởng Ngay 🎲
                </button>
              </div>
            )}
          </div>

          {/* TYPE 1: Multiple choice */}
          {currentQ.questionType === 'multiple_choice' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {currentQ.options.map((optText, optIdx) => {
                const isSelected = selectedOption === optIdx;
                const isCorrectOption = optIdx === currentQ.correctIndex;
                let btnStyle =
                  'bg-white border-[#DDE7F2] hover:border-amber-500 hover:bg-amber-50/50 text-[#213650]';

                if (!hasSpunThisRound) {
                  btnStyle = 'bg-gray-50 border-gray-200 text-gray-400 opacity-60 cursor-not-allowed';
                } else if (isAnswered) {
                  if (isCorrectOption) {
                    btnStyle = 'bg-emerald-500 border-emerald-600 text-white font-extrabold';
                  } else if (isSelected) {
                    btnStyle = 'bg-rose-500 border-rose-600 text-white font-extrabold';
                  } else {
                    btnStyle = 'bg-gray-100 border-gray-200 text-gray-400 opacity-60';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={isAnswered || !hasSpunThisRound}
                    onClick={() => handleSelectMultipleChoice(optIdx)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-150 flex items-center gap-3 cursor-pointer btn-3d ${btnStyle}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-heading font-extrabold text-xs flex items-center justify-center shrink-0 ${
                        isAnswered && isCorrectOption
                          ? 'bg-white text-emerald-600'
                          : isAnswered && isSelected
                          ? 'bg-white text-rose-600'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="font-heading font-extrabold text-sm sm:text-base flex-1">
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* TYPE 2: Fill blank */}
          {currentQ.questionType === 'fill_in_blank' && (
            <form onSubmit={handleSubmitBlank} className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  disabled={isAnswered || !hasSpunThisRound}
                  value={blankInput}
                  onChange={(e) => setBlankInput(e.target.value)}
                  placeholder={
                    hasSpunThisRound
                      ? 'Nhập câu trả lời để nhận thưởng...'
                      : 'Hãy bấm quay vòng quay may mắn trước...'
                  }
                  className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-[#DDE7F2] focus:border-amber-500 text-base font-bold text-[#183B72] outline-none disabled:bg-gray-100 disabled:opacity-60"
                />
                {!isAnswered && (
                  <button
                    type="submit"
                    disabled={!blankInput.trim() || !hasSpunThisRound}
                    className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow-md cursor-pointer disabled:opacity-50"
                  >
                    Chốt Đáp Án May Mắn 🎁
                  </button>
                )}
              </div>
            </form>
          )}

          {/* TYPE 3: Matching Pairs */}
          {currentQ.questionType === 'matching' && currentQ.matchingPairs && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#6F8196]">Cột Trái (Khái niệm):</span>
                  {currentQ.matchingPairs.map((pair, idx) => {
                    const isMatched = !!userMatches[pair.left];
                    const isSelected = selectedLeft === pair.left;
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered || isMatched}
                        onClick={() => setSelectedLeft(pair.left)}
                        className={`w-full p-3 rounded-xl border-2 text-left font-heading font-extrabold text-xs sm:text-sm flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-amber-100 border-amber-500 text-amber-800'
                            : isMatched
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-white border-[#DDE7F2] hover:bg-gray-50'
                        }`}
                      >
                        <span>{pair.left}</span>
                        {isMatched && <Check className="w-4 h-4 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#6F8196]">Cột Phải (Nối vào):</span>
                  {currentQ.shuffledRightItems?.map((rightText, idx) => {
                    const isAlreadyConnected = Object.values(userMatches).includes(rightText);
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered || isAlreadyConnected || !selectedLeft}
                        onClick={() => selectedLeft && handleMatchSelect(selectedLeft, rightText)}
                        className={`w-full p-3 rounded-xl border-2 text-left font-heading font-extrabold text-xs sm:text-sm flex items-center justify-between transition-all ${
                          isAlreadyConnected
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 opacity-70'
                            : selectedLeft
                            ? 'bg-rose-50 border-rose-300 text-rose-900 cursor-pointer animate-pulse'
                            : 'bg-white border-[#DDE7F2] opacity-60'
                        }`}
                      >
                        <span>{rightText}</span>
                        <Link2 className="w-4 h-4 text-gray-400" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {!isAnswered && (
                <div className="text-right pt-2">
                  <button
                    type="button"
                    disabled={Object.keys(userMatches).length < currentQ.matchingPairs.length}
                    onClick={handleSubmitMatching}
                    className="px-6 py-2.5 rounded-xl bg-amber-500 text-white font-extrabold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                  >
                    Chốt Nối Cặp
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TYPE 4: Ordering */}
          {currentQ.questionType === 'ordering' && currentQ.shuffledOrderingItems && (
            <div className="space-y-3 pt-2">
              {userOrderItems.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border-2 border-[#DDE7F2] bg-white flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 font-extrabold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="font-heading font-extrabold text-sm text-[#183B72]">
                      {item}
                    </span>
                  </div>

                  {!isAnswered && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveOrderItem(idx, 'up')}
                        className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30"
                      >
                        <ArrowUp className="w-4 h-4 text-gray-700" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === userOrderItems.length - 1}
                        onClick={() => handleMoveOrderItem(idx, 'down')}
                        className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-100 disabled:opacity-30"
                      >
                        <ArrowDown className="w-4 h-4 text-gray-700" />
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {!isAnswered && (
                <div className="text-right pt-2">
                  <button
                    type="button"
                    onClick={handleSubmitOrdering}
                    className="px-6 py-2.5 rounded-xl bg-amber-500 text-white font-extrabold text-xs sm:text-sm cursor-pointer"
                  >
                    Chốt Thứ Tự May Mắn
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Answer Feedback & Proceed CTA */}
          {isAnswered && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-3 animate-fadeIn ${
                isCurrentCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 font-bold text-sm">
                  {isCurrentCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span className="text-emerald-800 font-extrabold">
                        Xuất sắc! Bạn nhận trọn điểm thưởng lượt này ({activeSector?.label})!
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span className="text-rose-800 font-extrabold">
                        Chưa chính xác rồi! Đáp án đúng: {currentQ.originalCorrectText}
                      </span>
                    </>
                  )}
                </div>

                {isEnglishQuestion && (
                  <button
                    type="button"
                    onClick={() =>
                      handlePronounce(
                        currentQ.pronounceText ||
                          `${currentQ.question}. ${currentQ.originalCorrectText}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white px-3 py-1.5 rounded-xl border border-teal-300 text-teal-800 hover:bg-teal-50"
                  >
                    <Volume1 className="w-4 h-4 text-teal-600" />
                    <span>Nghe phát âm chuẩn</span>
                  </button>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#213650]">
                <strong>💡 Lời giải thích:</strong>{' '}
                <span
                  dangerouslySetInnerHTML={{
                    __html: currentQ.explanation.replace(
                      /\*\*(.*?)\*\*/g,
                      '<strong class="text-[#183B72] font-extrabold">$1</strong>'
                    ),
                  }}
                />
              </p>

              <div className="text-right pt-2">
                <button
                  type="button"
                  onClick={handleProceedNextRound}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm shadow-md cursor-pointer flex items-center gap-2 ml-auto"
                >
                  <span>
                    {currentRoundIdx + 1 < totalRounds
                      ? `Quay Lượt Tiếp Theo (${currentRoundIdx + 2}/${totalRounds})`
                      : 'Xem Kết Quả Vòng Quay May Mắn 🏆'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
