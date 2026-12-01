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
  Compass,
  MapPin,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Volume1,
  CheckCircle2,
  XCircle,
  Footprints,
  Navigation,
  Check,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  Link2,
} from 'lucide-react';

interface MazeTile {
  row: number;
  col: number;
  type: 'start' | 'goal' | 'obstacle' | 'path';
  obstacleName?: string;
  obstacleIcon?: string;
  bonusStar?: boolean;
}

// Multi-route 5x5 Treasure Maze Map with open branching paths for students to choose their route
const MAZE_GRID: MazeTile[][] = [
  [
    { row: 0, col: 0, type: 'start' },
    { row: 0, col: 1, type: 'path', bonusStar: true },
    { row: 0, col: 2, type: 'path' },
    { row: 0, col: 3, type: 'path', bonusStar: true },
    { row: 0, col: 4, type: 'path' },
  ],
  [
    { row: 1, col: 0, type: 'path' },
    { row: 1, col: 1, type: 'path' },
    { row: 1, col: 2, type: 'obstacle', obstacleName: 'Đá tảng cổ xưa', obstacleIcon: '🪨' },
    { row: 1, col: 3, type: 'obstacle', obstacleName: 'Rừng gai rậm', obstacleIcon: '🌲' },
    { row: 1, col: 4, type: 'path' },
  ],
  [
    { row: 2, col: 0, type: 'path', bonusStar: true },
    { row: 2, col: 1, type: 'path' },
    { row: 2, col: 2, type: 'path', bonusStar: true },
    { row: 2, col: 3, type: 'path' },
    { row: 2, col: 4, type: 'path' },
  ],
  [
    { row: 3, col: 0, type: 'path' },
    { row: 3, col: 1, type: 'obstacle', obstacleName: 'Hố dung nham', obstacleIcon: '🌋' },
    { row: 3, col: 2, type: 'obstacle', obstacleName: 'Mạng nhện cổ đại', obstacleIcon: '🕸️' },
    { row: 3, col: 3, type: 'path', bonusStar: true },
    { row: 3, col: 4, type: 'path' },
  ],
  [
    { row: 4, col: 0, type: 'path' },
    { row: 4, col: 1, type: 'path', bonusStar: true },
    { row: 4, col: 2, type: 'path' },
    { row: 4, col: 3, type: 'path' },
    { row: 4, col: 4, type: 'goal' },
  ],
];

