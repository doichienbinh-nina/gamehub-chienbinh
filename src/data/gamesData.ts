import { Subject, GameItem, Question, QuizAttemptQuestion, SubjectId, QuestionType } from '../types/game';
import { ASSETS } from './assets';
import { IMPORTED_QUESTIONS } from './importedQuestions';

export const QUESTION_TYPE_LABELS: Record<QuestionType, { name: string; badge: string; color: string }> = {
  multiple_choice: {
    name: 'Trắc nghiệm 4 lựa chọn',
    badge: 'Trắc nghiệm',
    color: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  fill_in_blank: {
    name: 'Điền từ vào chỗ trống',
    badge: 'Điền từ',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  matching: {
    name: 'Nối cặp câu / từ tương ứng',
    badge: 'Nối câu',
    color: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  ordering: {
    name: 'Sắp xếp thứ tự đúng',
    badge: 'Sắp xếp',
    color: 'bg-teal-100 text-teal-800 border-teal-200',
  },
};

export const SUBJECTS: Subject[] = [
  {
    id: 'history_geo',
    name: 'Lịch Sử & Địa Lí',
    shortName: 'Lịch Sử - Địa Lí',
    icon: ASSETS.subjectHistoryGeo,
    color: '#8A72E9',
    bgLight: '#F3F0FF',
    borderColor: '#DDD6FE',
    description: 'Bản đồ quê hương đất nước, danh nhân văn hóa và các mốc son hào hùng.',
  },
  {
    id: 'english',
    name: 'Tiếng Anh Tiểu Học',
    shortName: 'Tiếng Anh',
    icon: ASSETS.subjectEnglish,
    color: '#287BD6',
    bgLight: '#EEF6FF',
    borderColor: '#B9DAFB',
    description: 'Từ vựng, ngữ pháp chuẩn Cambridge & Global Success theo khung tiểu học.',
  },
  {
    id: 'stem_it',
    name: 'Tin Học & STEM',
    shortName: 'Tin Học & STEM',
    icon: ASSETS.subjectStemIt,
    color: '#0284C7',
    bgLight: '#F0F9FF',
    borderColor: '#BAE6FD',
    description: 'Tư duy máy tính, phần cứng, bàn phím chuột và ứng dụng công nghệ.',
  },
  {
    id: 'math',
    name: 'Toán Học Vui Nhộn',
    shortName: 'Toán',
    icon: ASSETS.subjectMath,
    color: '#FF983D',
    bgLight: '#FFF6EE',
    borderColor: '#FED7AA',
    description: 'Phép tính, hình học, số học và toán tư duy trực quan cho học sinh.',
  },
  {
    id: 'science',
    name: 'Khoa Học Tự Nhiên',
    shortName: 'Khoa Học',
    icon: ASSETS.subjectScience,
    color: '#2FBCA9',
    bgLight: '#E6FAF7',
    borderColor: '#99F6E4',
    description: 'Khám phá thiên nhiên, động thực vật, cơ thể người và vũ trụ bí ẩn.',
  },
  {
    id: 'vietnamese',
    name: 'Tiếng Việt Yêu Thương',
    shortName: 'Tiếng Việt',
    icon: ASSETS.subjectVietnamese,
    color: '#EF4444',
    bgLight: '#FEF2F2',
    borderColor: '#FECACA',
    description: 'Chính tả, dấu câu, biện pháp tu từ và kho tàng ca dao tục ngữ phong phú.',
  },
];

export const INITIAL_GAMES: GameItem[] = [
  {
    id: 'g01',
    slug: 'tho-dao-ca-rot',
    title: 'Thỏ Đào Cà Rốt',
    subtitle: 'Vượt thử thách trắc nghiệm, điền từ, nối câu và sắp xếp để thu hoạch cà rốt khổng lồ',
    thumbnail: ASSETS.gameG01Carrot,
    engine: 'carrot',
    subjectId: 'english',
    subjectIds: ['english', 'math', 'history_geo', 'stem_it'],
    grades: [2, 3, 4],
    curriculum: ['Global Success', 'Kết nối tri thức'],
    difficulty: 'Dễ',
    questionDifficultyFilter: 'all',
    gameType: 'Cá nhân',
    durationMinutes: 5,
    questionCount: 5,
    learningObjectives: [
      'Ghi nhớ kiến thức chuẩn GDPT 2018 theo từng môn học và bài học',
      'Trải nghiệm đa dạng: Trắc nghiệm, Điền từ, Nối cặp và Sắp xếp câu',
      'Luyện nghe phát âm chuẩn xác sau khi hoàn thành câu trả lời',
    ],
    rules: [
      'Chọn Khối Lớp (Lớp 2, Lớp 3 hoặc Lớp 4) và Môn học trước khi bắt đầu',
      'Giải đúng câu hỏi để giúp chú thỏ đào sâu hơn về phía củ cà rốt',
      'Nút Nghe Phát Âm sẽ mở khóa ngay sau khi bạn chốt câu trả lời',
    ],
    featured: true,
    published: true,
    playCount: 1420,
  },
  {
    id: 'g02',
    slug: 'caro-tri-thuc',
    title: 'Caro Tri Thức',
    subtitle: 'Đấu trí đối kháng 2 người chơi trên bàn cờ Caro 5×5: trả lời đúng theo lượt để mở khóa bàn cờ và đặt quân X, O',
    thumbnail: ASSETS.gameG02Caro,
    engine: 'caro',
    subjectId: 'math',
    subjectIds: ['math', 'history_geo', 'english', 'stem_it'],
    grades: [2, 3, 4],
    curriculum: ['Kết nối tri thức', 'Global Success'],
    difficulty: 'Trung bình',
    questionDifficultyFilter: 'all',
    gameType: 'Đấu đối kháng',
    durationMinutes: 7,
    questionCount: 10,
    learningObjectives: [
      'Rèn luyện tư duy chiến thuật trên bàn cờ Caro 5×5 đối kháng 2 người chơi',
      'Củng cố kiến thức Toán, Lịch sử & Địa lí, Tiếng Anh và Tin học phân hóa theo bài học',
    ],
    rules: [
      'Hai người chơi (Người chơi 1 - Quân X và Người chơi 2 - Quân O) luân phiên thi đấu theo từng lượt câu hỏi',
      'Bàn cờ 5×5 sẽ KHÓA khi chưa trả lời câu hỏi. Chỉ khi người chơi của lượt hiện tại trả lời ĐÚNG mới được mở khóa để bấm chọn ô đặt quân cờ',
      'Ai nối được đường thẳng liên tiếp trên bàn cờ 5×5 trước hoặc đạt điểm cao hơn sẽ chiến thắng!',
    ],
    featured: true,
    published: true,
    playCount: 980,
  },
  {
    id: 'g03',
    slug: 'memory-match-thong-thai',
    title: 'Memory Match Thông Thái',
    subtitle: 'Lật thẻ & nối cặp thần tốc: kết hợp Toán học, Từ vựng Tiếng Anh, Lịch sử Địa lí và Tin học',
    thumbnail: ASSETS.gameG03Memory,
    engine: 'memory',
    subjectId: 'english',
    subjectIds: ['english', 'math', 'history_geo', 'stem_it'],
    grades: [2, 3, 4],
    curriculum: ['Global Success', 'Kết nối tri thức'],
    difficulty: 'Dễ',
    questionDifficultyFilter: 'all',
    gameType: 'Tốc độ',
    durationMinutes: 5,
    questionCount: 5,
    learningObjectives: [
      'Rèn luyện trí nhớ và phản xạ qua các câu hỏi nối từ, tính toán & điền từ',
      'Liên kết trực quan giữa khái niệm bài học và ý nghĩa thực tế',
    ],
    rules: [
      'Chọn khối lớp (Lớp 2, 3, 4) và môn học bạn muốn thử sức',
      'Hoàn thành các thử thách ghép nối, sắp xếp và trắc nghiệm',
      'Xem bảng giải thích chi tiết sau khi hoàn thành bài làm',
    ],
    featured: false,
    isNew: true,
    published: true,
    playCount: 650,
  },
  {
    id: 'g04',
    slug: 'quiz-challenge-dau-truong',
    title: 'Quiz Challenge Đấu Trường',
    subtitle: 'Đố vui đa dạng 4 loại câu hỏi chuẩn kỳ thi với giải thích sư phạm chi tiết',
    thumbnail: ASSETS.gameG04Quiz,
    engine: 'quiz',
    subjectId: 'history_geo',
    subjectIds: ['history_geo', 'math', 'english', 'stem_it'],
    grades: [2, 3, 4],
    curriculum: ['Kết nối tri thức', 'Global Success'],
    difficulty: 'Trung bình',
    questionDifficultyFilter: 'all',
    gameType: 'Cá nhân',
    durationMinutes: 8,
    questionCount: 6,
    learningObjectives: [
      'Tổng hợp kiến thức chuẩn GDPT 2018 theo từng môn học và bài học',
      'Làm quen với cả 4 dạng bài: Trắc nghiệm, Điền từ, Nối câu, Sắp xếp thứ tự',
    ],
    rules: [
      'Lựa chọn Khối Lớp và Môn Học bạn muốn ôn luyện',
      'Có thể dùng bàn phím (phím 1–4, A–D, mũi tên) và nhấn Enter để chốt đáp án nhanh',
      'Cuối bài sẽ có bảng chấm điểm và giải thích cặn kẽ từng câu sai',
    ],
    featured: true,
    published: true,
    playCount: 2150,
  },
  {
    id: 'g05',
    slug: 'dap-chuot-tri-thuc',
    title: 'Đập Chuột Tri Thức',
    subtitle: 'Sân cỏ 6 hang chuột nhấp nhô: vung búa thần tốc đập trúng chú chuột mang đáp án đúng!',
    thumbnail: ASSETS.gameG05Mole,
    engine: 'whack_mole',
    subjectId: 'math',
    subjectIds: ['math', 'english', 'history_geo', 'stem_it'],
    grades: [2, 3, 4],
    curriculum: ['Kết nối tri thức', 'Global Success'],
    difficulty: 'Dễ',
    questionDifficultyFilter: 'all',
    gameType: 'Tốc độ',
    durationMinutes: 5,
    questionCount: 5,
    learningObjectives: [
      'Rèn phản xạ tính nhẩm và nhận diện kiến thức nhanh nhạy qua 6 hang chuột trên bãi cỏ',
      'Ôn tập chuẩn xác kiến thức Toán 2, Tin học 3, Tiếng Anh 4 và Lịch sử Địa lí 4',
    ],
    rules: [
      'Quan sát câu hỏi trên bảng gỗ và theo dõi các chú chuột mang bảng đáp án trắc nghiệm nhô lên từ 6 hang đất',
      'Bấm chuột (hoặc dùng phím số 1–4 / A–D + Enter) để vung búa đập trúng chú chuột giữ đáp án đúng và tích lũy chuỗi Combo!',
      'Chỉ sử dụng các câu hỏi trắc nghiệm để luôn hiển thị trọn vẹn bãi cỏ 6 hang đất và bảng câu hỏi bằng gỗ',
    ],
    featured: true,
    isNew: true,
    published: true,
    playCount: 1280,
  },
  {
    id: 'g06',
    slug: 'vong-quay-may-man',
    title: 'Vòng Quay May Mắn',
    subtitle: 'Quay vòng số phận: nhận điểm thưởng và thử thách câu hỏi đa môn học theo lớp',
    thumbnail: ASSETS.gameG06Wheel,
    engine: 'lucky_wheel',
    subjectId: 'history_geo',
    subjectIds: ['history_geo', 'math', 'english', 'stem_it'],
    grades: [2, 3, 4],
    curriculum: ['Kết nối tri thức', 'Global Success'],
    difficulty: 'Trung bình',
    questionDifficultyFilter: 'all',
    gameType: 'Cá nhân',
    durationMinutes: 6,
    questionCount: 5,
    learningObjectives: [
      'Khám phá kiến thức Toán học, Lịch sử Địa lí, Tiếng Anh và Tin học tiểu học',
      'Tạo hứng thú học tập qua cơ chế quay thưởng ngẫu nhiên',
    ],
    rules: [
      'Nhấn nút "Quay thưởng" và giải câu đố theo khối lớp đã chọn',
      'Cả câu hỏi và thứ tự đáp án đều được xáo trộn ngẫu nhiên mỗi lượt',
      'Hoàn thành đủ số câu để nhận Cúp Chiến Binh',
    ],
    featured: true,
    isNew: true,
    published: true,
    playCount: 1730,
  },
  {
    id: 'g07',
    slug: 'me-cung-tri-thuc',
    title: 'Mê Cung Tri Thức',
    subtitle: 'Dẫn lối hiệp sĩ nhỏ qua ngã rẽ câu đố tư duy để chạm tay vào rương vàng',
    thumbnail: ASSETS.gameG07Maze,
    engine: 'maze',
    subjectId: 'stem_it',
    subjectIds: ['stem_it', 'math', 'history_geo', 'english'],
    grades: [2, 3, 4],
    curriculum: ['Kết nối tri thức', 'Global Success'],
    difficulty: 'Thử thách',
    questionDifficultyFilter: 'all',
    gameType: 'Cá nhân',
    durationMinutes: 10,
    questionCount: 5,
    learningObjectives: [
      'Rèn luyện tư duy thuật toán, toán học và sắp xếp quy trình các bước hợp lý',
      'Làm quen với các khái niệm công nghệ, toán tư duy, lịch sử địa lí và ngôn ngữ',
    ],
    rules: [
      'Tại mỗi ngã rẽ của mê cung sẽ có một câu đố theo khối lớp bạn chọn',
      'Bao gồm cả câu hỏi sắp xếp thứ tự thuật toán và nối khái niệm',
      'Đến được đích để mở rương kho báu tri thức',
    ],
    featured: false,
    published: true,
    playCount: 540,
  },
  {
    id: 'g08',
    slug: 'ten-lua-kham-pha',
    title: 'Tên Lửa Khám Phá',
    subtitle: 'Nạp năng lượng câu hỏi đúng theo từng khối lớp để phóng tên lửa vào vũ trụ',
    thumbnail: ASSETS.gameG08Rocket,
    engine: 'rocket',
    subjectId: 'history_geo',
    subjectIds: ['history_geo', 'math', 'english', 'stem_it'],
    grades: [2, 3, 4],
    curriculum: ['Kết nối tri thức', 'Global Success'],
    difficulty: 'Dễ',
    questionDifficultyFilter: 'all',
    gameType: 'Tốc độ',
    durationMinutes: 5,
    questionCount: 5,
    learningObjectives: [
      'Ôn luyện Toán 2, Tin học 3, Lịch sử Địa lí 4 và Tiếng Anh 4 theo từng bài học',
      'Kích thích trí tò mò khoa học qua bộ câu hỏi phân cấp theo bài học',
    ],
    rules: [
      'Chọn Khối Lớp (Lớp 2, Lớp 3 hoặc Lớp 4) để nạp đúng bộ câu hỏi tương ứng',
      'Mỗi câu trả lời đúng sẽ nạp nhiên liệu đẩy tên lửa bay cao',
      'Phóng thành công khi bạn hoàn thành trọn vẹn bài thi',
    ],
    featured: true,
    published: true,
    playCount: 1890,
  },
];

export const INITIAL_QUESTIONS: Question[] = IMPORTED_QUESTIONS;

/**
 * Fisher-Yates array shuffling
 */
export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Shuffles ordering items so they are guaranteed not to be in the already-correct sequence
 */
function shuffleNotIdentical<T>(items: T[]): T[] {
  if (items.length <= 1) return [...items];
  let shuffled = shuffleArray(items);
  let attempts = 0;
  while (
    attempts < 5 &&
    shuffled.every((val, index) => val === items[index])
  ) {
    shuffled = shuffleArray(items);
    attempts++;
  }
  return shuffled;
}

/**
 * Shuffles BOTH the question list and the internal options/items of EACH question type
 * Supports filtering by Subject(s), Grade (1..5), and Difficulty
 */
export function prepareRandomGameQuiz(
  availableQuestions: Question[],
  options: {
    subjectIds?: SubjectId[];
    grade?: number | null;
    difficulty?: 'all' | 'easy' | 'medium' | 'hard';
    topic?: string;
    count?: number;
    requiredQuestionType?: QuestionType;
  }
): QuizAttemptQuestion[] {
  const { subjectIds, grade, difficulty = 'all', topic = 'all', count = 5, requiredQuestionType } = options;

  let pool = [...availableQuestions];

  // 0. Filter by required question type (e.g. only multiple_choice for Whack-a-Mole arena)
  if (requiredQuestionType) {
    const byType = pool.filter((q) => (q.questionType || 'multiple_choice') === requiredQuestionType);
    if (byType.length > 0) {
      pool = byType;
    }
  }

  // 1. Filter by allowed subjects
  if (subjectIds && subjectIds.length > 0) {
    const bySub = pool.filter((q) => subjectIds.includes(q.subjectId));
    if (bySub.length > 0) {
      pool = bySub;
    }
  }

  // 2. Filter by selected Grade (if student picked a grade, prioritize questions of that grade; if fewer than count, pad with nearest grades)
  if (grade !== undefined && grade !== null) {
    const exactGrade = pool.filter((q) => q.grade === grade);
    if (exactGrade.length >= count) {
      pool = exactGrade;
    } else if (exactGrade.length > 0) {
      const otherGrades = shuffleArray(pool.filter((q) => q.grade !== grade));
      pool = [...exactGrade, ...otherGrades];
    }
  }

  // 3. Filter by Bài học / Unit (topic) if specified
  if (topic && topic !== 'all') {
    const byTopic = pool.filter((q) => q.topic.toLowerCase() === topic.toLowerCase());
    if (byTopic.length > 0) {
      pool = byTopic;
    }
  }

  // 4. Filter by difficulty if configured or chosen
  if (difficulty && difficulty !== 'all') {
    const byDiff = pool.filter((q) => q.difficulty === difficulty);
    if (byDiff.length >= 2) {
      pool = byDiff;
    } else if (byDiff.length === 1) {
      pool = [...byDiff, ...pool.filter((q) => q.difficulty !== difficulty)];
    }
  }

  // If pool has fewer items than count when filters are strict, loop to ensure full game round
  if (pool.length < count && pool.length > 0) {
    const repeated: Question[] = [];
    while (repeated.length < count) {
      repeated.push(...shuffleArray(pool));
    }
    pool = repeated.slice(0, count);
  }

  // Shuffle questions
  const selectedQuestions = shuffleArray(pool).slice(0, count);

  // Transform & shuffle internal options/items per question type
  return selectedQuestions.map((q) => {
    const qType: QuestionType = q.questionType || 'multiple_choice';

    if (qType === 'fill_in_blank') {
      const blankAnswers =
        q.blankAnswers && q.blankAnswers.length > 0
          ? q.blankAnswers
          : [q.options[q.correctIndex] || ''];
      const rawBank =
        q.wordBank && q.wordBank.length > 0
          ? q.wordBank
          : q.options && q.options.length > 0
          ? q.options
          : blankAnswers;
      return {
        originalQuestionId: q.id,
        questionType: 'fill_in_blank',
        question: q.question,
        grade: q.grade,
        difficulty: q.difficulty,
        options: [],
        correctIndex: 0,
        blankAnswers,
        shuffledWordBank: shuffleArray(rawBank),
        originalCorrectText: blankAnswers[0],
        explanation: q.explanation,
        hint: q.hint,
        pronounceText: q.pronounceText,
        lang: q.lang || (q.subjectId === 'english' ? 'en-US' : 'vi-VN'),
        topic: q.topic,
        subjectId: q.subjectId,
      };
    }

    if (qType === 'matching' && q.matchingPairs && q.matchingPairs.length > 0) {
      const lefts = q.matchingPairs.map((p) => p.left);
      const rights = q.matchingPairs.map((p) => p.right);
      const correctSummary = q.matchingPairs.map((p) => `${p.left} → ${p.right}`).join(' | ');
      return {
        originalQuestionId: q.id,
        questionType: 'matching',
        question: q.question,
        grade: q.grade,
        difficulty: q.difficulty,
        options: [],
        correctIndex: 0,
        matchingPairs: q.matchingPairs,
        shuffledLeftItems: shuffleArray(lefts),
        shuffledRightItems: shuffleArray(rights),
        originalCorrectText: correctSummary,
        explanation: q.explanation,
        hint: q.hint,
        pronounceText: q.pronounceText,
        lang: q.lang || (q.subjectId === 'english' ? 'en-US' : 'vi-VN'),
        topic: q.topic,
        subjectId: q.subjectId,
      };
    }

    if (qType === 'ordering' && q.orderingItems && q.orderingItems.length > 0) {
      const correctSeq = [...q.orderingItems];
      const shuffledSeq = shuffleNotIdentical(correctSeq);
      const correctSummary = correctSeq.join(' → ');
      return {
        originalQuestionId: q.id,
        questionType: 'ordering',
        question: q.question,
        grade: q.grade,
        difficulty: q.difficulty,
        options: [],
        correctIndex: 0,
        correctOrderingItems: correctSeq,
        shuffledOrderingItems: shuffledSeq,
        originalCorrectText: correctSummary,
        explanation: q.explanation,
        hint: q.hint,
        pronounceText: q.pronounceText,
        lang: q.lang || (q.subjectId === 'english' ? 'en-US' : 'vi-VN'),
        topic: q.topic,
        subjectId: q.subjectId,
      };
    }

    // Default: multiple_choice
    const originalCorrectText = q.options[q.correctIndex] || q.options[0] || '';
    const shuffledOptions = shuffleArray(q.options);
    const newCorrectIndex = Math.max(0, shuffledOptions.indexOf(originalCorrectText));

    return {
      originalQuestionId: q.id,
      questionType: 'multiple_choice',
      question: q.question,
      grade: q.grade,
      difficulty: q.difficulty,
      options: shuffledOptions,
      correctIndex: newCorrectIndex,
      originalCorrectText,
      explanation: q.explanation,
      hint: q.hint,
      pronounceText: q.pronounceText,
      lang: q.lang || (q.subjectId === 'english' ? 'en-US' : 'vi-VN'),
      topic: q.topic,
      subjectId: q.subjectId,
    };
  });
}
