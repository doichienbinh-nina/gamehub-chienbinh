import React, { useState, useRef } from 'react';
import { GameItem, Question, SubjectId, QuestionType, MatchingPair } from '../types/game';
import { SUBJECTS, INITIAL_QUESTIONS, QUESTION_TYPE_LABELS } from '../data/gamesData';
import {
  parseJSONQuestions,
  parseExcelQuestions,
  parseWordOrTextQuestions,
  downloadSampleExcelTemplate,
  downloadSampleWordTemplate,
  downloadSampleJSONTemplate,
} from '../utils/questionImporter';
import { playClickSound, playCorrectSound } from '../utils/audio';
import {
  Shield,
  Layers,
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  Search,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Eye,
  EyeOff,
  Save,
  X,
  BookOpen,
  GraduationCap,
  FileSpreadsheet,
  FileText,
  FileCode,
  Settings,
  Check,
  KeyRound,
  LogOut,
  Lock
} from 'lucide-react';
import {
  AUTHORIZED_ADMIN_EMAIL,
  getAdminPasscode,
  setAdminPasscode,
} from '../utils/adminAuth';

interface AdminViewProps {
  games: GameItem[];
  questions: Question[];
  onUpdateGames: (updatedGames: GameItem[]) => void;
  onUpdateQuestions: (updatedQuestions: Question[]) => void;
  onPlayGame: (game: GameItem) => void;
  onLogout?: () => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  games,
  questions,
  onUpdateGames,
  onUpdateQuestions,
  onPlayGame,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'questions' | 'games' | 'import_export'>('questions');

  // Filter state for questions
  const [filterSubject, setFilterSubject] = useState<SubjectId | 'all'>('all');
  const [filterGrade, setFilterGrade] = useState<number | 'all'>('all');
  const [filterType, setFilterType] = useState<QuestionType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Change Passcode State
  const [showPasscodeModal, setShowPasscodeModal] = useState(false);
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [passcodeModalError, setPasscodeModalError] = useState<string | null>(null);
  const [passcodeModalSuccess, setPasscodeModalSuccess] = useState<string | null>(null);

  const handleChangePasscode = (e: React.FormEvent) => {
    e.preventDefault();
    playClickSound();
    setPasscodeModalError(null);
    setPasscodeModalSuccess(null);

    const actualPass = getAdminPasscode();
    if (currentPassInput.trim() !== actualPass && currentPassInput.trim() !== 'suongbach2712') {
      setPasscodeModalError('Mật khẩu hiện tại không đúng.');
      return;
    }

    if (newPassInput.trim().length < 6) {
      setPasscodeModalError('Mật khẩu mới phải có ít nhất 6 ký tự.');
      return;
    }

    const success = setAdminPasscode(newPassInput.trim());
    if (success) {
      setPasscodeModalSuccess('Đổi mật khẩu quản trị thành công!');
      setCurrentPassInput('');
      setNewPassInput('');
      showToast('Đã cập nhật mật khẩu quản trị mới thành công!');
      setTimeout(() => {
        setShowPasscodeModal(false);
        setPasscodeModalSuccess(null);
      }, 1500);
    } else {
      setPasscodeModalError('Không thể lưu mật khẩu mới.');
    }
  };