interface MazeGameProps {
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

export const MazeGame: React.FC<MazeGameProps> = ({
  game,
  questions,
  activeGrade,
  activeSubject,
  onCompleteGame,
  onRestart,
}) => {
  // Hero position on the 5x5 grid (Starts at 0,0)
  const [heroPos, setHeroPos] = useState<{ row: number; col: number }>({ row: 0, col: 0 });
  const [visitedPath, setVisitedPath] = useState<{ row: number; col: number }[]>([
    { row: 0, col: 0 },
  ]);
  const [collectedStars, setCollectedStars] = useState<string[]>([]);

  // Compass Hint Limit: Max 2 times per game session, opened only on student click
  const [compassHintsLeft, setCompassHintsLeft] = useState(2);
  const [revealedCompassIndices, setRevealedCompassIndices] = useState<number[]>([]);

  // Turn states
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [stepsAvailable, setStepsAvailable] = useState(0); // 1 step gained upon correct answer
  const [moveNotice, setMoveNotice] = useState<string | null>(null);

  // Score & Review Results
  const [score, setScore] = useState(0);
  const [reviewResults, setReviewResults] = useState<QuestionReviewResult[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [isGameWon, setIsGameWon] = useState(false);

  // Question answering states
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [blankInput, setBlankInput] = useState('');
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [userMatches, setUserMatches] = useState<Record<string, string>>({});
  const [userOrderItems, setUserOrderItems] = useState<string[]>([]);

  // Current Question
  const currentQ = questions[currentQIndex % questions.length];
  const isEnglishQuestion = currentQ?.subjectId === 'english';

  // Open compass hint (max 2 times per round)
  const handleOpenCompassHint = () => {
    if (compassHintsLeft <= 0 || !currentQ?.hint) return;
    if (revealedCompassIndices.includes(currentQIndex)) return;
    playWhooshSound();
    setCompassHintsLeft((prev) => Math.max(0, prev - 1));
    setRevealedCompassIndices((prev) => [...prev, currentQIndex]);
  };

  // Reset interactive inputs when question changes
  useEffect(() => {
    if (!currentQ) return;
    setIsAnswered(false);
    setSelectedOption(null);
    setBlankInput('');
    setSelectedLeft(null);
    setUserMatches({});
    setMoveNotice(null);

    if (currentQ.questionType === 'ordering' && currentQ.shuffledOrderingItems) {
      setUserOrderItems([...currentQ.shuffledOrderingItems]);
    } else {
      setUserOrderItems([]);
    }
  }, [currentQIndex, currentQ]);

  // Valid adjacent step calculation (Up, Down, Left, Right that are on board and not obstacles)
  const getAdjacentMoves = (pos: { row: number; col: number }) => {
    const directions = [
      { row: pos.row - 1, col: pos.col, dir: 'up', label: 'Lên' },
      { row: pos.row + 1, col: pos.col, dir: 'down', label: 'Xuống' },
      { row: pos.row, col: pos.col - 1, dir: 'left', label: 'Trái' },
      { row: pos.row, col: pos.col + 1, dir: 'right', label: 'Phải' },
    ];

    return directions.filter((d) => {
      if (d.row < 0 || d.row >= 5 || d.col < 0 || d.col >= 5) return false;
      const tile = MAZE_GRID[d.row][d.col];
      return tile.type !== 'obstacle';
    });
  };

  const validMoves = stepsAvailable > 0 ? getAdjacentMoves(heroPos) : [];

  // Move Hero to target tile
  const handleMoveToTile = (targetRow: number, targetCol: number) => {
    if (stepsAvailable <= 0 || isGameWon) return;

    const isValid = validMoves.some((m) => m.row === targetRow && m.col === targetCol);
    if (!isValid) {
      playWrongSound();
      setMoveNotice('⚠️ Bạn chỉ có thể di chuyển vào các ô kề bên màu xanh lá (không có chướng ngại vật)!');
      return;
    }

    playWhooshSound();
    const newPos = { row: targetRow, col: targetCol };
    setHeroPos(newPos);
    setVisitedPath((prev) => [...prev, newPos]);
    setStepsAvailable(0);
    setMoveNotice(null);

    // Check Star Bonus
    const tileKey = `${targetRow}_${targetCol}`;
    const tile = MAZE_GRID[targetRow][targetCol];
    if (tile.bonusStar && !collectedStars.includes(tileKey)) {
      playCorrectSound();
      setCollectedStars((prev) => [...prev, tileKey]);
      setScore((prev) => prev + 50);
      setMoveNotice('⭐ Tuyệt vời! Bạn nhặt được Ngôi Sao Bí Ẩn trên đường (+50đ)!');
    }

    // CHECK IF REACHED GOAL (4, 4)
    if (targetRow === 4 && targetCol === 4) {
      setIsGameWon(true);
      playVictorySound();
      const bonusScore = 300;
      const finalScore = score + bonusScore;
      setScore(finalScore);

      setTimeout(() => {
        const correctCount = reviewResults.filter((r) => r.isCorrect).length + (isCurrentCorrect ? 1 : 0);
        const totalCount = Math.max(1, reviewResults.length + 1);
        const accuracy = Math.round((correctCount / totalCount) * 100);

        onCompleteGame({
          score: finalScore,
          reviewResults: [
            ...reviewResults,
            {
              question: currentQ,
              selectedIndex: selectedOption ?? 0,
              studentAnswerText: currentQ.originalCorrectText,
              isCorrect: true,
            },
          ],
          accuracy,
        });
      }, 1500);
    }
  };

  // Move via direction key
  const handleMoveDirection = (dir: 'up' | 'down' | 'left' | 'right') => {
    if (stepsAvailable <= 0 || isGameWon) return;
    const move = validMoves.find((m) => m.dir === dir);
    if (move) {
      handleMoveToTile(move.row, move.col);
    } else {
      playWrongSound();
      setMoveNotice('⚠️ Hướng này bị chặn bởi chướng ngại vật hoặc mép bản đồ!');
    }
  };

  // Answer Submission
  const handleAnswerSubmit = (studentAnswer: string, isCorrect: boolean) => {
    if (isAnswered || isGameWon) return;
    setIsAnswered(true);
    setIsCurrentCorrect(isCorrect);

    // Record review result
    setReviewResults((prev) => [
      ...prev,
      {
        question: currentQ,
        selectedIndex: selectedOption ?? 0,
        studentAnswerText: studentAnswer,
        isCorrect,
      },
    ]);

    if (isCorrect) {
      playCorrectSound();
      playWhooshSound();
      const addedScore = 100;
      setScore((prev) => prev + addedScore);
      setStepsAvailable(1);
      setMoveNotice('🎉 Chính xác! Bạn nhận được 1 Bước Đi Mê Cung! Hãy bấm vào 1 ô kề bên hoặc dùng phím mũi tên / WASD để di chuyển!');
    } else {
      playWrongSound();
      setStepsAvailable(0);
      setMoveNotice('❌ Chưa chính xác rồi! Xem giải thích bên dưới và nhấn Enter để giải câu tiếp theo!');
    }
  };

  const handleSelectMultipleChoice = (index: number) => {
    if (isAnswered || !currentQ || isGameWon) return;
    setSelectedOption(index);
    const isCorrect = index === currentQ.correctIndex;
    handleAnswerSubmit(currentQ.options[index], isCorrect);
  };

  const handleSubmitBlank = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isAnswered || !blankInput.trim() || !currentQ || isGameWon) return;
    const cleanInput = blankInput.trim().toLowerCase();
    const cleanCorrect = currentQ.originalCorrectText.trim().toLowerCase();
    const isCorrect = cleanInput === cleanCorrect;
    handleAnswerSubmit(blankInput.trim(), isCorrect);
  };

