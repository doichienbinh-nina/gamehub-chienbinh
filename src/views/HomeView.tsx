import React from 'react';
import { GameItem, SubjectId } from '../types/game';
import { Hero } from '../components/Hero';
import { GradeSelector } from '../components/GradeSelector';
import { SubjectSelector } from '../components/SubjectSelector';
import { GameCard } from '../components/GameCard';
import { BadgesShowcase } from '../components/BadgesShowcase';
import { PromotionalBanners } from '../components/PromotionalBanners';
import { ASSETS } from '../data/assets';
import { Sparkles, Flame, ArrowRight, Gamepad2 } from 'lucide-react';
import { playClickSound } from '../utils/audio';

interface HomeViewProps {
  games: GameItem[];
  selectedGrade: number | null;
  onSelectGrade: (grade: number | null) => void;
  selectedSubject: SubjectId | null;
  onSelectSubject: (subjectId: SubjectId | null) => void;
  onPlayGame: (game: GameItem) => void;
  onViewDetails: (game: GameItem) => void;
  favorites: string[];
  onToggleFavorite: (gameId: string) => void;
  onSearch: (query: string) => void;
  onNavigate: (view: string, params?: Record<string, string | number>) => void;
  unlockedBadges: Record<string, string>;
}

export const HomeView: React.FC<HomeViewProps> = ({
  games,
  selectedGrade,
  onSelectGrade,
  selectedSubject,
  onSelectSubject,
  onPlayGame,
  onViewDetails,
  favorites,
  onToggleFavorite,
  onSearch,
  onNavigate,
  unlockedBadges,
}) => {
  // Filter games based on selected grade and subject if active
  const filteredGames = games.filter((game) => {
    if (selectedGrade !== null && !game.grades.includes(selectedGrade)) {
      return false;
    }
    const activeSubs =
      game.subjectIds && game.subjectIds.length > 0 ? game.subjectIds : [game.subjectId];
    if (selectedSubject !== null && !activeSubs.includes(selectedSubject)) {
      return false;
    }
    return true;
  });

  const featuredGames = filteredGames.filter((g) => g.featured);
  const newGames = filteredGames.filter((g) => g.isNew || !g.featured);

  // Compute game count by subject (including multi-subject games)
  const gameCountBySubject = games.reduce((acc, g) => {
    const subs = g.subjectIds && g.subjectIds.length > 0 ? g.subjectIds : [g.subjectId];
    subs.forEach((sId) => {
      acc[sId] = (acc[sId] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-10 pb-12">
      {/* 1. Hero Section */}
      <Hero
        onSearch={onSearch}
        onExplore={() => onNavigate('library')}
        onTeacherClick={() => onNavigate('admin')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* 2. Grade Selector (Khối 1 - 5) */}
        <GradeSelector
          selectedGrade={selectedGrade}
          onSelectGrade={(g) => {
            onSelectGrade(g);
          }}
        />

        {/* 3. Subject Selector (S01 - S06) */}
        <SubjectSelector
          selectedSubject={selectedSubject}
          onSelectSubject={(s) => {
            onSelectSubject(s);
          }}
          gameCountBySubject={gameCountBySubject}
        />

        {/* Active Filter Indicators */}
        {(selectedGrade !== null || selectedSubject !== null) && (
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-[#183B72] font-semibold">
              <Sparkles className="w-4 h-4 text-[#FF983D]" />
              <span>
                Đang hiển thị kết quả lọc: {selectedGrade ? `Khối Lớp ${selectedGrade}` : ''}{' '}
                {selectedSubject ? `• Môn ${selectedSubject}` : ''} ({filteredGames.length} trò chơi phù hợp)
              </span>
            </div>
            <button
              onClick={() => {
                playClickSound();
                onSelectGrade(null);
                onSelectSubject(null);
              }}
              className="text-xs font-bold text-[#287BD6] hover:underline cursor-pointer"
            >
              Đặt lại tất cả bộ lọc
            </button>
          </div>
        )}

        {/* 4. Featured Games Section */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 flex items-center justify-center">
                <Flame className="w-5 h-5 text-[#FF983D]" />
              </div>
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#183B72]">
                  Trò Chơi Nổi Bật Nhất
                </h2>
                <p className="text-xs sm:text-sm text-[#6F8196] font-medium">
                  Được các bạn học sinh và thầy cô yêu thích lựa chọn nhiều nhất
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                playClickSound();
                onNavigate('library');
              }}
              className="hidden sm:flex items-center gap-1.5 text-sm font-bold text-[#287BD6] hover:text-[#183B72] transition-colors cursor-pointer"
            >
              <span>Xem tất cả kho game</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredGames.map((game) => (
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
        </section>

        {/* 5. Student Achievement Badges Showcase (Persisted in LocalStorage) */}
        <BadgesShowcase
          unlockedBadges={unlockedBadges}
          onExploreGames={() => onNavigate('library')}
        />

        {/* 6. Banner New Games B03 */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-sky-300 shadow-md">
          <div className="absolute inset-0 z-0">
            <img
              src={ASSETS.bannerNewGames}
              alt="Bộ sưu tập trò chơi mới"
              className="w-full h-full object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-transparent md:w-3/5" />
          </div>

          <div className="relative z-10 p-6 sm:p-8 md:p-10 max-w-xl text-left space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-[#183B72] border border-sky-300 text-xs font-bold">
              <Gamepad2 className="w-3.5 h-3.5 text-[#287BD6]" />
              <span>Cập Nhật Nội Dung Mới</span>
            </div>
            <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#183B72] leading-tight">
              Khám Phá Trò Chơi Mới: <br />
              <span className="text-[#287BD6]">Đấu Trường Tri Thức 2026</span>
            </h3>
            <p className="text-sm text-[#213650]/85 font-medium leading-relaxed">
              Các dạng mini-game tương tác mới như Đập chuột tri thức chính tả, Caro Tri Thức 5×5 đối kháng 2 người chơi và Vòng quay may mắn đã sẵn sàng!
            </p>
            <div className="pt-2">
              <button
                onClick={() => {
                  playClickSound();
                  onNavigate('library');
                }}
                className="inline-flex items-center gap-2 bg-[#287BD6] hover:bg-[#1C60AB] text-white px-5 py-3 rounded-2xl font-extrabold text-sm shadow-md transition-transform active:scale-95 cursor-pointer btn-3d"
              >
                <span>Xem Ngay Bộ Game Mới</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 7. Remaining New & Interactive Games */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-100 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#2FBCA9]" />
              </div>
              <div>
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#183B72]">
                  Kho Tàng Trò Chơi Sáng Tạo
                </h2>
                <p className="text-xs sm:text-sm text-[#6F8196] font-medium">
                  Rèn luyện phản xạ, trí nhớ và tư duy logic
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {newGames.map((game) => (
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
        </section>

        {/* 8. Promotional Banners: B02 (Weekly Challenge) & B01 (Teacher Area) */}
        <PromotionalBanners
          onChallengeClick={() => {
            const target = games.find((g) => g.engine === 'quiz' || g.engine === 'rocket') || games[0];
            onPlayGame(target);
          }}
          onNewGamesClick={() => onNavigate('library')}
          onTeacherClick={() => onNavigate('admin')}
        />
      </div>
    </div>
  );
};
