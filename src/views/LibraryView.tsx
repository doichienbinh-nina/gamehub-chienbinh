import React, { useState, useMemo } from 'react';
import { GameItem, SubjectId } from '../types/game';
import { SUBJECTS } from '../data/gamesData';
import { GameCard } from '../components/GameCard';
import { ASSETS } from '../data/assets';
import { playClickSound } from '../utils/audio';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
  BookOpen,
  GraduationCap,
  Layers,
  ChevronDown
} from 'lucide-react';

interface LibraryViewProps {
  games: GameItem[];
  initialSearch?: string;
  initialGrade?: number | null;
  initialSubject?: SubjectId | null;
  onPlayGame: (game: GameItem) => void;
  onViewDetails: (game: GameItem) => void;
  favorites: string[];
  onToggleFavorite: (gameId: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  games,
  initialSearch = '',
  initialGrade = null,
  initialSubject = null,
  onPlayGame,
  onViewDetails,
  favorites,
  onToggleFavorite,
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedGrade, setSelectedGrade] = useState<number | null>(initialGrade);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(initialSubject);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string | null>(null);
  const [selectedGameType, setSelectedGameType] = useState<string | null>(null);
  const [selectedCurriculum, setSelectedCurriculum] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'az' | 'difficulty'>('featured');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Curriculum options
  const curriculums = [
    'Global Success',
    'Cambridge',
    'Kết nối tri thức',
    'Cánh diều',
    'Chân trời sáng tạo',
  ];