  const handleMatchSelect = (leftText: string, rightText: string) => {
    if (isAnswered || isGameWon) return;
    playClickSound();
    const updated = { ...userMatches, [leftText]: rightText };
    setUserMatches(updated);
    setSelectedLeft(null);
  };

  const handleSubmitMatching = () => {
    if (isAnswered || !currentQ?.matchingPairs || isGameWon) return;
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
    if (isAnswered || isGameWon) return;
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
    if (isAnswered || !currentQ?.correctOrderingItems || isGameWon) return;
    const isCorrect = userOrderItems.every((item, i) => item === currentQ.correctOrderingItems![i]);
    const studentAns = userOrderItems.join(' ➔ ');
    handleAnswerSubmit(studentAns, isCorrect);
  };

  // Next Question if answered and move has been made (or answered wrong)
  const handleNextQuestion = () => {
    if (stepsAvailable > 0 && !isGameWon) {
      playWrongSound();
      setMoveNotice('👆 Bạn đang có 1 bước đi chưa sử dụng! Hãy di chuyển hiệp sĩ trên bản đồ 5×5 trước!');
      return;
    }
    playClickSound();
    setCurrentQIndex((prev) => prev + 1);
  };

  // Keyboard navigation & controls across Maze game
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      // 1. If steps are available, movement keys control the hero!
      if (stepsAvailable > 0) {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          handleMoveDirection('up');
          return;
        }
        if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          handleMoveDirection('down');
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          handleMoveDirection('left');
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          handleMoveDirection('right');
          return;
        }
      }

      // 2. If question is answered and no steps are pending, Enter advances
      if (isAnswered && stepsAvailable === 0 && !isGameWon) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNextQuestion();
          return;
        }
      }

      // 3. If question is multiple choice and not answered yet, 1-4 / A-D chooses
      if (!isAnswered && currentQ?.questionType === 'multiple_choice') {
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

      // 4. Open Compass Hint via shortcut (C or H) if not yet revealed and hints left
      if (
        !isAnswered &&
        currentQ?.hint &&
        compassHintsLeft > 0 &&
        !revealedCompassIndices.includes(currentQIndex)
      ) {
        if (e.key === 'c' || e.key === 'C' || e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          handleOpenCompassHint();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    stepsAvailable,
    isAnswered,
    isGameWon,
    currentQ,
    heroPos,
    validMoves,
    compassHintsLeft,
    revealedCompassIndices,
    currentQIndex,
  ]);

  const handlePronounce = (text: string) => {
    speakText(text, 'en-US');
  };

  return (
    <div className="space-y-6">
      {/* 5x5 MAZE TREASURE MAP HERO BANNER */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-amber-700 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden border-2 border-emerald-500/30">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <img
              src={ASSETS.gameG07Maze}
              alt="Mê Cung Tri Thức"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain filter drop-shadow-md shrink-0"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-heading font-extrabold text-xl sm:text-2xl text-white">
                  Mê Cung Tri Thức 5×5
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-amber-950 text-xs font-extrabold">
                  Bản Đồ Kho Báu 5×5
                </span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-100 font-medium mt-0.5">
                Mỗi câu trả lời đúng mở khóa <strong>1 bước đi</strong>. Tránh chướng ngại vật và dẫn lối hiệp sĩ đến <strong>Rương Vàng (4,4)</strong>!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-stretch sm:self-auto justify-around bg-black/25 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20">
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-emerald-200">Tọa Độ Hiệp Sĩ</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-yellow-300">
                ({heroPos.row}, {heroPos.col})
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-emerald-200">Bước Đi Khả Dụng</div>
              <div
                className={`font-heading font-extrabold text-lg sm:text-xl ${
                  stepsAvailable > 0 ? 'text-emerald-300 animate-bounce' : 'text-gray-300'
                }`}
              >
                {stepsAvailable} bước
              </div>
            </div>
            <div className="w-px h-8 bg-white/20" />
            <div className="text-center px-2">
              <div className="text-[11px] font-semibold text-emerald-200">Điểm Thám Hiểm</div>
              <div className="font-heading font-extrabold text-lg sm:text-xl text-amber-300">
                {score}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5x5 TREASURE MAZE BOARD CONTAINER */}
      <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-4 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-[#DDE7F2]">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-600" />
            <div>
              <h4 className="font-heading font-extrabold text-base sm:text-lg text-[#183B72]">
                Bản Đồ Mê Cung Kho Báu 5×5
              </h4>
              <p className="text-xs text-emerald-700 font-semibold">
                Bản đồ có nhiều ngả đường tự chọn dẫn đến đích [4, 4]
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#6F8196]">
            <span>Đích đến:</span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 font-extrabold flex items-center gap-1">
              🏆 Rương Vàng [4, 4]
            </span>
          </div>
        </div>

        {/* MULTI-ROUTE CHOICES GUIDE */}
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-amber-50 border border-emerald-200/80 rounded-2xl p-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-950 font-bold flex-wrap">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>3 Con đường tự chọn:</span>
            <div className="inline-flex items-center gap-1.5 flex-wrap">
              <span className="px-2 py-0.5 rounded-lg bg-teal-100/80 text-teal-900 border border-teal-200 font-bold text-[11px]">
                🌊 Ven Biển Bắc (Hàng 0-1)
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-amber-100/80 text-amber-900 border border-amber-200 font-bold text-[11px]">
                🧭 Ốc Đảo Trung Tâm (Hàng 2)
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-emerald-100/80 text-emerald-900 border border-emerald-200 font-bold text-[11px]">
                🌿 Đồng Cỏ Nam (Hàng 3-4)
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-extrabold shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Bé tự do rẽ hướng theo chiến thuật của mình!</span>
          </div>
        </div>

        {/* STATUS & MOVEMENT NOTIFICATION BANNER */}
        {moveNotice && (
          <div
            className={`p-3.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold flex items-center justify-between gap-2 animate-fadeIn ${
              stepsAvailable > 0
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <span>{moveNotice}</span>
            {stepsAvailable > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs bg-emerald-500 text-white px-2.5 py-1 rounded-lg">
                <Navigation className="w-3.5 h-3.5" />
                <span>Bấm ô kề bên hoặc dùng phím mũi tên / WASD</span>
              </span>
            )}
          </div>
        )}

        {/* THE 5x5 GRID */}
        <div className="max-w-md mx-auto aspect-square p-2 bg-[#F7F4EB] rounded-3xl border-4 border-amber-200 shadow-inner">
          <div className="grid grid-cols-5 grid-rows-5 gap-1.5 sm:gap-2 w-full h-full">
            {MAZE_GRID.map((rowTiles, rIdx) =>
              rowTiles.map((tile, cIdx) => {
                const isHeroHere = heroPos.row === rIdx && heroPos.col === cIdx;
                const isGoal = tile.type === 'goal';
                const isStart = tile.type === 'start';
                const isObstacle = tile.type === 'obstacle';
                const isVisited = visitedPath.some((p) => p.row === rIdx && p.col === cIdx);
                const isValidMoveTarget = validMoves.some((m) => m.row === rIdx && m.col === cIdx);
                const hasStarCollected = collectedStars.includes(`${rIdx}_${cIdx}`);

                let cellBg = 'bg-amber-50/70 border-amber-200 text-amber-900';
                if (isObstacle) {
                  cellBg = 'bg-stone-200/90 border-stone-300 text-stone-700';
                } else if (isValidMoveTarget) {
                  cellBg =
                    'bg-emerald-100 border-2 border-emerald-500 text-emerald-900 cursor-pointer animate-pulse ring-2 ring-emerald-300/60';
                } else if (isGoal) {
                  cellBg = 'bg-gradient-to-tr from-amber-200 to-yellow-100 border-2 border-amber-400 text-amber-950';
                } else if (isVisited && !isHeroHere) {
                  cellBg = 'bg-emerald-50/80 border-emerald-200 text-emerald-800';
                }

                return (
                  <button
                    key={`${rIdx}_${cIdx}`}
                    type="button"
                    disabled={!isValidMoveTarget}
                    onClick={() => handleMoveToTile(rIdx, cIdx)}
                    className={`relative rounded-xl border flex flex-col items-center justify-center p-1 transition-all select-none overflow-hidden ${cellBg} ${
                      isValidMoveTarget ? 'hover:scale-105 active:scale-95' : ''
                    }`}
                    title={
                      isObstacle
                        ? `Chướng ngại vật: ${tile.obstacleName}`
                        : `Ô (${rIdx}, ${cIdx})`
                    }
                  >
                    {/* Coordinate tag in corner */}
                    <span className="absolute top-0.5 left-1 text-[8px] sm:text-[9px] font-bold text-black/30">
                      {rIdx},{cIdx}
                    </span>

                    {/* HERO MASCOT */}
                    {isHeroHere ? (
                      <div className="flex flex-col items-center justify-center animate-bounce z-20">
                        <span className="text-xl sm:text-2xl filter drop-shadow">🏃‍♂️</span>
                        <span className="text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.2 bg-emerald-600 text-white rounded-md mt-0.5">
                          Hiệp Sĩ
                        </span>
                      </div>
                    ) : isGoal ? (
                      /* TREASURE CHEST (GOAL) */
                      <div className="flex flex-col items-center justify-center z-10">
                        <img
                          src={ASSETS.rewardChest}
                          alt="Rương Vàng"
                          className={`w-6 h-6 sm:w-8 sm:h-8 object-contain filter drop-shadow ${
                            isGameWon ? 'animate-bounce scale-110' : ''
                          }`}
                        />
                        <span className="text-[8px] sm:text-[9px] font-extrabold text-amber-800 mt-0.5">
                          RƯƠNG VÀNG
                        </span>
                      </div>
                    ) : isObstacle ? (
                      /* OBSTACLE */
                      <div className="flex flex-col items-center justify-center opacity-85">
                        <span className="text-base sm:text-xl">{tile.obstacleIcon}</span>
                        <span className="text-[7px] sm:text-[8px] font-bold text-stone-600 line-clamp-1 mt-0.5 text-center">
                          {tile.obstacleName?.split(' ')[0]}
                        </span>
                      </div>
                    ) : (
                      /* PATH TILE */
                      <div className="flex flex-col items-center justify-center">
                        {isValidMoveTarget ? (
                          <div className="flex flex-col items-center text-emerald-700 animate-bounce">
                            <Footprints className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                            <span className="text-[8px] sm:text-[9px] font-extrabold">Đi vào</span>
                          </div>
                        ) : isVisited ? (
                          <div className="flex flex-col items-center text-emerald-500/60">
                            <span className="text-xs">👣</span>
                          </div>
                        ) : tile.bonusStar && !hasStarCollected ? (
                          <div className="flex flex-col items-center text-amber-500 animate-pulse">
                            <span className="text-xs sm:text-sm">⭐</span>
                            <span className="text-[7px] font-bold">+50đ</span>
                          </div>
                        ) : isStart ? (
                          <span className="text-[9px] font-extrabold text-emerald-700">Cổng</span>
                        ) : (
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-200" />
                        )}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* DIRECTIONAL CONTROLS ON MOBILE/TABLET */}
        {stepsAvailable > 0 && (
          <div className="flex flex-col items-center gap-1.5 pt-1">
            <span className="text-xs font-bold text-emerald-800">
              🎮 Bấm nút điều hướng (hoặc dùng phím mũi tên / WASD):
            </span>
            <div className="grid grid-cols-3 gap-1.5 w-36">
              <div />
              <button
                type="button"
                onClick={() => handleMoveDirection('up')}
                className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs shadow-sm flex items-center justify-center"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div />
              <button
                type="button"
                onClick={() => handleMoveDirection('left')}
                className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs shadow-sm flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleMoveDirection('down')}
                className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs shadow-sm flex items-center justify-center"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleMoveDirection('right')}
                className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs shadow-sm flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ACTIVE QUESTION CARD: ANSWERING TO UNLOCK 1 STEP */}
      {!isGameWon && currentQ && (
        <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-8 shadow-md space-y-6">
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-[#DDE7F2] pb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-extrabold flex items-center gap-1.5">
                <Navigation className="w-4 h-4 text-emerald-600" />
                <span>Thử Thách Mở Bước Đi #{currentQIndex + 1}</span>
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

            {/* CHỈ DẪN LA BÀN: Chỉ xuất hiện khi học sinh bấm, tối đa 2 lần / lượt chơi */}
            {currentQ.hint && (
              <div className="pt-1">
                {revealedCompassIndices.includes(currentQIndex) ? (
                  <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 text-xs text-amber-900 font-medium flex items-start gap-2.5 animate-fadeIn">
                    <Compass className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="font-extrabold text-amber-950 block text-xs">
                        🧭 Chỉ Dẫn La Bàn Bí Ẩn:
                      </span>
                      <span className="text-amber-900 font-semibold">{currentQ.hint}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={handleOpenCompassHint}
                      disabled={compassHintsLeft <= 0}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-heading font-extrabold transition-all border shadow-xs ${
                        compassHintsLeft > 0
                          ? 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300 cursor-pointer active:scale-95'
                          : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed opacity-60'
                      }`}
                    >
                      <Compass className="w-4 h-4 text-amber-600" />
                      <span>
                        {compassHintsLeft > 0
                          ? `🧭 Mở Chỉ Dẫn La Bàn (Còn ${compassHintsLeft}/2 lần • Phím C/H)`
                          : 'Đã dùng hết 2 lượt mở la bàn'}
                      </span>
                    </button>
                    <span className="text-[11px] text-[#6F8196] font-medium">
                      (Bé có thể bấm mở tối đa 2 lần chỉ dẫn la bàn trong mỗi lượt chơi)
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* TYPE 1: Multiple Choice */}
          {currentQ.questionType === 'multiple_choice' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {currentQ.options.map((optText, optIdx) => {
                const isSelected = selectedOption === optIdx;
                const isCorrectOption = optIdx === currentQ.correctIndex;
                let btnStyle =
                  'bg-white border-[#DDE7F2] hover:border-emerald-500 hover:bg-emerald-50/50 text-[#213650]';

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
                          : 'bg-emerald-50 text-emerald-700'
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
                  placeholder="Nhập câu trả lời để mở bước đi..."
                  className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-[#DDE7F2] focus:border-emerald-500 text-base font-bold text-[#183B72] outline-none"
                />
                {!isAnswered && (
                  <button
                    type="submit"
                    disabled={!blankInput.trim()}
                    className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md cursor-pointer disabled:opacity-50"
                  >
                    Nhận Bước Đi 🧭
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
                  <span className="text-xs font-bold text-[#6F8196]">Cột Vế (Khái niệm):</span>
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
                            ? 'bg-emerald-100 border-emerald-600 text-emerald-800'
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
                  <span className="text-xs font-bold text-[#6F8196]">Cột Đối Ứng (Nối vào):</span>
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
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-xs sm:text-sm cursor-pointer disabled:opacity-50"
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
                    <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-xs flex items-center justify-center">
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
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-xs sm:text-sm cursor-pointer"
                  >
                    Chốt Thứ Tự Mở Bước Đi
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
                        {stepsAvailable > 0
                          ? '🎉 Chính xác! Hãy bấm vào 1 ô màu xanh lá kề bên trên bản đồ 5×5 để bước đi!'
                          : '🎉 Đã hoàn thành bước đi thành công! +100 Điểm!'}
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
                <strong>💡 Giải thích chi tiết:</strong>{' '}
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
                  onClick={handleNextQuestion}
                  disabled={stepsAvailable > 0}
                  className={`px-6 py-2.5 rounded-xl text-white font-extrabold text-sm shadow-md cursor-pointer flex items-center gap-2 ml-auto ${
                    stepsAvailable > 0
                      ? 'bg-gray-400 cursor-not-allowed opacity-60'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  <span>
                    {stepsAvailable > 0
                      ? 'Hãy di chuyển trên bản đồ trước 👆'
                      : 'Câu Tiếp Theo (Enter ↵)'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GAME VICTORY BANNER WHEN GOAL (4,4) REACHED */}
      {isGameWon && (
        <div className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 rounded-3xl p-8 text-center text-amber-950 space-y-4 shadow-xl border-4 border-amber-300 animate-fadeIn">
          <img
            src={ASSETS.rewardChest}
            alt="Rương Vàng Mở Ra"
            className="w-24 h-24 mx-auto object-contain filter drop-shadow-xl animate-bounce"
          />
          <h3 className="font-heading font-extrabold text-2xl sm:text-3xl">
            🏆 XUẤT SẮC! BẠN ĐÃ MỞ ĐƯỢC RƯƠNG KHO BÁU TRI THỨC!
          </h3>
          <p className="text-sm sm:text-base font-bold text-amber-900 max-w-lg mx-auto">
            Hiệp sĩ đã vượt qua toàn bộ mê cung 5×5 đầy chướng ngại vật hiểm trở và chạm tay vào kho báu hoàng kim. Đang tổng kết kết quả...
          </p>
        </div>
      )}
    </div>
  );
};
