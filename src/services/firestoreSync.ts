import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  setDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { GameItem, Question, SubjectId } from '../types/game';
import { INITIAL_GAMES, INITIAL_QUESTIONS } from '../data/gamesData';

export type BankSyncMode = 'merge_default' | 'custom_only';

export interface CloudQuestionDoc extends Partial<Question> {
  id: string;
  isDeleted: boolean;
  isPublic: boolean;
  updatedBy?: string;
  updatedAt?: Timestamp | null;
}

const VALID_SUBJECTS: SubjectId[] = [
  'english',
  'math',
  'science',
  'vietnamese',
  'history_geo',
  'stem_it',
  'lich_su_dia_li',
  'tin_hoc',
];

const DEFAULT_QUESTION_IDS = new Set(INITIAL_QUESTIONS.map((q) => q.id));

/**
 * Sanitize document ID to strictly satisfy `^[a-zA-Z0-9_\-]+$` and maxLength 128
 */
export function sanitizeDocId(rawId: string, fallbackPrefix = 'q'): string {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 120);
  if (cleaned.length > 0) return cleaned;
  return `${fallbackPrefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const str = String(val ?? fallback).trim();
  return str.length > maxLen ? str.slice(0, maxLen) : str;
}

function requireAdminUid(): string {
  const user = auth.currentUser;
  if (!user || !user.uid) {
    throw new Error('Bạn cần đăng nhập bằng tài khoản Google của Chủ sở hữu để lưu lên đám mây.');
  }
  return user.uid;
}

/**
 * Build a strictly validated Firestore GameConfig payload matching firebase-blueprint.json
 */
function buildGamePayload(game: GameItem, adminUid: string) {
  const id = sanitizeDocId(game.id, 'game');
  const subjectId: SubjectId = VALID_SUBJECTS.includes(game.subjectId)
    ? game.subjectId
    : 'math';
  const subjectIds: SubjectId[] =
    game.subjectIds && game.subjectIds.length > 0
      ? game.subjectIds.filter((s) => VALID_SUBJECTS.includes(s)).slice(0, 10)
      : [subjectId];
  if (subjectIds.length === 0) subjectIds.push(subjectId);

  const grades =
    game.grades && game.grades.length > 0
      ? Array.from(
          new Set(
            game.grades
              .map((g) => Math.round(Number(g)))
              .filter((g) => g >= 1 && g <= 5)
          )
        )
          .sort((a, b) => a - b)
          .slice(0, 5)
      : [2, 3, 4];

  const payload: Record<string, unknown> = {
    id,
    slug: clampString(game.slug || id, 128, id),
    title: clampString(game.title, 200, 'Trò chơi học tập'),
    subtitle: clampString(game.subtitle, 500, ''),
    thumbnail: clampString(game.thumbnail, 500, ''),
    engine: game.engine || 'quiz',
    subjectId: subjectIds[0],
    subjectIds,
    grades: grades.length > 0 ? grades : [4],
    curriculum: (game.curriculum || ['Kết nối tri thức'])
      .map((c) => clampString(c, 100))
      .filter(Boolean)
      .slice(0, 10),
    difficulty: ['Dễ', 'Trung bình', 'Thử thách'].includes(game.difficulty)
      ? game.difficulty
      : 'Trung bình',
    questionDifficultyFilter: ['all', 'easy', 'medium', 'hard'].includes(
      game.questionDifficultyFilter || 'all'
    )
      ? game.questionDifficultyFilter || 'all'
      : 'all',
    gameType: ['Cá nhân', 'Đấu đối kháng', 'Tốc độ'].includes(game.gameType)
      ? game.gameType
      : 'Cá nhân',
    durationMinutes: Math.min(120, Math.max(1, Math.round(Number(game.durationMinutes) || 5))),
    questionCount: Math.min(50, Math.max(1, Math.round(Number(game.questionCount) || 5))),
    learningObjectives: (game.learningObjectives || [])
      .map((o) => clampString(o, 300))
      .filter(Boolean)
      .slice(0, 15),
    rules: (game.rules || [])
      .map((r) => clampString(r, 300))
      .filter(Boolean)
      .slice(0, 15),
    featured: Boolean(game.featured),
    isNew: Boolean(game.isNew),
    published: Boolean(game.published),
    playCount: Math.max(0, Math.round(Number(game.playCount) || 0)),
    isPublic: true,
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };

  return { id, payload };
}

/**
 * Build a strictly validated Firestore CustomQuestion payload matching firebase-blueprint.json
 */
function buildQuestionPayload(q: Question, adminUid: string) {
  const id = sanitizeDocId(q.id, 'q');
  const subjectId: SubjectId = VALID_SUBJECTS.includes(q.subjectId)
    ? q.subjectId
    : 'math';
  const qType = ['multiple_choice', 'fill_in_blank', 'matching', 'ordering'].includes(
    q.questionType || 'multiple_choice'
  )
    ? q.questionType || 'multiple_choice'
    : 'multiple_choice';

  const options = (q.options || [])
    .map((o) => clampString(o, 400))
    .slice(0, 10);

  const safeCorrectIndex = Math.min(
    9,
    Math.max(0, Math.round(Number(q.correctIndex) || 0))
  );

  const payload: Record<string, unknown> = {
    id,
    isDeleted: false,
    isPublic: true,
    questionType: qType,
    subjectId,
    grade: Math.min(5, Math.max(1, Math.round(Number(q.grade) || 4))),
    curriculum: clampString(q.curriculum, 120, 'Kết nối tri thức') || 'Kết nối tri thức',
    topic: clampString(q.topic, 250, 'Kiến thức chung') || 'Kiến thức chung',
    difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty)
      ? q.difficulty
      : 'easy',
    question: clampString(q.question, 2000, 'Câu hỏi') || 'Câu hỏi',
    options,
    correctIndex: safeCorrectIndex,
    explanation: clampString(q.explanation, 3000, ''),
    lang: q.lang === 'en-US' || subjectId === 'english' ? 'en-US' : 'vi-VN',
    updatedBy: adminUid,
    updatedAt: serverTimestamp(),
  };

  if (q.blankAnswers && q.blankAnswers.length > 0) {
    payload.blankAnswers = q.blankAnswers
      .map((b) => clampString(b, 200))
      .filter(Boolean)
      .slice(0, 20);
  }
  if (q.wordBank && q.wordBank.length > 0) {
    payload.wordBank = q.wordBank
      .map((w) => clampString(w, 200))
      .filter(Boolean)
      .slice(0, 20);
  }
  if (q.matchingPairs && q.matchingPairs.length > 0) {
    payload.matchingPairs = q.matchingPairs
      .map((p) => ({
        left: clampString(p.left, 300),
        right: clampString(p.right, 300),
      }))
      .filter((p) => p.left && p.right)
      .slice(0, 15);
  }
  if (q.orderingItems && q.orderingItems.length > 0) {
    payload.orderingItems = q.orderingItems
      .map((o) => clampString(o, 300))
      .filter(Boolean)
      .slice(0, 15);
  }
  if (q.hint && q.hint.trim()) {
    payload.hint = clampString(q.hint, 1000);
  }
  if (q.pronounceText && q.pronounceText.trim()) {
    payload.pronounceText = clampString(q.pronounceText, 500);
  }

  return { id, payload };
}

/**
 * Subscribe in real time to public game configurations in Firestore, merged over INITIAL_GAMES
 */
export function subscribeToGames(
  onUpdate: (games: GameItem[]) => void,
  onSyncReady?: () => void
): () => void {
  const path = 'games';
  const q = query(collection(db, path), where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const cloudMap = new Map<string, GameItem>();
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as GameItem & {
          isPublic?: boolean;
          updatedBy?: string;
          updatedAt?: unknown;
        };
        const { isPublic: _p, updatedBy: _u, updatedAt: _t, ...cleanGame } = data;
        cloudMap.set(docSnap.id, { ...cleanGame, id: docSnap.id });
      });

      // Merge cloud overrides onto INITIAL_GAMES preserving default order
      const merged: GameItem[] = INITIAL_GAMES.map((baseGame) =>
        cloudMap.has(baseGame.id) ? { ...baseGame, ...cloudMap.get(baseGame.id)! } : baseGame
      );

      // Append any extra custom games not in INITIAL_GAMES
      const defaultIds = new Set(INITIAL_GAMES.map((g) => g.id));
      cloudMap.forEach((g, id) => {
        if (!defaultIds.has(id)) {
          merged.push(g);
        }
      });

      onUpdate(merged);
      onSyncReady?.();
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Subscribe in real time to app_config/bank_state
 */
export function subscribeToBankState(
  onUpdate: (mode: BankSyncMode) => void
): () => void {
  const path = 'app_config/bank_state';
  const ref = doc(db, 'app_config', 'bank_state');

  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const mode: BankSyncMode =
          data.mode === 'custom_only' ? 'custom_only' : 'merge_default';
        onUpdate(mode);
      } else {
        onUpdate('merge_default');
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

/**
 * Subscribe in real time to custom_questions (additions, edits, tombstones)
 */
export function subscribeToCustomQuestions(
  onUpdate: (docs: CloudQuestionDoc[]) => void
): () => void {
  const path = 'custom_questions';
  const q = query(collection(db, path), where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: CloudQuestionDoc[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as CloudQuestionDoc;
        list.push({ ...data, id: docSnap.id });
      });
      onUpdate(list);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Deterministically combine INITIAL_QUESTIONS with cloud mode and custom_questions delta docs
 */
export function mergeQuestionBank(
  mode: BankSyncMode,
  cloudDocs: CloudQuestionDoc[]
): Question[] {
  const baseMap = new Map<string, Question>();
  if (mode === 'merge_default') {
    INITIAL_QUESTIONS.forEach((q) => baseMap.set(q.id, q));
  }

  // Sort custom additions newest first so newly added questions appear at top of Admin list
  const addedCustom: Question[] = [];
  const sortedDocs = [...cloudDocs].sort((a, b) => {
    const tA = a.updatedAt && typeof a.updatedAt.toMillis === 'function' ? a.updatedAt.toMillis() : 0;
    const tB = b.updatedAt && typeof b.updatedAt.toMillis === 'function' ? b.updatedAt.toMillis() : 0;
    return tB - tA;
  });

  for (const docItem of sortedDocs) {
    if (docItem.isDeleted) {
      baseMap.delete(docItem.id);
      continue;
    }

    const {
      isDeleted: _d,
      isPublic: _p,
      updatedBy: _u,
      updatedAt: _t,
      ...cleanQ
    } = docItem;

    const hydrated = cleanQ as Question;
    if (baseMap.has(docItem.id)) {
      // Edited existing question
      baseMap.set(docItem.id, hydrated);
    } else {
      // Newly added / imported question
      addedCustom.push(hydrated);
    }
  }

  return [...addedCustom, ...Array.from(baseMap.values())];
}

/**
 * Owner-only: Save a single game configuration to Firestore
 */
export async function saveGameToCloud(game: GameItem): Promise<void> {
  const adminUid = requireAdminUid();
  const { id, payload } = buildGamePayload(game, adminUid);
  const path = `games/${id}`;
  try {
    await setDoc(doc(db, 'games', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Owner-only: Save (create or update) a single question to Firestore
 */
export async function saveQuestionToCloud(question: Question): Promise<string> {
  const adminUid = requireAdminUid();
  const { id, payload } = buildQuestionPayload(question, adminUid);
  const path = `custom_questions/${id}`;
  try {
    await setDoc(doc(db, 'custom_questions', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Owner-only: Delete a question globally (tombstone for bundled questions, deleteDoc for custom questions)
 */
export async function deleteQuestionFromCloud(questionId: string): Promise<void> {
  const adminUid = requireAdminUid();
  const safeId = sanitizeDocId(questionId);
  const path = `custom_questions/${safeId}`;
  try {
    if (DEFAULT_QUESTION_IDS.has(safeId)) {
      await setDoc(doc(db, 'custom_questions', safeId), {
        id: safeId,
        isDeleted: true,
        isPublic: true,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'custom_questions', safeId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Owner-only: Import batch of questions into Firestore (append or replace)
 */
export async function importQuestionsToCloud(
  questionsToImport: Question[],
  mode: 'append' | 'replace',
  existingCloudDocIds: string[]
): Promise<void> {
  const adminUid = requireAdminUid();
  const BATCH_LIMIT = 350;

  try {
    const newIdSet = new Set<string>();
    const prepared = questionsToImport.map((q, idx) => {
      const candidateId = q.id || `q_imp_${Date.now()}_${idx}`;
      const { id, payload } = buildQuestionPayload({ ...q, id: candidateId }, adminUid);
      const uniqueId = newIdSet.has(id) ? sanitizeDocId(`${id}_${idx}`) : id;
      newIdSet.add(uniqueId);
      return { id: uniqueId, payload: { ...payload, id: uniqueId } };
    });

    // If replace mode, delete obsolete cloud docs first
    if (mode === 'replace') {
      const toDelete = existingCloudDocIds.filter((oldId) => !newIdSet.has(oldId));
      for (let i = 0; i < toDelete.length; i += BATCH_LIMIT) {
        const batch = writeBatch(db);
        const slice = toDelete.slice(i, i + BATCH_LIMIT);
        slice.forEach((oldId) => {
          batch.delete(doc(db, 'custom_questions', oldId));
        });
        await batch.commit();
      }
    }

    // Write imported questions in batches
    for (let i = 0; i < prepared.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      const slice = prepared.slice(i, i + BATCH_LIMIT);
      slice.forEach((item) => {
        batch.set(doc(db, 'custom_questions', item.id), item.payload);
      });
      await batch.commit();
    }

    // Update bank_state config if replace mode
    if (mode === 'replace') {
      await setDoc(doc(db, 'app_config', 'bank_state'), {
        mode: 'custom_only',
        isPublic: true,
        version: Date.now(),
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'custom_questions');
  }
}

/**
 * Owner-only: Reset cloud question bank back to the bundled 1,105 questions
 */
export async function resetQuestionsInCloud(existingCloudDocIds: string[]): Promise<void> {
  const adminUid = requireAdminUid();
  const BATCH_LIMIT = 350;

  try {
    for (let i = 0; i < existingCloudDocIds.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      const slice = existingCloudDocIds.slice(i, i + BATCH_LIMIT);
      slice.forEach((id) => {
        batch.delete(doc(db, 'custom_questions', id));
      });
      await batch.commit();
    }

    await setDoc(doc(db, 'app_config', 'bank_state'), {
      mode: 'merge_default',
      isPublic: true,
      version: Date.now(),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'app_config/bank_state');
  }
}
