import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import { Question, QuestionType, SubjectId, MatchingPair } from '../types/game';

const VALID_SUBJECTS: SubjectId[] = ['english', 'math', 'science', 'vietnamese', 'history_geo', 'stem_it'];
const VALID_TYPES: QuestionType[] = ['multiple_choice', 'fill_in_blank', 'matching', 'ordering'];

function normalizeSubject(raw: string | undefined): SubjectId {
  if (!raw) return 'english';
  const v = raw.toLowerCase().trim();
  if (v === 'lich_su_dia_li' || v === 'history_geo') return 'history_geo';
  if (v === 'tin_hoc' || v === 'stem_it') return 'stem_it';
  if (VALID_SUBJECTS.includes(v as SubjectId)) return v as SubjectId;
  if (v.includes('anh') || v.includes('english')) return 'english';
  if (v.includes('toán') || v.includes('toan') || v.includes('math')) return 'math';
  if (v.includes('khoa') || v.includes('science')) return 'science';
  if (v.includes('việt') || v.includes('viet')) return 'vietnamese';
  if (v.includes('sử') || v.includes('địa') || v.includes('history')) return 'history_geo';
  if (v.includes('tin') || v.includes('stem') || v.includes('it')) return 'stem_it';
  return 'english';
}

function normalizeQuestionType(raw: string | undefined): QuestionType {
  if (!raw) return 'multiple_choice';
  const v = raw.toLowerCase().trim();
  if (VALID_TYPES.includes(v as QuestionType)) return v as QuestionType;
  if (v.includes('điền') || v.includes('dien') || v.includes('blank') || v.includes('fill')) return 'fill_in_blank';
  if (v.includes('nối') || v.includes('noi') || v.includes('match')) return 'matching';
  if (v.includes('sắp') || v.includes('sap') || v.includes('xếp') || v.includes('order')) return 'ordering';
  return 'multiple_choice';
}

function normalizeDifficulty(raw: string | undefined): 'easy' | 'medium' | 'hard' {
  if (!raw) return 'easy';
  const v = raw.toLowerCase().trim();
  if (v === 'hard' || v.includes('khó') || v.includes('kho') || v.includes('thử thách')) return 'hard';
  if (v === 'medium' || v.includes('trung') || v.includes('vừa')) return 'medium';
  return 'easy';
}

