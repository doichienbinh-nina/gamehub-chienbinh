import React, { useState } from 'react';
import { ACHIEVEMENT_BADGES, UnlockedBadgesMap } from '../data/badgesData';
import { ASSETS } from '../data/assets';
import { Award, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { playClickSound, playVictorySound } from '../utils/audio';
import { FireworksCelebration } from './FireworksCelebration';

interface BadgesShowcaseProps {
  unlockedBadges: UnlockedBadgesMap;
  onExploreGames?: () => void;
}

export const BadgesShowcase: React.FC<BadgesShowcaseProps> = ({
  unlockedBadges,
  onExploreGames,
}) => {
  const [celebrateBadge, setCelebrateBadge] = useState<string | null>(null);
  const [badgeFireworksKey, setBadgeFireworksKey] = useState<number>(0);

  const unlockedCount = Object.keys(unlockedBadges).length;
  const totalCount = ACHIEVEMENT_BADGES.length;

  return (
    <section className="bg-white rounded-3xl border-2 border-[#DDE7F2] p-6 sm:p-8 shadow-xs space-y-6 relative overflow-hidden">
      {/* Framer-Motion Fireworks on Badge Celebration */}
      {badgeFireworksKey > 0 && (
        <FireworksCelebration
          key={`badge-showcase-fireworks-${badgeFireworksKey}`}
          badgeTitle={celebrateBadge ?? undefined}
          isPerfect={true}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDE7F2] pb-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0">
            <img
              src={ASSETS.rewardTrophy}
              alt="Huy hiệu thành tích"
              className="w-9 h-9 object-contain"
            />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-extrabold mb-1">
              <Sparkles className="w-3 h-3 text-[#FF983D]" />
              <span>Bộ Sưu Tập Danh Giá • Lưu Tự Động</span>
            </div>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#183B72]">
              Huy Hiệu Thành Tích Học Sinh
            </h2>
            <p className="text-xs sm:text-sm text-[#6F8196] font-medium">
              Đạt điểm cao (từ 80% trở lên) trong các trò chơi để mở khóa các danh hiệu Chiến Binh!
            </p>
          </div>
        </div>

        {/* Progress Counter & Fireworks Celebration Button */}
        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-center">
          {unlockedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                playVictorySound();
                setCelebrateBadge(`Chiến Binh Xuất Sắc (${unlockedCount} Huy Hiệu)`);
                setBadgeFireworksKey((prev) => prev + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-white text-xs font-black shadow-sm cursor-pointer transition-transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-yellow-200 animate-spin-slow" />
              <span>Bắn Pháo Hoa 🎆</span>
            </button>
          )}

          <div className="bg-[#F5F8FF] px-4 py-3 rounded-2xl border-2 border-[#DDE7F2] flex items-center gap-3">
            <Award className="w-6 h-6 text-[#FF983D]" />
            <div>
              <div className="text-[11px] font-bold text-[#6F8196] uppercase tracking-wider">
                Đã đạt được
              </div>
              <div className="font-heading font-extrabold text-xl text-[#183B72]">
                <span className="text-[#FF983D]">{unlockedCount}</span> / {totalCount} Huy Hiệu
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of 8 Achievement Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {ACHIEVEMENT_BADGES.map((badge) => {
          const unlockedDate = unlockedBadges[badge.id];
          const isUnlocked = Boolean(unlockedDate);

          return (
            <div
              key={badge.id}
              onClick={() => {
                if (isUnlocked) {
                  playVictorySound();
                  setCelebrateBadge(badge.title);
                  setBadgeFireworksKey((prev) => prev + 1);
                } else if (onExploreGames) {
                  playClickSound();
                  onExploreGames();
                }
              }}
              title={isUnlocked ? 'Bấm để bắn pháo hoa ăn mừng huy hiệu này!' : 'Bấm để xem các trò chơi tương ứng'}
              className={`relative rounded-2xl p-4 border-2 transition-all flex flex-col justify-between gap-3 ${
                isUnlocked
                  ? 'bg-gradient-to-b from-white to-[#FFF8EB] border-amber-300 shadow-md scale-[1.01] cursor-pointer hover:border-amber-400 hover:shadow-lg'
                  : 'bg-[#F5F8FF]/70 border-dashed border-[#DDE7F2] opacity-80 hover:opacity-100 cursor-pointer'
              }`}
            >
              {/* Status Ribbon */}
              <div className="flex items-center justify-between gap-2">
                {isUnlocked ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Đã mở khóa ({unlockedDate})</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gray-200 text-gray-600 text-[11px] font-bold">
                    <Lock className="w-3 h-3" />
                    <span>Chưa mở khóa</span>
                  </span>
                )}
              </div>

              {/* Icon & Title */}
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-16 h-16 rounded-2xl p-2 flex items-center justify-center shrink-0 border ${
                    isUnlocked ? 'shadow-xs' : 'grayscale opacity-60'
                  }`}
                  style={{
                    backgroundColor: badge.bgLight,
                    borderColor: badge.borderColor,
                  }}
                >
                  <img
                    src={badge.icon}
                    alt={badge.title}
                    className="w-full h-full object-contain filter drop-shadow-xs"
                  />
                </div>
                <div>
                  <h3
                    className={`font-heading font-extrabold text-base leading-snug ${
                      isUnlocked ? 'text-[#183B72]' : 'text-[#6F8196]'
                    }`}
                  >
                    {badge.title}
                  </h3>
                  <p className="text-xs text-[#6F8196] font-medium mt-0.5 line-clamp-2">
                    {badge.description}
                  </p>
                </div>
              </div>

              {/* Unlock Condition Footer */}
              <div
                className={`text-[11px] font-bold px-3 py-2 rounded-xl border ${
                  isUnlocked
                    ? 'bg-amber-50/90 border-amber-200 text-amber-900'
                    : 'bg-white border-[#DDE7F2] text-[#6F8196]'
                }`}
              >
                🎯 Nhiệm vụ: {badge.conditionText}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