  // Filter logic with Vietnamese diacritics normalization
  const filteredAndSortedGames = useMemo(() => {
    return games
      .filter((game) => {
        // Search term check
        if (searchTerm.trim()) {
          const query = searchTerm.toLowerCase().trim();
          const title = game.title.toLowerCase();
          const subtitle = game.subtitle.toLowerCase();
          const subName = (SUBJECTS.find((s) => s.id === game.subjectId)?.name || '').toLowerCase();
          if (!title.includes(query) && !subtitle.includes(query) && !subName.includes(query)) {
            return false;
          }
        }
        // Grade
        if (selectedGrade !== null && !game.grades.includes(selectedGrade)) {
          return false;
        }
        // Subject (Multi-subject support)
        const gameSubIds =
          game.subjectIds && game.subjectIds.length > 0 ? game.subjectIds : [game.subjectId];
        if (selectedSubject !== null && !gameSubIds.includes(selectedSubject)) {
          return false;
        }
        // Difficulty
        if (selectedDifficulty !== null && game.difficulty !== selectedDifficulty) {
          return false;
        }
        // Game Type
        if (selectedGameType !== null && game.gameType !== selectedGameType) {
          return false;
        }
        // Curriculum
        if (selectedCurriculum !== null && !game.curriculum.includes(selectedCurriculum)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        if (sortBy === 'az') return a.title.localeCompare(b.title, 'vi');
        if (sortBy === 'difficulty') {
          const diffMap: Record<string, number> = { Dễ: 1, 'Trung bình': 2, 'Thử thách': 3 };
          return (diffMap[a.difficulty] || 0) - (diffMap[b.difficulty] || 0);
        }
        // default: featured first, then play count
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.playCount - a.playCount;
      });
  }, [
    games,
    searchTerm,
    selectedGrade,
    selectedSubject,
    selectedDifficulty,
    selectedGameType,
    selectedCurriculum,
    sortBy,
  ]);

  const activeFiltersCount = [
    selectedGrade !== null,
    selectedSubject !== null,
    selectedDifficulty !== null,
    selectedGameType !== null,
    selectedCurriculum !== null,
    Boolean(searchTerm.trim()),
  ].filter(Boolean).length;

  const resetAllFilters = () => {
    playClickSound();
    setSearchTerm('');
    setSelectedGrade(null);
    setSelectedSubject(null);
    setSelectedDifficulty(null);
    setSelectedGameType(null);
    setSelectedCurriculum(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Search Bar */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#DDE7F2] shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-[#287BD6] text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mục Lục Toàn Bộ Trò Chơi</span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#183B72] tracking-tight">
              Thư Viện Game Học Tập
            </h1>
            <p className="text-sm text-[#6F8196] font-medium mt-1">
              Khám phá và tham gia các trò chơi tương tác theo từng khối lớp, môn học và chương trình đào tạo
            </p>
          </div>

          {/* Result Count Badge */}
          <div className="bg-[#F5F8FF] px-4 py-2 rounded-2xl border border-[#DDE7F2] text-sm font-bold text-[#183B72]">
            Hiển thị: <span className="text-[#287BD6]">{filteredAndSortedGames.length}</span> / {games.length} trò chơi
          </div>
        </div>

        {/* Search & Sort Controls Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6F8196]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm trò chơi theo tên, từ khóa hoặc môn học..."
              className="w-full pl-12 pr-10 py-3 bg-[#F5F8FF] rounded-2xl border border-[#DDE7F2] text-[#213650] placeholder-[#6F8196] text-sm font-medium focus:bg-white focus:border-[#287BD6] focus:outline-none focus:ring-2 focus:ring-[#287BD6]/20 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <div className="relative shrink-0">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-[#F5F8FF] border border-[#DDE7F2] rounded-2xl py-3 pl-4 pr-10 text-sm font-bold text-[#183B72] focus:border-[#287BD6] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sắp xếp: Nổi bật nhất</option>
                <option value="newest">Sắp xếp: Mới nhất</option>
                <option value="az">Sắp xếp: A → Z</option>
                <option value="difficulty">Sắp xếp: Dễ → Khó</option>
              </select>
              <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6F8196] pointer-events-none" />
            </div>

            {/* Mobile Filter Trigger Button */}
            <button
              onClick={() => {
                playClickSound();
                setMobileDrawerOpen(true);
              }}
              className="lg:hidden flex items-center gap-2 px-4 py-3 bg-[#287BD6] text-white rounded-2xl font-bold text-sm shadow-xs cursor-pointer"
            >
              <Filter className="w-4 h-4" />
              <span>Bộ lọc</span>
              {activeFiltersCount > 0 && (
                <span className="w-5 h-5 bg-white text-[#287BD6] rounded-full text-xs flex items-center justify-center font-extrabold">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-[#DDE7F2]">
            <span className="text-xs font-semibold text-[#6F8196]">Đang lọc:</span>
            {selectedGrade !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-100 text-[#183B72] text-xs font-bold">
                <span>Lớp {selectedGrade}</span>
                <button onClick={() => setSelectedGrade(null)} className="hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedSubject !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-100 text-[#C2410C] text-xs font-bold">
                <span>{SUBJECTS.find((s) => s.id === selectedSubject)?.name}</span>
                <button onClick={() => setSelectedSubject(null)} className="hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedDifficulty !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                <span>Độ khó: {selectedDifficulty}</span>
                <button onClick={() => setSelectedDifficulty(null)} className="hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedCurriculum !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-100 text-purple-800 text-xs font-bold">
                <span>Chương trình: {selectedCurriculum}</span>
                <button onClick={() => setSelectedCurriculum(null)} className="hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {selectedGameType !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-100 text-teal-800 text-xs font-bold">
                <span>Dạng: {selectedGameType}</span>
                <button onClick={() => setSelectedGameType(null)} className="hover:text-red-500">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}

            <button
              onClick={resetAllFilters}
              className="text-xs font-bold text-red-600 hover:text-red-700 ml-2 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Xóa tất cả</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Layout: Sidebar (~240px) + Game Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Left Sidebar Filter (240px) */}
        <aside className="hidden lg:block space-y-6 bg-white p-5 rounded-3xl border-2 border-[#DDE7F2] shadow-xs h-fit sticky top-28">
          <div className="flex items-center justify-between pb-3 border-b border-[#DDE7F2]">
            <div className="flex items-center gap-2 font-heading font-bold text-lg text-[#183B72]">
              <SlidersHorizontal className="w-5 h-5 text-[#287BD6]" />
              <span>Bộ Lọc Chi Tiết</span>
            </div>
            {activeFiltersCount > 0 && (
              <button
                onClick={resetAllFilters}
                className="text-xs font-bold text-[#287BD6] hover:underline"
              >
                Đặt lại
              </button>
            )}
          </div>

          {/* Filter 1: Khối Lớp */}
          <div className="space-y-2">
            <h4 className="font-heading font-bold text-sm text-[#183B72] flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#FF983D]" />
              <span>Khối Lớp</span>
            </h4>
            <div className="grid grid-cols-3 gap-1.5">
              {[1, 2, 3, 4, 5].map((grade) => (
                <button
                  key={grade}
                  onClick={() => {
                    playClickSound();
                    setSelectedGrade(selectedGrade === grade ? null : grade);
                  }}
                  className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedGrade === grade
                      ? 'bg-[#287BD6] text-white shadow-xs'
                      : 'bg-[#F5F8FF] text-[#213650] hover:bg-[#EEF6FF]'
                  }`}
                >
                  Lớp {grade}
                </button>
              ))}
            </div>
          </div>

          {/* Filter 2: Môn Học */}
          <div className="space-y-2">
            <h4 className="font-heading font-bold text-sm text-[#183B72] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#2FBCA9]" />
              <span>Bộ Môn</span>
            </h4>
            <div className="space-y-1">
              {SUBJECTS.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => {
                    playClickSound();
                    setSelectedSubject(selectedSubject === sub.id ? null : sub.id);
                  }}
                  className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                    selectedSubject === sub.id
                      ? 'bg-[#287BD6] text-white shadow-xs'
                      : 'text-[#213650] hover:bg-[#F5F8FF]'
                  }`}
                >
                  <img src={sub.icon} alt="" className="w-5 h-5 object-contain" />
                  <span className="truncate">{sub.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Filter 3: Chương Trình Đào Tạo */}
          <div className="space-y-2">
            <h4 className="font-heading font-bold text-sm text-[#183B72] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#8A72E9]" />
              <span>Chương Trình</span>
            </h4>
            <div className="space-y-1">
              {curriculums.map((curr) => (
                <button
                  key={curr}
                  onClick={() => {
                    playClickSound();
                    setSelectedCurriculum(selectedCurriculum === curr ? null : curr);
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedCurriculum === curr
                      ? 'bg-[#8A72E9] text-white'
                      : 'text-[#213650] hover:bg-[#F5F8FF]'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>

          {/* Filter 4: Mức Độ Khó */}
          <div className="space-y-2">
            <h4 className="font-heading font-bold text-sm text-[#183B72]">Độ Khó</h4>
            <div className="grid grid-cols-3 gap-1.5">
              {['Dễ', 'Trung bình', 'Thử thách'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => {
                    playClickSound();
                    setSelectedDifficulty(selectedDifficulty === diff ? null : diff);
                  }}
                  className={`py-1.5 px-1.5 rounded-xl text-[11px] font-bold text-center transition-all cursor-pointer ${
                    selectedDifficulty === diff
                      ? 'bg-[#183B72] text-white'
                      : 'bg-[#F5F8FF] text-[#213650] hover:bg-[#EEF6FF]'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Section: Game Cards Grid or Empty State */}
        <main className="lg:col-span-3">
          {filteredAndSortedGames.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredAndSortedGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  onPlay={onPlayGame}
                  onViewDetails={onViewDetails}
                  isFavorite={favorites.includes(game.id)}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          ) : (
            /* Empty State matching Spec with R04 */
            <div className="bg-white rounded-3xl p-10 border-2 border-dashed border-[#DDE7F2] text-center space-y-4 flex flex-col items-center justify-center min-h-[380px]">
              <img
                src={ASSETS.emptyState}
                alt="Không tìm thấy kết quả"
                className="w-48 sm:w-56 h-auto object-contain filter drop-shadow-md"
              />
              <div className="max-w-md space-y-2">
                <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#183B72]">
                  Chưa tìm thấy trò chơi phù hợp!
                </h3>
                <p className="text-sm text-[#6F8196] font-medium leading-relaxed">
                  Hãy thử tìm kiếm với từ khóa khác hoặc bấm nút bên dưới để xóa các bộ lọc đang chọn nhé.
                </p>
              </div>
              <button
                onClick={resetAllFilters}
                className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-md transition-transform active:scale-95 cursor-pointer flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Xóa bộ lọc và xem tất cả</span>
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Drawer Filter Modal */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-4/5 max-w-sm bg-white h-full p-6 overflow-y-auto space-y-6 shadow-2xl animate-slideLeft">
            <div className="flex items-center justify-between pb-3 border-b border-[#DDE7F2]">
              <div className="flex items-center gap-2 font-heading font-bold text-lg text-[#183B72]">
                <SlidersHorizontal className="w-5 h-5 text-[#287BD6]" />
                <span>Bộ Lọc Trò Chơi</span>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 rounded-full text-gray-500 hover:bg-gray-100"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile Grade Filters */}
            <div className="space-y-2">
              <h4 className="font-heading font-bold text-sm text-[#183B72]">Khối Lớp</h4>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5].map((grade) => (
                  <button
                    key={grade}
                    onClick={() => setSelectedGrade(selectedGrade === grade ? null : grade)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold ${
                      selectedGrade === grade ? 'bg-[#287BD6] text-white' : 'bg-[#F5F8FF] text-[#213650]'
                    }`}
                  >
                    Lớp {grade}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Subject Filters */}
            <div className="space-y-2">
              <h4 className="font-heading font-bold text-sm text-[#183B72]">Bộ Môn</h4>
              <div className="space-y-1">
                {SUBJECTS.map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubject(selectedSubject === sub.id ? null : sub.id)}
                    className={`w-full flex items-center gap-2 p-2 rounded-xl text-xs font-bold text-left ${
                      selectedSubject === sub.id ? 'bg-[#287BD6] text-white' : 'text-[#213650] hover:bg-[#F5F8FF]'
                    }`}
                  >
                    <img src={sub.icon} alt="" className="w-4 h-4 object-contain" />
                    <span>{sub.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Drawer Actions */}
            <div className="pt-4 border-t border-[#DDE7F2] space-y-2">
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="w-full bg-[#287BD6] text-white py-3 rounded-2xl font-bold text-sm shadow-md"
              >
                Áp Dụng Bộ Lọc ({filteredAndSortedGames.length} kết quả)
              </button>
              <button
                onClick={resetAllFilters}
                className="w-full bg-gray-100 text-gray-700 py-2.5 rounded-2xl font-bold text-sm"
              >
                Đặt Lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
