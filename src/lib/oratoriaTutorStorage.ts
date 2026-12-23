import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type OratoriaLevel = 'Inicial' | 'Intermedio' | 'Avanzado';
export type OratoriaScenario =
  | 'Profesional'
  | 'Ventas'
  | 'Académico/Tesis'
  | 'Conferencia'
  | 'Debate'
  | 'Zoom/Podcast'
  | 'Brindis';

export interface StudentCloudProfile {
  uid: string;
  displayName: string;
  level: OratoriaLevel;
  scenario: OratoriaScenario;
  completedLessonsCount: number;
}

export interface TutorChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedTopic: string;
  suggestedQuestions: string[];
  createdAtMs: number;
}

export interface TutorChatSession {
  id: string;
  title: string;
  topic: string;
  level: OratoriaLevel;
  scenario: OratoriaScenario;
  messageCount: number;
  lastPreview: string;
  updatedAtMs: number;
}

export interface LessonQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface OratoriaLessonItem {
  id: string;
  title: string;
  topic: string;
  level: OratoriaLevel;
  scenario: OratoriaScenario;
  durationMinutes: number;
  theorySummary: string;
  theoryKeyPoints: string[];
  commonMistake: string;
  exampleTitle: string;
  exampleScript: string;
  practiceTitle: string;
  practiceInstructions: string;
  practiceSeconds: number;
  quiz: LessonQuizQuestion[];
  status: 'pending' | 'completed';
  practiceCompleted: boolean;
  quizScore: number;
  quizTotal: number;
  createdAtMs: number;
  updatedAtMs: number;
}

const VALID_LEVELS: OratoriaLevel[] = ['Inicial', 'Intermedio', 'Avanzado'];
const VALID_SCENARIOS: OratoriaScenario[] = [
  'Profesional',
  'Ventas',
  'Académico/Tesis',
  'Conferencia',
  'Debate',
  'Zoom/Podcast',
  'Brindis',
];

function clampStr(val: unknown, fallback: string, maxLen: number): string {
  const clean = typeof val === 'string' ? val.trim() : '';
  const safe = clean || fallback;
  return safe.length > maxLen ? safe.slice(0, maxLen) : safe;
}

function normalizeLevel(val: unknown): OratoriaLevel {
  return VALID_LEVELS.includes(val as OratoriaLevel) ? (val as OratoriaLevel) : 'Intermedio';
}

function normalizeScenario(val: unknown): OratoriaScenario {
  return VALID_SCENARIOS.includes(val as OratoriaScenario)
    ? (val as OratoriaScenario)
    : 'Profesional';
}

export function createFirestoreSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'id';
  const rand = Math.random().toString(36).slice(2, 9);
  return `${cleanPrefix}_${Date.now()}_${rand}`;
}

// =========================================================================
// Local Fallback Storage (for Key-Only Sessions without Google Sign-In)
// =========================================================================
const LOCAL_SESSIONS_KEY = 'aiso_tutor_local_sessions_v1';
const LOCAL_MESSAGES_KEY = 'aiso_tutor_local_messages_v1';
const LOCAL_LESSONS_KEY = 'aiso_tutor_local_lessons_v1';

