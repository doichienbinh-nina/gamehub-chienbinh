import React, { useState, useEffect } from 'react';
import { QuizAttemptQuestion } from '../types/game';
import { ASSETS } from '../data/assets';
import { playClickSound } from '../utils/audio';
import {
  Flame,
  Target,
  Gauge,
  CheckCircle2,
  XCircle,
  Sparkles,
  HelpCircle,
  Volume1,
  Lock,
} from 'lucide-react';

interface WhackAMoleArenaProps {
  currentQ: QuizAttemptQuestion;
  isAnswered: boolean;
  isCurrentCorrect: boolean;
  selectedOption: number | null;
  focusedOptionIndex: number | null;
  onFocusOption: (idx: number) => void;
  onSelectMCOption: (idx: number) => void;
  blankInput: string;
  onChangeBlankInput: (val: string) => void;
  onSubmitFillBlank: (wordOverride?: string) => void;
  comboCount: number;
  molesWhacked: number;
  showHint: boolean;
  onShowHint: () => void;
  isEnglishQuestion: boolean;
  onPronounce: () => void;
}

type MoleSpeed = 'slow' | 'normal' | 'fast' | 'paused';

const SPEED_MS: Record<Exclude<MoleSpeed, 'paused'>, number> = {
  slow: 4200,
  normal: 2700,
  fast: 1700,
};

