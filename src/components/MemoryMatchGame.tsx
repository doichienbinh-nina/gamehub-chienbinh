import React, { useState, useEffect } from 'react';
import {
  GameItem,
  QuizAttemptQuestion,
  QuestionReviewResult,
  AchievementBadge,
  SubjectId,
} from '../types/game';
import { ASSETS } from '../data/assets';
import {
  playFlipCardSound,
  playCorrectSound,
  playWrongSound,
  playVictorySound,
  playClickSound,
  speakText,
} from '../utils/audio';
import {
  Sparkles,
  RotateCcw,
  Volume1,
  Award,
  CheckCircle2,
  HelpCircle,
  Trophy,
} from 'lucide-react';

interface MemoryCardItem {
  id: string;
  pairId: string;
  label: string;
  subLabel?: string;
  role: 'question' | 'answer';
  subjectId?: SubjectId;
  pronounceText?: string;
  explanation: string;
  color: string;
}

interface MemoryMatchGameProps {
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

export const MemoryMatchGame: React.FC<MemoryMatchGameProps> = ({
  game,
  questions,
  activeGrade,
  activeSubject,
  onCompleteGame,
  onRestart,
}) => {
  const [cards, setCards] = useState<MemoryCardItem[]>([]);
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [turns, setTurns] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchedHistory, setMatchedHistory] = useState<
    {
      pairId: string;
      questionText: string;
      answerText: string;
      explanation: string;
      subjectId?: SubjectId;
      pronounceText?: string;
      isFirstTryCorrect: boolean;
    }[]
  >([]);
  const [mismatchedPairs, setMismatchedPairs] = useState<Set<string>>(new Set());

