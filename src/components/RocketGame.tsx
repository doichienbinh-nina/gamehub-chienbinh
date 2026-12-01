import React, { useState, useEffect } from 'react';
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
  playWhooshSound,
  playClickSound,
  playVictorySound,
  speakText,
} from '../utils/audio';
import {
  Rocket,
  Flame,
  Gauge,
  ArrowRight,
  RotateCcw,
  Volume1,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Check,
  ArrowUp,
  ArrowDown,
  Link2,
} from 'lucide-react';

interface RocketGameProps {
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

const ALTITUDE_STAGES = [
  { name: 'Bệ Phóng Mặt Đất', altitude: '0 km', layer: 'Khởi động động cơ', color: 'text-amber-300' },
  { name: 'Tầng Đối Lưu', altitude: '12 km', layer: 'Xuyên qua tầng mây', color: 'text-sky-300' },
  { name: 'Tầng Bình Lưu', altitude: '50 km', layer: 'Tầng Ozon bảo vệ', color: 'text-blue-300' },
  { name: 'Tầng Nhiệt & Cực Quang', altitude: '200 km', layer: 'Ranh giới không gian Karman', color: 'text-purple-300' },
  { name: 'Quỹ Đạo Trái Đất', altitude: '400 km', layer: 'Trạm không gian quốc tế ISS', color: 'text-indigo-300' },
  { name: 'Thám Hiểm Vũ Trụ', altitude: '384,000 km', layer: 'Đến Mặt Trăng & Sao Hỏa!', color: 'text-rose-300' },
];

export const RocketGame: React.FC<RocketGameProps> = ({
  game,
  questions,
  activeGrade,
  activeSubject,
  onCompleteGame,
  onRestart,
}) => {
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [fuelLevel, setFuelLevel] = useState(0); // 0 to 100%
  const [isBlasting, setIsBlasting] = useState(false);
  const [stageResults, setStageResults] = useState<
    { stageIndex: number; isCorrect: boolean; studentAnswer: string }[]
  >([]);
  const [score, setScore] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);

  // Flight hint: max 2 uses per game attempt
  const [hintsLeft, setHintsLeft] = useState<number>(2);
  const [revealedHintStages, setRevealedHintStages] = useState<number[]>([]);

  // Question answering states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [blankInput, setBlankInput] = useState('');
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [userMatches, setUserMatches] = useState<Record<string, string>>({});
  const [userOrderItems, setUserOrderItems] = useState<string[]>([]);

  const totalStages = questions.length;
  const currentQ = questions[currentStageIdx];
  const isEnglishQuestion = currentQ?.subjectId === 'english';

  const currentAltitudeInfo =
    ALTITUDE_STAGES[Math.min(currentStageIdx, ALTITUDE_STAGES.length - 1)];

  // Reset state when stage changes
  useEffect(() => {
    if (!currentQ) return;
    setIsAnswered(false);
    setSelectedOption(null);
    setBlankInput('');
    setSelectedLeft(null);
    setUserMatches({});

    if (currentQ.questionType === 'ordering' && currentQ.shuffledOrderingItems) {
      setUserOrderItems([...currentQ.shuffledOrderingItems]);
    } else {
      setUserOrderItems([]);
    }
  }, [currentStageIdx, currentQ]);

  // Answer Submit
  const handleAnswerSubmit = (studentAnswer: string, isCorrect: boolean) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setIsCurrentCorrect(isCorrect);

    if (isCorrect) {
      playCorrectSound();
      playWhooshSound();
      setIsBlasting(true);
      const addedScore = 120;
      setScore((prev) => prev + addedScore);
      setFuelLevel((prev) => Math.min(100, Math.round(((currentStageIdx + 1) / totalStages) * 100)));
      setTimeout(() => setIsBlasting(false), 2000);
    } else {
      playWrongSound();
    }

