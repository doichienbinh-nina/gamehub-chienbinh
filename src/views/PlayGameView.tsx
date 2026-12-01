import React, { useState, useEffect, useRef } from 'react';
import {
  GameItem,
  Question,
  QuizAttemptQuestion,
  QuestionReviewResult,
  SubjectId,
  AchievementBadge,
} from '../types/game';
import { prepareRandomGameQuiz, QUESTION_TYPE_LABELS, SUBJECTS } from '../data/gamesData';
import { evaluateNewBadges } from '../data/badgesData';
import { ASSETS } from '../data/assets';
import { WhackAMoleArena } from '../components/WhackAMoleArena';
import { MemoryMatchGame } from '../components/MemoryMatchGame';
import { MazeGame } from '../components/MazeGame';
import { RocketGame } from '../components/RocketGame';
import { LuckyWheelGame } from '../components/LuckyWheelGame';
import { FireworksCelebration } from '../components/FireworksCelebration';
import {
  playCorrectSound,
  playWrongSound,
  playClickSound,
  playVictorySound,
  speakText,
  isSoundEnabled,
  toggleSound,
} from '../utils/audio';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  Trophy,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Award,
  Sparkles,
  Volume1,
  ArrowRight,
  Lock,
  Unlock,
  ArrowUp,
  ArrowDown,
  Link2,
  GraduationCap,
  Check,
  Users,
  Grid,
  Keyboard,
  AlertTriangle,
  BookOpen,
  Layers,
  Gauge,
  SlidersHorizontal,
} from 'lucide-react';

interface PlayGameViewProps {
  game: GameItem;
  questionsBank: Question[];
  initialGrade?: number | null;
  initialSubject?: SubjectId | null;
  initialTopic?: string | null;
  initialDifficulty?: 'all' | 'easy' | 'medium' | 'hard' | null;
  unlockedBadges: Record<string, string>;
  onUnlockBadges: (newlyUnlocked: AchievementBadge[]) => void;
  onBackToDetail: () => void;
  onExploreMore: () => void;
}

// Helper to check N-in-a-row win on 5x5 Caro board (default winLength = 3 or 4 on 5x5)
function checkCaro5x5Win(
  board: ('X' | 'O' | null)[],
  lastIndex: number,
  player: 'X' | 'O',
  winLength: number = 3
): number[] | null {
  const size = 5;
  const row = Math.floor(lastIndex / size);
  const col = lastIndex % size;
  const directions = [
    [0, 1],  // Horizontal
    [1, 0],  // Vertical
    [1, 1],  // Diagonal \
    [1, -1], // Diagonal /
  ];

  for (const [dr, dc] of directions) {
    const line: number[] = [lastIndex];

    // Forward direction
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < size && c >= 0 && c < size && board[r * size + c] === player) {
      line.push(r * size + c);
      r += dr;
      c += dc;
    }

    // Backward direction
    r = row - dr;
    c = col - dc;
    while (r >= 0 && r < size && c >= 0 && c < size && board[r * size + c] === player) {
      line.unshift(r * size + c);
      r -= dr;
      c -= dc;
    }

    if (line.length >= winLength) {
      return line;
    }
  }
  return null;
}

