import React, { useState, useMemo } from 'react';
import { GameItem, SubjectId, Question } from '../types/game';
import { SUBJECTS } from '../data/gamesData';
import { GameCard } from '../components/GameCard';
import { playClickSound } from '../utils/audio';
import {
  Play,
  Share2,
  Heart,
  HelpCircle,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Monitor,
  Tablet,
  Smartphone,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Check,
  Layers,
  Gauge,
  SlidersHorizontal,
} from 'lucide-react';

interface GameDetailViewProps {
  game: GameItem;
  allGames: GameItem[];
  questions?: Question[];
  onPlay: (
    game: GameItem,
    chosenGrade?: number | null,
    chosenSubject?: SubjectId | null,
    chosenTopic?: string | null,
    chosenDifficulty?: 'all' | 'easy' | 'medium' | 'hard' | null
  ) => void;
  onBackToLibrary: () => void;
  onViewDetails: (game: GameItem) => void;
  isFavorite: boolean;
  onToggleFavorite: (gameId: string) => void;
}

export const GameDetailView: React.FC<GameDetailViewProps> = ({
  game,
  allGames,
  questions = [],
  onPlay,
  onBackToLibrary,
  onViewDetails,
  isFavorite,
  onToggleFavorite,
}) => {
  const [copied, setCopied] = useState(false);

  const availableGrades = game.grades && game.grades.length > 0 ? game.grades : [1, 2, 3, 4, 5];
  const availableSubjects =
    game.subjectIds && game.subjectIds.length > 0 ? game.subjectIds : [game.subjectId];

  const [selectedGrade, setSelectedGrade] = useState<number>(availableGrades[0] || 3);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>(
    availableSubjects.length === 1 ? availableSubjects[0] : 'all'
  );
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    'all' | 'easy' | 'medium' | 'hard'
  >('all');

  const primarySubject = SUBJECTS.find((s) => s.id === game.subjectId);

  // Dynamic Topics/Units matching chosen Grade and Subject
  const availableTopics = useMemo(() => {
    if (!questions || questions.length === 0) return [];
    const filtered = questions.filter((q) => {
      if (selectedGrade && q.grade !== selectedGrade) return false;
      if (selectedSubject !== 'all' && q.subjectId !== selectedSubject) return false;
      if (selectedSubject === 'all' && !availableSubjects.includes(q.subjectId)) return false;
      return true;
    });
    return Array.from(new Set(filtered.map((q) => q.topic))).filter(Boolean);
  }, [questions, selectedGrade, selectedSubject, availableSubjects]);

  const handleCopyLink = () => {
    playClickSound();
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const similarGames = allGames
    .filter(
      (g) =>
        g.id !== game.id &&
        (g.subjectId === game.subjectId || g.grades.some((gr) => game.grades.includes(gr)))
    )
    .slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#6F8196]">
        <button
          onClick={onBackToLibrary}
          className="hover:text-[#287BD6] flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Thư viện trò chơi</span>
        </button>
        <span>/</span>
        <span className="text-[#183B72]">{primarySubject?.name}</span>
        <span>/</span>
        <span className="text-[#287BD6] font-bold truncate max-w-xs">{game.title}</span>
      </nav>

      {/* Main Hero Card */}
      <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-8 lg:p-10 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: 16:9 Cover Image */}
          <div className="lg:col-span-5 relative aspect-[16/11] bg-gradient-to-br from-[#EEF6FF] via-white to-[#F5F8FF] rounded-3xl border-2 border-sky-200 p-6 flex items-center justify-center shadow-inner overflow-hidden">
            {/* Grade floating pill */}
            <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-xs px-3.5 py-1 rounded-xl text-xs font-extrabold text-[#183B72] border border-[#DDE7F2] shadow-xs flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#287BD6]" />
              <span>Bộ đề riêng Lớp {availableGrades.join(', ')}</span>
            </div>

            {/* Difficulty Badge */}
            <div className="absolute top-4 right-4 bg-amber-100 text-amber-800 border border-amber-200 px-3 py-1 rounded-xl text-xs font-bold shadow-xs">
              Độ khó: {game.difficulty}
            </div>

            {/* 3D Game Thumbnail */}
            <img
              src={game.thumbnail}
              alt={game.title}
              className="w-4/5 h-4/5 object-contain filter drop-shadow-xl animate-soft-float"
            />
          </div>

          {/* Right Column: Title, Grade/Subject Selector & Play Button */}
          <div className="lg:col-span-7 space-y-5 text-left">
            {/* Multi-Subject Tags & Type */}
            <div className="flex flex-wrap items-center gap-2">
              {availableSubjects.map((subId) => {
                const sub = SUBJECTS.find((s) => s.id === subId);
                if (!sub) return null;
                return (
                  <span
                    key={sub.id}
                    className="text-xs font-bold px-3 py-1 rounded-xl"
                    style={{
                      backgroundColor: sub.bgLight,
                      color: sub.color,
                    }}
                  >
                    {sub.name}
                  </span>
                );
              })}
              <span className="text-xs font-bold px-3 py-1 rounded-xl bg-teal-50 text-[#0F766E] border border-teal-200">
                {game.gameType}
              </span>
            </div>

            {/* Title & Subtitle */}
            <div>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#183B72] tracking-tight leading-tight">
                {game.title}
              </h1>
              <p className="text-base text-[#6F8196] font-medium mt-1 leading-relaxed">
                {game.subtitle}
              </p>
            </div>

            {/* INTERACTIVE GRADE & SUBJECT SELECTOR FOR STUDENT */}
            <div className="bg-[#F5F8FF] p-4 sm:p-5 rounded-2xl border-2 border-sky-200 space-y-4">
              {/* Step 1: Choose Grade Set */}
              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#183B72]">
                  <GraduationCap className="w-4 h-4 text-[#FF983D]" />
                  <span>1. Chọn Bộ Đề Khối Lớp Bạn Muốn Chơi:</span>
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {availableGrades.map((gr) => {
                    const active = selectedGrade === gr;
                    return (
                      <button
                        key={gr}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setSelectedGrade(gr);
                        }}
                        className={`px-4 py-2 rounded-xl font-heading font-extrabold text-xs sm:text-sm transition-all cursor-pointer btn-3d ${
                          active
                            ? 'bg-[#287BD6] text-white shadow-md shadow-blue-500/20 scale-105'
                            : 'bg-white text-[#183B72] border border-[#DDE7F2] hover:border-[#287BD6]'
                        }`}
                      >
                        Bộ Đề Lớp {gr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Choose Subject if game supports multiple subjects */}
              {availableSubjects.length > 1 && (
                <div className="space-y-2 pt-2 border-t border-[#DDE7F2]">
                  <label className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#183B72]">
                    <BookOpen className="w-4 h-4 text-[#2FBCA9]" />
                    <span>2. Chọn Môn Học Trong Trò Chơi Này:</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playClickSound();
                        setSelectedSubject('all');
                        setSelectedTopic('all');
                      }}
                      className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                        selectedSubject === 'all'
                          ? 'bg-[#183B72] text-white shadow-xs'
                          : 'bg-white text-[#213650] border border-[#DDE7F2] hover:border-[#287BD6]'
                      }`}
                    >
                      Tổng hợp ({availableSubjects.length} môn)
                    </button>
                    {availableSubjects.map((subId) => {
                      const sub = SUBJECTS.find((s) => s.id === subId);
                      if (!sub) return null;
                      const active = selectedSubject === subId;
                      return (
                        <button
                          key={subId}
                          type="button"
                          onClick={() => {
                            playClickSound();
                            setSelectedSubject(subId);
                            setSelectedTopic('all');
                          }}
                          className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#2FBCA9] text-white shadow-xs'
                              : 'bg-white text-[#213650] border border-[#DDE7F2] hover:border-[#2FBCA9]'
                          }`}
                        >
                          <img src={sub.icon} alt="" className="w-4 h-4 object-contain" />
                          <span>{sub.shortName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 3: Choose Lesson / Unit (Bài học / Unit) */}
              <div className="space-y-2 pt-2 border-t border-[#DDE7F2]">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#183B72]">
                    <Layers className="w-4 h-4 text-purple-600" />
                    <span>3. Chọn Bài Học / Unit:</span>
                  </label>
                  <span className="text-[11px] font-bold text-[#6F8196]">
                    {availableTopics.length} bài học phù hợp
                  </span>
                </div>
                <div className="relative">
                  <select
                    value={selectedTopic}
                    onChange={(e) => {
                      playClickSound();
                      setSelectedTopic(e.target.value);
                    }}
                    className="w-full bg-white border-2 border-[#DDE7F2] hover:border-purple-400 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#183B72] outline-none transition-all cursor-pointer shadow-xs"
                  >
                    <option value="all">🌟 Tất Cả Bài Học / Toàn Bộ Unit</option>
                    {availableTopics.map((top) => (
                      <option key={top} value={top}>
                        📖 {top}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Step 4: Choose Difficulty Level (Mức độ) */}
              <div className="space-y-2 pt-2 border-t border-[#DDE7F2]">
                <label className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#183B72]">
                  <Gauge className="w-4 h-4 text-amber-500" />
                  <span>4. Chọn Mức Độ Thử Thách:</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'all', label: 'Tất cả mức độ', color: 'border-blue-300' },
                      { id: 'easy', label: '🟢 Dễ (Khởi động)', color: 'border-emerald-300' },
                      { id: 'medium', label: '🟡 Vừa (Tăng tốc)', color: 'border-amber-300' },
                      { id: 'hard', label: '🔴 Khó (Thử thách)', color: 'border-rose-300' },
                    ] as { id: 'all' | 'easy' | 'medium' | 'hard'; label: string; color: string }[]
                  ).map((diff) => {
                    const active = selectedDifficulty === diff.id;
                    return (
                      <button
                        key={diff.id}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setSelectedDifficulty(diff.id);
                        }}
                        className={`p-2 rounded-xl text-xs font-heading font-extrabold transition-all border-2 text-center cursor-pointer ${
                          active
                            ? 'bg-[#183B72] text-white border-[#183B72] shadow-xs'
                            : 'bg-white text-[#213650] border-[#DDE7F2] hover:bg-gray-50'
                        }`}
                      >
                        {diff.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Metadata Badges Row */}
            <div className="flex flex-wrap items-center gap-6 py-2 border-y border-[#DDE7F2] text-sm font-semibold text-[#183B72]">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#287BD6]" />
                <span>Số lượng: {game.questionCount} câu hỏi / lượt</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2FBCA9]" />
                <span>4 dạng câu hỏi đố vui ngẫu nhiên</span>
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <button
                onClick={() => {
                  playClickSound();
                  onPlay(
                    game,
                    selectedGrade,
                    selectedSubject === 'all' ? null : selectedSubject,
                    selectedTopic,
                    selectedDifficulty
                  );
                }}
                className="flex-1 bg-[#FF983D] hover:bg-[#F97316] text-white py-4 px-8 rounded-2xl font-extrabold text-base shadow-lg shadow-orange-500/25 transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2.5 btn-3d"
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Vào Chơi Ngay Theo Cấu Hình Đã Chọn 🚀</span>
              </button>

              <button
                onClick={() => {
                  playClickSound();
                  onToggleFavorite(game.id);
                }}
                className={`px-4 py-3.5 rounded-2xl border-2 font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isFavorite
                    ? 'bg-rose-50 border-rose-300 text-rose-600'
                    : 'bg-white border-[#DDE7F2] hover:border-rose-300 text-[#213650]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-gray-400'}`} />
                <span className="hidden sm:inline">{isFavorite ? 'Đã thích' : 'Yêu thích'}</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="px-4 py-3.5 rounded-2xl border-2 border-[#DDE7F2] hover:border-[#287BD6] bg-white font-bold text-sm text-[#213650] hover:text-[#287BD6] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4 text-gray-400" />}
                <span className="hidden sm:inline">{copied ? 'Đã sao chép!' : 'Chia sẻ'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rules, Objectives & Device Requirements */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 border-2 border-[#DDE7F2] space-y-4">
          <div className="flex items-center gap-2.5 font-heading font-bold text-lg text-[#183B72]">
            <Sparkles className="w-5 h-5 text-[#FF983D]" />
            <span>Mục Tiêu Học Tập</span>
          </div>
          <ul className="space-y-2.5">
            {game.learningObjectives.map((obj, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#213650] font-medium leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#2FBCA9] shrink-0 mt-0.5" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-3xl p-6 border-2 border-[#DDE7F2] space-y-4">
          <div className="flex items-center gap-2.5 font-heading font-bold text-lg text-[#183B72]">
            <BookOpen className="w-5 h-5 text-[#287BD6]" />
            <span>Luật Chơi &amp; Hướng Dẫn</span>
          </div>
          <ul className="space-y-2.5">
            {game.rules.map((rule, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#213650] font-medium leading-relaxed">
                <span className="w-5 h-5 rounded-full bg-blue-100 text-[#287BD6] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-3xl p-6 border-2 border-[#DDE7F2] space-y-4">
          <div className="flex items-center gap-2.5 font-heading font-bold text-lg text-[#183B72]">
            <Monitor className="w-5 h-5 text-[#8A72E9]" />
            <span>Tương Thích Thiết Bị</span>
          </div>
          <p className="text-xs sm:text-sm text-[#6F8196] font-medium leading-relaxed">
            Giao diện được tối ưu chuẩn xác cho cả 3 nền tảng, cảm ứng mượt mà và chữ to rõ ràng:
          </p>
          <div className="flex items-center justify-around py-3 bg-[#F5F8FF] rounded-2xl border border-[#DDE7F2]">
            <div className="flex flex-col items-center gap-1 text-xs font-bold text-[#183B72]">
              <Monitor className="w-5 h-5 text-[#287BD6]" />
              <span>Máy tính</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-xs font-bold text-[#183B72]">
              <Tablet className="w-5 h-5 text-[#2FBCA9]" />
              <span>Máy tính bảng</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-xs font-bold text-[#183B72]">
              <Smartphone className="w-5 h-5 text-[#FF983D]" />
              <span>Điện thoại</span>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Games Section */}
      {similarGames.length > 0 && (
        <section className="pt-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#183B72]">
              Trò Chơi Tương Tự Bạn Sẽ Thích
            </h3>
            <button
              onClick={onBackToLibrary}
              className="text-xs sm:text-sm font-bold text-[#287BD6] hover:underline"
            >
              Xem tất cả
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarGames.map((simGame) => (
              <GameCard
                key={simGame.id}
                game={simGame}
                onPlay={(g) => onPlay(g)}
                onViewDetails={onViewDetails}
                isFavorite={false}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
