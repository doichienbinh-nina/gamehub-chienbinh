import React from 'react';
import { GameItem } from '../types/game';
import { SUBJECTS } from '../data/gamesData';
import { playClickSound } from '../utils/audio';
import { Play, Clock, HelpCircle, Heart, Sparkles, Flame } from 'lucide-react';

interface GameCardProps {
  game: GameItem;
  onPlay: (game: GameItem) => void;
  onViewDetails: (game: GameItem) => void;
  isFavorite: boolean;
  onToggleFavorite: (gameId: string) => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  onPlay,
  onViewDetails,
  isFavorite,
  onToggleFavorite,
}) => {
  const activeSubjectIds =
    game.subjectIds && game.subjectIds.length > 0 ? game.subjectIds : [game.subjectId];
  const gameSubjects = activeSubjectIds
    .map((id) => SUBJECTS.find((s) => s.id === id))
    .filter(Boolean);

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Dễ':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Trung bình':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Thử thách':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="group bg-white rounded-3xl border-2 border-[#DDE7F2] hover:border-[#287BD6] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
      {/* Top 16:9 Thumbnail Area */}
      <div className="relative aspect-[16/10] bg-gradient-to-b from-[#F5F8FF] to-[#EEF6FF] overflow-hidden p-4 flex items-center justify-center">
        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
          {game.featured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF983D] text-white text-[11px] font-extrabold shadow-sm">
              <Flame className="w-3 h-3 fill-white" />
              <span>Nổi bật</span>
            </span>
          )}
          {game.isNew && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2FBCA9] text-white text-[11px] font-extrabold shadow-sm">
              <Sparkles className="w-3 h-3 fill-white" />
              <span>Mới</span>
            </span>
          )}
        </div>

        {/* Favorite Heart Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            playClickSound();
            onToggleFavorite(game.id);
          }}
          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-sm ${
            isFavorite ? 'bg-rose-50 text-rose-500' : 'bg-white/80 text-gray-400 hover:text-rose-400 hover:bg-white'
          }`}
          title={isFavorite ? 'Bỏ yêu thích' : 'Lưu vào yêu thích'}
          aria-label="Yêu thích trò chơi"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500' : ''}`} />
        </button>

        {/* 3D Game Thumbnail (G01 - G08) */}
        <div
          onClick={() => {
            playClickSound();
            onViewDetails(game);
          }}
          className="cursor-pointer w-full h-full flex items-center justify-center"
        >
          <img
            src={game.thumbnail}
            alt={game.title}
            className="w-3/4 h-3/4 object-contain filter drop-shadow-md group-hover:scale-108 transition-transform duration-300"
          />
        </div>

        {/* Grade chip overlay at bottom right */}
        <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-xl text-xs font-bold text-[#183B72] border border-[#DDE7F2] shadow-xs">
          Bộ đề Lớp {game.grades.join(', ')}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Multi-Subject & Difficulty row */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-1">
              {gameSubjects.slice(0, 2).map((sub) =>
                sub ? (
                  <span
                    key={sub.id}
                    className="text-[11px] font-bold px-2 py-0.5 rounded-lg"
                    style={{
                      backgroundColor: sub.bgLight,
                      color: sub.color,
                    }}
                  >
                    {sub.shortName}
                  </span>
                ) : null
              )}
              {gameSubjects.length > 2 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-sky-50 text-[#287BD6]">
                  +{gameSubjects.length - 2} môn
                </span>
              )}
            </div>
            <span className={`shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-md border ${getDifficultyColor(game.difficulty)}`}>
              {game.difficulty}
            </span>
          </div>

          {/* Title */}
          <h3
            onClick={() => {
              playClickSound();
              onViewDetails(game);
            }}
            className="font-heading font-extrabold text-lg text-[#183B72] group-hover:text-[#287BD6] transition-colors cursor-pointer line-clamp-1"
          >
            {game.title}
          </h3>

          {/* Subtitle / Description */}
          <p className="text-xs text-[#6F8196] font-medium mt-1 line-clamp-2 leading-relaxed">
            {game.subtitle}
          </p>

          {/* Metadata info (without duration) */}
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#6F8196] mt-3 pt-3 border-t border-[#DDE7F2]/60">
            <span className="flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-sky-500" />
              <span>{game.questionCount} câu hỏi / lượt</span>
            </span>
            <span className="text-[11px] font-bold text-[#183B72] bg-[#F5F8FF] px-2 py-0.5 rounded-md border border-[#DDE7F2]">
              {game.gameType}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 mt-4 pt-2">
          {/* View Details Button */}
          <button
            onClick={() => {
              playClickSound();
              onViewDetails(game);
            }}
            className="w-full py-2.5 px-3 rounded-xl border-2 border-[#DDE7F2] hover:border-[#287BD6] text-[#213650] hover:text-[#287BD6] font-bold text-xs transition-colors cursor-pointer text-center"
          >
            Chọn Lớp &amp; Chi Tiết
          </button>

          {/* Play Button */}
          <button
            onClick={() => {
              playClickSound();
              onPlay(game);
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-[#FF983D] hover:bg-[#F97316] text-white font-extrabold text-xs shadow-md shadow-orange-500/20 transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 btn-3d"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Chơi Ngay</span>
          </button>
        </div>
      </div>
    </div>
  );
};