export const PlayGameView: React.FC<PlayGameViewProps> = ({
  game,
  questionsBank,
  initialGrade = null,
  initialSubject = null,
  initialTopic = null,
  initialDifficulty = null,
  unlockedBadges,
  onUnlockBadges,
  onBackToDetail,
  onExploreMore,
}) => {
  const availableGrades = game.grades && game.grades.length > 0 ? game.grades : [1, 2, 3, 4, 5];
  const availableSubjects =
    game.subjectIds && game.subjectIds.length > 0 ? game.subjectIds : [game.subjectId];

  // Active Grade, Subject, Topic (Unit/Bài học) & Difficulty chosen by student or teacher
  const [activeGrade, setActiveGrade] = useState<number>(
    initialGrade && availableGrades.includes(initialGrade)
      ? initialGrade
      : (initialSubject === 'math' || (!initialSubject && game.subjectId === 'math')) &&
        availableGrades.includes(2)
      ? 2
      : (initialSubject === 'stem_it' || (!initialSubject && game.subjectId === 'stem_it')) &&
        availableGrades.includes(3)
      ? 3
      : availableGrades.includes(4)
      ? 4
      : availableGrades[0] || 4
  );
  const [activeSubject, setActiveSubject] = useState<SubjectId | 'all'>(
    initialSubject && availableSubjects.includes(initialSubject)
      ? initialSubject
      : availableSubjects.length === 1
      ? availableSubjects[0]
      : 'all'
  );
  const [activeTopic, setActiveTopic] = useState<string>(initialTopic || 'all');
  const [activeDifficulty, setActiveDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>(
    initialDifficulty || game.questionDifficultyFilter || 'all'
  );

  // Dynamic available topics/units for the current activeGrade and activeSubject
  const availableTopics = React.useMemo(() => {
    const filtered = questionsBank.filter((q) => {
      if (activeGrade && q.grade !== activeGrade) return false;
      if (activeSubject !== 'all' && q.subjectId !== activeSubject) return false;
      if (activeSubject === 'all' && !availableSubjects.includes(q.subjectId)) return false;
      return true;
    });
    return Array.from(new Set(filtered.map((q) => q.topic))).filter(Boolean);
  }, [questionsBank, activeGrade, activeSubject, availableSubjects]);

  // Shuffled quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizAttemptQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [reviewResults, setReviewResults] = useState<QuestionReviewResult[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [newlyEarnedBadges, setNewlyEarnedBadges] = useState<AchievementBadge[]>([]);
  const [fireworksKey, setFireworksKey] = useState<number>(0);

  // Type 1: Multiple choice state & keyboard focus (null by default so no answer is pre-selected)
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);

  // Type 2: Fill in the blank state
  const [blankInput, setBlankInput] = useState('');
  const blankInputRef = useRef<HTMLInputElement>(null);

  // Type 3: Matching state (map from left item text -> right item text)
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [userMatches, setUserMatches] = useState<Record<string, string>>({});

  // Type 4: Ordering state & keyboard focus
  const [userOrderItems, setUserOrderItems] = useState<string[]>([]);
  const [focusedOrderIndex, setFocusedOrderIndex] = useState<number | null>(null);

  // Tools & settings
  const [soundOn, setSoundOn] = useState(isSoundEnabled());
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 5x5 2-Player Caro state (25 cells, strictly turn-locked until current player answers right)
  const [caroBoard, setCaroBoard] = useState<('X' | 'O' | null)[]>(Array(25).fill(null));
  const [caroTurn, setCaroTurn] = useState<'X' | 'O'>('X');
  const [caroWinLength, setCaroWinLength] = useState<3 | 4>(3);
  const [caroWinner, setCaroWinner] = useState<'X' | 'O' | null>(null);
  const [caroWinningCells, setCaroWinningCells] = useState<number[]>([]);
  const [caroMoveHistory, setCaroMoveHistory] = useState<number[]>([]);
  const [caroAwaitingMove, setCaroAwaitingMove] = useState<boolean>(false);
  const [caroMovedThisTurn, setCaroMovedThisTurn] = useState<boolean>(false);
  const [caroLockedWarning, setCaroLockedWarning] = useState<string | null>(null);
  const [caroPlayerScores, setCaroPlayerScores] = useState<{ X: number; O: number }>({ X: 0, O: 0 });
  const [caroNotice, setCaroNotice] = useState<string>(
    'Bây giờ là lượt của Người chơi 1 (Quân X): Hãy trả lời ĐÚNG câu hỏi bên dưới để mở khóa bàn cờ 5×5!'
  );

  // Whack-a-Mole state
  const [moleCombo, setMoleCombo] = useState<number>(0);
  const [molesWhacked, setMolesWhacked] = useState<number>(0);

  // Lucky wheel rotation state
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Reset per-question interactive states when moving to a new question
  const syncQuestionInteractiveState = (q: QuizAttemptQuestion | undefined) => {
    setSelectedOption(null);
    setFocusedOptionIndex(null);
    setBlankInput('');
    setSelectedLeft(null);
    setUserMatches({});
    setUserOrderItems(q?.shuffledOrderingItems ? [...q.shuffledOrderingItems] : []);
    setFocusedOrderIndex(null);
    setIsAnswered(false);
    setIsCurrentCorrect(false);
    setShowHint(false);
    setCaroAwaitingMove(false);
    setCaroMovedThisTurn(false);
    setCaroLockedWarning(null);
  };

  // Initialize random quiz on mount, grade/subject/topic/difficulty change, or replay
  const initNewQuizRound = (
    overrideGrade?: number,
    overrideSubject?: SubjectId | 'all',
    overrideTopic?: string,
    overrideDifficulty?: 'all' | 'easy' | 'medium' | 'hard'
  ) => {
    playClickSound();
    const targetGrade = overrideGrade !== undefined ? overrideGrade : activeGrade;
    const targetSubject = overrideSubject !== undefined ? overrideSubject : activeSubject;
    const targetTopic = overrideTopic !== undefined ? overrideTopic : activeTopic;
    const targetDifficulty = overrideDifficulty !== undefined ? overrideDifficulty : activeDifficulty;

    const filterSubIds = targetSubject === 'all' ? availableSubjects : [targetSubject];

    const randomQuestions = prepareRandomGameQuiz(questionsBank, {
      subjectIds: filterSubIds,
      grade: targetGrade,
      topic: targetTopic,
      difficulty: targetDifficulty,
      count: game.questionCount || 5,
      requiredQuestionType: game.engine === 'whack_mole' ? 'multiple_choice' : undefined,
    });

    setQuizQuestions(randomQuestions);
    setCurrentIndex(0);
    setScore(0);
    setReviewResults([]);
    setIsFinished(false);
    setNewlyEarnedBadges([]);
    setCaroBoard(Array(25).fill(null));
    setCaroTurn('X');
    setCaroWinner(null);
    setCaroWinningCells([]);
    setCaroMoveHistory([]);
    setCaroAwaitingMove(false);
    setCaroMovedThisTurn(false);
    setCaroLockedWarning(null);
    setCaroPlayerScores({ X: 0, O: 0 });
    setCaroNotice(
      'Bây giờ là lượt của Người chơi 1 (Quân X): Hãy trả lời ĐÚNG câu hỏi bên dưới để mở khóa bàn cờ 5×5!'
    );
    setMoleCombo(0);
    setMolesWhacked(0);
    syncQuestionInteractiveState(randomQuestions[0]);
  };

  useEffect(() => {
    initNewQuizRound(activeGrade, activeSubject, activeTopic, activeDifficulty);
  }, [game.id, questionsBank]);

  const handleGamifiedGameComplete = (results: {
    score: number;
    reviewResults: QuestionReviewResult[];
    accuracy: number;
  }) => {
    setScore(results.score);
    setReviewResults(results.reviewResults);
    setIsFinished(true);

    const playedSubjects = Array.from(
      new Set(results.reviewResults.map((r) => r.question.subjectId))
    );

    const { newlyUnlockedBadges } = evaluateNewBadges({
      game,
      playedSubjects,
      accuracyPercentage: results.accuracy,
      caroHasWinner: false,
      currentUnlocked: unlockedBadges,
    });
    if (newlyUnlockedBadges.length > 0) {
      setNewlyEarnedBadges(newlyUnlockedBadges);
      onUnlockBadges(newlyUnlockedBadges);
    }
    setFireworksKey((prev) => prev + 1);
    playVictorySound();
  };

  const handleGamifiedGameRestart = () => {
    initNewQuizRound(activeGrade, activeSubject, activeTopic, activeDifficulty);
  };

  const currentQ = quizQuestions[currentIndex];

  // Auto-focus fill-in-the-blank input when a fill_in_blank question loads
  useEffect(() => {
    if (!isAnswered && currentQ?.questionType === 'fill_in_blank' && game.engine !== 'whack_mole') {
      setTimeout(() => {
        blankInputRef.current?.focus();
      }, 60);
    }
  }, [currentIndex, isAnswered, currentQ?.questionType, game.engine]);

  const handleSoundToggle = () => {
    const newState = toggleSound();
    setSoundOn(newState);
    playClickSound();
  };

  const toggleFullscreen = () => {
    playClickSound();
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Handle clicking a cell on the 5x5 Caro board (STRICTLY LOCKED unless current player answered right)
  const handleSelectCaroCell = (cellIdx: number) => {
    if (game.engine !== 'caro') return;
    if (caroWinner) {
      playWrongSound();
      const winnerName = caroWinner === 'X' ? 'Người chơi 1 (Quân X)' : 'Người chơi 2 (Quân O)';
      setCaroLockedWarning(
        `🔒 Ván cờ đã kết thúc với chiến thắng thuộc về ${winnerName}! Phần câu hỏi đã khóa — Vui lòng bấm "Chơi Lượt Mới" để bắt đầu lượt chơi mới!`
      );
      return;
    }

    const currentPlayerName = caroTurn === 'X' ? 'Người chơi 1 (Quân X)' : 'Người chơi 2 (Quân O)';

    // Strictly block board clicks if player hasn't answered the question on their turn!
    if (!caroAwaitingMove) {
      playWrongSound();
      if (!isAnswered) {
        setCaroLockedWarning(
          `🔒 Bàn cờ đang KHÓA! Bây giờ là lượt của ${currentPlayerName} — Bạn phải trả lời ĐÚNG câu hỏi bên dưới trước khi bấm chọn ô trên bàn cờ 5×5!`
        );
      } else if (caroMovedThisTurn) {
        setCaroLockedWarning(
          `✅ ${currentPlayerName} đã đi nước cờ của lượt này rồi! Hãy bấm "Sang Lượt Tiếp Theo" (hoặc nhấn Enter) để chuyển lượt.`
        );
      } else {
        setCaroLockedWarning(
          `❌ Lượt này ${currentPlayerName} trả lời chưa đúng nên bàn cờ vẫn khóa! Hãy bấm "Sang Lượt Tiếp Theo" (hoặc nhấn Enter) để chuyển cho người chơi kia.`
        );
      }
      return;
    }

    if (caroBoard[cellIdx] !== null) {
      playWrongSound();
      setCaroLockedWarning('⚠️ Ô này đã có quân cờ rồi! Hãy chọn một ô trống khác trên bàn cờ 5×5.');
      return;
    }

    playClickSound();
    setCaroLockedWarning(null);
    const currentPlayer = caroTurn;
    const nextBoard = [...caroBoard];
    nextBoard[cellIdx] = currentPlayer;
    setCaroBoard(nextBoard);
    setCaroMoveHistory((prev) => [...prev, cellIdx]);
    setCaroAwaitingMove(false);
    setCaroMovedThisTurn(true);

    const row = Math.floor(cellIdx / 5) + 1;
    const col = (cellIdx % 5) + 1;

    // Check win on 5x5 board
    const winLine = checkCaro5x5Win(nextBoard, cellIdx, currentPlayer, caroWinLength);
    if (winLine) {
      setCaroWinner(currentPlayer);
      setCaroWinningCells(winLine);
      setFireworksKey((prev) => prev + 1);
      playVictorySound();
      setCaroNotice(
        `🏆 CHIẾN THẮNG! ${currentPlayerName} đã nối thành công ${caroWinLength} quân ${currentPlayer} liên tiếp trên bàn cờ 5×5! Phần câu hỏi đã khóa — Vui lòng bấm "Chơi Lượt Mới" để bắt đầu lượt mới!`
      );
      return;
    }

    const nextPlayerName = currentPlayer === 'X' ? 'Người chơi 2 (Quân O)' : 'Người chơi 1 (Quân X)';
    setCaroNotice(
      `✅ ${currentPlayerName} đã đặt quân ${currentPlayer} tại ô (Hàng ${row}, Cột ${col}). Bấm "Sang Lượt Tiếp Theo" (Enter) để chuyển sang lượt của ${nextPlayerName}!`
    );
  };

  // Start a fresh Caro match and new question round
  const handleResetCaroBoard = () => {
    initNewQuizRound();
  };

  // Common handler to record result & play sound
  const finalizeAnswer = (isCorrect: boolean, studentAnswerText: string, mcIndex: number = -1) => {
    if (isAnswered || !currentQ || (game.engine === 'caro' && caroWinner)) return;
    setIsAnswered(true);
    setIsCurrentCorrect(isCorrect);
    setCaroLockedWarning(null);

    const currentPlayerLabel =
      game.engine === 'caro'
        ? caroTurn === 'X'
          ? 'Người chơi 1 (Quân X)'
          : 'Người chơi 2 (Quân O)'
        : undefined;

    if (isCorrect) {
      playCorrectSound();
      setScore((prev) => prev + 100);

      if (game.engine === 'whack_mole') {
        setMoleCombo((prev) => prev + 1);
        setMolesWhacked((prev) => prev + 1);
      }

      if (game.engine === 'caro') {
        setCaroPlayerScores((prev) => ({
          ...prev,
          [caroTurn]: prev[caroTurn] + 100,
        }));
        if (!caroWinner) {
          setCaroAwaitingMove(true);
          setCaroNotice(
            `🔓 ĐÃ MỞ KHÓA BÀN CỜ 5×5! Mời ${currentPlayerLabel} bấm chọn 1 ô trống trên bàn cờ 5×5 bên trên để đặt quân ${caroTurn}!`
          );
        }
      }
    } else {
      playWrongSound();
      if (game.engine === 'whack_mole') {
        setMoleCombo(0);
      }
      if (game.engine === 'caro' && !caroWinner) {
        setCaroAwaitingMove(false);
        const nextPlayerName =
          caroTurn === 'X' ? 'Người chơi 2 (Quân O)' : 'Người chơi 1 (Quân X)';
        setCaroNotice(
          `❌ ${currentPlayerLabel} trả lời chưa chính xác nên không được đi cờ ở lượt này! Bấm "Sang Lượt Tiếp Theo" (Enter) để chuyển sang lượt của ${nextPlayerName}.`
        );
      }
    }

    setReviewResults((prev) => [
      ...prev,
      {
        question: currentQ,
        selectedIndex: mcIndex,
        studentAnswerText,
        isCorrect,
        playerLabel: currentPlayerLabel,
      },
    ]);
  };

  // 1. Multiple Choice Answer Handler
  const handleSelectMCOption = (index: number) => {
    if (isAnswered || !currentQ) return;
    setSelectedOption(index);
    setFocusedOptionIndex(index);
    const isCorrect = index === currentQ.correctIndex;
    finalizeAnswer(isCorrect, currentQ.options[index], index);
  };

  // 2. Fill in the Blank Submit Handler
  const handleSubmitFillBlank = (e?: React.FormEvent, wordOverride?: string) => {
    if (e) e.preventDefault();
    const rawVal = wordOverride !== undefined ? wordOverride : blankInput;
    if (isAnswered || !currentQ || !rawVal.trim()) return;
    const trimmed = rawVal.trim();
    const acceptable = currentQ.blankAnswers || [currentQ.originalCorrectText];
    const isCorrect = acceptable.some(
      (ans) => ans.trim().toLowerCase() === trimmed.toLowerCase()
    );
    finalizeAnswer(isCorrect, trimmed);
  };

  // 3. Matching Pair Click & Submit Handlers
  const handleSelectLeftItem = (leftText: string) => {
    if (isAnswered) return;
    playClickSound();
    if (userMatches[leftText]) {
      const next = { ...userMatches };
      delete next[leftText];
      setUserMatches(next);
      setSelectedLeft(leftText);
      return;
    }
    setSelectedLeft(leftText === selectedLeft ? null : leftText);
  };

  const handleSelectRightItem = (rightText: string) => {
    if (isAnswered || !selectedLeft) return;
    playClickSound();
    const next = { ...userMatches };
    Object.keys(next).forEach((k) => {
      if (next[k] === rightText) delete next[k];
    });
    next[selectedLeft] = rightText;
    setUserMatches(next);
    setSelectedLeft(null);
  };

  const handleSubmitMatching = () => {
    if (isAnswered || !currentQ || !currentQ.matchingPairs) return;
    const pairs = currentQ.matchingPairs;
    if (Object.keys(userMatches).length < (currentQ.shuffledLeftItems?.length || 1)) return;
    const isCorrect = pairs.every((p) => userMatches[p.left] === p.right);
    const studentSummary = pairs
      .map((p) => `${p.left} → ${userMatches[p.left] || '(Chưa nối)'}`)
      .join(' | ');
    finalizeAnswer(isCorrect, studentSummary);
  };

  // 4. Ordering Move & Submit Handlers
  const moveOrderItem = (idx: number, direction: -1 | 1) => {
    if (isAnswered) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= userOrderItems.length) return;
    playClickSound();
    const next = [...userOrderItems];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    setUserOrderItems(next);
    setFocusedOrderIndex(targetIdx);
  };

  const handleSubmitOrdering = () => {
    if (isAnswered || !currentQ || !currentQ.correctOrderingItems) return;
    const correctSeq = currentQ.correctOrderingItems;
    const isCorrect =
      userOrderItems.length === correctSeq.length &&
      userOrderItems.every((val, idx) => val === correctSeq[idx]);
    const studentSummary = userOrderItems.join(' → ');
    finalizeAnswer(isCorrect, studentSummary);
  };

  // Complete quiz and evaluate achievement badges
  const finishGameAndEvaluateBadges = () => {
    const correctCountNow = reviewResults.filter((r) => r.isCorrect).length;
    const totalQ = quizQuestions.length;
    const acc = totalQ > 0 ? Math.round((correctCountNow / totalQ) * 100) : 0;

    const playedSubjects = Array.from(
      new Set<SubjectId>([
        ...(activeSubject !== 'all' ? [activeSubject] : availableSubjects),
        ...quizQuestions.map((q) => q.subjectId),
      ])
    );

    const { newlyUnlockedBadges } = evaluateNewBadges({
      game,
      playedSubjects,
      accuracyPercentage: acc,
      caroHasWinner: Boolean(caroWinner),
      currentUnlocked: unlockedBadges,
    });

    if (newlyUnlockedBadges.length > 0) {
      setNewlyEarnedBadges(newlyUnlockedBadges);
      onUnlockBadges(newlyUnlockedBadges);
    }

    setFireworksKey((prev) => prev + 1);
    setIsFinished(true);
    playVictorySound();
  };

  const handleNextQuestion = () => {
    // If someone already won the Caro match, lock questions and require a new game round!
    if (game.engine === 'caro' && caroWinner) {
      playWrongSound();
      setCaroLockedWarning(
        `🔒 Người chơi ${
          caroWinner === 'X' ? '1 (Quân X)' : '2 (Quân O)'
        } đã chiến thắng! Phần câu hỏi đã khóa — Vui lòng bấm "Chơi Lượt Mới" để bắt đầu lượt chơi mới!`
      );
      return;
    }

    // If in Caro mode and player answered right but hasn't placed their X/O move yet, remind them!
    if (game.engine === 'caro' && caroAwaitingMove && !caroWinner) {
      playWrongSound();
      setCaroLockedWarning(
        `👆 Khoan đã! Người chơi ${
          caroTurn === 'X' ? '1 (Quân X)' : '2 (Quân O)'
        } vừa trả lời đúng — Hãy bấm chọn 1 ô trống trên bàn cờ 5×5 bên trên để đặt quân ${caroTurn} trước khi qua câu tiếp theo!`
      );
      return;
    }

    playClickSound();

    // Advance Caro turn to the other player for the next question
    if (game.engine === 'caro' && !caroWinner) {
      const nextPlayer = caroTurn === 'X' ? 'O' : 'X';
      setCaroTurn(nextPlayer);
      setCaroNotice(
        `Bây giờ là lượt của Người chơi ${
          nextPlayer === 'X' ? '1 (Quân X)' : '2 (Quân O)'
        }: Hãy trả lời ĐÚNG câu hỏi bên dưới để mở khóa bàn cờ 5×5!`
      );
    }

    if (currentIndex + 1 < quizQuestions.length) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      syncQuestionInteractiveState(quizQuestions[nextIdx]);
    } else {
      finishGameAndEvaluateBadges();
    }
  };

  // ================= GLOBAL KEYBOARD & ENTER SHORTCUT HANDLER =================
  useEffect(() => {
    if (isFinished || !currentQ) return;
    if (game.engine === 'caro' && caroWinner) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isTypingInInput = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';

      // 1. If question is already answered, pressing Enter advances to Next Question
      if (isAnswered) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleNextQuestion();
        }
        return;
      }

      // 2. When question is NOT yet answered:
      if (currentQ.questionType === 'multiple_choice') {
        const keyUpper = e.key.toUpperCase();
        if (['1', '2', '3', '4'].includes(keyUpper)) {
          e.preventDefault();
          const idx = Number(keyUpper) - 1;
          if (idx < currentQ.options.length) {
            playClickSound();
            setFocusedOptionIndex(idx);
          }
        } else if (['A', 'B', 'C', 'D'].includes(keyUpper)) {
          e.preventDefault();
          const idx = ['A', 'B', 'C', 'D'].indexOf(keyUpper);
          if (idx < currentQ.options.length) {
            playClickSound();
            setFocusedOptionIndex(idx);
          }
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          playClickSound();
          setFocusedOptionIndex((prev) =>
            prev === null ? 0 : (prev + 1) % currentQ.options.length
          );
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          playClickSound();
          setFocusedOptionIndex((prev) =>
            prev === null
              ? currentQ.options.length - 1
              : (prev - 1 + currentQ.options.length) % currentQ.options.length
          );
        } else if (e.key === 'Enter') {
          if (focusedOptionIndex !== null) {
            e.preventDefault();
            handleSelectMCOption(focusedOptionIndex);
          }
        }
      } else if (currentQ.questionType === 'fill_in_blank') {
        const bank =
          currentQ.shuffledWordBank && currentQ.shuffledWordBank.length > 0
            ? currentQ.shuffledWordBank
            : [];

        if (!isTypingInInput && bank.length > 0) {
          const keyUpper = e.key.toUpperCase();
          if (['1', '2', '3', '4'].includes(keyUpper)) {
            e.preventDefault();
            const idx = Number(keyUpper) - 1;
            if (idx < bank.length) {
              playClickSound();
              setFocusedOptionIndex(idx);
              setBlankInput(bank[idx]);
            }
          } else if (['A', 'B', 'C', 'D'].includes(keyUpper)) {
            e.preventDefault();
            const idx = ['A', 'B', 'C', 'D'].indexOf(keyUpper);
            if (idx < bank.length) {
              playClickSound();
              setFocusedOptionIndex(idx);
              setBlankInput(bank[idx]);
            }
          }
        }

        if (e.key === 'Enter') {
          e.preventDefault();
          if (blankInput.trim()) {
            handleSubmitFillBlank();
          } else if (focusedOptionIndex !== null && bank[focusedOptionIndex]) {
            setBlankInput(bank[focusedOptionIndex]);
            handleSubmitFillBlank(undefined, bank[focusedOptionIndex]);
          }
        }
      } else if (currentQ.questionType === 'matching') {
        if (!isTypingInInput && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          const idx = Number(e.key) - 1;
          if (!selectedLeft && currentQ.shuffledLeftItems?.[idx]) {
            handleSelectLeftItem(currentQ.shuffledLeftItems[idx]);
          } else if (selectedLeft && currentQ.shuffledRightItems?.[idx]) {
            handleSelectRightItem(currentQ.shuffledRightItems[idx]);
          }
        } else if (e.key === 'Enter') {
          const totalLeft = currentQ.shuffledLeftItems?.length || 1;
          if (Object.keys(userMatches).length >= totalLeft) {
            e.preventDefault();
            handleSubmitMatching();
          }
        }
      } else if (currentQ.questionType === 'ordering') {
        if (!isTypingInInput) {
          if (['1', '2', '3', '4', '5'].includes(e.key)) {
            const idx = Number(e.key) - 1;
            if (idx < userOrderItems.length) {
              e.preventDefault();
              playClickSound();
              setFocusedOrderIndex(idx);
            }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (focusedOrderIndex !== null) {
              moveOrderItem(focusedOrderIndex, -1);
            } else if (userOrderItems.length > 0) {
              setFocusedOrderIndex(0);
            }
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (focusedOrderIndex !== null) {
              moveOrderItem(focusedOrderIndex, 1);
            } else if (userOrderItems.length > 0) {
              setFocusedOrderIndex(0);
            }
          } else if (e.key === 'Enter') {
            e.preventDefault();
            handleSubmitOrdering();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isFinished,
    isAnswered,
    currentQ,
    focusedOptionIndex,
    blankInput,
    selectedLeft,
    userMatches,
    userOrderItems,
    focusedOrderIndex,
    caroAwaitingMove,
    caroTurn,
    caroWinner,
  ]);

  const spinLuckyWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    playClickSound();
    const newRot = wheelRotation + 1440 + Math.floor(Math.random() * 360);
    setWheelRotation(newRot);
    setTimeout(() => {
      setIsSpinning(false);
      playCorrectSound();
    }, 2000);
  };

  // Only pronounce for English subject
  const handlePronounce = (text: string, lang: 'en-US' | 'vi-VN' = 'en-US') => {
    playClickSound();
    speakText(text, lang);
  };

  const correctCount = reviewResults.filter((r) => r.isCorrect).length;
  const accuracyPercentage =
    quizQuestions.length > 0 ? Math.round((correctCount / quizQuestions.length) * 100) : 0;
  const starsEarned = accuracyPercentage >= 80 ? 3 : accuracyPercentage >= 50 ? 2 : 1;

  // Check if current question uses English (pronunciation is disabled for Vietnamese subjects)
  const isEnglishQuestion = currentQ?.subjectId === 'english';

  if (!currentQ && !isFinished) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#287BD6] border-t-transparent" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`max-w-5xl mx-auto px-4 sm:px-6 py-6 transition-all ${
        isFullscreen ? 'bg-[#F5F8FF] min-h-screen p-6 overflow-y-auto' : ''
      }`}
    >
      {/* Top Header Bar */}
      <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-4 sm:p-5 shadow-xs flex flex-col gap-3 mb-6">
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => {
              playClickSound();
              onBackToDetail();
            }}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#183B72] hover:text-[#287BD6] transition-colors cursor-pointer bg-[#F5F8FF] px-3.5 py-2 rounded-xl border border-[#DDE7F2]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Chi tiết game</span>
          </button>

          {/* Center Title */}
          <div className="text-center px-2">
            <h2 className="font-heading font-extrabold text-base sm:text-lg text-[#183B72] leading-tight line-clamp-1">
              {game.title}
            </h2>
            <div className="text-[11px] font-semibold text-[#6F8196] flex items-center justify-center gap-1.5 flex-wrap">
              <span className="font-bold text-[#183B72]">Lớp {activeGrade}</span>
              <span>•</span>
              <span className="text-[#2FBCA9] font-bold">
                {activeSubject === 'all'
                  ? 'Tổng hợp môn'
                  : SUBJECTS.find((s) => s.id === activeSubject)?.shortName || activeSubject}
              </span>
              <span>•</span>
              <span className="text-purple-700 font-bold max-w-[150px] truncate">
                {activeTopic === 'all' ? 'Tất cả bài học' : activeTopic}
              </span>
              <span>•</span>
              <span className="text-amber-700 font-bold">
                {activeDifficulty === 'easy'
                  ? 'Dễ'
                  : activeDifficulty === 'medium'
                  ? 'Vừa'
                  : activeDifficulty === 'hard'
                  ? 'Khó'
                  : 'Mọi mức độ'}
              </span>
              <span>•</span>
              <span className="text-gray-500 font-semibold">
                {isFinished
                  ? 'Kết quả chung cuộc'
                  : `Câu ${currentIndex + 1}/${quizQuestions.length}`}
              </span>
            </div>
          </div>

          {/* Right Controls: Sound & Fullscreen */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleSoundToggle}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                soundOn ? 'bg-[#E6FAF7] border-[#2FBCA9]/30 text-[#0F766E]' : 'bg-gray-100 text-gray-400'
              }`}
              title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
              title={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* COMPREHENSIVE GAME MODE CONTROLLER: LỚP • MÔN HỌC • BÀI HỌC/UNIT • MỨC ĐỘ */}
        <div className="pt-3 border-t border-[#DDE7F2] space-y-2.5">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-[#F5F8FF] p-3 sm:p-4 rounded-2xl border border-sky-200/80">
            {/* Left: 1. Khối Lớp & 2. Môn Học */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* 1. LỚP */}
              <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-[#DDE7F2] shadow-xs">
                <GraduationCap className="w-4 h-4 text-[#287BD6] shrink-0" />
                <span className="text-xs font-extrabold text-[#183B72]">Lớp:</span>
                <div className="flex items-center gap-1">
                  {availableGrades.map((gr) => (
                    <button
                      key={gr}
                      type="button"
                      onClick={() => {
                        if (gr !== activeGrade) {
                          setActiveGrade(gr);
                          setActiveTopic('all');
                          initNewQuizRound(gr, activeSubject, 'all', activeDifficulty);
                        }
                      }}
                      className={`px-2 py-0.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        activeGrade === gr
                          ? 'bg-[#287BD6] text-white shadow-xs scale-105'
                          : 'text-[#213650] hover:bg-gray-100'
                      }`}
                    >
                      {gr}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. MÔN HỌC */}
              <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-[#DDE7F2] shadow-xs">
                <BookOpen className="w-4 h-4 text-[#2FBCA9] shrink-0" />
                <span className="text-xs font-extrabold text-[#183B72]">Môn:</span>
                <select
                  value={activeSubject}
                  onChange={(e) => {
                    const val = e.target.value as SubjectId | 'all';
                    setActiveSubject(val);
                    setActiveTopic('all');
                    initNewQuizRound(activeGrade, val, 'all', activeDifficulty);
                  }}
                  className="bg-transparent text-xs font-extrabold text-[#183B72] focus:outline-none cursor-pointer pr-1"
                >
                  <option value="all">🌟 Tất cả môn ({availableSubjects.length} môn)</option>
                  {availableSubjects.map((subId) => {
                    const s = SUBJECTS.find((item) => item.id === subId);
                    return (
                      <option key={subId} value={subId}>
                        {s?.name || subId}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* Right: 3. Bài Học / Unit & 4. Mức Độ Thử Thách */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* 3. BÀI HỌC / UNIT */}
              <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-[#DDE7F2] shadow-xs flex-1 sm:flex-initial">
                <Layers className="w-4 h-4 text-purple-600 shrink-0" />
                <span className="text-xs font-extrabold text-[#183B72]">Bài/Unit:</span>
                <select
                  value={activeTopic}
                  onChange={(e) => {
                    const val = e.target.value;
                    setActiveTopic(val);
                    initNewQuizRound(activeGrade, activeSubject, val, activeDifficulty);
                  }}
                  className="bg-transparent text-xs font-bold text-[#183B72] focus:outline-none cursor-pointer max-w-[170px] sm:max-w-[210px] truncate"
                >
                  <option value="all">🌟 Toàn bộ bài học ({availableTopics.length} bài)</option>
                  {availableTopics.map((top) => (
                    <option key={top} value={top}>
                      📖 {top}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4. MỨC ĐỘ */}
              <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-[#DDE7F2] shadow-xs">
                <Gauge className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-xs font-extrabold text-[#183B72]">Mức độ:</span>
                <select
                  value={activeDifficulty}
                  onChange={(e) => {
                    const val = e.target.value as 'all' | 'easy' | 'medium' | 'hard';
                    setActiveDifficulty(val);
                    initNewQuizRound(activeGrade, activeSubject, activeTopic, val);
                  }}
                  className="bg-transparent text-xs font-extrabold text-[#183B72] focus:outline-none cursor-pointer"
                >
                  <option value="all">⚡ Tất cả mức độ</option>
                  <option value="easy">🟢 Dễ (Khởi động)</option>
                  <option value="medium">🟡 Vừa (Tăng tốc)</option>
                  <option value="hard">🔴 Khó (Thử thách)</option>
                </select>
              </div>

              {/* Refresh / Apply Button */}
              <button
                type="button"
                onClick={() =>
                  initNewQuizRound(activeGrade, activeSubject, activeTopic, activeDifficulty)
                }
                title="Tạo lượt mới ngẫu nhiên theo cấu hình đã chọn"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#287BD6] hover:bg-[#1D63B3] text-white text-xs font-extrabold cursor-pointer transition-transform active:scale-95 shadow-xs shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đổi Đề</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {!isFinished ? (
        /* ================= GAMEPLAY ACTIVE SCREEN ================= */
        game.engine === 'memory' ? (
          <MemoryMatchGame
            game={game}
            questions={quizQuestions}
            activeGrade={activeGrade}
            activeSubject={activeSubject}
            onCompleteGame={handleGamifiedGameComplete}
            onRestart={handleGamifiedGameRestart}
          />
        ) : game.engine === 'maze' ? (
          <MazeGame
            game={game}
            questions={quizQuestions}
            activeGrade={activeGrade}
            activeSubject={activeSubject}
            onCompleteGame={handleGamifiedGameComplete}
            onRestart={handleGamifiedGameRestart}
          />
        ) : game.engine === 'rocket' ? (
          <RocketGame
            game={game}
            questions={quizQuestions}
            activeGrade={activeGrade}
            activeSubject={activeSubject}
            onCompleteGame={handleGamifiedGameComplete}
            onRestart={handleGamifiedGameRestart}
          />
        ) : game.engine === 'lucky_wheel' ? (
          <LuckyWheelGame
            game={game}
            questions={quizQuestions}
            activeGrade={activeGrade}
            activeSubject={activeSubject}
            onCompleteGame={handleGamifiedGameComplete}
            onRestart={handleGamifiedGameRestart}
          />
        ) : (
        <div className="space-y-6">
          {/* Progress Bar & Engine Visual Bar */}
          <div className="bg-white rounded-2xl p-4 border-2 border-[#DDE7F2] shadow-xs space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-[#183B72]">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FF983D]" />
                <span>Tiến Độ Chinh Phục (Lớp {activeGrade})</span>
              </span>
              <span className="text-[#287BD6] bg-[#EEF6FF] px-2.5 py-0.5 rounded-lg">
                Điểm: {score}
              </span>
            </div>

            <div className="w-full bg-[#E2E8F0] h-3.5 rounded-full overflow-hidden relative">
              <div
                className="bg-gradient-to-r from-[#287BD6] via-[#2FBCA9] to-[#FF983D] h-full transition-all duration-500 rounded-full"
                style={{ width: `${((currentIndex + 1) / quizQuestions.length) * 100}%` }}
              />
            </div>

            {game.engine === 'carrot' && (
              <div className="flex items-center justify-between px-2 pt-1 text-xs font-bold text-[#6F8196]">
                <span className="flex items-center gap-1.5 text-amber-700">
                  <span>🐰 Thỏ con đang đào đất...</span>
                </span>
                <span className="text-orange-600 font-extrabold flex items-center gap-1">
                  <span>🥕 Cà rốt khổng lồ: {currentIndex + 1}/{quizQuestions.length}</span>
                </span>
              </div>
            )}
          </div>

          {/* ================= 5x5 2-PLAYER COMPETITIVE CARO BOARD (STRICTLY TURN-LOCKED) ================= */}
          {game.engine === 'caro' && (
            <div className="bg-white p-4 sm:p-6 rounded-3xl border-2 border-[#DDE7F2] shadow-xs space-y-4">
              {/* Top Header & Win Condition Selector */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#DDE7F2]">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-orange-100 text-[#FF983D] flex items-center justify-center shrink-0">
                    <Grid className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-heading font-extrabold text-base sm:text-lg text-[#183B72]">
                        Bàn Cờ Caro Tri Thức 5×5
                      </h3>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-extrabold">
                        <Users className="w-3 h-3" />
                        <span>Đối kháng 2 người chơi</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#6F8196] font-medium">
                      Người chơi phải trả lời ĐÚNG câu hỏi ở lượt của mình mới mở khóa được bàn cờ 5×5 để đặt quân!
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                  <div className="flex items-center bg-[#F5F8FF] p-1 rounded-xl border border-[#DDE7F2] text-xs font-bold">
                    <span className="px-2 text-[#6F8196]">Luật thắng:</span>
                    {[3, 4].map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setCaroWinLength(len as 3 | 4);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-extrabold cursor-pointer transition-all ${
                          caroWinLength === len
                            ? 'bg-[#287BD6] text-white'
                            : 'text-[#183B72] hover:bg-blue-50'
                        }`}
                      >
                        {len} ô liên tiếp
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleResetCaroBoard}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all flex items-center gap-1.5 ${
                      caroWinner
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md animate-bounce'
                        : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{caroWinner ? 'Chơi Lượt Mới' : 'Ván Caro mới'}</span>
                  </button>
                </div>
              </div>

              {/* PROMINENT TURN ANNOUNCEMENT BANNER */}
              <div
                className={`p-4 rounded-2xl border-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all ${
                  caroWinner
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : caroTurn === 'X'
                    ? 'bg-orange-50 border-[#FF983D] text-[#183B72]'
                    : 'bg-teal-50 border-[#2FBCA9] text-[#183B72]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl font-heading font-extrabold text-2xl flex items-center justify-center text-white shadow-sm shrink-0 ${
                      (caroWinner || caroTurn) === 'X' ? 'bg-[#FF983D]' : 'bg-[#2FBCA9]'
                    }`}
                  >
                    {caroWinner || caroTurn}
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#6F8196]">
                      {caroWinner
                        ? 'Kết Quả Ván Cờ Caro 5×5'
                        : `Thông Báo Lượt Chơi Hiện Tại (Câu ${currentIndex + 1})`}
                    </div>
                    <div className="font-heading font-extrabold text-base sm:text-xl text-[#183B72]">
                      {caroWinner
                        ? `🏆 NGƯỜI CHƠI ${
                            caroWinner === 'X' ? '1 (QUÂN X)' : '2 (QUÂN O)'
                          } ĐÃ CHIẾN THẮNG BÀN CỜ!`
                        : `👉 BÂY GIỜ LÀ LƯỢT CỦA: NGƯỜI CHƠI ${
                            caroTurn === 'X' ? '1 (QUÂN X - MÀU CAM)' : '2 (QUÂN O - XANH NGỌC)'
                          }`}
                    </div>
                    <div className="text-xs font-semibold text-[#213650] mt-0.5">{caroNotice}</div>
                  </div>
                </div>

                {/* Lock / Unlock Status Pill */}
                <div className="shrink-0 self-end sm:self-center">
                  {caroWinner ? (
                    <button
                      type="button"
                      onClick={handleResetCaroBoard}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#287BD6] hover:bg-[#1D63B3] text-white text-xs font-extrabold shadow-md cursor-pointer btn-3d"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>CHƠI LƯỢT MỚI</span>
                    </button>
                  ) : caroAwaitingMove ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-extrabold shadow-sm animate-bounce">
                      <Unlock className="w-4 h-4" />
                      <span>ĐÃ MỞ KHÓA • MỜI BẤM CHỌN Ô</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-200 text-gray-700 text-xs font-extrabold">
                      <Lock className="w-4 h-4 text-gray-600" />
                      <span>BÀN CỜ ĐANG KHÓA</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Warning if player clicks locked board */}
              {caroLockedWarning && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-800 text-xs sm:text-sm font-extrabold flex items-center gap-2 animate-fadeIn">
                  <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>{caroLockedWarning}</span>
                </div>
              )}

              {/* 2-Player Scoreboard */}
              <div className="grid grid-cols-2 gap-3">
                <div
                  className={`p-3 rounded-2xl border-2 transition-all flex items-center justify-between ${
                    caroTurn === 'X' && !caroWinner
                      ? 'bg-orange-50/70 border-[#FF983D] shadow-xs'
                      : 'bg-[#F5F8FF] border-[#DDE7F2] opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#FF983D] text-white font-heading font-extrabold text-base flex items-center justify-center">
                      X
                    </div>
                    <div>
                      <div className="font-heading font-extrabold text-xs sm:text-sm text-[#183B72]">
                        Người Chơi 1 (Quân X)
                      </div>
                      <div className="text-[11px] font-bold text-[#6F8196]">
                        Điểm trả lời: {caroPlayerScores.X}đ
                      </div>
                    </div>
                  </div>
                  {caroTurn === 'X' && !caroWinner && (
                    <span className="px-2 py-0.5 rounded-md bg-[#FF983D] text-white text-[10px] font-extrabold">
                      Lượt của bạn
                    </span>
                  )}
                </div>

                <div
                  className={`p-3 rounded-2xl border-2 transition-all flex items-center justify-between ${
                    caroTurn === 'O' && !caroWinner
                      ? 'bg-teal-50/70 border-[#2FBCA9] shadow-xs'
                      : 'bg-[#F5F8FF] border-[#DDE7F2] opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#2FBCA9] text-white font-heading font-extrabold text-base flex items-center justify-center">
                      O
                    </div>
                    <div>
                      <div className="font-heading font-extrabold text-xs sm:text-sm text-[#183B72]">
                        Người Chơi 2 (Quân O)
                      </div>
                      <div className="text-[11px] font-bold text-[#6F8196]">
                        Điểm trả lời: {caroPlayerScores.O}đ
                      </div>
                    </div>
                  </div>
                  {caroTurn === 'O' && !caroWinner && (
                    <span className="px-2 py-0.5 rounded-md bg-[#2FBCA9] text-white text-[10px] font-extrabold">
                      Lượt của bạn
                    </span>
                  )}
                </div>
              </div>

              {/* 5x5 Interactive Grid (25 cells) */}
              <div className="flex flex-col items-center py-1">
                <div
                  className={`relative grid grid-cols-5 gap-2 sm:gap-2.5 p-3 sm:p-4 rounded-3xl border-4 transition-all w-full max-w-[340px] aspect-square ${
                    caroAwaitingMove
                      ? 'bg-[#183B72] border-emerald-400 shadow-xl ring-4 ring-emerald-400/30'
                      : 'bg-slate-800/90 border-slate-400 shadow-md'
                  }`}
                >
                  {caroBoard.map((cell, idx) => {
                    const isWinningCell = caroWinningCells.includes(idx);
                    const isLastMove =
                      caroMoveHistory.length > 0 &&
                      caroMoveHistory[caroMoveHistory.length - 1] === idx;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectCaroCell(idx)}
                        className={`w-full h-full rounded-xl flex items-center justify-center font-heading font-extrabold text-2xl sm:text-3xl transition-all select-none ${
                          isWinningCell
                            ? 'bg-amber-300 ring-3 ring-amber-500 scale-105'
                            : cell !== null
                            ? isLastMove
                              ? 'bg-sky-100 ring-2 ring-[#287BD6]'
                              : 'bg-white'
                            : caroAwaitingMove
                            ? 'bg-white hover:bg-emerald-50 hover:scale-105 active:scale-95 cursor-pointer border-2 border-dashed border-emerald-300'
                            : 'bg-slate-200/90 hover:bg-slate-300/90 cursor-not-allowed opacity-85'
                        }`}
                        title={
                          caroAwaitingMove
                            ? `Bấm để đặt quân ${caroTurn} vào Hàng ${Math.floor(idx / 5) + 1}, Cột ${
                                (idx % 5) + 1
                              }`
                            : 'Bàn cờ đang khóa - Hãy trả lời đúng câu hỏi trước!'
                        }
                      >
                        {cell === 'X' ? (
                          <span className="text-[#FF983D] drop-shadow-xs">X</span>
                        ) : cell === 'O' ? (
                          <span className="text-[#0F766E] drop-shadow-xs">O</span>
                        ) : (
                          <span className="text-xs font-bold text-slate-400/70">
                            {idx + 1}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= WHACK-A-MOLE GAMIFIED ARENA (Always active for whack_mole engine) ================= */}
          {game.engine === 'whack_mole' ? (
            <div className="space-y-4">
              <WhackAMoleArena
                currentQ={currentQ}
                isAnswered={isAnswered}
                isCurrentCorrect={isCurrentCorrect}
                selectedOption={selectedOption}
                focusedOptionIndex={focusedOptionIndex}
                onFocusOption={setFocusedOptionIndex}
                onSelectMCOption={handleSelectMCOption}
                blankInput={blankInput}
                onChangeBlankInput={setBlankInput}
                onSubmitFillBlank={(wordOverride) => handleSubmitFillBlank(undefined, wordOverride)}
                comboCount={moleCombo}
                molesWhacked={molesWhacked}
                showHint={showHint}
                onShowHint={() => {
                  playClickSound();
                  setShowHint(true);
                }}
                isEnglishQuestion={isEnglishQuestion}
                onPronounce={() => {
                  if (!isAnswered) return;
                  handlePronounce(
                    currentQ.pronounceText ||
                      `${currentQ.question}. ${currentQ.originalCorrectText}`,
                    'en-US'
                  );
                }}
              />

              {/* Instant Answer Feedback & Next Button for Whack-a-Mole */}
              {isAnswered && (
                <div
                  className={`p-5 rounded-3xl border-2 space-y-2 animate-fadeIn bg-white shadow-md ${
                    isCurrentCorrect
                      ? 'border-emerald-400 text-emerald-950'
                      : 'border-rose-400 text-rose-950'
                  }`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {isCurrentCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          <span className="text-emerald-700">
                            🔨 Đập chuẩn xác! Bạn được cộng +100 điểm.
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                          <span className="text-rose-700">
                            🔨 Đập nhầm chuột rồi! Đáp án đúng là:{' '}
                            <strong className="underline">{currentQ.originalCorrectText}</strong>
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
                              `${currentQ.question}. ${currentQ.originalCorrectText}`,
                            'en-US'
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-teal-50 px-3 py-1.5 rounded-xl border border-teal-300 text-[#0F766E] hover:bg-teal-100 cursor-pointer"
                      >
                        <Volume1 className="w-4 h-4 text-[#2FBCA9]" />
                        <span>Bấm nghe phát âm đáp án</span>
                      </button>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm font-medium leading-relaxed pt-1 text-[#213650]">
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

                  <div className="pt-2 flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-[#6F8196]">
                      ⌨️ Nhấn phím <strong>Enter</strong> để sang lượt đập chuột tiếp theo
                    </span>
                    <button
                      onClick={handleNextQuestion}
                      className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-6 py-2.5 rounded-xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center gap-2 btn-3d"
                    >
                      <span>
                        {currentIndex + 1 < quizQuestions.length
                          ? 'Hang Chuột Tiếp Theo (Enter)'
                          : 'Xem Kết Quả Chung Cuộc (Enter)'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ================= STANDARD QUESTION PRESENTATION CARD ================= */
            <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-8 shadow-sm space-y-6 relative overflow-hidden">
              {/* LOCKED QUESTION OVERLAY BANNER WHEN CARO HAS A WINNER */}
              {game.engine === 'caro' && caroWinner && (
                <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border-2 border-amber-400 shadow-md space-y-4 animate-fadeIn">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Lock className="w-6 h-6" />
                      </div>
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 text-[11px] font-extrabold uppercase tracking-wider">
                          🔒 Phần Câu Hỏi Đã Khóa
                        </div>
                        <h4 className="font-heading text-lg sm:text-xl font-extrabold text-[#183B72]">
                          🏆 Người chơi {caroWinner === 'X' ? '1 (Quân X)' : '2 (Quân O)'} đã thắng ván cờ Caro 5×5!
                        </h4>
                        <p className="text-xs sm:text-sm font-semibold text-[#213650]">
                          Ván cờ đã kết thúc nên phần câu hỏi đã được khóa lại. Vui lòng bấm <strong>"Chơi Lượt Mới"</strong> để bắt đầu ván đấu mới!
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto shrink-0">
                      <button
                        type="button"
                        onClick={handleResetCaroBoard}
                        className="flex-1 sm:flex-initial bg-[#287BD6] hover:bg-[#1D63B3] text-white px-5 py-3 rounded-xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2 btn-3d"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Chơi Lượt Mới</span>
                      </button>
                      <button
                        type="button"
                        onClick={finishGameAndEvaluateBadges}
                        className="flex-1 sm:flex-initial bg-white hover:bg-amber-100 text-[#183B72] border-2 border-amber-400 px-4 py-3 rounded-xl font-extrabold text-xs sm:text-sm shadow-xs transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Trophy className="w-4 h-4 text-[#FF983D]" />
                        <span>Xem Kết Quả</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div
                className={
                  game.engine === 'caro' && caroWinner
                    ? 'space-y-6 opacity-50 pointer-events-none select-none'
                    : 'space-y-6'
                }
              >
              {/* Top row: Topic, Question Type Badge & Pronunciation Button (ONLY FOR ENGLISH, LOCKED UNTIL ANSWERED) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-extrabold px-3 py-1 rounded-xl border ${
                      QUESTION_TYPE_LABELS[currentQ.questionType].color
                    }`}
                  >
                    Dạng: {QUESTION_TYPE_LABELS[currentQ.questionType].name}
                  </span>
                  <span className="text-xs font-bold px-3 py-1 rounded-xl bg-[#EEF6FF] text-[#287BD6] border border-[#B9DAFB]">
                    Chủ đề: {currentQ.topic}
                  </span>
                  {game.engine === 'caro' && (
                    <span
                      className={`text-xs font-extrabold px-3 py-1 rounded-xl text-white ${
                        caroTurn === 'X' ? 'bg-[#FF983D]' : 'bg-[#2FBCA9]'
                      }`}
                    >
                      Câu hỏi của: Người chơi {caroTurn === 'X' ? '1 (Quân X)' : '2 (Quân O)'}
                    </span>
                  )}
                </div>

                {/* Pronunciation button ONLY shown for English subject, and ONLY clickable AFTER student has answered! */}
                {isEnglishQuestion && (
                  <button
                    type="button"
                    disabled={!isAnswered}
                    onClick={() => {
                      if (!isAnswered) return;
                      handlePronounce(
                        currentQ.pronounceText ||
                          `${currentQ.question}. ${currentQ.originalCorrectText}`,
                        'en-US'
                      );
                    }}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                      isAnswered
                        ? 'bg-teal-50 border-teal-300 text-[#0F766E] hover:bg-teal-100 cursor-pointer shadow-xs animate-pulse'
                        : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                    title={
                      isAnswered
                        ? 'Bấm để nghe phát âm Tiếng Anh chuẩn'
                        : 'Chỉ mở khóa sau khi bạn đã bấm trả lời (tránh lộ đáp án)'
                    }
                  >
                    {isAnswered ? (
                      <>
                        <Volume1 className="w-4 h-4 text-[#2FBCA9]" />
                        <span>Nghe phát âm Tiếng Anh</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-gray-400" />
                        <span>Nghe phát âm (Mở sau khi trả lời)</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Question Text with Mascot */}
              <div className="flex items-start gap-4 sm:gap-6">
                <img
                  src={ASSETS.mascotThinking}
                  alt="Mascot"
                  className="w-16 h-24 sm:w-20 sm:h-28 object-contain shrink-0 hidden sm:block animate-soft-float"
                />
                <div className="flex-1 space-y-2">
                  <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#183B72] leading-snug">
                    {currentQ.question}
                  </h3>
                  {currentQ.hint && (
                    <div>
                      {!showHint ? (
                        <button
                          onClick={() => {
                            playClickSound();
                            setShowHint(true);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#FF983D] hover:underline cursor-pointer"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Xem gợi ý câu hỏi</span>
                        </button>
                      ) : (
                        <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                          💡 <strong>Gợi ý:</strong> {currentQ.hint}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Keyboard Shortcut Helper Banner */}
              <div className="bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#6F8196]">
                <span className="flex items-center gap-1.5 text-[#183B72] font-bold">
                  <Keyboard className="w-4 h-4 text-[#287BD6]" />
                  <span>Hỗ trợ trả lời bằng bàn phím:</span>
                </span>
                <span>
                  {currentQ.questionType === 'multiple_choice' &&
                    'Phím 1–4 hoặc A–D (hoặc mũi tên) để chọn đáp án • Nhấn Enter để chốt trả lời'}
                  {currentQ.questionType === 'fill_in_blank' &&
                    'Gõ trực tiếp từ bàn phím (hoặc phím 1–4 chọn từ gợi ý) • Nhấn Enter để chốt trả lời'}
                  {currentQ.questionType === 'matching' &&
                    'Phím 1–4 để chọn cặp nối • Nhấn Enter sau khi nối xong để chốt trả lời'}
                  {currentQ.questionType === 'ordering' &&
                    'Phím 1–4 chọn thẻ + Mũi tên Lên/Xuống đổi vị trí • Nhấn Enter để chốt thứ tự'}
                </span>
              </div>

              {/* ================= RENDER INTERACTIVE AREA BY QUESTION TYPE ================= */}

              {/* TYPE 1: MULTIPLE CHOICE */}
              {currentQ.questionType === 'multiple_choice' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-1">
                    {currentQ.options.map((option, idx) => {
                      const optionLabel = ['A', 'B', 'C', 'D'][idx];
                      const isSelected = selectedOption === idx;
                      const isFocused = !isAnswered && focusedOptionIndex !== null && focusedOptionIndex === idx;
                      const isCorrect = idx === currentQ.correctIndex;

                      let cardStyle =
                        'bg-[#F5F8FF] border-2 border-[#DDE7F2] text-[#213650] hover:border-[#287BD6] hover:bg-[#EEF6FF]';
                      let badgeStyle = 'bg-white text-[#183B72] border border-[#DDE7F2]';

                      if (isFocused) {
                        cardStyle =
                          'bg-amber-50/80 border-2 border-[#FF983D] text-[#183B72] ring-3 ring-[#FF983D]/30 shadow-xs';
                        badgeStyle = 'bg-[#FF983D] text-white border-[#FF983D]';
                      }

                      if (isAnswered) {
                        if (isSelected) {
                          if (isCorrect) {
                            cardStyle =
                              'bg-emerald-50 border-2 border-emerald-500 text-emerald-950 shadow-md';
                            badgeStyle = 'bg-emerald-500 text-white';
                          } else {
                            cardStyle =
                              'bg-rose-50 border-2 border-rose-500 text-rose-950 shadow-md';
                            badgeStyle = 'bg-rose-500 text-white';
                          }
                        } else if (isCorrect) {
                          cardStyle =
                            'bg-emerald-50/70 border-2 border-emerald-400 text-emerald-900 border-dashed';
                          badgeStyle = 'bg-emerald-500 text-white';
                        } else {
                          cardStyle = 'opacity-50 bg-gray-50 border-gray-200 text-gray-500';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          disabled={isAnswered}
                          onClick={() => handleSelectMCOption(idx)}
                          className={`w-full min-h-[56px] p-4 rounded-2xl font-bold text-sm sm:text-base text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${cardStyle} ${
                            !isAnswered ? 'btn-3d' : ''
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-8 h-8 rounded-xl font-heading font-extrabold flex items-center justify-center shrink-0 ${badgeStyle}`}
                            >
                              {optionLabel}
                            </span>
                            <span className="leading-snug">{option}</span>
                          </div>

                          {isAnswered && (
                            <div className="shrink-0">
                              {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                              {isSelected && !isCorrect && (
                                <XCircle className="w-5 h-5 text-rose-600" />
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TYPE 2: FILL IN THE BLANK (Điền từ vào chỗ trống) */}
              {currentQ.questionType === 'fill_in_blank' && (
                <div className="space-y-4 pt-2">
                  {currentQ.shuffledWordBank && currentQ.shuffledWordBank.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#6F8196]">
                        Chạm vào từ gợi ý bên dưới (hoặc bấm phím 1–4) hoặc tự gõ câu trả lời vào ô trống:
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {currentQ.shuffledWordBank.map((word, wIdx) => (
                          <button
                            key={wIdx}
                            type="button"
                            disabled={isAnswered}
                            onClick={() => {
                              playClickSound();
                              setFocusedOptionIndex(wIdx);
                              setBlankInput(word);
                              blankInputRef.current?.focus();
                            }}
                            className={`px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                              blankInput === word
                                ? 'bg-[#287BD6] text-white border-[#287BD6] shadow-sm'
                                : 'bg-[#F5F8FF] text-[#183B72] border-[#DDE7F2] hover:border-[#287BD6]'
                            }`}
                          >
                            <span className="text-[11px] opacity-75">{wIdx + 1}.</span>
                            <span>{word}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form
                    onSubmit={(e) => handleSubmitFillBlank(e)}
                    className="flex flex-col sm:flex-row gap-3"
                  >
                    <input
                      ref={blankInputRef}
                      type="text"
                      disabled={isAnswered}
                      value={blankInput}
                      onChange={(e) => setBlankInput(e.target.value)}
                      placeholder="Nhập từ hoặc con số cần điền rồi nhấn Enter..."
                      className="flex-1 px-4 py-3.5 rounded-2xl border-2 border-[#DDE7F2] bg-[#F5F8FF] focus:bg-white focus:border-[#287BD6] focus:outline-none font-bold text-base text-[#183B72]"
                    />
                    {!isAnswered && (
                      <button
                        type="submit"
                        disabled={!blankInput.trim()}
                        className="bg-[#FF983D] hover:bg-[#F97316] disabled:opacity-50 text-white px-6 py-3.5 rounded-2xl font-extrabold text-sm shadow-md cursor-pointer btn-3d shrink-0"
                      >
                        Chốt Đáp Án (Enter ↵)
                      </button>
                    )}
                  </form>
                </div>
              )}

              {/* TYPE 3: MATCHING (Nối cặp câu / từ tương ứng) */}
              {currentQ.questionType === 'matching' &&
                currentQ.shuffledLeftItems &&
                currentQ.shuffledRightItems && (
                  <div className="space-y-4 pt-2">
                    <div className="text-xs font-bold text-[#6F8196] bg-[#F5F8FF] p-3 rounded-xl border border-[#DDE7F2]">
                      👉 <strong>Cách nối:</strong> Bấm chọn 1 ô ở <strong>Cột A (bên trái)</strong>, sau đó bấm vào ô tương ứng ở <strong>Cột B (bên phải)</strong> để nối chúng với nhau. Sau khi nối đủ, nhấn <strong>Enter</strong> để kiểm tra!
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left Column */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-extrabold text-[#183B72] uppercase tracking-wider px-1">
                          Cột A (Vế Trái)
                        </div>
                        {currentQ.shuffledLeftItems.map((leftText, lIdx) => {
                          const matchedRight = userMatches[leftText];
                          const isChoosing = selectedLeft === leftText;
                          return (
                            <button
                              key={lIdx}
                              type="button"
                              disabled={isAnswered}
                              onClick={() => handleSelectLeftItem(leftText)}
                              className={`w-full p-3.5 rounded-2xl border-2 text-left font-bold text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                isChoosing
                                  ? 'bg-amber-50 border-[#FF983D] text-[#183B72] ring-2 ring-[#FF983D]/30'
                                  : matchedRight
                                  ? 'bg-blue-50 border-[#287BD6] text-[#183B72]'
                                  : 'bg-[#F5F8FF] border-[#DDE7F2] text-[#213650] hover:border-[#287BD6]'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-white border border-[#DDE7F2] text-xs font-extrabold flex items-center justify-center shrink-0">
                                  {lIdx + 1}
                                </span>
                                <span>{leftText}</span>
                              </div>
                              {matchedRight ? (
                                <span className="inline-flex items-center gap-1 text-xs bg-[#287BD6] text-white px-2.5 py-1 rounded-lg font-extrabold shrink-0">
                                  <Link2 className="w-3 h-3" />
                                  <span>→ {matchedRight}</span>
                                </span>
                              ) : (
                                <span className="text-[11px] text-[#6F8196] shrink-0">
                                  {isChoosing ? 'Đang chọn...' : 'Bấm để nối'}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Right Column */}
                      <div className="space-y-2.5">
                        <div className="text-xs font-extrabold text-[#183B72] uppercase tracking-wider px-1">
                          Cột B (Vế Phải)
                        </div>
                        {currentQ.shuffledRightItems.map((rightText, rIdx) => {
                          const linkedLeft = Object.keys(userMatches).find(
                            (k) => userMatches[k] === rightText
                          );
                          return (
                            <button
                              key={rIdx}
                              type="button"
                              disabled={isAnswered || !selectedLeft}
                              onClick={() => handleSelectRightItem(rightText)}
                              className={`w-full p-3.5 rounded-2xl border-2 text-left font-bold text-sm transition-all flex items-center justify-between gap-2 ${
                                linkedLeft
                                  ? 'bg-teal-50 border-[#2FBCA9] text-[#0F766E]'
                                  : selectedLeft
                                  ? 'bg-white border-dashed border-[#FF983D] text-[#183B72] hover:bg-amber-50 cursor-pointer'
                                  : 'bg-[#F5F8FF] border-[#DDE7F2] text-[#6F8196]'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-white border border-[#DDE7F2] text-xs font-extrabold flex items-center justify-center shrink-0">
                                  {rIdx + 1}
                                </span>
                                <span>{rightText}</span>
                              </div>
                              {linkedLeft && (
                                <span className="text-[11px] bg-[#2FBCA9] text-white px-2 py-0.5 rounded-md font-bold shrink-0">
                                  Đã nối với: {linkedLeft}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {!isAnswered && (
                      <div className="flex justify-end pt-2">
                        <button
                          type="button"
                          disabled={
                            Object.keys(userMatches).length <
                            (currentQ.shuffledLeftItems?.length || 1)
                          }
                          onClick={handleSubmitMatching}
                          className="bg-[#FF983D] hover:bg-[#F97316] disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-extrabold text-sm shadow-md cursor-pointer btn-3d flex items-center gap-2"
                        >
                          <Check className="w-4 h-4" />
                          <span>Kiểm Tra Các Cặp Đã Nối (Enter ↵)</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

              {/* TYPE 4: ORDERING (Sắp xếp thứ tự đúng) */}
              {currentQ.questionType === 'ordering' && (
                <div className="space-y-4 pt-2">
                  <div className="text-xs font-bold text-[#6F8196] bg-[#F5F8FF] p-3 rounded-xl border border-[#DDE7F2]">
                    👉 <strong>Cách sắp xếp:</strong> Dùng nút mũi tên <strong>Lên (↑)</strong> hoặc <strong>Xuống (↓)</strong> để đổi vị trí các thẻ theo đúng thứ tự từ trên xuống dưới (1 → {userOrderItems.length}), rồi nhấn <strong>Enter</strong> để chốt!
                  </div>

                  <div className="space-y-2.5">
                    {userOrderItems.map((itemText, idx) => {
                      const isFocusedItem = !isAnswered && focusedOrderIndex !== null && focusedOrderIndex === idx;
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            if (!isAnswered) setFocusedOrderIndex(idx);
                          }}
                          className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                            isFocusedItem
                              ? 'bg-amber-50 border-[#FF983D] ring-2 ring-[#FF983D]/30'
                              : 'bg-[#F5F8FF] border-[#DDE7F2] hover:border-[#287BD6]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-8 h-8 rounded-xl font-heading font-extrabold text-sm flex items-center justify-center shrink-0 ${
                                isFocusedItem
                                  ? 'bg-[#FF983D] text-white'
                                  : 'bg-[#287BD6] text-white'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span className="font-bold text-sm sm:text-base text-[#183B72]">
                              {itemText}
                            </span>
                          </div>

                          {!isAnswered && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveOrderItem(idx, -1);
                                }}
                                className="p-2 rounded-xl bg-white border border-[#DDE7F2] text-[#183B72] hover:bg-[#EEF6FF] disabled:opacity-30 cursor-pointer"
                                title="Di chuyển lên"
                              >
                                <ArrowUp className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === userOrderItems.length - 1}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveOrderItem(idx, 1);
                                }}
                                className="p-2 rounded-xl bg-white border border-[#DDE7F2] text-[#183B72] hover:bg-[#EEF6FF] disabled:opacity-30 cursor-pointer"
                                title="Di chuyển xuống"
                              >
                                <ArrowDown className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!isAnswered && (
                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={handleSubmitOrdering}
                        className="bg-[#FF983D] hover:bg-[#F97316] text-white px-6 py-3 rounded-2xl font-extrabold text-sm shadow-md cursor-pointer btn-3d flex items-center gap-2"
                      >
                        <Check className="w-4 h-4" />
                        <span>Chốt Thứ Tự Sắp Xếp (Enter ↵)</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Instant Answer Feedback & Explanation before moving next */}
              {isAnswered && (
                <div
                  className={`p-4 rounded-2xl border-2 space-y-2 animate-fadeIn ${
                    isCurrentCorrect
                      ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                      : 'bg-rose-50/80 border-rose-300 text-rose-950'
                  }`}
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {isCurrentCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          <span className="text-emerald-700">
                            {game.engine === 'caro'
                              ? `Chính xác tuyệt vời! Người chơi ${
                                  caroTurn === 'X' ? '1 (Quân X)' : '2 (Quân O)'
                                } được cộng +100 điểm và mở khóa bàn cờ 5×5!`
                              : 'Chính xác tuyệt vời! Bạn được cộng +100 điểm.'}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                          <span className="text-rose-700">
                            Chưa chính xác rồi! Đáp án đúng là:{' '}
                            <strong className="underline">{currentQ.originalCorrectText}</strong>
                          </span>
                        </>
                      )}
                    </div>

                    {/* Quick Pronounce Reminder ONLY FOR ENGLISH */}
                    {isEnglishQuestion && (
                      <button
                        type="button"
                        onClick={() =>
                          handlePronounce(
                            currentQ.pronounceText ||
                              `${currentQ.question}. ${currentQ.originalCorrectText}`,
                            'en-US'
                          )
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white px-3 py-1.5 rounded-xl border border-teal-300 text-[#0F766E] hover:bg-teal-50 cursor-pointer"
                      >
                        <Volume1 className="w-4 h-4 text-[#2FBCA9]" />
                        <span>Bấm nghe phát âm đáp án</span>
                      </button>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm font-medium leading-relaxed pt-1 text-[#213650]">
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

                  {/* Next Question CTA */}
                  <div className="pt-2 flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs font-bold text-[#6F8196]">
                      {game.engine === 'caro' && caroWinner
                        ? `🔒 Đã có người chiến thắng bàn cờ — Phần câu hỏi đã khóa, vui lòng chọn "Chơi Lượt Mới"!`
                        : game.engine === 'caro' && caroAwaitingMove
                        ? `👆 Hãy bấm chọn 1 ô trên bàn cờ 5×5 bên trên để đặt quân ${caroTurn}!`
                        : '⌨️ Nhấn phím Enter để qua câu tiếp theo'}
                    </span>

                    {game.engine === 'caro' && caroWinner ? (
                      <button
                        type="button"
                        onClick={handleResetCaroBoard}
                        className="px-6 py-2.5 rounded-xl font-extrabold text-sm shadow-md bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Chơi Lượt Mới</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className={`px-6 py-2.5 rounded-xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center gap-2 btn-3d ${
                          game.engine === 'caro' && caroAwaitingMove
                            ? 'bg-amber-500 hover:bg-amber-600 text-white'
                            : 'bg-[#287BD6] hover:bg-[#1D63B3] text-white'
                        }`}
                      >
                        <span>
                          {game.engine === 'caro' && caroAwaitingMove
                            ? `Hãy Chọn 1 Ô Trên Bàn Cờ 5×5 Trước`
                            : currentIndex + 1 < quizQuestions.length
                            ? game.engine === 'caro'
                              ? `Sang Lượt Người Chơi ${caroTurn === 'X' ? '2 (O)' : '1 (X)'} (Enter ↵)`
                              : 'Câu Tiếp Theo (Enter ↵)'
                            : 'Xem Kết Quả Chung Cuộc (Enter ↵)'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              )}
              </div>
            </div>
          )}
        </div>
        )
      ) : (
        /* ================= RESULTS SCREEN ================= */
        <div className="space-y-8 animate-fadeIn relative">
          {/* Framer-Motion Celebratory Fireworks on completion / badge unlock */}
          {fireworksKey > 0 && (
            <FireworksCelebration
              key={`fireworks-${fireworksKey}`}
              badgeTitle={newlyEarnedBadges[0]?.title}
              score={score}
              isPerfect={accuracyPercentage >= 80}
            />
          )}

          <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-10 shadow-lg text-center space-y-6 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-400 via-[#FF983D] to-[#287BD6]" />

            <div className="flex items-center justify-center gap-4 relative">
              <img
                src={ASSETS.rewardTrophy}
                alt="Cúp Chiến Binh"
                className="w-20 h-20 sm:w-28 sm:h-28 object-contain filter drop-shadow-lg animate-bounce"
              />
              <img
                src={ASSETS.mascotCelebrate}
                alt="Mascot bé gái chúc mừng"
                className="w-24 h-36 sm:w-32 sm:h-44 object-contain filter drop-shadow-xl"
              />
              <img
                src={ASSETS.rewardStar}
                alt="Ngôi sao điểm thưởng"
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain filter drop-shadow-md hidden sm:block animate-pulse-glow"
              />
            </div>

            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((starIdx) => (
                <img
                  key={starIdx}
                  src={ASSETS.rewardStar}
                  alt={`Sao ${starIdx}`}
                  className={`w-9 h-9 sm:w-11 sm:h-11 object-contain transition-all duration-300 ${
                    starIdx <= starsEarned ? 'filter drop-shadow-md scale-105' : 'opacity-30 grayscale'
                  }`}
                />
              ))}
            </div>

            <div>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#183B72]">
                {accuracyPercentage >= 80
                  ? 'Tuyệt Đỉnh Chiến Binh Tri Thức! 🏆'
                  : accuracyPercentage >= 50
                  ? 'Làm Tốt Lắm, Tiếp Tục Cố Gắng! ⭐'
                  : 'Đừng Nản Lòng, Thử Lại Ngay Nào! 💪'}
              </h2>
              <p className="text-sm sm:text-base text-[#6F8196] font-medium mt-1">
                Bạn đã hoàn thành <strong>{game.title}</strong> • Bộ đề <strong>Lớp {activeGrade}</strong>
              </p>
            </div>

            {/* Stats Row (Without Time Elapsed) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
              <div className="bg-[#F5F8FF] p-4 rounded-2xl border border-[#DDE7F2]">
                <div className="text-xs font-semibold text-[#6F8196]">Tổng Điểm</div>
                <div className="font-heading font-extrabold text-2xl text-[#FF983D]">{score}</div>
              </div>
              <div className="bg-[#F5F8FF] p-4 rounded-2xl border border-[#DDE7F2]">
                <div className="text-xs font-semibold text-[#6F8196]">Số Câu Đúng</div>
                <div className="font-heading font-extrabold text-2xl text-[#2FBCA9]">
                  {correctCount} / {quizQuestions.length}
                </div>
              </div>
              <div className="bg-[#F5F8FF] p-4 rounded-2xl border border-[#DDE7F2]">
                <div className="text-xs font-semibold text-[#6F8196]">Độ Chính Xác</div>
                <div className="font-heading font-extrabold text-2xl text-[#287BD6]">
                  {accuracyPercentage}%
                </div>
              </div>
            </div>

            {/* Newly Unlocked Achievement Badges Banner */}
            {newlyEarnedBadges.length > 0 && (
              <div className="max-w-2xl mx-auto bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border-2 border-amber-300 rounded-3xl p-5 space-y-3 shadow-sm">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-[#183B72] text-xs font-extrabold">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>CHÚC MỪNG! BẠN VỪA MỞ KHÓA HUY HIỆU THÀNH TÍCH MỚI!</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {newlyEarnedBadges.map((badge) => (
                    <div
                      key={badge.id}
                      className="bg-white p-3.5 rounded-2xl border-2 border-amber-200 flex items-center gap-3 text-left shadow-xs"
                    >
                      <img
                        src={badge.icon}
                        alt={badge.title}
                        className="w-12 h-12 object-contain shrink-0"
                      />
                      <div>
                        <div className="font-heading font-extrabold text-sm text-[#183B72]">
                          {badge.title}
                        </div>
                        <div className="text-[11px] text-[#6F8196] font-medium">
                          {badge.description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  playVictorySound();
                  setFireworksKey((prev) => prev + 1);
                }}
                className="bg-gradient-to-r from-amber-500 via-rose-500 to-purple-500 hover:from-amber-600 hover:to-rose-600 text-white py-3.5 px-6 rounded-2xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center gap-2 btn-3d"
              >
                <Sparkles className="w-4 h-4 text-yellow-200 animate-spin-slow" />
                <span>Bắn Pháo Hoa Chúc Mừng 🎆</span>
              </button>

              <button
                onClick={() => initNewQuizRound(activeGrade, activeSubject, activeTopic, activeDifficulty)}
                className="bg-[#FF983D] hover:bg-[#F97316] text-white py-3.5 px-6 rounded-2xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center gap-2 btn-3d"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi Lại Lượt Mới (Đảo Câu Hỏi &amp; Đáp Án)</span>
              </button>

              <button
                onClick={() => {
                  playClickSound();
                  onExploreMore();
                }}
                className="bg-[#287BD6] hover:bg-[#1D63B3] text-white py-3.5 px-6 rounded-2xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center gap-2 btn-3d"
              >
                <span>Khám Phá Trò Chơi Khác</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* DETAILED QUESTION REVIEW */}
          <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="border-b border-[#DDE7F2] pb-4">
              <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-[#183B72] flex items-center gap-2">
                <Award className="w-6 h-6 text-[#287BD6]" />
                <span>Bảng Đáp Án &amp; Giải Thích Chi Tiết Sư Phạm</span>
              </h3>
              <p className="text-xs sm:text-sm text-[#6F8196] font-medium mt-1">
                Xem lại toàn bộ câu hỏi vừa làm.{' '}
                <strong className="text-red-600">Các câu trả lời sai được in đậm màu đỏ</strong> kèm đáp án đúng và giải thích.
              </p>
            </div>

            {/* INCORRECT QUESTIONS SHOWN FIRST */}
            {(() => {
              const indexedResults = reviewResults.map((res, originalIndex) => ({
                ...res,
                originalIndex,
              }));
              const incorrectResults = indexedResults.filter((r) => !r.isCorrect);
              const correctResults = indexedResults.filter((r) => r.isCorrect);

              const renderReviewCard = (
                res: (typeof indexedResults)[0]
              ) => {
                const { question, studentAnswerText, isCorrect, playerLabel, originalIndex } = res;
                const correctAnswerText = question.originalCorrectText;
                const isQuestionEnglish = question.subjectId === 'english';

                return (
                  <div
                    key={`review_${originalIndex}`}
                    className={`rounded-2xl border-2 p-5 transition-all space-y-3 ${
                      isCorrect
                        ? 'bg-emerald-50/40 border-emerald-200'
                        : 'bg-rose-50/50 border-rose-300 shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`w-7 h-7 rounded-xl font-heading font-extrabold text-xs flex items-center justify-center ${
                            isCorrect ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                          }`}
                        >
                          {originalIndex + 1}
                        </span>
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${
                            QUESTION_TYPE_LABELS[question.questionType].color
                          }`}
                        >
                          {QUESTION_TYPE_LABELS[question.questionType].badge}
                        </span>
                        {playerLabel && (
                          <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-purple-100 text-purple-800">
                            {playerLabel}
                          </span>
                        )}
                        <span className="text-xs font-bold text-[#6F8196]">
                          Lớp {question.grade} • {question.topic}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {isCorrect ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>ĐÚNG</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-extrabold">
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span>CHƯA ĐÚNG (CẦN ÔN LẠI)</span>
                          </span>
                        )}

                        {/* Only show pronunciation button for English questions */}
                        {isQuestionEnglish && (
                          <button
                            onClick={() =>
                              handlePronounce(
                                question.pronounceText ||
                                  `${question.question}. ${question.originalCorrectText}`,
                                'en-US'
                              )
                            }
                            className="p-1.5 rounded-lg bg-white border border-[#DDE7F2] text-gray-600 hover:text-[#287BD6] transition-colors cursor-pointer"
                            title="Nghe phát âm Tiếng Anh câu này"
                          >
                            <Volume1 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h4 className="font-heading font-bold text-base sm:text-lg text-[#183B72]">
                      {question.question}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div
                        className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-start gap-2 ${
                          isCorrect
                            ? 'bg-white border-emerald-300 text-emerald-900'
                            : 'bg-white border-2 border-red-400 font-extrabold text-red-600'
                        }`}
                      >
                        <span className="shrink-0 text-xs px-2 py-0.5 rounded-md font-bold bg-gray-100 text-gray-700">
                          Bạn làm:
                        </span>
                        <span
                          className={`break-words ${
                            !isCorrect
                              ? 'text-red-600 font-extrabold underline decoration-red-400 decoration-2'
                              : ''
                          }`}
                        >
                          {studentAnswerText}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-xs sm:text-sm font-bold text-emerald-900 flex items-start gap-2">
                        <span className="shrink-0 text-xs px-2 py-0.5 rounded-md font-bold bg-emerald-500 text-white">
                          Đáp án đúng:
                        </span>
                        <span className="break-words">{correctAnswerText}</span>
                      </div>
                    </div>

                    <div className="bg-white/80 p-3.5 rounded-xl border border-[#DDE7F2] text-xs sm:text-sm leading-relaxed text-[#213650]">
                      <strong className="text-[#183B72]">💡 Lời giải thích &amp; Bí quyết ghi nhớ:</strong>{' '}
                      <span
                        dangerouslySetInnerHTML={{
                          __html: question.explanation.replace(
                            /\*\*(.*?)\*\*/g,
                            '<strong class="text-[#183B72] font-extrabold underline decoration-amber-400">$1</strong>'
                          ),
                        }}
                      />
                    </div>
                  </div>
                );
              };

              return (
                <div className="space-y-6">
                  {/* GROUP 1: INCORRECT QUESTIONS (FIRST) */}
                  {incorrectResults.length > 0 && (
                    <div className="space-y-3">
                      <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-red-500 text-white flex items-center justify-center font-bold shrink-0">
                            <XCircle className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-heading font-extrabold text-sm sm:text-base text-rose-950">
                              Các Câu Trả Lời Sai Cần Rút Kinh Nghiệm ({incorrectResults.length} câu)
                            </div>
                            <div className="text-xs text-rose-800 font-medium">
                              Được ưu tiên hiển thị đầu tiên để học sinh dễ nhận biết và ôn tập ngay!
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-red-200 text-red-900 text-xs font-extrabold shrink-0">
                          Xem trước
                        </span>
                      </div>

                      <div className="space-y-4">
                        {incorrectResults.map((res) => renderReviewCard(res))}
                      </div>
                    </div>
                  )}

                  {/* GROUP 2: CORRECT QUESTIONS (SECOND) */}
                  {correctResults.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shrink-0">
                            <CheckCircle2 className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-heading font-extrabold text-sm sm:text-base text-emerald-950">
                              Các Câu Đã Trả Lời Chính Xác ({correctResults.length} câu)
                            </div>
                            <div className="text-xs text-emerald-800 font-medium">
                              Kiến thức em đã nắm chắc, tiếp tục duy trì phong độ nhé!
                            </div>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-200 text-emerald-900 text-xs font-extrabold shrink-0">
                          Đã làm đúng
                        </span>
                      </div>

                      <div className="space-y-4">
                        {correctResults.map((res) => renderReviewCard(res))}
                      </div>
                    </div>
                  )}

                  {incorrectResults.length === 0 && (
                    <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 text-center space-y-2">
                      <div className="text-3xl">🎉</div>
                      <h4 className="font-heading font-extrabold text-lg text-emerald-900">
                        Tuyệt đối xuất sắc! Bạn không làm sai bất kỳ câu hỏi nào!
                      </h4>
                      <p className="text-xs sm:text-sm text-emerald-800 font-medium">
                        Toàn bộ các câu hỏi đều đạt điểm tối đa 100%. Bạn xứng danh là Chiến Binh Tri Thức!
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