export function readLocalSessions(): TutorChatSession[] {
  try {
    const raw = localStorage.getItem(LOCAL_SESSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalSessions(sessions: TutorChatSession[]) {
  try {
    localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(sessions.slice(0, 20)));
  } catch {
    // ignore storage quota errors
  }
}

export function readLocalSessionMessages(sessionId: string): TutorChatMessage[] {
  try {
    const raw = localStorage.getItem(LOCAL_MESSAGES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const list = map && typeof map === 'object' ? map[sessionId] : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function writeLocalSessionMessages(sessionId: string, messages: TutorChatMessage[]) {
  try {
    const raw = localStorage.getItem(LOCAL_MESSAGES_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const next = map && typeof map === 'object' ? { ...map } : {};
    next[sessionId] = messages.slice(-60);
    localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function readLocalLessons(): OratoriaLessonItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_LESSONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalLessons(lessons: OratoriaLessonItem[]) {
  try {
    localStorage.setItem(LOCAL_LESSONS_KEY, JSON.stringify(lessons.slice(0, 30)));
  } catch {
    // ignore
  }
}

// =========================================================================
// Firestore Cloud Persistence (Authenticated & Email-Verified Google Users)
// =========================================================================
export async function ensureStudentCloudProfile(
  uid: string,
  defaults: { displayName: string; level?: OratoriaLevel; scenario?: OratoriaScenario }
): Promise<StudentCloudProfile> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid,
        displayName: clampStr(data.displayName, defaults.displayName || 'Estudiante AISO', 100),
        level: normalizeLevel(data.level),
        scenario: normalizeScenario(data.scenario),
        completedLessonsCount:
          typeof data.completedLessonsCount === 'number' ? data.completedLessonsCount : 0,
      };
    }

    const newProfile: StudentCloudProfile = {
      uid,
      displayName: clampStr(defaults.displayName, 'Estudiante AISO', 100),
      level: normalizeLevel(defaults.level),
      scenario: normalizeScenario(defaults.scenario),
      completedLessonsCount: 0,
    };

    await setDoc(ref, {
      ...newProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateStudentCloudProfile(
  uid: string,
  updates: { displayName: string; level: OratoriaLevel; scenario: OratoriaScenario }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampStr(updates.displayName, 'Estudiante AISO', 100),
      level: normalizeLevel(updates.level),
      scenario: normalizeScenario(updates.scenario),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadCloudTutorSessions(uid: string): Promise<TutorChatSession[]> {
  const path = `users/${uid}/tutorSessions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'tutorSessions'),
      where('uid', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const updatedTs = data.updatedAt?.toMillis ? data.updatedAt.toMillis() : Date.now();
      return {
        id: d.id,
        title: clampStr(data.title, 'Sesión de Oratoria', 160),
        topic: clampStr(data.topic, 'Oratoria general', 200),
        level: normalizeLevel(data.level),
        scenario: normalizeScenario(data.scenario),
        messageCount: typeof data.messageCount === 'number' ? data.messageCount : 0,
        lastPreview: clampStr(data.lastPreview, '', 240),
        updatedAtMs: updatedTs,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadCloudSessionMessages(
  uid: string,
  sessionId: string
): Promise<TutorChatMessage[]> {
  const path = `users/${uid}/tutorSessions/${sessionId}/messages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'tutorSessions', sessionId, 'messages'),
      where('uid', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const createdMs = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
      return {
        id: d.id,
        role: data.role === 'user' ? 'user' : 'assistant',
        text: clampStr(data.text, '', 6000),
        suggestedTopic: clampStr(data.suggestedTopic, '', 200),
        suggestedQuestions: Array.isArray(data.suggestedQuestions)
          ? data.suggestedQuestions
              .filter((qItem): qItem is string => typeof qItem === 'string' && qItem.trim().length > 0)
              .slice(0, 3)
              .map((qItem) => qItem.slice(0, 200))
          : [],
        createdAtMs: createdMs,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudTutorTurn(params: {
  uid: string;
  sessionId: string;
  isNewSession: boolean;
  sessionTitle: string;
  topic: string;
  level: OratoriaLevel;
  scenario: OratoriaScenario;
  nextMessageCount: number;
  userMsg: TutorChatMessage;
  assistantMsg: TutorChatMessage;
}): Promise<void> {
  const { uid, sessionId, isNewSession, userMsg, assistantMsg } = params;
  const sessionPath = `users/${uid}/tutorSessions/${sessionId}`;
  try {
    const batch = writeBatch(db);
    const sessionRef = doc(db, 'users', uid, 'tutorSessions', sessionId);
    const cleanTitle = clampStr(params.sessionTitle, 'Consulta con AISO Tutor', 160);
    const cleanTopic = clampStr(params.topic, 'Oratoria práctica', 200);
    const cleanPreview = clampStr(assistantMsg.text, userMsg.text, 235);

    if (isNewSession) {
      batch.set(sessionRef, {
        uid,
        title: cleanTitle,
        topic: cleanTopic,
        level: normalizeLevel(params.level),
        scenario: normalizeScenario(params.scenario),
        messageCount: Math.min(500, Math.max(2, params.nextMessageCount)),
        lastPreview: cleanPreview,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(sessionRef, {
        title: cleanTitle,
        topic: cleanTopic,
        level: normalizeLevel(params.level),
        scenario: normalizeScenario(params.scenario),
        messageCount: Math.min(500, Math.max(2, params.nextMessageCount)),
        lastPreview: cleanPreview,
        updatedAt: serverTimestamp(),
      });
    }

    const userMsgRef = doc(
      db,
      'users',
      uid,
      'tutorSessions',
      sessionId,
      'messages',
      userMsg.id
    );
    batch.set(userMsgRef, {
      uid,
      sessionId,
      role: 'user',
      text: clampStr(userMsg.text, 'Pregunta de oratoria', 6000),
      suggestedTopic: '',
      suggestedQuestions: [],
      createdAt: serverTimestamp(),
    });

    const aiMsgRef = doc(
      db,
      'users',
      uid,
      'tutorSessions',
      sessionId,
      'messages',
      assistantMsg.id
    );
    batch.set(aiMsgRef, {
      uid,
      sessionId,
      role: 'assistant',
      text: clampStr(assistantMsg.text, 'Respuesta del Tutor AISO', 6000),
      suggestedTopic: clampStr(assistantMsg.suggestedTopic, '', 200),
      suggestedQuestions: assistantMsg.suggestedQuestions
        .filter((s) => typeof s === 'string' && s.trim().length > 0)
        .slice(0, 3)
        .map((s) => s.trim().slice(0, 200)),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, sessionPath);
  }
}

export async function deleteCloudTutorSession(uid: string, sessionId: string): Promise<void> {
  const path = `users/${uid}/tutorSessions/${sessionId}`;
  try {
    const msgsQuery = query(
      collection(db, 'users', uid, 'tutorSessions', sessionId, 'messages'),
      where('uid', '==', uid),
      limit(100)
    );
    const snap = await getDocs(msgsQuery);
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'tutorSessions', sessionId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadCloudLessons(uid: string): Promise<OratoriaLessonItem[]> {
  const path = `users/${uid}/lessons`;
  try {
    const q = query(
      collection(db, 'users', uid, 'lessons'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: clampStr(data.title, 'Lección de Oratoria', 180),
        topic: clampStr(data.topic, 'Tema de Oratoria', 220),
        level: normalizeLevel(data.level),
        scenario: normalizeScenario(data.scenario),
        durationMinutes: typeof data.durationMinutes === 'number' ? data.durationMinutes : 6,
        theorySummary: clampStr(data.theorySummary, '', 3000),
        theoryKeyPoints: Array.isArray(data.theoryKeyPoints)
          ? data.theoryKeyPoints.slice(0, 6)
          : [],
        commonMistake: clampStr(data.commonMistake, '', 800),
        exampleTitle: clampStr(data.exampleTitle, 'Ejemplo Modelo', 180),
        exampleScript: clampStr(data.exampleScript, '', 4000),
        practiceTitle: clampStr(data.practiceTitle, 'Práctica Guiada', 180),
        practiceInstructions: clampStr(data.practiceInstructions, '', 2000),
        practiceSeconds: typeof data.practiceSeconds === 'number' ? data.practiceSeconds : 120,
        quiz: Array.isArray(data.quiz) ? data.quiz.slice(0, 5) : [],
        status: data.status === 'completed' ? 'completed' : 'pending',
        practiceCompleted: Boolean(data.practiceCompleted),
        quizScore: typeof data.quizScore === 'number' ? data.quizScore : 0,
        quizTotal: typeof data.quizTotal === 'number' ? data.quizTotal : 3,
        createdAtMs: data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now(),
        updatedAtMs: data.updatedAt?.toMillis ? data.updatedAt.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCloudLesson(uid: string, lesson: OratoriaLessonItem): Promise<void> {
  const path = `users/${uid}/lessons/${lesson.id}`;
  try {
    const safeTheoryPoints = lesson.theoryKeyPoints
      .filter((item) => typeof item === 'string' && item.trim().length > 0)
      .slice(0, 6)
      .map((item) => item.trim().slice(0, 400));

    const safeQuiz = lesson.quiz
      .slice(0, 5)
      .map((q) => {
        const cleanOptions = (Array.isArray(q.options) ? q.options : [])
          .filter((o) => typeof o === 'string' && o.trim().length > 0)
          .slice(0, 5)
          .map((o) => o.trim().slice(0, 250));
        const maxIdx = Math.max(0, cleanOptions.length - 1);
        const safeCorrect =
          typeof q.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex <= maxIdx
            ? Math.floor(q.correctIndex)
            : 0;
        return {
          question: clampStr(q.question, 'Pregunta de comprensión', 400),
          options:
            cleanOptions.length >= 2
              ? cleanOptions
              : ['Aplicar el método AISO con claridad', 'Improvisar sin propósito'],
          correctIndex: safeCorrect,
          explanation: clampStr(
            q.explanation,
            'Respuesta alineada con el Método AISO v07.',
            600
          ),
        };
      });

    if (safeQuiz.length === 0) {
      safeQuiz.push({
        question: '¿Cuál es la regla clave antes de presentar tu nombre en escena?',
        options: [
          'Captar la atención con una técnica de inicio en el Paso 4',
          'Leer una hoja completa de presentación',
        ],
        correctIndex: 0,
        explanation:
          'En los 11 Pasos AISO, primero saludas, aplicas la Técnica de Inicio (Paso 4) y luego dices tu nombre (Paso 5).',
      });
    }

    await setDoc(doc(db, 'users', uid, 'lessons', lesson.id), {
      uid,
      title: clampStr(lesson.title, 'Lección de Oratoria', 180),
      topic: clampStr(lesson.topic, 'Oratoria práctica', 220),
      level: normalizeLevel(lesson.level),
      scenario: normalizeScenario(lesson.scenario),
      durationMinutes: Math.min(30, Math.max(1, Math.round(lesson.durationMinutes || 6))),
      theorySummary: clampStr(lesson.theorySummary, 'Contenido teórico de la lección.', 3000),
      theoryKeyPoints: safeTheoryPoints.length > 0 ? safeTheoryPoints : ['Claridad y propósito'],
      commonMistake: clampStr(lesson.commonMistake, 'Hablar sin pausa inicial.', 800),
      exampleTitle: clampStr(lesson.exampleTitle, 'Ejemplo Modelo en Escena', 180),
      exampleScript: clampStr(lesson.exampleScript, 'Ejemplo de aplicación.', 4000),
      practiceTitle: clampStr(lesson.practiceTitle, 'Práctica Guiada de 2 Minutos', 180),
      practiceInstructions: clampStr(
        lesson.practiceInstructions,
        'Practica en voz alta aplicando pausas claras.',
        2000
      ),
      practiceSeconds: Math.min(600, Math.max(30, Math.round(lesson.practiceSeconds || 120))),
      quiz: safeQuiz,
      status: 'pending',
      practiceCompleted: false,
      quizScore: 0,
      quizTotal: safeQuiz.length,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markCloudLessonPracticeDone(uid: string, lessonId: string): Promise<void> {
  const path = `users/${uid}/lessons/${lessonId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'lessons', lessonId), {
      practiceCompleted: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function completeCloudLessonQuiz(params: {
  uid: string;
  lessonId: string;
  quizScore: number;
  quizTotal: number;
  practiceCompleted: boolean;
}): Promise<void> {
  const { uid, lessonId, quizScore, quizTotal, practiceCompleted } = params;
  const path = `users/${uid}/lessons/${lessonId}`;
  try {
    const safeTotal = Math.min(10, Math.max(1, Math.round(quizTotal)));
    const safeScore = Math.min(safeTotal, Math.max(0, Math.round(quizScore)));

    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid, 'lessons', lessonId), {
      practiceCompleted: Boolean(practiceCompleted),
      quizScore: safeScore,
      quizTotal: safeTotal,
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid), {
      completedLessonsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudLesson(uid: string, lessonId: string): Promise<void> {
  const path = `users/${uid}/lessons/${lessonId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'lessons', lessonId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
