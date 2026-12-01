import { AchievementBadge, GameItem, SubjectId } from '../types/game';
import { ASSETS } from './assets';

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'badge_math_warrior',
    title: 'Chiến binh Toán học',
    description: 'Chinh phục các thử thách tính nhẩm, số học và hình học với điểm số xuất sắc!',
    conditionText: 'Đạt từ 80% số điểm trở lên trong trò chơi môn Toán',
    icon: ASSETS.subjectMath,
    color: '#FF983D',
    bgLight: '#FFF6EE',
    borderColor: '#FED7AA',
  },
  {
    id: 'badge_language_master',
    title: 'Đỉnh cao Ngôn ngữ',
    description: 'Bậc thầy từ vựng, ngữ pháp và giao tiếp Tiếng Anh Tiểu học!',
    conditionText: 'Đạt từ 80% số điểm trở lên trong trò chơi môn Tiếng Anh',
    icon: ASSETS.subjectEnglish,
    color: '#287BD6',
    bgLight: '#EEF6FF',
    borderColor: '#B9DAFB',
  },
  {
    id: 'badge_vietnamese_star',
    title: 'Ngôi sao Tiếng Việt',
    description: 'Giữ gìn sự trong sáng của Tiếng Việt, giỏi chính tả và giàu vốn từ ca dao tục ngữ!',
    conditionText: 'Đạt từ 80% số điểm trở lên trong trò chơi môn Tiếng Việt',
    icon: ASSETS.subjectVietnamese,
    color: '#EF4444',
    bgLight: '#FEF2F2',
    borderColor: '#FECACA',
  },
  {
    id: 'badge_science_explorer',
    title: 'Nhà Thám Hiểm Khoa Học',
    description: 'Khám phá bí ẩn thế giới tự nhiên, thực vật, động vật và vũ trụ bao la!',
    conditionText: 'Đạt từ 80% số điểm trở lên trong trò chơi môn Khoa Học',
    icon: ASSETS.subjectScience,
    color: '#2FBCA9',
    bgLight: '#E6FAF7',
    borderColor: '#99F6E4',
  },
  {
    id: 'badge_history_hero',
    title: 'Chiến Binh Sử - Địa',
    description: 'Am hiểu lịch sử hào hùng dân tộc và địa lý quê hương Việt Nam!',
    conditionText: 'Đạt từ 80% số điểm trở lên trong trò chơi Lịch Sử & Địa Lí',
    icon: ASSETS.subjectHistoryGeo,
    color: '#8A72E9',
    bgLight: '#F3F0FF',
    borderColor: '#DDD6FE',
  },
  {
    id: 'badge_stem_genius',
    title: 'Thiên Tài Tin Học & STEM',
    description: 'Tư duy thuật toán sắc bén, làm chủ công nghệ và sáng tạo robot!',
    conditionText: 'Đạt từ 80% số điểm trở lên trong trò chơi Tin Học & STEM',
    icon: ASSETS.subjectStemIt,
    color: '#0284C7',
    bgLight: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  {
    id: 'badge_caro_grandmaster',
    title: 'Kiện Tướng Caro Tri Thức',
    description: 'Chiến thắng trận đấu cờ Caro 5×5 đối kháng 2 người chơi kịch tính!',
    conditionText: 'Hoàn thành xuất sắc hoặc chiến thắng ván cờ Caro Tri Thức 5×5',
    icon: ASSETS.gameG02Caro,
    color: '#D97706',
    bgLight: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  {
    id: 'badge_perfect_champion',
    title: 'Thần Đồng Tuyệt Đối 100%',
    description: 'Trả lời đúng 100% tất cả các câu hỏi trong một lượt thi đấu!',
    conditionText: 'Đạt độ chính xác tuyệt đối 100% ở bất kỳ trò chơi nào',
    icon: ASSETS.rewardTrophy,
    color: '#EAB308',
    bgLight: '#FEFCE8',
    borderColor: '#FEF08A',
  },
];

export const BADGE_STORAGE_KEY = 'gamehub_unlocked_badges_v1';

export type UnlockedBadgesMap = Record<string, string>; // badgeId -> ISO date string

export function loadUnlockedBadges(): UnlockedBadgesMap {
  try {
    const raw = localStorage.getItem(BADGE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveUnlockedBadges(map: UnlockedBadgesMap) {
  try {
    localStorage.setItem(BADGE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

/**
 * Evaluates which new badges a student earned after completing a game round
 */
export function evaluateNewBadges(params: {
  game: GameItem;
  playedSubjects: SubjectId[];
  accuracyPercentage: number;
  caroHasWinner?: boolean;
  currentUnlocked: UnlockedBadgesMap;
}): { updatedMap: UnlockedBadgesMap; newlyUnlockedBadges: AchievementBadge[] } {
  const { game, playedSubjects, accuracyPercentage, caroHasWinner, currentUnlocked } = params;
  const updatedMap: UnlockedBadgesMap = { ...currentUnlocked };
  const newlyUnlockedBadges: AchievementBadge[] = [];
  const nowStr = new Date().toLocaleDateString('vi-VN');

  const tryUnlock = (badgeId: string) => {
    if (!updatedMap[badgeId]) {
      updatedMap[badgeId] = nowStr;
      const found = ACHIEVEMENT_BADGES.find((b) => b.id === badgeId);
      if (found) {
        newlyUnlockedBadges.push({ ...found, unlockedAt: nowStr });
      }
    }
  };

  // High score threshold: >= 80% accuracy
  if (accuracyPercentage >= 80) {
    if (playedSubjects.includes('math')) {
      tryUnlock('badge_math_warrior');
    }
    if (playedSubjects.includes('english')) {
      tryUnlock('badge_language_master');
    }
    if (playedSubjects.includes('vietnamese')) {
      tryUnlock('badge_vietnamese_star');
    }
    if (playedSubjects.includes('science')) {
      tryUnlock('badge_science_explorer');
    }
    if (playedSubjects.includes('history_geo')) {
      tryUnlock('badge_history_hero');
    }
    if (playedSubjects.includes('stem_it')) {
      tryUnlock('badge_stem_genius');
    }
  }

  // Caro 10x10 badge
  if (game.engine === 'caro' && (caroHasWinner || accuracyPercentage >= 70)) {
    tryUnlock('badge_caro_grandmaster');
  }

  // Perfect 100% score badge
  if (accuracyPercentage === 100) {
    tryUnlock('badge_perfect_champion');
  }

  if (newlyUnlockedBadges.length > 0) {
    saveUnlockedBadges(updatedMap);
  }

  return { updatedMap, newlyUnlockedBadges };
}