function parseMatchingPairsString(raw: string): MatchingPair[] {
  if (!raw) return [];
  // Format: "Red = Màu đỏ | Dog = Chú chó | Book = Quyển sách" or separated by ; or newline
  return raw
    .split(/[|\n;]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((pairStr) => {
      const [left, right] = pairStr.split(/\s*(?:=|->|→|:|-)\s*/);
      return {
        left: (left || '').trim(),
        right: (right || '').trim(),
      };
    })
    .filter((p) => p.left && p.right);
}

function parseListString(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[|;\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Parse JSON file content into Question[]
 */
export function parseJSONQuestions(jsonText: string): Question[] {
  const parsed = JSON.parse(jsonText);
  const arr = Array.isArray(parsed) ? parsed : parsed.questions || [];
  if (!Array.isArray(arr)) {
    throw new Error('File JSON phải chứa một mảng các câu hỏi.');
  }

  return arr.map((item: any, idx: number): Question => {
    const qType = normalizeQuestionType(item.questionType || item.type);
    const subjectId = normalizeSubject(item.subjectId || item.subject);
    const grade = Math.min(5, Math.max(1, Number(item.grade) || 3));
    const options: string[] = Array.isArray(item.options) ? item.options.map(String) : [];

    return {
      id: item.id || `q_import_json_${Date.now()}_${idx}`,
      questionType: qType,
      subjectId,
      grade,
      curriculum: item.curriculum || 'Global Success',
      topic: item.topic || 'Chủ đề mở rộng',
      difficulty: normalizeDifficulty(item.difficulty),
      question: String(item.question || '').trim(),
      options: options.length >= 2 ? options : ['A', 'B', 'C', 'D'],
      correctIndex: Number(item.correctIndex) || 0,
      blankAnswers: Array.isArray(item.blankAnswers)
        ? item.blankAnswers.map(String)
        : typeof item.blankAnswers === 'string'
        ? parseListString(item.blankAnswers)
        : undefined,
      wordBank: Array.isArray(item.wordBank)
        ? item.wordBank.map(String)
        : typeof item.wordBank === 'string'
        ? parseListString(item.wordBank)
        : undefined,
      matchingPairs: Array.isArray(item.matchingPairs)
        ? item.matchingPairs
        : typeof item.matchingPairs === 'string'
        ? parseMatchingPairsString(item.matchingPairs)
        : undefined,
      orderingItems: Array.isArray(item.orderingItems)
        ? item.orderingItems.map(String)
        : typeof item.orderingItems === 'string'
        ? parseListString(item.orderingItems)
        : undefined,
      explanation: String(item.explanation || 'Đáp án chuẩn theo chương trình học.').trim(),
      hint: item.hint ? String(item.hint).trim() : undefined,
      pronounceText: item.pronounceText ? String(item.pronounceText).trim() : undefined,
      lang: item.lang || (subjectId === 'english' ? 'en-US' : 'vi-VN'),
    };
  }).filter((q) => q.question.length > 0);
}

/**
 * Parse Excel (.xlsx, .xls, .csv) ArrayBuffer into Question[]
 */
export function parseExcelQuestions(buffer: ArrayBuffer): Question[] {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const rows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  const results: Question[] = [];

  rows.forEach((row, idx) => {
    const rawType = String(row['LoaiCauHoi'] || row['QuestionType'] || row['Loại câu hỏi'] || 'multiple_choice');
    const qType = normalizeQuestionType(rawType);
    const subjectId = normalizeSubject(String(row['MonHoc'] || row['Subject'] || row['Môn học'] || 'english'));
    const grade = Math.min(5, Math.max(1, Number(row['KhoiLop'] || row['Grade'] || row['Lớp'] || 3)));
    const curriculum = String(row['ChuongTrinh'] || row['Curriculum'] || 'Global Success').trim() || 'Global Success';
    const topic = String(row['ChuDe'] || row['Topic'] || row['Chủ đề'] || 'Kiến thức chung').trim();
    const difficulty = normalizeDifficulty(String(row['MucDo'] || row['Difficulty'] || 'easy'));
    const questionText = String(row['CauHoi'] || row['Question'] || row['Nội dung câu hỏi'] || '').trim();

    if (!questionText) return;

    const optA = String(row['DapAnA'] || row['OptionA'] || '').trim();
    const optB = String(row['DapAnB'] || row['OptionB'] || '').trim();
    const optC = String(row['DapAnC'] || row['OptionC'] || '').trim();
    const optD = String(row['DapAnD'] || row['OptionD'] || '').trim();
    const rawCorrect = String(row['DapAnDung'] || row['Correct'] || 'A').trim();

    let correctIndex = 0;
    if (rawCorrect.toUpperCase() === 'B' || rawCorrect === '1') correctIndex = 1;
    else if (rawCorrect.toUpperCase() === 'C' || rawCorrect === '2') correctIndex = 2;
    else if (rawCorrect.toUpperCase() === 'D' || rawCorrect === '3') correctIndex = 3;

    const rawDuLieuDacBiet = String(row['DuLieuMoRong'] || row['ExtraData'] || rawCorrect || '').trim();

    let blankAnswers: string[] | undefined;
    let wordBank: string[] | undefined;
    let matchingPairs: MatchingPair[] | undefined;
    let orderingItems: string[] | undefined;

    if (qType === 'fill_in_blank') {
      blankAnswers = parseListString(rawCorrect);
      const bankCandidates = [optA, optB, optC, optD].filter(Boolean);
      wordBank = bankCandidates.length > 0 ? bankCandidates : blankAnswers;
    } else if (qType === 'matching') {
      matchingPairs = parseMatchingPairsString(rawDuLieuDacBiet || optA);
    } else if (qType === 'ordering') {
      const fromCols = [optA, optB, optC, optD].filter(Boolean);
      orderingItems = fromCols.length >= 2 ? fromCols : parseListString(rawDuLieuDacBiet);
    }

    const explanation = String(row['GiaiThich'] || row['Explanation'] || 'Đáp án đúng theo bài học.').trim();
    const hint = String(row['GoiY'] || row['Hint'] || '').trim() || undefined;
    const pronounceText = String(row['PhatAm'] || row['Pronounce'] || '').trim() || undefined;

    results.push({
      id: `q_import_xlsx_${Date.now()}_${idx}`,
      questionType: qType,
      subjectId,
      grade,
      curriculum,
      topic,
      difficulty,
      question: questionText,
      options: [optA || 'Phương án A', optB || 'Phương án B', optC || 'Phương án C', optD || 'Phương án D'],
      correctIndex,
      blankAnswers,
      wordBank,
      matchingPairs,
      orderingItems,
      explanation,
      hint,
      pronounceText,
      lang: subjectId === 'english' ? 'en-US' : 'vi-VN',
    });
  });

  return results;
}

/**
 * Parse Word (.docx) or plain text (.txt) structured blocks into Question[]
 */
export async function parseWordOrTextQuestions(file: File): Promise<Question[]> {
  let rawText = '';
  if (file.name.toLowerCase().endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    rawText = result.value;
  } else {
    rawText = await file.text();
  }

  // Split by "---" or "CÂU HỎI" / "[QUESTION]" blocks
  const blocks = rawText
    .split(/(?:^|\n)\s*(?:---+|\={3,})\s*(?:\n|$)/)
    .map((b) => b.trim())
    .filter(Boolean);

  const questions: Question[] = [];

  blocks.forEach((block, idx) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const meta: Record<string, string> = {};
    lines.forEach((line) => {
      const match = line.match(/^([A-Za-zÀ-ỹ0-9_ ]+?)\s*:\s*(.+)$/);
      if (match) {
        const key = match[1].toLowerCase().trim();
        meta[key] = match[2].trim();
      }
    });

    const questionText =
      meta['câu hỏi'] || meta['cau hoi'] || meta['question'] || meta['nội dung'] || '';
    if (!questionText) return;

    const qType = normalizeQuestionType(meta['loại'] || meta['loai'] || meta['type']);
    const subjectId = normalizeSubject(meta['môn'] || meta['mon'] || meta['môn học'] || meta['subject']);
    const grade = Math.min(5, Math.max(1, Number(meta['lớp'] || meta['lop'] || meta['khối'] || meta['grade'] || 3)));
    const topic = meta['chủ đề'] || meta['chu de'] || meta['topic'] || 'Bài học mở rộng';
    const difficulty = normalizeDifficulty(meta['mức độ'] || meta['muc do'] || meta['difficulty']);
    const explanation = meta['giải thích'] || meta['giai thich'] || meta['explanation'] || 'Giải thích chi tiết theo SGK.';
    const hint = meta['gợi ý'] || meta['goi y'] || meta['hint'];
    const pronounceText = meta['phát âm'] || meta['phat am'] || meta['pronounce'];

    const optA = meta['a'] || meta['đáp án a'] || '';
    const optB = meta['b'] || meta['đáp án b'] || '';
    const optC = meta['c'] || meta['đáp án c'] || '';
    const optD = meta['d'] || meta['đáp án d'] || '';
    const rawAns = meta['đáp án'] || meta['dap an'] || meta['đáp án đúng'] || meta['answer'] || 'A';

    let correctIndex = 0;
    if (rawAns.toUpperCase() === 'B') correctIndex = 1;
    else if (rawAns.toUpperCase() === 'C') correctIndex = 2;
    else if (rawAns.toUpperCase() === 'D') correctIndex = 3;

    let blankAnswers: string[] | undefined;
    let wordBank: string[] | undefined;
    let matchingPairs: MatchingPair[] | undefined;
    let orderingItems: string[] | undefined;

    if (qType === 'fill_in_blank') {
      blankAnswers = parseListString(rawAns);
      wordBank = parseListString(meta['từ gợi ý'] || meta['wordbank'] || '') || [optA, optB, optC, optD].filter(Boolean);
    } else if (qType === 'matching') {
      matchingPairs = parseMatchingPairsString(meta['cặp nối'] || meta['pairs'] || rawAns);
    } else if (qType === 'ordering') {
      orderingItems = parseListString(meta['thứ tự'] || meta['order'] || rawAns);
    }

    questions.push({
      id: `q_import_doc_${Date.now()}_${idx}`,
      questionType: qType,
      subjectId,
      grade,
      curriculum: meta['chương trình'] || 'Global Success',
      topic,
      difficulty,
      question: questionText,
      options: [optA || 'A', optB || 'B', optC || 'C', optD || 'D'],
      correctIndex,
      blankAnswers,
      wordBank: wordBank && wordBank.length > 0 ? wordBank : undefined,
      matchingPairs,
      orderingItems,
      explanation,
      hint,
      pronounceText,
      lang: subjectId === 'english' ? 'en-US' : 'vi-VN',
    });
  });

  return questions;
}

/**
 * Generate & Download Sample Excel (.xlsx) Template for Teachers
 */
export function downloadSampleExcelTemplate() {
  const sampleRows = [
    {
      LoaiCauHoi: 'multiple_choice',
      MonHoc: 'english',
      KhoiLop: 3,
      ChuongTrinh: 'Global Success',
      ChuDe: 'Animals & Pets',
      MucDo: 'easy',
      CauHoi: 'Which animal has a long trunk and big ears?',
      DapAnA: 'An elephant',
      DapAnB: 'A monkey',
      DapAnC: 'A tiger',
      DapAnD: 'A rabbit',
      DapAnDung: 'A',
      DuLieuMoRong: '',
      GiaiThich: '**An elephant (Con voi)** có chiếc vòi dài (long trunk) và đôi tai to (big ears).',
      GoiY: 'Loài động vật to lớn sống trong rừng hoặc sở thú.',
      PhatAm: 'An elephant has a long trunk and big ears.',
    },
    {
      LoaiCauHoi: 'fill_in_blank',
      MonHoc: 'math',
      KhoiLop: 2,
      ChuongTrinh: 'Kết nối tri thức',
      ChuDe: 'Phép nhân cơ bản',
      MucDo: 'easy',
      CauHoi: 'Điền số thích hợp vào chỗ trống: 5 × ___ = 35',
      DapAnA: '6',
      DapAnB: '7',
      DapAnC: '8',
      DapAnD: '9',
      DapAnDung: '7',
      DuLieuMoRong: '',
      GiaiThich: 'Theo bảng nhân 5, ta có **5 × 7 = 35**.',
      GoiY: 'Lấy 35 chia cho 5.',
      PhatAm: '',
    },
    {
      LoaiCauHoi: 'matching',
      MonHoc: 'english',
      KhoiLop: 4,
      ChuongTrinh: 'Cambridge',
      ChuDe: 'Jobs & Workplaces',
      MucDo: 'medium',
      CauHoi: 'Nối nghề nghiệp bằng tiếng Anh với nơi làm việc tương ứng:',
      DapAnA: '',
      DapAnB: '',
      DapAnC: '',
      DapAnD: '',
      DapAnDung: '',
      DuLieuMoRong: 'Doctor = Hospital | Teacher = School | Chef = Restaurant',
      GiaiThich: '**Doctor** làm việc ở **Hospital**, **Teacher** ở **School**, **Chef** ở **Restaurant**.',
      GoiY: 'Bác sĩ ở bệnh viện, giáo viên ở trường học.',
      PhatAm: 'Doctor works at a hospital. Teacher works at a school.',
    },
    {
      LoaiCauHoi: 'ordering',
      MonHoc: 'vietnamese',
      KhoiLop: 3,
      ChuongTrinh: 'Kết nối tri thức',
      ChuDe: 'Sắp xếp câu hoàn chỉnh',
      MucDo: 'medium',
      CauHoi: 'Sắp xếp các cụm từ sau để tạo thành câu tục ngữ đúng:',
      DapAnA: 'Công cha',
      DapAnB: 'như núi Thái Sơn,',
      DapAnC: 'nghĩa mẹ như nước',
      DapAnD: 'trong nguồn chảy ra.',
      DapAnDung: '',
      DuLieuMoRong: 'Công cha | như núi Thái Sơn, | nghĩa mẹ như nước | trong nguồn chảy ra.',
      GiaiThich: 'Câu ca dao hoàn chỉnh: **Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.**',
      GoiY: 'Bắt đầu bằng chữ "Công cha".',
      PhatAm: 'Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'NganHangCauHoi_Mau');
  XLSX.writeFile(workbook, 'Mau_Ngan_Hang_Cau_Hoi_GameHub.xlsx');
}

/**
 * Generate & Download Sample Word / Text (.txt) Template for Teachers
 */
export function downloadSampleWordTemplate() {
  const content = `HƯỚNG DẪN ĐỊNH DẠNG FILE WORD (.DOCX) / TEXT (.TXT) NGÂN HÀNG CÂU HỎI GAMEHUB CHIẾN BINH
(Thầy cô có thể soạn trong Microsoft Word và lưu dưới dạng .docx hoặc .txt, mỗi câu hỏi ngăn cách bởi dấu ---)
===================================================================

Loại: multiple_choice
Môn: english
Lớp: 3
Chủ đề: School Things
Mức độ: easy
Câu hỏi: What do you use to erase pencil marks?
A: A rubber (eraser)
B: A ruler
C: A pen
D: A book
Đáp án: A
Giải thích: **A rubber / eraser (cục tẩy)** dùng để xóa vết bút chì.
Gợi ý: Đồ dùng học tập nhỏ dùng để tẩy xóa.
Phát âm: What do you use to erase pencil marks? A rubber.

---

Loại: fill_in_blank
Môn: vietnamese
Lớp: 2
Chủ đề: Chính tả s/x
Mức độ: easy
Câu hỏi: Điền chữ cái "s" hoặc "x" vào chỗ trống: "Chim ___ẻ ríu rít trên cành"
Từ gợi ý: s | x | ch | tr
Đáp án: s
Giải thích: Từ đúng chính tả là **chim sẻ** (viết bằng âm đầu **s**).
Gợi ý: Tên loài chim nhỏ quen thuộc.
Phát âm: Chim sẻ ríu rít trên cành.

---

Loại: matching
Môn: science
Lớp: 4
Chủ đề: Thực vật quang hợp
Mức độ: medium
Câu hỏi: Nối các bộ phận của cây với chức năng tương ứng:
Cặp nối: Rễ cây = Hút nước và muối khoáng | Lá cây = Quang hợp tạo chất dinh dưỡng | Thân cây = Vận chuyển nước lên lá
Giải thích: **Rễ cây** hút nước, **Thân cây** vận chuyển và **Lá cây** quang hợp dưới ánh nắng.
Gợi ý: Lá cây có chất diệp lục giúp quang hợp.

---

Loại: ordering
Môn: english
Lớp: 4
Chủ đề: Daily Routines
Mức độ: medium
Câu hỏi: Sắp xếp các từ sau thành câu tiếng Anh đúng ngữ pháp:
Thứ tự: She | goes | to school | at 7 o'clock.
Giải thích: Câu đúng là: **She goes to school at 7 o'clock.**
Gợi ý: Chủ ngữ "She" đứng đầu câu.
Phát âm: She goes to school at 7 o'clock.
`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Mau_Soan_Cau_Hoi_Word_GameHub.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Generate & Download Sample JSON Template for Teachers
 */
export function downloadSampleJSONTemplate() {
  const sampleJSON: Question[] = [
    {
      id: 'sample_mc_1',
      questionType: 'multiple_choice',
      subjectId: 'english',
      grade: 3,
      curriculum: 'Global Success',
      topic: 'Family Members',
      difficulty: 'easy',
      question: 'My mother’s husband is my _______.',
      options: ['father', 'brother', 'uncle', 'grandfather'],
      correctIndex: 0,
      explanation: 'Chồng của mẹ chính là bố (**father**).',
      hint: 'Người sinh thành và nuôi dưỡng chúng ta cùng với mẹ.',
      pronounceText: 'My mother’s husband is my father.',
      lang: 'en-US',
    },
    {
      id: 'sample_fill_1',
      questionType: 'fill_in_blank',
      subjectId: 'math',
      grade: 3,
      curriculum: 'Kết nối tri thức',
      topic: 'Chu vi hình chữ nhật',
      difficulty: 'medium',
      question: 'Hình chữ nhật có chiều dài 10 cm, chiều rộng 5 cm. Chu vi hình chữ nhật đó là ___ cm.',
      options: ['30', '15', '50', '25'],
      correctIndex: 0,
      blankAnswers: ['30'],
      wordBank: ['15', '25', '30', '50'],
      explanation: 'Chu vi hình chữ nhật = (Dài + Rộng) × 2 = **(10 + 5) × 2 = 30 cm**.',
      hint: 'Lấy chiều dài cộng chiều rộng rồi nhân với 2.',
    },
    {
      id: 'sample_match_1',
      questionType: 'matching',
      subjectId: 'english',
      grade: 2,
      curriculum: 'Cambridge',
      topic: 'Opposites (Từ trái nghĩa)',
      difficulty: 'easy',
      question: 'Nối các cặp tính từ trái nghĩa trong tiếng Anh:',
      options: [],
      correctIndex: 0,
      matchingPairs: [
        { left: 'Big (To lớn)', right: 'Small (Nhỏ bé)' },
        { left: 'Hot (Nóng)', right: 'Cold (Lạnh)' },
        { left: 'Happy (Vui vẻ)', right: 'Sad (Buồn)' },
      ],
      explanation: 'Các cặp từ trái nghĩa: **Big ↔ Small**, **Hot ↔ Cold**, **Happy ↔ Sad**.',
      pronounceText: 'Big and Small. Hot and Cold. Happy and Sad.',
      lang: 'en-US',
    },
    {
      id: 'sample_order_1',
      questionType: 'ordering',
      subjectId: 'science',
      grade: 4,
      curriculum: 'Kết nối tri thức',
      topic: 'Chuỗi thức ăn trong tự nhiên',
      difficulty: 'medium',
      question: 'Sắp xếp các mắt xích sau theo đúng thứ tự chuỗi thức ăn trên đồng cỏ:',
      options: [],
      correctIndex: 0,
      orderingItems: ['Cỏ xanh', 'Châu chấu', 'Ếch đồng', 'Rắn'],
      explanation: 'Chuỗi thức ăn tự nhiên: **Cỏ xanh → Châu chấu ăn cỏ → Ếch ăn châu chấu → Rắn ăn ếch**.',
      hint: 'Thực vật (Cỏ xanh) đứng đầu chuỗi thức ăn.',
    },
  ];

  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sampleJSON, null, 2));
  const a = document.createElement('a');
  a.setAttribute('href', dataStr);
  a.setAttribute('download', 'Mau_Ngan_Hang_Cau_Hoi_GameHub.json');
  document.body.appendChild(a);
  a.click();
  a.remove();
}