  // Generate memory cards from questions
  useEffect(() => {
    // Select up to 6 questions to form 12 cards (or 4 questions -> 8 cards on mobile)
    const cardColorPalettes = [
      'from-blue-500 to-indigo-600',
      'from-amber-400 to-orange-500',
      'from-emerald-400 to-teal-600',
      'from-purple-500 to-pink-500',
      'from-rose-400 to-red-600',
      'from-cyan-400 to-blue-500',
    ];

    const sourceQs = questions.slice(0, 6);
    const newCards: MemoryCardItem[] = [];

    sourceQs.forEach((q, idx) => {
      const palette = cardColorPalettes[idx % cardColorPalettes.length];
      const pairId = `pair_${q.originalQuestionId}`;

      // Card 1: Question / Concept
      newCards.push({
        id: `${pairId}_q`,
        pairId,
        label: q.question.length > 55 ? q.question.slice(0, 52) + '...' : q.question,
        subLabel: '❓ Thử thách',
        role: 'question',
        subjectId: q.subjectId,
        explanation: q.explanation,
        color: palette,
      });

      // Card 2: Correct Answer
      newCards.push({
        id: `${pairId}_a`,
        pairId,
        label: q.originalCorrectText,
        subLabel: '💡 Đáp án',
        role: 'answer',
        subjectId: q.subjectId,
        pronounceText: q.pronounceText || `${q.originalCorrectText}`,
        explanation: q.explanation,
        color: palette,
      });
    });

    // Shuffle the cards
    const shuffled = [...newCards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setFlippedCardIds([]);
    setMatchedPairIds([]);
    setTurns(0);
    setCombo(0);
    setScore(0);
    setIsProcessing(false);
    setMatchedHistory([]);
    setMismatchedPairs(new Set());
  }, [questions]);

  // Total pairs
  const totalPairs = cards.length / 2;

  // Handle Card Click
  const handleCardClick = (card: MemoryCardItem) => {
    if (isProcessing) return;
    if (flippedCardIds.includes(card.id)) return;
    if (matchedPairIds.includes(card.pairId)) return;

    playFlipCardSound();

    const newFlipped = [...flippedCardIds, card.id];
    setFlippedCardIds(newFlipped);

    // If 2 cards are now flipped
    if (newFlipped.length === 2) {
      setIsProcessing(true);
      setTurns((prev) => prev + 1);

      const firstCard = cards.find((c) => c.id === newFlipped[0]);
      const secondCard = card;

      if (firstCard && firstCard.pairId === secondCard.pairId) {
        // MATCHED!
        playCorrectSound();
        const currentPairId = firstCard.pairId;
        const newMatchedPairs = [...matchedPairIds, currentPairId];
        setMatchedPairIds(newMatchedPairs);

        const newCombo = combo + 1;
        setCombo(newCombo);
        const comboBonus = (newCombo - 1) * 20;
        const addedScore = 100 + comboBonus;
        setScore((prev) => prev + addedScore);

        // Record history for pedagogical review
        const qText = firstCard.role === 'question' ? firstCard.label : secondCard.label;
        const aText = firstCard.role === 'answer' ? firstCard.label : secondCard.label;
        const isFirstTry = !mismatchedPairs.has(currentPairId);

        setMatchedHistory((prev) => [
          ...prev,
          {
            pairId: currentPairId,
            questionText: qText,
            answerText: aText,
            explanation: firstCard.explanation,
            subjectId: firstCard.subjectId,
            pronounceText: secondCard.pronounceText || firstCard.pronounceText,
            isFirstTryCorrect: isFirstTry,
          },
        ]);

        setTimeout(() => {
          setFlippedCardIds([]);
          setIsProcessing(false);

          // Check if game is completed
          if (newMatchedPairs.length === totalPairs && totalPairs > 0) {
            playVictorySound();
            // Build review results
            const reviewResults: QuestionReviewResult[] = questions.slice(0, totalPairs).map((q) => {
              const pairId = `pair_${q.originalQuestionId}`;
              const wasPerfect = !mismatchedPairs.has(pairId);
              return {
                question: q,
                selectedIndex: 0,
                studentAnswerText: q.originalCorrectText,
                isCorrect: wasPerfect,
              };
            });

            const accuracy = Math.round((reviewResults.filter((r) => r.isCorrect).length / totalPairs) * 100);
            onCompleteGame({
              score: score + addedScore,
              reviewResults,
              accuracy,
            });
          }
        }, 600);
      } else {
        // NOT A MATCH
        playWrongSound();
        setCombo(0);
        if (firstCard) {
          setMismatchedPairs((prev) => new Set(prev).add(firstCard.pairId).add(secondCard.pairId));
        }

        setTimeout(() => {
          setFlippedCardIds([]);
          setIsProcessing(false);
        }, 1200);
      }
    }
  };

  // Keyboard controls for Memory Match: digits 1-9 / numpad flip cards
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      const num = parseInt(e.key, 10);
      if (!isNaN(num) && num >= 1 && num <= cards.length) {
        e.preventDefault();
        const targetCard = cards[num - 1];
        if (targetCard) {
          handleCardClick(targetCard);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cards, flippedCardIds, matchedPairIds, isProcessing]);

  const handlePronounce = (text: string) => {
    speakText(text, 'en-US');
  };

  return (
    <div className="space-y-6">
      {/* 3D Visual Header & Game HUD */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <img
              src={ASSETS.gameG03Memory}
              alt="Memory Match"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain filter drop-shadow-md shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-white">
                  Memory Match Thông Thái
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-[#183B72] text-xs font-extrabold">
                  Lật thẻ ghép đôi 3D
                </span>
              </div>
              <p className="text-xs sm:text-sm text-blue-100 font-medium mt-0.5">
                Lật mở các cặp thẻ câu hỏi và câu trả lời tương ứng để kích hoạt trí nhớ siêu phàm!
              </p>
            </div>
          </div>

          {/* Quick HUD Metrics */}
          <div className="flex items-center gap-3 self-stretch sm:self-auto justify-around bg-black/20 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20">
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-blue-200">Đã Ghép</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-amber-300">
                {matchedPairIds.length} / {totalPairs}
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-blue-200">Lượt Lật</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-white">
                {turns}
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-blue-200">Điểm Số</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-emerald-300">
                {score}
              </div>
            </div>
          </div>
        </div>

        {/* Combo indicator */}
        {combo > 1 && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-amber-950 text-xs font-extrabold shadow-sm animate-pulse">
            <Sparkles className="w-4 h-4 text-amber-800" />
            <span>Chuỗi ghép đúng Combo x{combo}! (+{(combo - 1) * 20} điểm thưởng)</span>
          </div>
        )}
      </div>

      {/* CARDS ARENA (Grid of 3D Flip Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card, idx) => {
          const isFlipped = flippedCardIds.includes(card.id);
          const isMatched = matchedPairIds.includes(card.pairId);
          const isOpen = isFlipped || isMatched;

          return (
            <div
              key={card.id}
              onClick={() => handleCardClick(card)}
              className={`relative h-36 sm:h-44 rounded-2xl cursor-pointer select-none transition-transform duration-200 active:scale-95 [perspective:1000px] ${
                isMatched ? 'opacity-90' : 'hover:scale-[1.02]'
              }`}
            >
              <div
                className={`w-full h-full duration-500 [transform-style:preserve-3d] relative transition-transform ${
                  isOpen ? '[transform:rotateY(180deg)]' : ''
                }`}
              >
                {/* CARD BACK (Face Down) */}
                <div className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 p-3 flex flex-col items-center justify-center text-center shadow-md border-3 border-blue-400 [backface-visibility:hidden]">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20 shadow-inner mb-1.5">
                    <img
                      src={ASSETS.rewardStar}
                      alt="Star"
                      className="w-7 h-7 object-contain filter drop-shadow"
                    />
                  </div>
                  <span className="text-[11px] font-extrabold text-blue-200 uppercase tracking-widest">
                    Thẻ #{idx + 1}
                  </span>
                  <span className="text-[10px] text-blue-300 font-semibold mt-0.5">
                    Chạm để lật mở
                  </span>
                </div>

                {/* CARD FRONT (Face Up) */}
                <div
                  className={`absolute inset-0 w-full h-full rounded-2xl p-3 sm:p-4 flex flex-col justify-between [transform:rotateY(180deg)] [backface-visibility:hidden] shadow-lg border-3 transition-colors ${
                    isMatched
                      ? 'bg-gradient-to-br from-emerald-50 to-teal-100 border-emerald-500 shadow-emerald-200'
                      : 'bg-white border-blue-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                        card.role === 'question'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {card.subLabel}
                    </span>

                    {isMatched && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-emerald-700 bg-emerald-200/80 px-1.5 py-0.5 rounded-md">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Khớp</span>
                      </span>
                    )}

                    {card.subjectId === 'english' && card.pronounceText && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePronounce(card.pronounceText!);
                        }}
                        className="p-1 rounded-md bg-white border border-gray-200 text-teal-700 hover:bg-teal-50 shadow-xs cursor-pointer"
                        title="Nghe phát âm"
                      >
                        <Volume1 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex-1 flex items-center justify-center text-center px-1 my-1">
                    <p className="font-heading font-extrabold text-xs sm:text-sm text-[#183B72] leading-snug line-clamp-4">
                      {card.label}
                    </p>
                  </div>

                  <div className="text-[10px] text-center font-bold text-[#6F8196]">
                    {isMatched ? '✨ Đã kết nối thành công' : '🔍 Đang tìm cặp đôi'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress & Hints Section */}
      <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="font-heading font-extrabold text-sm text-[#183B72]">
              Bí Kíp Trí Nhớ Siêu Phàm
            </div>
            <p className="text-xs text-[#6F8196] font-medium">
              Ghi nhớ vị trí các câu hỏi và đáp án vừa lật. Mỗi lần ghép sai, thẻ sẽ úp lại sau 1.2 giây!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            onRestart();
          }}
          className="px-4 py-2.5 rounded-xl bg-[#F5F8FF] hover:bg-blue-100 text-[#287BD6] border border-[#B9DAFB] text-xs font-extrabold cursor-pointer transition-colors flex items-center gap-1.5 shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Xáo Lại Bộ Thẻ Khác</span>
        </button>
      </div>
    </div>
  );
};