    setStageResults((prev) => [
      ...prev,
      { stageIndex: currentStageIdx, isCorrect, studentAnswer },
    ]);
  };

  const handleSelectMultipleChoice = (index: number) => {
    if (isAnswered || !currentQ) return;
    setSelectedOption(index);
    const isCorrect = index === currentQ.correctIndex;
    handleAnswerSubmit(currentQ.options[index], isCorrect);
  };

  const handleSubmitBlank = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isAnswered || !blankInput.trim() || !currentQ) return;
    const cleanInput = blankInput.trim().toLowerCase();
    const cleanCorrect = currentQ.originalCorrectText.trim().toLowerCase();
    const isCorrect = cleanInput === cleanCorrect;
    handleAnswerSubmit(blankInput.trim(), isCorrect);
  };

  const handleMatchSelect = (leftText: string, rightText: string) => {
    if (isAnswered) return;
    playClickSound();
    const updated = { ...userMatches, [leftText]: rightText };
    setUserMatches(updated);
    setSelectedLeft(null);
  };

  const handleSubmitMatching = () => {
    if (isAnswered || !currentQ?.matchingPairs) return;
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
    if (isAnswered) return;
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
    if (isAnswered || !currentQ?.correctOrderingItems) return;
    const isCorrect = userOrderItems.every((item, i) => item === currentQ.correctOrderingItems![i]);
    const studentAns = userOrderItems.join(' ➔ ');
    handleAnswerSubmit(studentAns, isCorrect);
  };

  // Next Stage or Final Orbit Completion
  const handleProceedNextStage = () => {
    playWhooshSound();
    const nextIdx = currentStageIdx + 1;

    if (nextIdx < totalStages) {
      setCurrentStageIdx(nextIdx);
    } else {
      playVictorySound();
      const reviewResults: QuestionReviewResult[] = questions.map((q, idx) => {
        const found = stageResults.find((r) => r.stageIndex === idx);
        return {
          question: q,
          selectedIndex: 0,
          studentAnswerText: found ? found.studentAnswer : '(Chưa hoàn thành)',
          isCorrect: found ? found.isCorrect : false,
        };
      });

      const accuracy = Math.round(
        (reviewResults.filter((r) => r.isCorrect).length / totalStages) * 100
      );
      onCompleteGame({
        score,
        reviewResults,
        accuracy,
      });
    }
  };

  const handleOpenFlightHint = () => {
    if (hintsLeft <= 0 || revealedHintStages.includes(currentStageIdx)) return;
    playClickSound();
    setHintsLeft((prev) => prev - 1);
    setRevealedHintStages((prev) => [...prev, currentStageIdx]);
  };

  // Keyboard navigation for Rocket game
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      // 1. Enter advances to next stage when answered
      if (isAnswered) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleProceedNextStage();
        }
        return;
      }

      // 2. H key reveals flight hint if available
      if (e.key === 'h' || e.key === 'H') {
        if (hintsLeft > 0 && !revealedHintStages.includes(currentStageIdx)) {
          e.preventDefault();
          handleOpenFlightHint();
        }
        return;
      }

      // 3. 1-4 or A-D for multiple choice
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
  }, [isAnswered, currentQ, currentStageIdx, hintsLeft, revealedHintStages]);

  const handlePronounce = (text: string) => {
    speakText(text, 'en-US');
  };

  return (
    <div className="space-y-6">
      {/* ROCKET COCKPIT TELEMETRY BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden border-2 border-indigo-500/30">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={ASSETS.gameG08Rocket}
                alt="Tên Lửa Khám Phá"
                className={`w-20 h-20 sm:w-24 sm:h-24 object-contain filter drop-shadow-xl transition-all duration-500 ${
                  isBlasting ? '-translate-y-3 scale-110' : 'animate-bounce'
                }`}
              />
              {isBlasting && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center">
                  <Flame className="w-8 h-8 text-amber-400 animate-ping" />
                  <Flame className="w-10 h-10 text-orange-500" />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-white">
                  Tên Lửa Khám Phá Vũ Trụ
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-900 text-xs font-extrabold">
                  Không Gian 3D
                </span>
              </div>
              <p className="text-xs sm:text-sm text-indigo-200 font-medium mt-0.5">
                Nạp năng lượng câu đố đúng để đốt cháy tầng đẩy và phóng tên lửa vào quỹ đạo!
              </p>
            </div>
          </div>

          {/* Telemetry Flight Gauges */}
          <div className="flex items-center gap-3 self-stretch sm:self-auto justify-around bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20">
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-indigo-300">Độ Cao Hiện Tại</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-cyan-300">
                {currentAltitudeInfo.altitude}
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-indigo-300">Tầng Nhiên Liệu</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-emerald-400">
                {fuelLevel}%
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-indigo-300">Điểm Hành Trình</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-amber-300">
                {score}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Flight Progress Bar */}
        <div className="mt-4 pt-3 border-t border-white/15">
          <div className="flex items-center justify-between text-xs text-indigo-200 mb-1.5 font-semibold">
            <span>🚀 Tầng: {currentAltitudeInfo.name} ({currentAltitudeInfo.layer})</span>
            <span>Trạm {currentStageIdx + 1} / {totalStages}</span>
          </div>
          <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-cyan-400 rounded-full transition-all duration-700 shadow-sm"
              style={{ width: `${Math.max(10, Math.round(((currentStageIdx) / totalStages) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* ROCKET ENGINE MISSION CONTROL QUESTION */}
      {currentQ && (
        <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[#DDE7F2] pb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-xl bg-indigo-100 text-indigo-900 text-xs font-extrabold flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-indigo-600" />
                <span>Mật Mã Động Cơ Tầng {currentStageIdx + 1} / {totalStages}</span>
              </span>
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
            {currentQ.hint && (
              <div className="pt-1">
                {revealedHintStages.includes(currentStageIdx) ? (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 font-medium text-xs sm:text-sm flex items-start gap-2.5 animate-fadeIn shadow-xs">
                    <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-amber-900">🛰️ Chỉ dẫn bay:</strong>{' '}
                      <span>{currentQ.hint}</span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={hintsLeft <= 0}
                    onClick={handleOpenFlightHint}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-all border shadow-xs ${
                      hintsLeft > 0
                        ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300 hover:scale-[1.02]'
                        : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>
                      {hintsLeft > 0
                        ? `Bấm Mở Chỉ Dẫn Bay (Còn ${hintsLeft}/2 lần)`
                        : 'Đã hết lượt xem chỉ dẫn bay (0/2)'}
                    </span>
                  </button>
                )}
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
                  'bg-white border-[#DDE7F2] hover:border-indigo-500 hover:bg-indigo-50/50 text-[#213650]';

                if (isAnswered) {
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
                    disabled={isAnswered}
                    onClick={() => handleSelectMultipleChoice(optIdx)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-150 flex items-center gap-3 cursor-pointer btn-3d ${btnStyle}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-heading font-extrabold text-xs flex items-center justify-center shrink-0 ${
                        isAnswered && isCorrectOption
                          ? 'bg-white text-emerald-600'
                          : isAnswered && isSelected
                          ? 'bg-white text-rose-600'
                          : 'bg-indigo-50 text-indigo-700'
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

          {/* TYPE 2: Fill in the blank */}
          {currentQ.questionType === 'fill_in_blank' && (
            <form onSubmit={handleSubmitBlank} className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  disabled={isAnswered}
                  value={blankInput}
                  onChange={(e) => setBlankInput(e.target.value)}
                  placeholder="Nhập mã nạp nhiên liệu..."
                  className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-[#DDE7F2] focus:border-indigo-500 text-base font-bold text-[#183B72] outline-none"
                />
                {!isAnswered && (
                  <button
                    type="submit"
                    disabled={!blankInput.trim()}
                    className="px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-md cursor-pointer disabled:opacity-50"
                  >
                    Kích Hoạt Phản Lực 🚀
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
                  <span className="text-xs font-bold text-[#6F8196]">Cột Trái (Dữ liệu):</span>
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
                            ? 'bg-indigo-100 border-indigo-600 text-indigo-700'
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
                  <span className="text-xs font-bold text-[#6F8196]">Cột Phải (Ghép lệnh):</span>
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
                            ? 'bg-amber-50 border-amber-300 text-amber-900 cursor-pointer animate-pulse'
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
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-extrabold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
                  >
                    Chốt Nối Lệnh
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
                    <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-800 font-extrabold text-xs flex items-center justify-center">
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
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-extrabold text-xs sm:text-sm cursor-pointer"
                  >
                    Chốt Thứ Tự Đốt Tầng Đẩy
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
                        Động cơ phản lực đánh lửa hoàn hảo! Tên lửa tăng tốc +120 Điểm!
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span className="text-rose-800 font-extrabold">
                        Mã hiệu chưa chuẩn! Đáp án đúng: {currentQ.originalCorrectText}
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
                <strong>💡 Giải mã động cơ:</strong>{' '}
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
                  onClick={handleProceedNextStage}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-sm shadow-md cursor-pointer flex items-center gap-2 ml-auto"
                >
                  <span>
                    {currentStageIdx + 1 < totalStages
                      ? `Phóng Lên Tầng ${currentStageIdx + 2}`
                      : 'Đến Điểm Hẹn Vũ Trụ (Hoàn Thành) 🌟'}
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