export const WhackAMoleArena: React.FC<WhackAMoleArenaProps> = ({
  currentQ,
  isAnswered,
  isCurrentCorrect,
  selectedOption,
  focusedOptionIndex,
  onFocusOption,
  onSelectMCOption,
  blankInput,
  onChangeBlankInput,
  onSubmitFillBlank,
  comboCount,
  molesWhacked,
  showHint,
  onShowHint,
  isEnglishQuestion,
  onPronounce,
}) => {
  // 6 holes on the grassy field (indices 0..5)
  // holeAssignment[holeIdx] = optionIdx (0..3) or null if hole is empty
  const [holeAssignments, setHoleAssignments] = useState<(number | null)[]>([
    0,
    null,
    1,
    2,
    null,
    3,
  ]);
  const [moleSpeed, setMoleSpeed] = useState<MoleSpeed>('normal');
  const [isPopping, setIsPopping] = useState<boolean>(true);
  const [whackedHoleIndex, setWhackedHoleIndex] = useState<number | null>(null);
  const [missedEmptyHole, setMissedEmptyHole] = useState<number | null>(null);

  // Always 4 multiple-choice choices for Whack-a-Mole
  const moleChoices: string[] =
    currentQ.options && currentQ.options.length > 0
      ? currentQ.options
      : ['Lựa chọn A', 'Lựa chọn B', 'Lựa chọn C', 'Lựa chọn D'];

  // Function to randomly distribute the available choices (up to 4) across the 6 holes
  const randomizeMoleHoles = (choiceCount: number) => {
    const holes = [0, 1, 2, 3, 4, 5];
    // Fisher-Yates shuffle holes
    for (let i = holes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [holes[i], holes[j]] = [holes[j], holes[i]];
    }
    const nextAssignments: (number | null)[] = Array(6).fill(null);
    for (let optIdx = 0; optIdx < Math.min(choiceCount, 6); optIdx++) {
      nextAssignments[holes[optIdx]] = optIdx;
    }
    setHoleAssignments(nextAssignments);
  };

  // Reset holes when question changes
  useEffect(() => {
    setWhackedHoleIndex(null);
    setMissedEmptyHole(null);
    setIsPopping(true);
    if (moleChoices.length > 0) {
      randomizeMoleHoles(moleChoices.length);
    }
  }, [currentQ.originalQuestionId, currentQ.question]);

  // Periodic pop-up / hole-hopping timer for moles while question is not answered
  useEffect(() => {
    if (isAnswered || moleSpeed === 'paused' || moleChoices.length === 0) {
      setIsPopping(true);
      return;
    }

    const intervalMs = SPEED_MS[moleSpeed];
    const timer = setInterval(() => {
      // Briefly duck down into holes, then pop up in new holes
      setIsPopping(false);
      setTimeout(() => {
        randomizeMoleHoles(moleChoices.length);
        setIsPopping(true);
      }, 280);
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isAnswered, moleSpeed, currentQ.originalQuestionId, moleChoices.length]);

  // Handle whacking a hole with the hammer
  const handleWhackHole = (holeIdx: number, optionIdx: number | null) => {
    if (isAnswered) return;

    setWhackedHoleIndex(holeIdx);
    setTimeout(() => setWhackedHoleIndex(null), 500);

    if (optionIdx === null) {
      // Whacked an empty dirt hole!
      playClickSound();
      setMissedEmptyHole(holeIdx);
      setTimeout(() => setMissedEmptyHole(null), 900);
      return;
    }

    onFocusOption(optionIdx);
    onSelectMCOption(optionIdx);
  };

  return (
    <div className="rounded-3xl border-4 border-emerald-600 bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-300 p-4 sm:p-6 shadow-lg space-y-5 relative overflow-hidden">
      {/* Top Arcade HUD Bar */}
      <div className="bg-amber-900/95 text-amber-50 rounded-2xl p-3.5 sm:p-4 border-2 border-amber-700 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
            <img
              src={ASSETS.gameG05Mole}
              alt="Đập Chuột Tri Thức"
              className="w-9 h-9 object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-extrabold text-sm sm:text-base text-amber-300 tracking-wide uppercase">
                🔨 Đấu Trường Đập Chuột Tri Thức
              </span>
              {comboCount > 1 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-500 text-white text-xs font-extrabold animate-bounce">
                  <Flame className="w-3.5 h-3.5 fill-white" />
                  <span>COMBO x{comboCount}!</span>
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-amber-200/90 font-medium">
              Đập búa vào chú chuột đội bảng đáp án ĐÚNG (hoặc bấm phím 1–4 / A–D + Enter)
            </p>
          </div>
        </div>

        {/* Speed & Stats Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-amber-950/80 px-3 py-1.5 rounded-xl border border-amber-700 text-xs font-extrabold flex items-center gap-1.5 text-amber-300">
            <Target className="w-4 h-4 text-emerald-400" />
            <span>Đã đập trúng: {molesWhacked} chuột</span>
          </div>

          <div className="flex items-center bg-amber-950/80 p-1 rounded-xl border border-amber-700 gap-1">
            <Gauge className="w-3.5 h-3.5 text-amber-300 ml-1.5 hidden sm:inline" />
            {(
              [
                { id: 'slow', label: '🐢 Chậm' },
                { id: 'normal', label: '🐰 Vừa' },
                { id: 'fast', label: '⚡ Nhanh' },
                { id: 'paused', label: '⏸️ Đứng yên' },
              ] as { id: MoleSpeed; label: string }[]
            ).map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setMoleSpeed(sp.id);
                }}
                className={`px-2 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                  moleSpeed === sp.id
                    ? 'bg-[#FF983D] text-white shadow-xs'
                    : 'text-amber-200 hover:bg-amber-800/60'
                }`}
              >
                {sp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Wooden Signboard Question Card */}
      <div className="bg-[#FFFBEB] rounded-2xl border-4 border-amber-700 p-4 sm:p-5 shadow-md space-y-3 relative">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold px-3 py-1 rounded-xl bg-amber-200 text-amber-950 border border-amber-400">
            🎯 Bảng Câu Hỏi Sân Đấu • Chủ đề: {currentQ.topic}
          </span>

          {/* Pronunciation Button ONLY FOR ENGLISH and ONLY AFTER ANSWERING */}
          {isEnglishQuestion && (
            <button
              type="button"
              disabled={!isAnswered}
              onClick={onPronounce}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-bold transition-all ${
                isAnswered
                  ? 'bg-teal-50 border-teal-400 text-[#0F766E] hover:bg-teal-100 cursor-pointer shadow-xs'
                  : 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isAnswered ? (
                <>
                  <Volume1 className="w-4 h-4 text-[#2FBCA9]" />
                  <span>Nghe phát âm Tiếng Anh</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 text-gray-400" />
                  <span>Nghe phát âm (Mở sau khi đập chuột)</span>
                </>
              )}
            </button>
          )}
        </div>

        <h3 className="font-heading text-lg sm:text-2xl font-extrabold text-[#183B72] leading-snug">
          {currentQ.question}
        </h3>

        {currentQ.hint && (
          <div>
            {!showHint ? (
              <button
                type="button"
                onClick={onShowHint}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#FF983D] hover:underline cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Xem gợi ý tìm chuột đúng</span>
              </button>
            ) : (
              <p className="text-xs font-semibold text-amber-900 bg-amber-100/80 border border-amber-300 p-2 rounded-xl">
                💡 <strong>Gợi ý:</strong> {currentQ.hint}
              </p>
            )}
          </div>
        )}
      </div>

      {/* 6-HOLE WHACK-A-MOLE GRASSY FIELD */}
      <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5 pt-2">
            {holeAssignments.map((optionIdx, holeIdx) => {
              const hasMole = optionIdx !== null && moleChoices[optionIdx] !== undefined;
              const optionText = hasMole ? moleChoices[optionIdx!] : '';
              const optionLabel = hasMole ? ['A', 'B', 'C', 'D'][optionIdx!] : '';
              const isFocusedKey = hasMole && focusedOptionIndex !== null && focusedOptionIndex === optionIdx;
              const isWhackedNow = whackedHoleIndex === holeIdx;
              const isMissedNow = missedEmptyHole === holeIdx;

              // Determine correctness highlight after answering
              const isThisMoleCorrect = hasMole && optionIdx === currentQ.correctIndex;
              const isThisMoleSelected = hasMole && selectedOption === optionIdx;

              let signStyle =
                'bg-white border-2 border-amber-700 text-[#183B72] group-hover:border-[#FF983D] group-hover:bg-amber-50';
              if (!isAnswered && isFocusedKey) {
                signStyle =
                  'bg-amber-50 border-3 border-[#FF983D] text-[#183B72] ring-4 ring-[#FF983D]/40';
              } else if (isAnswered && hasMole) {
                if (isThisMoleCorrect) {
                  signStyle =
                    'bg-emerald-50 border-3 border-emerald-500 text-emerald-950 ring-4 ring-emerald-400/50';
                } else if (isThisMoleSelected && !isThisMoleCorrect) {
                  signStyle = 'bg-rose-50 border-3 border-rose-500 text-rose-950';
                } else {
                  signStyle = 'bg-gray-100 border-gray-300 text-gray-500 opacity-60';
                }
              }

              return (
                <button
                  key={holeIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleWhackHole(holeIdx, optionIdx)}
                  className={`group relative min-h-[185px] sm:min-h-[205px] rounded-3xl p-3 flex flex-col items-center justify-end transition-all select-none ${
                    isAnswered ? 'cursor-default' : 'cursor-pointer hover:scale-[1.02] active:scale-95'
                  }`}
                >
                  {/* Hole Number Tag */}
                  <span className="absolute top-2 left-3 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-800/20 text-emerald-950">
                    Hang #{holeIdx + 1}
                  </span>

                  {/* Hammer Strike Effect Overlay */}
                  {isWhackedNow && (
                    <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none animate-bounce">
                      <div className="bg-amber-400 text-[#183B72] font-heading font-extrabold text-sm sm:text-base px-4 py-2 rounded-2xl border-2 border-amber-700 shadow-xl flex items-center gap-1.5 -rotate-6">
                        <span className="text-2xl">🔨</span>
                        <span>BỐP! 💥</span>
                      </div>
                    </div>
                  )}

                  {/* Missed Empty Hole Feedback */}
                  {isMissedNow && !hasMole && (
                    <div className="absolute top-10 z-20 bg-amber-900/90 text-white text-xs font-bold px-3 py-1 rounded-xl shadow-md animate-bounce">
                      💨 Hang trống! Đập hang có chuột nhé!
                    </div>
                  )}

                  {/* Mole + Answer Signboard popping out of the hole */}
                  {hasMole ? (
                    <div
                      className={`relative z-10 w-full flex flex-col items-center transition-all duration-300 ${
                        isPopping || isAnswered
                          ? 'translate-y-0 opacity-100 scale-100'
                          : 'translate-y-8 opacity-0 scale-90'
                      }`}
                    >
                      {/* Answer Signboard held by the Mole */}
                      <div
                        className={`w-full rounded-2xl p-2.5 sm:p-3 shadow-md transition-all flex items-center justify-between gap-2 mb-1 ${signStyle}`}
                      >
                        <div className="flex items-center gap-2 text-left min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg font-heading font-extrabold text-xs flex items-center justify-center shrink-0 ${
                              isAnswered && isThisMoleCorrect
                                ? 'bg-emerald-500 text-white'
                                : isAnswered && isThisMoleSelected && !isThisMoleCorrect
                                ? 'bg-rose-500 text-white'
                                : isFocusedKey
                                ? 'bg-[#FF983D] text-white'
                                : 'bg-amber-100 text-amber-900 border border-amber-300'
                            }`}
                          >
                            {optionLabel}
                          </span>
                          <span className="font-bold text-xs sm:text-sm leading-tight break-words">
                            {optionText}
                          </span>
                        </div>

                        {isAnswered && isThisMoleCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        )}
                        {isAnswered && isThisMoleSelected && !isThisMoleCorrect && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        )}
                      </div>

                      {/* 3D Mole Character popping from hole */}
                      <div className="relative flex items-center justify-center">
                        <img
                          src={ASSETS.gameG05Mole}
                          alt={`Chuột ${optionLabel}`}
                          className={`w-20 h-20 sm:w-24 sm:h-24 object-contain filter drop-shadow-md transition-transform ${
                            !isAnswered ? 'group-hover:-translate-y-1.5' : ''
                          } ${
                            isAnswered && isThisMoleSelected && !isThisMoleCorrect
                              ? 'grayscale opacity-70 rotate-12'
                              : ''
                          }`}
                        />
                        {!isAnswered && (
                          <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -right-5 top-0 text-2xl transform -rotate-12 pointer-events-none">
                            🔨
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Empty Hole Grass Tuft */
                    <div className="relative z-10 flex flex-col items-center justify-end h-24 text-emerald-800/60 text-xs font-bold pb-2">
                      <span className="text-xl">🌱</span>
                      <span className="text-[11px]">Hang trống</span>
                    </div>
                  )}

                  {/* Dirt Mound / Hole Base */}
                  <div className="w-4/5 h-8 bg-gradient-to-b from-amber-900 to-stone-900 rounded-full border-4 border-amber-700 shadow-inner relative z-0 -mt-3 flex items-center justify-center">
                    <div className="w-3/4 h-3 bg-black/50 rounded-full" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Keyboard Shortcut Helper Strip */}
          <div className="bg-emerald-900/15 border border-emerald-700/20 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-emerald-950">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>
                {focusedOptionIndex !== null ? (
                  <>
                    Đang nhắm mục tiêu: <strong>Đáp án {['A', 'B', 'C', 'D'][focusedOptionIndex]}</strong>
                  </>
                ) : (
                  'Bấm trực tiếp vào chú chuột mang đáp án đúng để đập búa!'
                )}
              </span>
            </span>
            <span>
              ⌨️ Phím tắt: Bấm <strong>1–4</strong> hoặc <strong>A–D</strong> để chọn • Nhấn{' '}
              <strong className="underline">Enter</strong> để đập búa!
            </span>
          </div>
        </div>
      </div>
    );
  };
