export type SubjectId =
  | 'english'
  | 'math'
  | 'science'
  | 'vietnamese'
  | 'history_geo'
  | 'stem_it'
  | 'lich_su_dia_li'
  | 'tin_hoc';

export type GameEngineType = 'quiz' | 'carrot' | 'caro' | 'memory' | 'lucky_wheel' | 'rocket' | 'whack_mole' | 'maze';

export type QuestionType = 'multiple_choice' | 'fill_in_blank' | 'matching' | 'ordering';

export interface MatchingPair {
  left: string;
  right: string;
}

export interface Subject {
  id: SubjectId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  bgLight: string;
  borderColor: string;
  description: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  conditionText: string;
  icon: string;
  color: string;
  bgLight: string;
  borderColor: string;
  unlockedAt?: string;
}

export interface Question {
  id: string;
  questionType?: QuestionType; // default 'multiple_choice'
  subjectId: SubjectId;
  grade: number; // 1 - 5
  curriculum: string; // 'Global Success' | 'Cambridge' | 'Kết nối tri thức' | 'Cánh diều' | 'Chân trời sáng tạo'
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  // For multiple_choice
  options: string[];
  correctIndex: number;
  // For fill_in_blank: acceptable answers (case-insensitive) and optional word bank
  blankAnswers?: string[];
  wordBank?: string[];
  // For matching: pairs of left -> right
  matchingPairs?: MatchingPair[];
  // For ordering: items in their correct sequential order
  orderingItems?: string[];
  explanation: string;
  hint?: string;
  pronounceText?: string;
  lang?: 'en-US' | 'vi-VN';
}

export interface GameItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  thumbnail: string;
  engine: GameEngineType;
  subjectId: SubjectId; // Primary subject
  subjectIds?: SubjectId[]; // Multi-subject support: 1 game can be used for multiple subjects
  grades: number[]; // e.g. [1, 2, 3, 4, 5]
  curriculum: string[];
  difficulty: 'Dễ' | 'Trung bình' | 'Thử thách';
  questionDifficultyFilter?: 'all' | 'easy' | 'medium' | 'hard'; // Configurable difficulty level in Admin
  gameType: 'Cá nhân' | 'Đấu đối kháng' | 'Tốc độ';
  durationMinutes: number;
  questionCount: number;
  learningObjectives: string[];
  rules: string[];
  featured?: boolean;
  isNew?: boolean;
  published: boolean;
  playCount: number;
}

export interface QuizAttemptQuestion {
  originalQuestionId: string;
  questionType: QuestionType;
  question: string;
  grade: number;
  difficulty: 'easy' | 'medium' | 'hard';
  // Multiple choice shuffled state
  options: string[];
  correctIndex: number;
  // Fill in blank shuffled state
  blankAnswers?: string[];
  shuffledWordBank?: string[];
  // Matching shuffled state
  matchingPairs?: MatchingPair[];
  shuffledLeftItems?: string[];
  shuffledRightItems?: string[];
  // Ordering shuffled state
  correctOrderingItems?: string[];
  shuffledOrderingItems?: string[];
  // Display & Review
  originalCorrectText: string;
  explanation: string;
  hint?: string;
  pronounceText?: string;
  lang?: 'en-US' | 'vi-VN';
  topic: string;
  subjectId: SubjectId;
}

export interface QuestionReviewResult {
  question: QuizAttemptQuestion;
  selectedIndex: number; // for MC
  studentAnswerText: string; // Unified readable summary of student's answer across all 4 types
  isCorrect: boolean;
  playerLabel?: string; // Optional player indicator for 2-player Caro
}