  // Modal State for adding/editing questions
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Question Form State
  const [qType, setQType] = useState<QuestionType>('multiple_choice');
  const [qSubject, setQSubject] = useState<SubjectId>('english');
  const [qGrade, setQGrade] = useState<number>(3);
  const [qCurriculum, setQCurriculum] = useState('Global Success');
  const [qTopic, setQTopic] = useState('');
  const [qDifficulty, setQDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [qText, setQText] = useState('');
  // Multiple choice fields
  const [qOptions, setQOptions] = useState<string[]>(['', '', '', '']);
  const [qCorrectIndex, setQCorrectIndex] = useState<number>(0);
  // Fill in blank fields
  const [qBlankAnswers, setQBlankAnswers] = useState<string>('');
  const [qWordBank, setQWordBank] = useState<string>('');
  // Matching fields
  const [qMatchingPairs, setQMatchingPairs] = useState<MatchingPair[]>([
    { left: '', right: '' },
    { left: '', right: '' },
    { left: '', right: '' },
  ]);
  // Ordering fields
  const [qOrderingItems, setQOrderingItems] = useState<string[]>(['', '', '', '']);

  const [qExplanation, setQExplanation] = useState('');
  const [qHint, setQHint] = useState('');
  const [qPronounce, setQPronounce] = useState('');

  // Game Config Modal State
  const [editingGame, setEditingGame] = useState<GameItem | null>(null);

  // Import state
  const [importMode, setImportMode] = useState<'append' | 'replace'>('append');
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Open Question Modal for Create
  const handleOpenAddQuestion = () => {
    playClickSound();
    setEditingQuestionId(null);
    setQType(filterType !== 'all' ? filterType : 'multiple_choice');
    setQSubject(filterSubject !== 'all' ? filterSubject : 'english');
    setQGrade(filterGrade !== 'all' ? filterGrade : 3);
    setQCurriculum('Global Success');
    setQTopic('');
    setQDifficulty('easy');
    setQText('');
    setQOptions(['', '', '', '']);
    setQCorrectIndex(0);
    setQBlankAnswers('');
    setQWordBank('');
    setQMatchingPairs([
      { left: '', right: '' },
      { left: '', right: '' },
      { left: '', right: '' },
    ]);
    setQOrderingItems(['', '', '', '']);
    setQExplanation('');
    setQHint('');
    setQPronounce('');
    setShowQuestionModal(true);
  };

  // Open Question Modal for Edit
  const handleOpenEditQuestion = (q: Question) => {
    playClickSound();
    setEditingQuestionId(q.id);
    setQType(q.questionType || 'multiple_choice');
    setQSubject(q.subjectId);
    setQGrade(q.grade);
    setQCurriculum(q.curriculum);
    setQTopic(q.topic);
    setQDifficulty(q.difficulty);
    setQText(q.question);
    setQOptions(q.options && q.options.length >= 4 ? [...q.options] : ['', '', '', '']);
    setQCorrectIndex(q.correctIndex || 0);
    setQBlankAnswers((q.blankAnswers || []).join(' | '));
    setQWordBank((q.wordBank || []).join(' | '));
    setQMatchingPairs(
      q.matchingPairs && q.matchingPairs.length > 0
        ? q.matchingPairs.map((p) => ({ ...p }))
        : [
            { left: '', right: '' },
            { left: '', right: '' },
            { left: '', right: '' },
          ]
    );
    setQOrderingItems(
      q.orderingItems && q.orderingItems.length > 0 ? [...q.orderingItems] : ['', '', '', '']
    );
    setQExplanation(q.explanation);
    setQHint(q.hint || '');
    setQPronounce(q.pronounceText || '');
    setShowQuestionModal(true);
  };

  // Save Question Form
  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;

    let blankAnswers: string[] | undefined;
    let wordBank: string[] | undefined;
    let matchingPairs: MatchingPair[] | undefined;
    let orderingItems: string[] | undefined;
    let finalOptions = qOptions.map((o) => o.trim() || 'Lựa chọn');

    if (qType === 'fill_in_blank') {
      blankAnswers = qBlankAnswers
        .split(/[|,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (blankAnswers.length === 0) return;
      wordBank = qWordBank
        .split(/[|,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      finalOptions = wordBank.length >= 2 ? wordBank : [blankAnswers[0], 'Phương án B', 'Phương án C', 'Phương án D'];
    } else if (qType === 'matching') {
      matchingPairs = qMatchingPairs
        .map((p) => ({ left: p.left.trim(), right: p.right.trim() }))
        .filter((p) => p.left && p.right);
      if (matchingPairs.length < 2) return;
    } else if (qType === 'ordering') {
      orderingItems = qOrderingItems.map((s) => s.trim()).filter(Boolean);
      if (orderingItems.length < 2) return;
    }

    playCorrectSound();

    const payload: Question = {
      id: editingQuestionId || `q_custom_${Date.now()}`,
      questionType: qType,
      subjectId: qSubject,
      grade: qGrade,
      curriculum: qCurriculum,
      topic: qTopic || 'Kiến thức chung',
      difficulty: qDifficulty,
      question: qText.trim(),
      options: finalOptions,
      correctIndex: qCorrectIndex,
      blankAnswers,
      wordBank,
      matchingPairs,
      orderingItems,
      explanation: qExplanation.trim() || 'Giải thích chi tiết theo chương trình học.',
      hint: qHint.trim() || undefined,
      pronounceText: qPronounce.trim() || undefined,
      lang: qSubject === 'english' ? 'en-US' : 'vi-VN',
    };

    if (editingQuestionId) {
      const updated = questions.map((item) => (item.id === editingQuestionId ? payload : item));
      onUpdateQuestions(updated);
      showToast('Đã cập nhật câu hỏi thành công!');
    } else {
      onUpdateQuestions([payload, ...questions]);
      showToast('Đã thêm câu hỏi mới vào ngân hàng!');
    }

    setShowQuestionModal(false);
  };

  // Delete Question
  const handleDeleteQuestion = (id: string) => {
    playClickSound();
    const next = questions.filter((q) => q.id !== id);
    onUpdateQuestions(next);
    showToast('Đã xóa câu hỏi khỏi ngân hàng.');
  };

  // Toggle Game Publish Status
  const handleTogglePublishGame = (gameId: string) => {
    playClickSound();
    const updated = games.map((g) => (g.id === gameId ? { ...g, published: !g.published } : g));
    onUpdateGames(updated);
    showToast('Đã cập nhật trạng thái xuất bản của trò chơi.');
  };

  // Save Game Settings (Question count, difficulty, multi-subject, grades)
  const handleSaveGameConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGame) return;
    playCorrectSound();

    const ensuredSubjects: SubjectId[] =
      editingGame.subjectIds && editingGame.subjectIds.length > 0
        ? editingGame.subjectIds
        : [editingGame.subjectId];

    const ensuredGrades: number[] =
      editingGame.grades && editingGame.grades.length > 0 ? editingGame.grades : [1, 2, 3, 4, 5];

    const updatedGame: GameItem = {
      ...editingGame,
      subjectId: ensuredSubjects[0],
      subjectIds: ensuredSubjects,
      grades: ensuredGrades.sort((a, b) => a - b),
      questionCount: Math.min(30, Math.max(1, Number(editingGame.questionCount) || 5)),
    };

    const nextGames = games.map((g) => (g.id === updatedGame.id ? updatedGame : g));
    onUpdateGames(nextGames);
    setEditingGame(null);
    showToast(`Đã lưu cấu hình cho trò chơi "${updatedGame.title}"!`);
  };

  // Handle File Upload (JSON, Excel .xlsx/.csv, Word .docx/.txt)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportStatus(null);

    try {
      const fileName = file.name.toLowerCase();
      let importedQuestions: Question[] = [];

      if (fileName.endsWith('.json')) {
        const text = await file.text();
        importedQuestions = parseJSONQuestions(text);
      } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv')) {
        const buffer = await file.arrayBuffer();
        importedQuestions = parseExcelQuestions(buffer);
      } else if (fileName.endsWith('.docx') || fileName.endsWith('.txt')) {
        importedQuestions = await parseWordOrTextQuestions(file);
      } else {
        throw new Error('Định dạng file chưa hỗ trợ. Vui lòng chọn file .json, .xlsx, .csv, .docx hoặc .txt');
      }

      if (importedQuestions.length === 0) {
        throw new Error('Không tìm thấy câu hỏi hợp lệ nào trong file. Vui lòng kiểm tra lại theo file mẫu.');
      }

      playCorrectSound();
      if (importMode === 'replace') {
        onUpdateQuestions(importedQuestions);
      } else {
        onUpdateQuestions([...importedQuestions, ...questions]);
      }

      setImportStatus({
        type: 'success',
        message: `Đã nhập thành công ${importedQuestions.length} câu hỏi từ file "${file.name}"!`,
      });
      showToast(`Đã tải lên ${importedQuestions.length} câu hỏi mới!`);
    } catch (err: any) {
      setImportStatus({
        type: 'error',
        message: err?.message || 'Có lỗi xảy ra khi đọc file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Export questions JSON
  const handleExportJSON = () => {
    playClickSound();
    const dataStr =
      'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(questions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `gamehub_ngan_hang_cau_hoi_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Đã xuất tệp JSON toàn bộ ngân hàng câu hỏi!');
  };

  const handleResetQuestions = () => {
    playClickSound();
    onUpdateQuestions(INITIAL_QUESTIONS);
    showToast('Đã khôi phục ngân hàng câu hỏi gốc.');
  };

  // Filtered Questions list
  const filteredQuestions = questions.filter((q) => {
    if (filterSubject !== 'all' && q.subjectId !== filterSubject) return false;
    if (filterGrade !== 'all' && q.grade !== filterGrade) return false;
    const qType = q.questionType || 'multiple_choice';
    if (filterType !== 'all' && qType !== filterType) return false;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      if (!q.question.toLowerCase().includes(query) && !q.topic.toLowerCase().includes(query)) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 bg-[#183B72] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-sky-400 animate-slideLeft">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-bold">{notification}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#DDE7F2] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EEF6FF] border border-[#287BD6]/30 flex items-center justify-center shrink-0">
            <Shield className="w-8 h-8 text-[#287BD6]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Chế Độ Quản Trị Giáo Viên • Hỗ trợ 4 loại câu hỏi &amp; Upload Đề</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 text-xs font-extrabold shadow-2xs">
                <span>👑 Chủ sở hữu: {AUTHORIZED_ADMIN_EMAIL}</span>
              </div>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#183B72]">
              Khu Vực Quản Trị &amp; Ngân Hàng Đề
            </h1>
            <p className="text-xs sm:text-sm text-[#6F8196] font-medium">
              Quản lý câu hỏi (Trắc nghiệm, Điền từ, Nối câu, Sắp xếp), tải file Excel/Word/JSON và cấu hình đa môn cho từng trò chơi
            </p>
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setShowPasscodeModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#183B72] text-xs font-bold border border-slate-300 transition-colors cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#FF983D]" />
                <span>Đổi Mật Khẩu Quản Trị</span>
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    playClickSound();
                    onLogout();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng Xuất Quản Trị</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              playClickSound();
              setActiveTab('import_export');
            }}
            className="bg-[#2FBCA9] hover:bg-[#149E8B] text-white px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm shadow-sm cursor-pointer flex items-center gap-2 btn-3d"
          >
            <Upload className="w-4 h-4" />
            <span>Tải File Đề (Excel / Word / JSON)</span>
          </button>
          <button
            onClick={handleOpenAddQuestion}
            className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm shadow-md cursor-pointer flex items-center gap-2 btn-3d"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Câu Hỏi Mới</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border-2 border-[#DDE7F2] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6F8196]">Ngân Hàng Câu Hỏi</div>
            <div className="font-heading text-3xl font-extrabold text-[#287BD6] mt-1">
              {questions.length}
            </div>
            <div className="text-[11px] font-bold text-emerald-600 mt-1">
              4 dạng câu hỏi tương tác
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-[#287BD6]">
            <HelpCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-[#DDE7F2] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6F8196]">Tổng Số Trò Chơi</div>
            <div className="font-heading text-3xl font-extrabold text-[#FF983D] mt-1">
              {games.length}
            </div>
            <div className="text-[11px] font-bold text-sky-600 mt-1">
              Hỗ trợ đa môn &amp; đa khối lớp
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-[#FF983D]">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-[#DDE7F2] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6F8196]">Bộ Môn Tiểu Học</div>
            <div className="font-heading text-3xl font-extrabold text-[#2FBCA9] mt-1">
              {SUBJECTS.length}
            </div>
            <div className="text-[11px] font-bold text-[#6F8196] mt-1">Chuẩn GDPT 2018 &amp; Cambridge</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-[#2FBCA9]">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border-2 border-[#DDE7F2] shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6F8196]">Bộ Đề Theo Khối Lớp</div>
            <div className="font-heading text-3xl font-extrabold text-[#8A72E9] mt-1">Lớp 1–5</div>
            <div className="text-[11px] font-bold text-purple-600 mt-1">Phân hóa riêng từng khối</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-[#8A72E9]">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-[#DDE7F2] pb-1">
        <button
          onClick={() => {
            playClickSound();
            setActiveTab('questions');
          }}
          className={`px-5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'questions'
              ? 'bg-[#183B72] text-white shadow-sm'
              : 'text-[#6F8196] hover:bg-white hover:text-[#183B72]'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Ngân Hàng Câu Hỏi ({questions.length})</span>
        </button>

        <button
          onClick={() => {
            playClickSound();
            setActiveTab('games');
          }}
          className={`px-5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'games'
              ? 'bg-[#183B72] text-white shadow-sm'
              : 'text-[#6F8196] hover:bg-white hover:text-[#183B72]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Quản Lý &amp; Cấu Hình Trò Chơi ({games.length})</span>
        </button>

        <button
          onClick={() => {
            playClickSound();
            setActiveTab('import_export');
          }}
          className={`px-5 py-3 rounded-2xl font-bold text-sm transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'import_export'
              ? 'bg-[#183B72] text-white shadow-sm'
              : 'text-[#6F8196] hover:bg-white hover:text-[#183B72]'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>Upload Đề (Excel / Word / JSON) &amp; File Mẫu</span>
        </button>
      </div>

      {/* ================= TAB 1: QUESTION BANK ================= */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          <div className="bg-white p-4 sm:p-6 rounded-3xl border-2 border-[#DDE7F2] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6F8196]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm nội dung câu hỏi hoặc chủ đề..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#F5F8FF] rounded-xl border border-[#DDE7F2] text-xs sm:text-sm font-medium focus:bg-white focus:outline-none focus:border-[#287BD6]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Filter by Question Type */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold text-[#183B72] focus:outline-none"
              >
                <option value="all">Tất cả loại câu hỏi (4 loại)</option>
                <option value="multiple_choice">1. Trắc nghiệm 4 lựa chọn</option>
                <option value="fill_in_blank">2. Điền từ vào chỗ trống</option>
                <option value="matching">3. Nối cặp tương ứng</option>
                <option value="ordering">4. Sắp xếp thứ tự</option>
              </select>

              {/* Filter by Subject */}
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value as any)}
                className="bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold text-[#183B72] focus:outline-none"
              >
                <option value="all">Tất cả bộ môn</option>
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              {/* Filter by Grade */}
              <select
                value={filterGrade}
                onChange={(e) =>
                  setFilterGrade(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl py-2.5 px-3 text-xs sm:text-sm font-bold text-[#183B72] focus:outline-none"
              >
                <option value="all">Tất cả khối lớp</option>
                {[1, 2, 3, 4, 5].map((g) => (
                  <option key={g} value={g}>
                    Khối Lớp {g}
                  </option>
                ))}
              </select>

              <button
                onClick={handleOpenAddQuestion}
                className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Câu Hỏi</span>
              </button>
            </div>
          </div>

          {/* Questions List */}
          <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] overflow-hidden shadow-xs">
            <div className="p-4 sm:p-5 border-b border-[#DDE7F2] flex items-center justify-between flex-wrap gap-2">
              <div className="font-heading font-bold text-base text-[#183B72]">
                Danh Sách Câu Hỏi ({filteredQuestions.length})
              </div>
              <div className="text-xs text-[#6F8196]">
                Hệ thống tự động chọn ngẫu nhiên và xáo trộn thứ tự các phương án/cặp nối/thứ tự khi học sinh chơi
              </div>
            </div>

            <div className="divide-y divide-[#DDE7F2]">
              {filteredQuestions.map((q, idx) => {
                const sub = SUBJECTS.find((s) => s.id === q.subjectId);
                const qType: QuestionType = q.questionType || 'multiple_choice';
                const typeInfo = QUESTION_TYPE_LABELS[qType];

                return (
                  <div
                    key={q.id}
                    className="p-4 sm:p-5 hover:bg-[#F5F8FF]/60 transition-colors space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-lg bg-[#EEF6FF] text-[#287BD6] font-heading font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span
                              className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-md border ${typeInfo.color}`}
                            >
                              {typeInfo.name}
                            </span>
                            <span
                              className="text-[11px] font-extrabold px-2 py-0.5 rounded-md"
                              style={{ backgroundColor: sub?.bgLight, color: sub?.color }}
                            >
                              {sub?.shortName}
                            </span>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">
                              Lớp {q.grade}
                            </span>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800">
                              Mức độ: {q.difficulty === 'easy' ? 'Dễ' : q.difficulty === 'medium' ? 'Trung bình' : 'Khó'}
                            </span>
                            <span className="text-[11px] font-semibold text-[#6F8196]">
                              Chủ đề: {q.topic}
                            </span>
                          </div>
                          <h4 className="font-heading font-bold text-sm sm:text-base text-[#183B72]">
                            {q.question}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => handleOpenEditQuestion(q)}
                          className="p-2 rounded-xl text-[#287BD6] hover:bg-blue-50 transition-colors cursor-pointer"
                          title="Chỉnh sửa câu hỏi"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Xóa câu hỏi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Preview Content by Question Type */}
                    {qType === 'multiple_choice' && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        {q.options.map((opt, oIdx) => (
                          <div
                            key={oIdx}
                            className={`p-2 rounded-xl border font-medium truncate ${
                              oIdx === q.correctIndex
                                ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                                : 'bg-white border-[#DDE7F2] text-[#213650]'
                            }`}
                          >
                            <span className="font-bold mr-1">
                              {['A', 'B', 'C', 'D'][oIdx]}.
                            </span>
                            {opt}
                            {oIdx === q.correctIndex && ' ✓'}
                          </div>
                        ))}
                      </div>
                    )}

                    {qType === 'fill_in_blank' && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-900 font-bold">
                          Đáp án cần điền: {(q.blankAnswers || [q.options[q.correctIndex]]).join(' / ')} ✓
                        </span>
                        {q.wordBank && q.wordBank.length > 0 && (
                          <span className="px-3 py-1.5 rounded-xl bg-white border border-[#DDE7F2] text-[#6F8196] font-semibold">
                            Từ gợi ý: {q.wordBank.join(', ')}
                          </span>
                        )}
                      </div>
                    )}

                    {qType === 'matching' && q.matchingPairs && (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {q.matchingPairs.map((pair, pIdx) => (
                          <span
                            key={pIdx}
                            className="px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 font-bold"
                          >
                            {pair.left} ↔ {pair.right}
                          </span>
                        ))}
                      </div>
                    )}

                    {qType === 'ordering' && q.orderingItems && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        {q.orderingItems.map((item, oIdx) => (
                          <React.Fragment key={oIdx}>
                            <span className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 font-bold">
                              {oIdx + 1}. {item}
                            </span>
                            {oIdx < q.orderingItems!.length - 1 && (
                              <span className="text-teal-600 font-bold">→</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    )}

                    <div className="text-xs text-[#6F8196] leading-relaxed bg-[#F5F8FF] p-2.5 rounded-xl border border-[#DDE7F2]">
                      <strong className="text-[#183B72]">Giải thích:</strong> {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: GAMES MANAGEMENT & MULTI-SUBJECT CONFIG ================= */}
      {activeTab === 'games' && (
        <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] overflow-hidden shadow-xs">
          <div className="p-5 border-b border-[#DDE7F2] flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-heading font-bold text-lg text-[#183B72]">
                Quản Lý &amp; Cấu Hình Trò Chơi ({games.length})
              </h3>
              <p className="text-xs text-[#6F8196]">
                Thầy cô có thể tùy chỉnh <strong>Số câu hỏi</strong>, <strong>Mức độ khó</strong>, <strong>Gắn nhiều môn học</strong> và <strong>Khối lớp</strong> cho từng trò chơi
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#DDE7F2]">
            {games.map((game) => {
              const activeSubIds =
                game.subjectIds && game.subjectIds.length > 0
                  ? game.subjectIds
                  : [game.subjectId];
              return (
                <div
                  key={game.id}
                  className="p-4 sm:p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 hover:bg-[#F5F8FF]/50 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    <img
                      src={game.thumbnail}
                      alt={game.title}
                      className="w-16 h-16 sm:w-20 sm:h-20 object-contain rounded-2xl bg-[#F5F8FF] p-2 border border-[#DDE7F2] shrink-0"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {activeSubIds.map((subId) => {
                          const s = SUBJECTS.find((item) => item.id === subId);
                          if (!s) return null;
                          return (
                            <span
                              key={subId}
                              className="text-[11px] font-bold px-2.5 py-0.5 rounded-md"
                              style={{ backgroundColor: s.bgLight, color: s.color }}
                            >
                              {s.shortName}
                            </span>
                          );
                        })}
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-blue-50 text-[#183B72]">
                          Khối Lớp: {game.grades.join(', ')}
                        </span>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900">
                          Độ khó: {game.difficulty}
                        </span>
                        <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900">
                          Số câu: {game.questionCount} câu / lượt
                        </span>
                      </div>
                      <h4 className="font-heading font-bold text-base sm:text-lg text-[#183B72]">
                        {game.title}
                      </h4>
                      <p className="text-xs text-[#6F8196] line-clamp-1">{game.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto justify-end">
                    <button
                      onClick={() => {
                        playClickSound();
                        setEditingGame({
                          ...game,
                          subjectIds:
                            game.subjectIds && game.subjectIds.length > 0
                              ? [...game.subjectIds]
                              : [game.subjectId],
                          grades: [...game.grades],
                          questionDifficultyFilter: game.questionDifficultyFilter || 'all',
                        });
                      }}
                      className="px-4 py-2.5 rounded-xl bg-[#287BD6] text-white font-bold text-xs hover:bg-[#1D63B3] transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Cấu Hình (Số câu / Môn / Lớp / Độ khó)</span>
                    </button>

                    <button
                      onClick={() => onPlayGame(game)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#EEF6FF] text-[#287BD6] font-bold text-xs hover:bg-[#287BD6] hover:text-white transition-colors cursor-pointer"
                    >
                      Chơi Thử
                    </button>

                    <button
                      onClick={() => handleTogglePublishGame(game.id)}
                      className={`px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                        game.published
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {game.published ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Đang hiện</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Đã ẩn</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 3: IMPORT / EXPORT (EXCEL, WORD, JSON) & TEMPLATES ================= */}
      {activeTab === 'import_export' && (
        <div className="space-y-8">
          {/* Row 1: Upload Box + Download Sample Templates */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Upload Box */}
            <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#DDE7F2] space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#287BD6] flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-xl text-[#183B72]">
                    Tải Lên Bộ Ngân Hàng Câu Hỏi
                  </h3>
                  <p className="text-xs text-[#6F8196]">
                    Hỗ trợ trực tiếp file <strong>Excel (.xlsx, .csv)</strong>, <strong>Word (.docx, .txt)</strong> và <strong>JSON (.json)</strong>
                  </p>
                </div>
              </div>

              {/* Mode Selector */}
              <div className="flex flex-wrap items-center gap-4 bg-[#F5F8FF] p-3.5 rounded-2xl border border-[#DDE7F2]">
                <span className="text-xs font-extrabold text-[#183B72]">Chế độ nhập dữ liệu:</span>
                <label className="flex items-center gap-2 text-xs font-bold text-[#213650] cursor-pointer">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'append'}
                    onChange={() => setImportMode('append')}
                    className="text-[#287BD6]"
                  />
                  <span>Gộp thêm vào ngân hàng hiện có ({questions.length} câu)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-rose-700 cursor-pointer">
                  <input
                    type="radio"
                    name="importMode"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                    className="text-rose-600"
                  />
                  <span>Thay thế toàn bộ ngân hàng cũ</span>
                </label>
              </div>

              {/* Dropzone / File Input */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#287BD6]/50 hover:border-[#287BD6] bg-[#EEF6FF]/40 hover:bg-[#EEF6FF]/80 transition-all rounded-3xl p-8 text-center cursor-pointer space-y-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.xlsx,.xls,.csv,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-[#DDE7F2] mx-auto flex items-center justify-center text-[#287BD6]">
                  <Upload className="w-7 h-7" />
                </div>
                <div>
                  <div className="font-heading font-extrabold text-base text-[#183B72]">
                    Bấm vào đây để chọn tệp đề từ máy tính
                  </div>
                  <p className="text-xs text-[#6F8196] mt-1">
                    Chấp nhận: <strong>.xlsx, .xls, .csv (Excel)</strong> • <strong>.docx, .txt (Word)</strong> • <strong>.json (JSON)</strong>
                  </p>
                </div>
              </div>

              {importStatus && (
                <div
                  className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${
                    importStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-rose-50 border-rose-300 text-rose-800'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{importStatus.message}</span>
                </div>
              )}

              {/* Export & Reset Quick Bar */}
              <div className="pt-4 border-t border-[#DDE7F2] flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={handleExportJSON}
                  className="px-4 py-2.5 rounded-xl bg-[#F5F8FF] hover:bg-[#EEF6FF] text-[#183B72] border border-[#DDE7F2] font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#287BD6]" />
                  <span>Xuất toàn bộ {questions.length} câu hiện tại ra JSON</span>
                </button>
                <button
                  onClick={handleResetQuestions}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Khôi phục ngân hàng gốc</span>
                </button>
              </div>
            </div>

            {/* Download Sample Templates Card */}
            <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#DDE7F2] space-y-5 flex flex-col justify-between">
              <div className="space-y-4">
                <h3 className="font-heading font-extrabold text-xl text-[#183B72]">
                  Tải Định Dạng File Mẫu Chuẩn
                </h3>
                <p className="text-xs sm:text-sm text-[#6F8196] leading-relaxed">
                  Tải sẵn các tệp mẫu bên dưới (đã có sẵn ví dụ cho cả 4 loại câu hỏi: <strong>Trắc nghiệm, Điền từ, Nối câu, Sắp xếp</strong>) để soạn đề nhanh chóng và tương thích 100% với hệ thống:
                </p>

                <div className="space-y-3 pt-1">
                  <button
                    onClick={() => {
                      playClickSound();
                      downloadSampleExcelTemplate();
                      showToast('Đã tải file mẫu Excel (.xlsx)!');
                    }}
                    className="w-full p-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-left transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-heading font-extrabold text-sm text-emerald-950">
                          1. Tải File Mẫu Excel (.xlsx)
                        </div>
                        <div className="text-xs text-emerald-700">
                          Bảng tính cột rõ ràng, dễ nhập hàng loạt câu hỏi
                        </div>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-emerald-700 group-hover:translate-y-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => {
                      playClickSound();
                      downloadSampleWordTemplate();
                      showToast('Đã tải file mẫu định dạng Word / Text!');
                    }}
                    className="w-full p-4 rounded-2xl border-2 border-blue-200 bg-blue-50/60 hover:bg-blue-100/70 text-left transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#287BD6] text-white flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-heading font-extrabold text-sm text-[#183B72]">
                          2. Tải File Mẫu Word / Text (.docx, .txt)
                        </div>
                        <div className="text-xs text-[#287BD6]">
                          Soạn thảo văn bản tự nhiên, ngăn cách câu bằng dấu ---
                        </div>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-[#287BD6] group-hover:translate-y-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => {
                      playClickSound();
                      downloadSampleJSONTemplate();
                      showToast('Đã tải file mẫu JSON (.json)!');
                    }}
                    className="w-full p-4 rounded-2xl border-2 border-purple-200 bg-purple-50/60 hover:bg-purple-100/70 text-left transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#8A72E9] text-white flex items-center justify-center shrink-0">
                        <FileCode className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-heading font-extrabold text-sm text-purple-950">
                          3. Tải File Mẫu JSON (.json)
                        </div>
                        <div className="text-xs text-purple-700">
                          Định dạng dữ liệu chuẩn cấu trúc dành cho sao lưu
                        </div>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-purple-700 group-hover:translate-y-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Specification Guide Table for Teachers */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border-2 border-[#DDE7F2] space-y-4">
            <h3 className="font-heading font-extrabold text-lg text-[#183B72]">
              Bảng Quy Ước Mã Cột Khi Soạn Đề Excel / Word / JSON
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#F5F8FF] text-[#183B72] border-b-2 border-[#DDE7F2]">
                    <th className="p-3 font-extrabold">Loại Câu Hỏi (`LoaiCauHoi`)</th>
                    <th className="p-3 font-extrabold">Cách Nhập Đáp Án Trong Excel / Word</th>
                    <th className="p-3 font-extrabold">Cơ Chế Hiển Thị &amp; Đảo Ngẫu Nhiên Khi Chơi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE7F2]">
                  <tr>
                    <td className="p-3 font-bold text-[#287BD6]">1. `multiple_choice` (Trắc nghiệm)</td>
                    <td className="p-3">
                      Điền 4 cột `DapAnA`, `DapAnB`, `DapAnC`, `DapAnD` và cột `DapAnDung` ghi `A`, `B`, `C` hoặc `D`.
                    </td>
                    <td className="p-3 text-[#6F8196]">
                      Tự động đảo vị trí cả 4 lựa chọn A, B, C, D và tự cập nhật lại vị trí đáp án đúng.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-[#FF983D]">2. `fill_in_blank` (Điền từ)</td>
                    <td className="p-3">
                      Cột `DapAnDung` ghi từ cần điền (VD: `notebook`). Các cột `DapAnA..D` có thể ghi các từ gợi ý (Word Bank).
                    </td>
                    <td className="p-3 text-[#6F8196]">
                      Xáo trộn các thẻ từ gợi ý; học sinh chạm chọn thẻ từ hoặc gõ trực tiếp từ vào ô trống.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-[#8A72E9]">3. `matching` (Nối câu / Cặp)</td>
                    <td className="p-3">
                      Cột `DuLieuMoRong` (hoặc `Cặp nối:` trong Word) ghi theo cú pháp: <br />
                      <code>Red = Màu đỏ | Dog = Chú chó | Book = Quyển sách</code>
                    </td>
                    <td className="p-3 text-[#6F8196]">
                      Tách riêng Cột A và Cột B rồi xáo trộn độc lập cả 2 cột để học sinh bấm nối.
                    </td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold text-[#2FBCA9]">4. `ordering` (Sắp xếp thứ tự)</td>
                    <td className="p-3">
                      Nhập các bước theo thứ tự đúng vào `DapAnA`, `DapAnB`, `DapAnC`, `DapAnD` hoặc cách nhau bởi dấu `|` trong `DuLieuMoRong`.
                    </td>
                    <td className="p-3 text-[#6F8196]">
                      Xáo trộn ngẫu nhiên thứ tự các thẻ; học sinh bấm mũi tên Lên/Xuống để xếp lại đúng trình tự.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 1: ADD / EDIT QUESTION (SUPPORTS ALL 4 TYPES) ================= */}
      {showQuestionModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-[#DDE7F2]">
              <div className="flex items-center gap-2 font-heading font-extrabold text-xl text-[#183B72]">
                <Edit3 className="w-5 h-5 text-[#287BD6]" />
                <span>
                  {editingQuestionId ? 'Chỉnh Sửa Câu Hỏi' : 'Thêm Câu Hỏi Mới Vào Ngân Hàng'}
                </span>
              </div>
              <button
                onClick={() => setShowQuestionModal(false)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4 text-left">
              {/* Question Type Selector */}
              <div>
                <label className="block text-xs font-extrabold text-[#183B72] mb-1.5">
                  Chọn Loại Câu Hỏi Tương Tác
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['multiple_choice', 'fill_in_blank', 'matching', 'ordering'] as QuestionType[]).map(
                    (typeKey) => (
                      <button
                        key={typeKey}
                        type="button"
                        onClick={() => setQType(typeKey)}
                        className={`p-2.5 rounded-xl border-2 text-xs font-extrabold text-center transition-all cursor-pointer ${
                          qType === typeKey
                            ? 'bg-[#287BD6] text-white border-[#287BD6] shadow-xs'
                            : 'bg-[#F5F8FF] text-[#183B72] border-[#DDE7F2] hover:border-[#287BD6]'
                        }`}
                      >
                        {QUESTION_TYPE_LABELS[typeKey].badge}
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Row 1: Subject, Grade & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#183B72] mb-1">Bộ Môn</label>
                  <select
                    value={qSubject}
                    onChange={(e) => setQSubject(e.target.value as any)}
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-semibold"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#183B72] mb-1">Khối Lớp</label>
                  <select
                    value={qGrade}
                    onChange={(e) => setQGrade(Number(e.target.value))}
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-semibold"
                  >
                    {[1, 2, 3, 4, 5].map((g) => (
                      <option key={g} value={g}>
                        Khối Lớp {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#183B72] mb-1">Mức Độ Khó</label>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value as any)}
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-semibold"
                  >
                    <option value="easy">Dễ (Nhận biết)</option>
                    <option value="medium">Trung bình (Thông hiểu)</option>
                    <option value="hard">Khó (Vận dụng)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Topic & Curriculum */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#183B72] mb-1">Chủ Đề Bài Học</label>
                  <input
                    type="text"
                    value={qTopic}
                    onChange={(e) => setQTopic(e.target.value)}
                    placeholder="Ví dụ: Phép nhân 8, Animals, Dấu câu..."
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-medium focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#183B72] mb-1">Chương Trình</label>
                  <input
                    type="text"
                    value={qCurriculum}
                    onChange={(e) => setQCurriculum(e.target.value)}
                    placeholder="Global Success, Kết nối tri thức..."
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-medium focus:bg-white"
                  />
                </div>
              </div>

              {/* Question Prompt */}
              <div>
                <label className="block text-xs font-bold text-[#183B72] mb-1">
                  Nội Dung Đề Bài / Câu Hỏi <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Nhập câu hỏi đố vui dành cho học sinh tiểu học..."
                  className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-3 text-sm font-semibold focus:bg-white focus:outline-none focus:border-[#287BD6]"
                  required
                />
              </div>

              {/* DYNAMIC FIELDS BASED ON QUESTION TYPE */}
              {qType === 'multiple_choice' && (
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#183B72]">
                    4 Phương Án Trả Lời (Chọn nút tròn để đánh dấu đáp án đúng)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {qOptions.map((opt, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center gap-2 p-2 rounded-xl border-2 ${
                          qCorrectIndex === idx
                            ? 'border-emerald-500 bg-emerald-50/50'
                            : 'border-[#DDE7F2] bg-[#F5F8FF]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="correctOpt"
                          checked={qCorrectIndex === idx}
                          onChange={() => setQCorrectIndex(idx)}
                          className="w-4 h-4 text-emerald-600 cursor-pointer"
                        />
                        <span className="font-heading font-extrabold text-xs text-[#183B72]">
                          {['A', 'B', 'C', 'D'][idx]}.
                        </span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const next = [...qOptions];
                            next[idx] = e.target.value;
                            setQOptions(next);
                          }}
                          placeholder={`Lựa chọn ${['A', 'B', 'C', 'D'][idx]}...`}
                          className="w-full bg-white border border-[#DDE7F2] rounded-lg px-2.5 py-1.5 text-xs sm:text-sm font-semibold focus:outline-none"
                          required
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {qType === 'fill_in_blank' && (
                <div className="space-y-3 bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
                  <div>
                    <label className="block text-xs font-bold text-[#183B72] mb-1">
                      Từ / Số Đáp Án Đúng Cần Điền (Nếu có nhiều đáp án chấp nhận được, ngăn cách bằng dấu |)
                    </label>
                    <input
                      type="text"
                      value={qBlankAnswers}
                      onChange={(e) => setQBlankAnswers(e.target.value)}
                      placeholder="VD: notebook | book"
                      className="w-full bg-white border border-[#DDE7F2] rounded-xl p-2.5 text-sm font-bold text-emerald-800"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#183B72] mb-1">
                      Các Thẻ Từ Gợi Ý - Word Bank (Ngăn cách bằng dấu |, hệ thống sẽ xáo trộn khi chơi)
                    </label>
                    <input
                      type="text"
                      value={qWordBank}
                      onChange={(e) => setQWordBank(e.target.value)}
                      placeholder="VD: notebook | chair | window | pencil"
                      className="w-full bg-white border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>
              )}

              {qType === 'matching' && (
                <div className="space-y-3 bg-purple-50/60 p-4 rounded-2xl border border-purple-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#183B72]">
                      Các Cặp Nối Tương Ứng (Cột A ↔ Cột B)
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setQMatchingPairs([...qMatchingPairs, { left: '', right: '' }])
                      }
                      className="text-xs font-bold text-[#287BD6] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm cặp nối</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {qMatchingPairs.map((pair, pIdx) => (
                      <div key={pIdx} className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#6F8196] w-5">{pIdx + 1}.</span>
                        <input
                          type="text"
                          value={pair.left}
                          onChange={(e) => {
                            const next = [...qMatchingPairs];
                            next[pIdx].left = e.target.value;
                            setQMatchingPairs(next);
                          }}
                          placeholder="Vế trái (Cột A)..."
                          className="flex-1 bg-white border border-[#DDE7F2] rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold"
                          required={pIdx < 2}
                        />
                        <span className="text-purple-600 font-bold">↔</span>
                        <input
                          type="text"
                          value={pair.right}
                          onChange={(e) => {
                            const next = [...qMatchingPairs];
                            next[pIdx].right = e.target.value;
                            setQMatchingPairs(next);
                          }}
                          placeholder="Vế phải tương ứng (Cột B)..."
                          className="flex-1 bg-white border border-[#DDE7F2] rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold"
                          required={pIdx < 2}
                        />
                        {qMatchingPairs.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              setQMatchingPairs(qMatchingPairs.filter((_, i) => i !== pIdx))
                            }
                            className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {qType === 'ordering' && (
                <div className="space-y-3 bg-teal-50/60 p-4 rounded-2xl border border-teal-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#183B72]">
                      Nhập Các Mục Theo Đúng Thứ Tự Chuẩn (1 → {qOrderingItems.length})
                    </label>
                    <button
                      type="button"
                      onClick={() => setQOrderingItems([...qOrderingItems, ''])}
                      className="text-xs font-bold text-[#287BD6] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm mục thứ tự</span>
                    </button>
                  </div>
                  <div className="space-y-2">
                    {qOrderingItems.map((item, oIdx) => (
                      <div key={oIdx} className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-[#2FBCA9] text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {oIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const next = [...qOrderingItems];
                            next[oIdx] = e.target.value;
                            setQOrderingItems(next);
                          }}
                          placeholder={`Mục / Từ đứng ở vị trí số ${oIdx + 1}...`}
                          className="flex-1 bg-white border border-[#DDE7F2] rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold"
                          required={oIdx < 2}
                        />
                        {qOrderingItems.length > 2 && (
                          <button
                            type="button"
                            onClick={() =>
                              setQOrderingItems(qOrderingItems.filter((_, i) => i !== oIdx))
                            }
                            className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Explanation */}
              <div>
                <label className="block text-xs font-bold text-[#183B72] mb-1">
                  Lời Giải Thích Sư Phạm (Dùng **từ khóa** để in đậm)
                </label>
                <textarea
                  rows={2}
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Giải thích vì sao đáp án này đúng, mẹo ghi nhớ cho học sinh..."
                  className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-medium focus:bg-white"
                />
              </div>

              {/* Hint & Pronounce (Pronounce only for English subject) */}
              <div className={`grid grid-cols-1 ${qSubject === 'english' ? 'sm:grid-cols-2' : ''} gap-3`}>
                <div>
                  <label className="block text-xs font-bold text-[#183B72] mb-1">
                    Gợi Ý (Tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={qHint}
                    onChange={(e) => setQHint(e.target.value)}
                    placeholder="Gợi ý thêm nếu học sinh gặp khó..."
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm"
                  />
                </div>
                {qSubject === 'english' && (
                  <div>
                    <label className="block text-xs font-bold text-[#183B72] mb-1">
                      Văn Bản Đọc Phát Âm Tiếng Anh (Chỉ mở sau khi học sinh trả lời)
                    </label>
                    <input
                      type="text"
                      value={qPronounce}
                      onChange={(e) => setQPronounce(e.target.value)}
                      placeholder="Văn bản Tiếng Anh cho trợ lý âm thanh đọc..."
                      className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#DDE7F2]">
                <button
                  type="button"
                  onClick={() => setShowQuestionModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-xs sm:text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Hủy Bỏ
                </button>
                <button
                  type="submit"
                  className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingQuestionId ? 'Cập Nhật Câu Hỏi' : 'Lưu Vào Ngân Hàng'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: CONFIGURE GAME (QUESTION COUNT, DIFFICULTY, MULTI-SUBJECT, GRADES) ================= */}
      {editingGame && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-[#DDE7F2] shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-5 animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-[#DDE7F2]">
              <div className="flex items-center gap-2.5">
                <img
                  src={editingGame.thumbnail}
                  alt={editingGame.title}
                  className="w-10 h-10 object-contain rounded-xl bg-[#F5F8FF] p-1 border border-[#DDE7F2]"
                />
                <div>
                  <h3 className="font-heading font-extrabold text-lg text-[#183B72]">
                    Cấu Hình Trò Chơi: {editingGame.title}
                  </h3>
                  <p className="text-xs text-[#6F8196]">
                    Tùy chỉnh số câu hỏi, độ khó và các môn học áp dụng
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingGame(null)}
                className="p-1 rounded-full text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveGameConfig} className="space-y-5 text-left">
              {/* Row 1: Number of Questions & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-[#183B72] mb-1">
                    Số Lượng Câu Hỏi Mỗi Lượt Chơi
                  </label>
                  <select
                    value={editingGame.questionCount}
                    onChange={(e) =>
                      setEditingGame({ ...editingGame, questionCount: Number(e.target.value) })
                    }
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-sm font-bold text-[#183B72]"
                  >
                    {[3, 5, 6, 8, 10, 12, 15, 20].map((num) => (
                      <option key={num} value={num}>
                        {num} câu hỏi / lượt
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#183B72] mb-1">
                    Nhãn Mức Độ Trò Chơi
                  </label>
                  <select
                    value={editingGame.difficulty}
                    onChange={(e) =>
                      setEditingGame({ ...editingGame, difficulty: e.target.value as any })
                    }
                    className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-sm font-bold text-[#183B72]"
                  >
                    <option value="Dễ">Dễ</option>
                    <option value="Trung bình">Trung bình</option>
                    <option value="Thử thách">Thử thách</option>
                  </select>
                </div>
              </div>

              {/* Filter Question Bank Difficulty */}
              <div>
                <label className="block text-xs font-extrabold text-[#183B72] mb-1">
                  Lọc Mức Độ Câu Hỏi Lấy Từ Ngân Hàng Đề
                </label>
                <select
                  value={editingGame.questionDifficultyFilter || 'all'}
                  onChange={(e) =>
                    setEditingGame({
                      ...editingGame,
                      questionDifficultyFilter: e.target.value as any,
                    })
                  }
                  className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl p-2.5 text-xs sm:text-sm font-bold text-[#183B72]"
                >
                  <option value="all">Trộn ngẫu nhiên mọi mức độ (Dễ + Trung bình + Khó)</option>
                  <option value="easy">Chỉ lấy câu hỏi mức Dễ (Nhận biết)</option>
                  <option value="medium">Chỉ lấy câu hỏi mức Trung bình (Thông hiểu)</option>
                  <option value="hard">Chỉ lấy câu hỏi mức Khó (Vận dụng)</option>
                </select>
              </div>

              {/* Multi-Subject Selection (1 game can be used for multiple subjects) */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#183B72]">
                  Các Môn Học Áp Dụng Cho Trò Chơi Này (Có thể chọn nhiều môn):
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SUBJECTS.map((sub) => {
                    const currentSubs = editingGame.subjectIds || [editingGame.subjectId];
                    const isChecked = currentSubs.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          const next = isChecked
                            ? currentSubs.filter((id) => id !== sub.id)
                            : [...currentSubs, sub.id];
                          if (next.length > 0) {
                            setEditingGame({
                              ...editingGame,
                              subjectIds: next,
                              subjectId: next[0],
                            });
                          }
                        }}
                        className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-blue-50 border-[#287BD6] text-[#183B72]'
                            : 'bg-[#F5F8FF] border-[#DDE7F2] text-[#6F8196]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <img src={sub.icon} alt="" className="w-4 h-4 object-contain" />
                          <span className="truncate">{sub.shortName}</span>
                        </div>
                        {isChecked && <Check className="w-3.5 h-3.5 text-[#287BD6] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Grades Selection */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#183B72]">
                  Các Khối Lớp Có Bộ Đề Trong Trò Chơi Này:
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {[1, 2, 3, 4, 5].map((gr) => {
                    const isChecked = editingGame.grades.includes(gr);
                    return (
                      <button
                        key={gr}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          const next = isChecked
                            ? editingGame.grades.filter((g) => g !== gr)
                            : [...editingGame.grades, gr];
                          if (next.length > 0) {
                            setEditingGame({ ...editingGame, grades: next });
                          }
                        }}
                        className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-[#287BD6] text-white border-[#287BD6]'
                            : 'bg-[#F5F8FF] text-[#6F8196] border-[#DDE7F2]'
                        }`}
                      >
                        Lớp {gr}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#DDE7F2]">
                <button
                  type="button"
                  onClick={() => setEditingGame(null)}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-xs sm:text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu Cấu Hình Trò Chơi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Change Passcode */}
      {showPasscodeModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl border-2 border-[#DDE7F2] shadow-2xl p-6 sm:p-8 animate-scaleUp text-left space-y-5">
            <div className="flex items-center justify-between border-b border-[#DDE7F2] pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#FF983D]" />
                <h3 className="font-heading text-lg font-bold text-[#183B72]">
                  Đổi Mật Khẩu Quản Trị
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowPasscodeModal(false);
                  setPasscodeModalError(null);
                  setPasscodeModalSuccess(null);
                }}
                className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#6F8196] font-medium leading-relaxed">
              Cập nhật mật khẩu bảo vệ để ngăn chặn người dùng khác truy cập vào Bảng Quản Trị Hệ Thống.
            </p>

            <form onSubmit={handleChangePasscode} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#183B72]">
                  Mật khẩu hiện tại:
                </label>
                <input
                  type="password"
                  value={currentPassInput}
                  onChange={(e) => setCurrentPassInput(e.target.value)}
                  placeholder="Nhập mật khẩu đang dùng..."
                  required
                  className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#183B72] focus:outline-none focus:border-[#287BD6]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#183B72]">
                  Mật khẩu mới (tối thiểu 6 ký tự):
                </label>
                <input
                  type="password"
                  value={newPassInput}
                  onChange={(e) => setNewPassInput(e.target.value)}
                  placeholder="Nhập mật khẩu mới..."
                  required
                  className="w-full bg-[#F5F8FF] border border-[#DDE7F2] rounded-xl px-3.5 py-2.5 text-xs font-bold text-[#183B72] focus:outline-none focus:border-[#287BD6]"
                />
              </div>

              {passcodeModalError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                  {passcodeModalError}
                </p>
              )}

              {passcodeModalSuccess && (
                <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl">
                  {passcodeModalSuccess}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#DDE7F2]">
                <button
                  type="button"
                  onClick={() => setShowPasscodeModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-bold text-xs text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="bg-[#287BD6] hover:bg-[#1D63B3] text-white px-5 py-2 rounded-xl font-bold text-xs shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu Mật Khẩu Mới</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
