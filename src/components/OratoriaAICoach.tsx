import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  BookOpen,
  Mic,
  Globe,
  Gamepad2,
  MessageSquare,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  Cloud,
  CloudOff,
  SlidersHorizontal,
  GraduationCap,
  Clock,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  completeCloudLessonQuiz,
  createFirestoreSafeId,
  deleteCloudLesson,
  deleteCloudTutorSession,
  ensureStudentCloudProfile,
  loadCloudLessons,
  loadCloudSessionMessages,
  loadCloudTutorSessions,
  markCloudLessonPracticeDone,
  OratoriaLessonItem,
  OratoriaLevel,
  OratoriaScenario,
  readLocalLessons,
  readLocalSessionMessages,
  readLocalSessions,
  saveCloudLesson,
  saveCloudTutorTurn,
  StudentCloudProfile,
  TutorChatMessage,
  TutorChatSession,
  updateStudentCloudProfile,
  writeLocalLessons,
  writeLocalSessionMessages,
  writeLocalSessions,
} from '../lib/oratoriaTutorStorage';
import SpeechEditorialAnalyzer from './lab/SpeechEditorialAnalyzer';
import RhetoricalDictionaryAI from './lab/RhetoricalDictionaryAI';
import DeclamationAndEnglishLab from './lab/DeclamationAndEnglishLab';
import StudentArcadeGames from './lab/StudentArcadeGames';

export type LabModuleTab =
  | 'tutor'
  | 'analyzer'
  | 'dictionary'
  | 'declamation'
  | 'arcade';

type LessonStage = 'theory' | 'example' | 'practice' | 'quiz';
type LessonPanelMode = 'active' | 'library';
type LessonFilter = 'all' | 'pending' | 'completed';

const LEVEL_OPTIONS: OratoriaLevel[] = ['Inicial', 'Intermedio', 'Avanzado'];
const SCENARIO_OPTIONS: OratoriaScenario[] = [
  'Profesional',
  'Ventas',
  'Académico/Tesis',
  'Conferencia',
  'Debate',
  'Zoom/Podcast',
  'Brindis',
];

const QUICK_TUTOR_PROMPTS = [
  '¿Cómo superar los nervios en los primeros 30 segundos?',
  '¿Cómo abrir un discurso con fuerza sin leer papel?',
  '¿Cómo responder preguntas difíciles con el recurso A.V.R.?',
  '¿Cómo usar las pausas y la voz para sonar seguro?',
];

const INSTANT_LESSON_TOPICS = [
  'Superar el miedo escénico en los primeros 30 segundos',
  'Cómo estructurar una historia persuasiva en el Paso 7',
  'Manejo de objeciones difíciles con la técnica A.V.R.',
];

interface OratoriaAICoachProps {
  studentDisplayName?: string;
}

export default function OratoriaAICoach({ studentDisplayName }: OratoriaAICoachProps) {
  const { user, authReady, signInWithGoogle } = useAuth();
  const isCloudUser = Boolean(authReady && user && user.emailVerified);

  const [activeTab, setActiveTab] = useState<LabModuleTab>('tutor');
  const [showSettings, setShowSettings] = useState(false);

  // Student Profile State
  const [displayName, setDisplayName] = useState(
    studentDisplayName || user?.displayName || 'Estudiante AISO'
  );
  const [level, setLevel] = useState<OratoriaLevel>('Intermedio');
  const [scenario, setScenario] = useState<OratoriaScenario>('Profesional');
  const [completedCount, setCompletedCount] = useState(0);
  const [cloudProfileReady, setCloudProfileReady] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);

  // Tutor Chat Sessions & Messages
  const [sessions, setSessions] = useState<TutorChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>(() =>
    createFirestoreSafeId('ses')
  );
  const [messages, setMessages] = useState<TutorChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Lessons Library & Active Lesson Viewer
  const [lessons, setLessons] = useState<OratoriaLessonItem[]>([]);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [lessonPanelMode, setLessonPanelMode] = useState<LessonPanelMode>('active');
  const [lessonFilter, setLessonFilter] = useState<LessonFilter>('all');
  const [lessonStage, setLessonStage] = useState<LessonStage>('theory');
  const [isGeneratingLesson, setIsGeneratingLesson] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);

  // Guided Practice Timer State
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(120);
  const [timerRunning, setTimerRunning] = useState(false);

  // Interactive Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [isSavingLessonState, setIsSavingLessonState] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) || null;

  // Listen to external lab open / tab switch events from StudentPortal quick links
  useEffect(() => {
    const handleOpenLab = (e: Event) => {
      const custom = e as CustomEvent<{ tab?: LabModuleTab }>;
      if (custom.detail?.tab) {
        setActiveTab(custom.detail.tab);
      } else {
        setActiveTab('tutor');
      }
    };
    window.addEventListener('aiso-open-oratoria-lab', handleOpenLab);
    return () =>
      window.removeEventListener('aiso-open-oratoria-lab', handleOpenLab);
  }, []);

  // Scroll chat to bottom on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isSendingChat]);

  // Reset practice timer and quiz UI whenever active lesson changes
  useEffect(() => {
    if (activeLesson) {
      setTimerSecondsLeft(activeLesson.practiceSeconds || 120);
      setTimerRunning(false);
      setQuizAnswers({});
      setQuizSubmitted(activeLesson.status === 'completed');
    }
  }, [activeLesson?.id]);

  // Countdown tick for guided practice
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Load Data from Firebase Firestore (for Google users) or localStorage fallback
  useEffect(() => {
    let cancelled = false;

    async function bootstrapData() {
      setCloudError(null);

      if (isCloudUser && user) {
        try {
          const profile: StudentCloudProfile = await ensureStudentCloudProfile(user.uid, {
            displayName: user.displayName || studentDisplayName || 'Estudiante AISO',
            level: 'Intermedio',
            scenario: 'Profesional',
          });
          if (cancelled) return;

          setDisplayName(profile.displayName);
          setLevel(profile.level);
          setScenario(profile.scenario);
          setCompletedCount(profile.completedLessonsCount);
          setCloudProfileReady(true);

          const [cloudSessions, cloudLessons] = await Promise.all([
            loadCloudTutorSessions(user.uid),
            loadCloudLessons(user.uid),
          ]);
          if (cancelled) return;

          setSessions(cloudSessions);
          setLessons(cloudLessons);

          if (cloudSessions.length > 0) {
            const firstSession = cloudSessions[0];
            setActiveSessionId(firstSession.id);
            const loadedMsgs = await loadCloudSessionMessages(user.uid, firstSession.id);
            if (!cancelled) {
              setMessages(loadedMsgs);
            }
          } else {
            setActiveSessionId(createFirestoreSafeId('ses'));
            setMessages([]);
          }

          if (cloudLessons.length > 0) {
            setActiveLessonId(cloudLessons[0].id);
          }
        } catch (err: any) {
          if (cancelled) return;
          setCloudProfileReady(false);
          setCloudError(
            err?.message?.includes('emailVerified')
              ? 'Verifica tu correo de Google para sincronizar con Firebase.'
              : 'No se pudo cargar tu historial desde Firebase. Puedes continuar trabajando localmente.'
          );
          const localSessions = readLocalSessions();
          const localLessons = readLocalLessons();
          setSessions(localSessions);
          setLessons(localLessons);
          if (localSessions.length > 0) {
            setActiveSessionId(localSessions[0].id);
            setMessages(readLocalSessionMessages(localSessions[0].id));
          }
          if (localLessons.length > 0) {
            setActiveLessonId(localLessons[0].id);
          }
        }
      } else {
        setCloudProfileReady(false);
        const localSessions = readLocalSessions();
        const localLessons = readLocalLessons();
        setSessions(localSessions);
        setLessons(localLessons);
        if (localSessions.length > 0) {
          setActiveSessionId(localSessions[0].id);
          setMessages(readLocalSessionMessages(localSessions[0].id));
        }
        if (localLessons.length > 0) {
          setActiveLessonId(localLessons[0].id);
        }
      }
    }

    void bootstrapData();
    return () => {
      cancelled = true;
    };
  }, [isCloudUser, user?.uid, studentDisplayName]);

  const handleSaveProfileSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowSettings(false);
    if (isCloudUser && user && cloudProfileReady) {
      try {
        await updateStudentCloudProfile(user.uid, {
          displayName,
          level,
          scenario,
        });
        setCloudNotice('Preferencias guardadas en Firebase.');
        setTimeout(() => setCloudNotice(null), 2500);
      } catch {
        setCloudError('No se pudieron actualizar tus preferencias en Firebase.');
      }
    }
  };

  const handleStartNewSession = () => {
    const freshId = createFirestoreSafeId('ses');
    setActiveSessionId(freshId);
    setMessages([]);
    setChatError(null);
  };

  const handleSelectSession = async (session: TutorChatSession) => {
    setActiveSessionId(session.id);
    setLevel(session.level);
    setScenario(session.scenario);
    setChatError(null);
    if (isCloudUser && user) {
      try {
        const msgs = await loadCloudSessionMessages(user.uid, session.id);
        setMessages(msgs);
      } catch {
        setMessages(readLocalSessionMessages(session.id));
      }
    } else {
      setMessages(readLocalSessionMessages(session.id));
    }
  };

  const handleDeleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const remaining = sessions.filter((s) => s.id !== sessionId);
    setSessions(remaining);
    if (!isCloudUser) {
      writeLocalSessions(remaining);
    } else if (user) {
      try {
        await deleteCloudTutorSession(user.uid, sessionId);
      } catch {
        // continue gracefully
      }
    }

    if (activeSessionId === sessionId) {
      if (remaining.length > 0) {
        void handleSelectSession(remaining[0]);
      } else {
        handleStartNewSession();
      }
    }
  };

  const handleSendTutorQuestion = async (customText?: string) => {
    const text = (customText !== undefined ? customText : inputMessage).trim();
    if (!text || isSendingChat) return;

    if (customText === undefined) {
      setInputMessage('');
    }
    setChatError(null);

    const userMsg: TutorChatMessage = {
      id: createFirestoreSafeId('msg'),
      role: 'user',
      text,
      suggestedTopic: '',
      suggestedQuestions: [],
      createdAtMs: Date.now(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsSendingChat(true);

    try {
      const res = await fetch('/api/oratoria-ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          speakerName: displayName,
          level,
          scenario,
          history: updatedMessages.slice(-8).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Error al consultar al Tutor AISO.');
      }

      const assistantMsg: TutorChatMessage = {
        id: createFirestoreSafeId('msg'),
        role: 'assistant',
        text: String(data.reply || ''),
        suggestedTopic: String(data.suggestedTopic || text).slice(0, 160),
        suggestedQuestions: Array.isArray(data.suggestedQuestions)
          ? data.suggestedQuestions.slice(0, 3)
          : [],
        createdAtMs: Date.now() + 1,
      };

      const finalMessages = [...updatedMessages, assistantMsg];
      setMessages(finalMessages);

      const existingSession = sessions.find((s) => s.id === activeSessionId);
      const isNewSession = !existingSession;
      const sessionTitle =
        existingSession?.title ||
        (assistantMsg.suggestedTopic || text).slice(0, 90);

      const updatedSessionObj: TutorChatSession = {
        id: activeSessionId,
        title: sessionTitle,
        topic: assistantMsg.suggestedTopic || text.slice(0, 120),
        level,
        scenario,
        messageCount: finalMessages.length,
        lastPreview: assistantMsg.text.slice(0, 160),
        updatedAtMs: Date.now(),
      };

      const nextSessions = [
        updatedSessionObj,
        ...sessions.filter((s) => s.id !== activeSessionId),
      ].slice(0, 20);
      setSessions(nextSessions);

      if (isCloudUser && user && cloudProfileReady) {
        await saveCloudTutorTurn({
          uid: user.uid,
          sessionId: activeSessionId,
          isNewSession,
          sessionTitle,
          topic: updatedSessionObj.topic,
          level,
          scenario,
          nextMessageCount: finalMessages.length,
          userMsg,
          assistantMsg,
        });
      } else {
        writeLocalSessions(nextSessions);
        writeLocalSessionMessages(activeSessionId, finalMessages);
      }
    } catch (err: any) {
      setChatError(
        err?.message || 'No pudimos conectar con el Tutor AISO. Intenta nuevamente.'
      );
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleGenerateLesson = useCallback(
    async (topicToBuild: string) => {
      const cleanTopic = topicToBuild.trim();
      if (!cleanTopic || isGeneratingLesson) return;

      setIsGeneratingLesson(true);
      setLessonError(null);
      setLessonPanelMode('active');
      setLessonStage('theory');

      try {
        const res = await fetch('/api/oratoria-ai/lesson', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: cleanTopic,
            speakerName: displayName,
            level,
            scenario,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'No se pudo generar la lección.');
        }

        const quizItems = Array.isArray(data.quiz) ? data.quiz.slice(0, 4) : [];
        const newLesson: OratoriaLessonItem = {
          id: createFirestoreSafeId('les'),
          title: String(data.title || cleanTopic).slice(0, 180),
          topic: String(data.topic || cleanTopic).slice(0, 220),
          level,
          scenario,
          durationMinutes: Number(data.durationMinutes) || 8,
          theorySummary: String(data.theorySummary || ''),
          theoryKeyPoints: Array.isArray(data.theoryKeyPoints)
            ? data.theoryKeyPoints.slice(0, 5)
            : [],
          commonMistake: String(data.commonMistake || ''),
          exampleTitle: String(data.exampleTitle || 'Ejemplo Aplicado AISO'),
          exampleScript: String(data.exampleScript || ''),
          practiceTitle: String(data.practiceTitle || 'Práctica Guiada'),
          practiceInstructions: String(data.practiceInstructions || ''),
          practiceSeconds: Math.min(300, Math.max(60, Number(data.practiceSeconds) || 120)),
          quiz: quizItems,
          status: 'pending',
          practiceCompleted: false,
          quizScore: 0,
          quizTotal: Math.max(1, quizItems.length),
          createdAtMs: Date.now(),
          updatedAtMs: Date.now(),
        };

        const nextLessons = [newLesson, ...lessons];
        setLessons(nextLessons);
        setActiveLessonId(newLesson.id);
        setQuizAnswers({});
        setQuizSubmitted(false);
        setTimerSecondsLeft(newLesson.practiceSeconds);
        setTimerRunning(false);

        if (isCloudUser && user && cloudProfileReady) {
          await saveCloudLesson(user.uid, newLesson);
          setCloudNotice('Lección guardada en tu biblioteca de Firebase.');
          setTimeout(() => setCloudNotice(null), 2500);
        } else {
          writeLocalLessons(nextLessons);
        }
      } catch (err: any) {
        setLessonError(
          err?.message || 'Error al generar la lección. Intenta con otro tema.'
        );
      } finally {
        setIsGeneratingLesson(false);
      }
    },
    [isGeneratingLesson, displayName, level, scenario, lessons, isCloudUser, user, cloudProfileReady]
  );

  const handleMarkPracticeComplete = async () => {
    if (!activeLesson || activeLesson.practiceCompleted || activeLesson.status === 'completed') {
      return;
    }
    setIsSavingLessonState(true);
    try {
      const updated = lessons.map((l) =>
        l.id === activeLesson.id ? { ...l, practiceCompleted: true, updatedAtMs: Date.now() } : l
      );
      setLessons(updated);

      if (isCloudUser && user && cloudProfileReady) {
        await markCloudLessonPracticeDone(user.uid, activeLesson.id);
      } else {
        writeLocalLessons(updated);
      }
    } finally {
      setIsSavingLessonState(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeLesson || activeLesson.status === 'completed') return;
    const total = activeLesson.quiz.length;
    if (Object.keys(quizAnswers).length < total) return;

    let score = 0;
    activeLesson.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) {
        score += 1;
      }
    });

    setIsSavingLessonState(true);
    try {
      const updated = lessons.map((l) =>
        l.id === activeLesson.id
          ? {
              ...l,
              status: 'completed' as const,
              quizScore: score,
              quizTotal: total,
              practiceCompleted: true,
              updatedAtMs: Date.now(),
            }
          : l
      );
      setLessons(updated);
      setQuizSubmitted(true);
      setCompletedCount((prev) => prev + 1);

      if (isCloudUser && user && cloudProfileReady) {
        await completeCloudLessonQuiz({
          uid: user.uid,
          lessonId: activeLesson.id,
          quizScore: score,
          quizTotal: total,
          practiceCompleted: true,
        });
        setCloudNotice('Progreso del quiz guardado en Firebase.');
        setTimeout(() => setCloudNotice(null), 2500);
      } else {
        writeLocalLessons(updated);
      }
    } finally {
      setIsSavingLessonState(false);
    }
  };

  const handleDeleteLesson = async (lessonId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = lessons.filter((l) => l.id !== lessonId);
    setLessons(next);
    if (activeLessonId === lessonId) {
      setActiveLessonId(next[0]?.id || null);
    }
    if (isCloudUser && user) {
      try {
        await deleteCloudLesson(user.uid, lessonId);
      } catch {
        // continue gracefully
      }
    } else {
      writeLocalLessons(next);
    }
  };

  const handleCopyScript = () => {
    if (!activeLesson) return;
    navigator.clipboard.writeText(activeLesson.exampleScript);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const filteredLessons = lessons.filter((l) => {
    if (lessonFilter === 'all') return true;
    return l.status === lessonFilter;
  });

  const pendingLessonsCount = lessons.filter((l) => l.status === 'pending').length;
  const completedLessonsListCount = lessons.filter((l) => l.status === 'completed').length;

  return (
    <div className="mb-14 space-y-6">
      {/* Main Studio Header + Tab Navigation */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 sm:p-7 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Centro de Entrenamiento con IA · Academia AISO
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              AISO Tutor de Oratoria y Lecciones Prácticas
            </h3>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              <span>Orador(a): <strong className="text-slate-800 dark:text-slate-200">{displayName}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Nivel {level}</span>
              <span aria-hidden="true">·</span>
              <span>Escenario {scenario}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {completedCount || completedLessonsListCount} lecciones completadas
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isCloudUser ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-900/60 whitespace-nowrap">
                <Cloud className="w-4 h-4" />
                <span>Sincronizado con Firebase</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <CloudOff className="w-4 h-4" />
                <span>Conectar Google para guardar en la nube</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                showSettings
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-500'
                  : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Ajustar Nivel</span>
            </button>
          </div>
        </div>

        {/* Inline Student Context Settings Drawer */}
        {showSettings && (
          <form
            onSubmit={handleSaveProfileSettings}
            className="px-6 py-5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
          >
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Tu nombre en escena
              </label>
              <input
                type="text"
                maxLength={100}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Nivel actual
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as OratoriaLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                {LEVEL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Escenario principal
              </label>
              <select
                value={scenario}
                onChange={(e) => setScenario(e.target.value as OratoriaScenario)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                {SCENARIO_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:opacity-90 text-white text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              Guardar Preferencias
            </button>
          </form>
        )}

        {/* Notifications */}
        {(cloudNotice || cloudError) && (
          <div className="px-6 py-2.5 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs font-medium">
            {cloudNotice ? (
              <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {cloudNotice}
              </span>
            ) : (
              <span className="text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                {cloudError}
              </span>
            )}
          </div>
        )}

        {/* Top Segmented Module Tabs: Tutor & Lecciones FIRST + Secondary Tools */}
        <div className="px-6 py-3 bg-slate-50/70 dark:bg-slate-950/40 flex items-center gap-2 overflow-x-auto">
          {[
            {
              id: 'tutor' as LabModuleTab,
              label: 'Tutor y Lecciones',
              icon: <MessageSquare className="w-4 h-4" />,
            },
            {
              id: 'analyzer' as LabModuleTab,
              label: 'Analizador por Voz',
              icon: <Mic className="w-4 h-4" />,
            },
            {
              id: 'dictionary' as LabModuleTab,
              label: 'Diccionario Retórico',
              icon: <BookOpen className="w-4 h-4" />,
            },
            {
              id: 'declamation' as LabModuleTab,
              label: 'Declamación y Trabalenguas',
              icon: <Globe className="w-4 h-4" />,
            },
            {
              id: 'arcade' as LabModuleTab,
              label: 'Arcade de Práctica',
              icon: <Gamepad2 className="w-4 h-4" />,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* =====================================================================
          TAB 1 (PRIMARY): AISO TUTOR DE ORATORIA + GENERADOR DE LECCIONES
         ===================================================================== */}
      {activeTab === 'tutor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT ZONE (5 cols): Conversational AISO Tutor */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
            {/* Tutor Session Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Chat con AISO Tutor
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pregunta cualquier tema de oratoria o pide crear una lección
                </p>
              </div>
              <button
                type="button"
                onClick={handleStartNewSession}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nueva consulta</span>
              </button>
            </div>

            {/* Saved Sessions Strip (if any) */}
            {sessions.length > 0 && (
              <div className="px-5 py-2.5 bg-slate-50/70 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide shrink-0">
                  Historial:
                </span>
                {sessions.slice(0, 6).map((ses) => (
                  <div
                    key={ses.id}
                    onClick={() => void handleSelectSession(ses)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer shrink-0 max-w-[170px] transition-colors ${
                      activeSessionId === ses.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    <span className="truncate">{ses.title}</span>
                    <button
                      type="button"
                      onClick={(e) => void handleDeleteSession(ses.id, e)}
                      aria-label="Eliminar sesión"
                      className="opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Chat Messages Scroll Container */}
            <div
              ref={chatContainerRef}
              className="p-5 space-y-4 h-[430px] overflow-y-auto bg-slate-50/40 dark:bg-slate-950/30"
            >
              {messages.length === 0 ? (
                <div className="space-y-4 py-4">
                  <div className="space-y-1.5">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Hola, {displayName}. ¿Qué tema de oratoria quieres dominar hoy?
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Escríbeme tu duda sobre voz, nervios, lenguaje corporal, estructura de discursos o manejo de público. También puedes convertir cualquier tema en una lección completa con teoría, ejemplo, práctica y quiz.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Preguntas rápidas para comenzar:
                    </p>
                    <div className="space-y-2">
                      {QUICK_TUTOR_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void handleSendTutorQuestion(q)}
                          className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <span>{q}</span>
                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    } space-y-2`}
                  >
                    <div
                      className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.role === 'assistant' && (
                      <div className="max-w-[92%] space-y-2">
                        {msg.suggestedTopic && (
                          <button
                            type="button"
                            disabled={isGeneratingLesson}
                            onClick={() => void handleGenerateLesson(msg.suggestedTopic)}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <GraduationCap className="w-4 h-4 shrink-0" />
                            <span>
                              Generar lección completa: {msg.suggestedTopic}
                            </span>
                          </button>
                        )}

                        {msg.suggestedQuestions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {msg.suggestedQuestions.map((sq) => (
                              <button
                                key={sq}
                                type="button"
                                disabled={isSendingChat}
                                onClick={() => void handleSendTutorQuestion(sq)}
                                className="text-left px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                              >
                                {sq}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}

              {isSendingChat && (
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 py-2">
                  <span>AISO Tutor está preparando una respuesta práctica...</span>
                </div>
              )}

              {chatError && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{chatError}</span>
                </div>
              )}
            </div>

            {/* Chat Input & Dual Actions: Preguntar OR Crear Lección */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendTutorQuestion();
              }}
              className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5"
            >
              <textarea
                rows={2}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendTutorQuestion();
                  }
                }}
                placeholder="Escribe tu pregunta o un tema de oratoria (ej. cómo proyectar la voz sin forzarla)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 resize-none"
              />

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={!inputMessage.trim() || isGeneratingLesson}
                  onClick={() => void handleGenerateLesson(inputMessage)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Crear lección del tema</span>
                </button>

                <button
                  type="submit"
                  disabled={!inputMessage.trim() || isSendingChat}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Preguntar</span>
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT ZONE (7 cols): Full Lesson Stage (Theory, Example, Practice, Quiz) & Library */}
          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            {/* Lesson Panel Top Bar */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setLessonPanelMode('active')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    lessonPanelMode === 'active'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Lección Activa
                </button>
                <button
                  type="button"
                  onClick={() => setLessonPanelMode('library')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    lessonPanelMode === 'library'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Mis Lecciones ({lessons.length})
                </button>
              </div>

              {activeLesson && lessonPanelMode === 'active' && (
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span>{activeLesson.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeLesson.scenario}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activeLesson.durationMinutes} min</span>
                </div>
              )}
            </div>

            {lessonError && (
              <div className="m-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{lessonError}</span>
              </div>
            )}

            {/* MODE A: SAVED LESSONS LIBRARY */}
            {lessonPanelMode === 'library' ? (
              <div className="p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    {[
                      { id: 'all' as LessonFilter, label: `Todas (${lessons.length})` },
                      {
                        id: 'pending' as LessonFilter,
                        label: `En progreso (${pendingLessonsCount})`,
                      },
                      {
                        id: 'completed' as LessonFilter,
                        label: `Completadas (${completedLessonsListCount})`,
                      },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setLessonFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap tabular-nums ${
                          lessonFilter === f.id
                            ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredLessons.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <GraduationCap className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                      Aún no tienes lecciones en esta categoría.
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Pregúntale al Tutor a la izquierda y pulsa «Generar lección completa» para comenzar.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredLessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        onClick={() => {
                          setActiveLessonId(lesson.id);
                          setLessonPanelMode('active');
                          setLessonStage('theory');
                        }}
                        className={`p-4 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                          activeLessonId === lesson.id
                            ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <h5 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                            {lesson.title}
                          </h5>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                            <span>{lesson.level}</span>
                            <span aria-hidden="true">·</span>
                            <span>{lesson.scenario}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                lesson.status === 'completed'
                                  ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                  : 'text-amber-600 dark:text-amber-400 font-semibold'
                              }
                            >
                              {lesson.status === 'completed'
                                ? `Completada (${lesson.quizScore}/${lesson.quizTotal} en quiz)`
                                : 'Pendiente de quiz'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            Abrir
                          </span>
                          <button
                            type="button"
                            onClick={(e) => void handleDeleteLesson(lesson.id, e)}
                            aria-label="Eliminar lección"
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : isGeneratingLesson ? (
              /* MODE B1: LOADING GENERATED LESSON */
              <div className="p-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto animate-spin">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Diseñando tu lección completa...
                  </h4>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Preparando la teoría AISO, un ejemplo modelo en escena, tu ejercicio práctico con cronómetro y un quiz interactivo.
                  </p>
                </div>
              </div>
            ) : !activeLesson ? (
              /* MODE B2: ZERO-STATE WHEN NO LESSON IS SELECTED */
              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-2">
                  <h4 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                    Tu estudio de lecciones prácticas
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                    Cada lección generada por AISO Tutor incluye cuatro etapas guiadas: <strong>Teoría clara</strong>, <strong>Ejemplo modelo</strong>, <strong>Práctica con cronómetro</strong> y <strong>Quiz de comprobación</strong> guardado en tu cuenta.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Genera tu primera lección con un clic:
                  </p>
                  <div className="grid gap-2.5">
                    {INSTANT_LESSON_TOPICS.map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => void handleGenerateLesson(topic)}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 bg-slate-50/70 dark:bg-slate-950/40 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                      >
                        <div>
                          <span className="text-sm font-bold text-slate-900 dark:text-white block">
                            {topic}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            Teoría · Ejemplo · Práctica guiada · Quiz interactivo
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* MODE B3: ACTIVE 4-STAGE LESSON VIEWER */
              <div className="p-6 space-y-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        activeLesson.status === 'completed'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-indigo-600 dark:text-indigo-400'
                      }`}
                    >
                      {activeLesson.status === 'completed'
                        ? `Lección completada · Puntaje Quiz: ${activeLesson.quizScore}/${activeLesson.quizTotal}`
                        : 'Lección en curso'}
                    </span>
                  </div>

                  <h4 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                    {activeLesson.title}
                  </h4>

                  {/* 4 Stage Stepper Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                    {[
                      { id: 'theory' as LessonStage, label: '01. Teoría' },
                      { id: 'example' as LessonStage, label: '02. Ejemplo' },
                      {
                        id: 'practice' as LessonStage,
                        label: activeLesson.practiceCompleted ? '03. Práctica ✓' : '03. Práctica',
                      },
                      {
                        id: 'quiz' as LessonStage,
                        label:
                          activeLesson.status === 'completed'
                            ? `04. Quiz (${activeLesson.quizScore}/${activeLesson.quizTotal})`
                            : '04. Quiz',
                      },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setLessonStage(st.id)}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                          lessonStage === st.id
                            ? 'bg-slate-900 dark:bg-indigo-600 text-white border-slate-900 dark:border-indigo-500'
                            : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* STAGE 1: THEORY */}
                {lessonStage === 'theory' && (
                  <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="space-y-2.5">
                      <h5 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Fundamento Práctico AISO
                      </h5>
                      <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {activeLesson.theorySummary}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <h5 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Puntos Clave para Aplicar
                      </h5>
                      <ul className="space-y-2">
                        {activeLesson.theoryKeyPoints.map((pt, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                          >
                            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 pt-0.5 tabular-nums">
                              0{i + 1}.
                            </span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 space-y-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 block">
                        Error frecuente a evitar
                      </span>
                      <p className="text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                        {activeLesson.commonMistake}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => setLessonStage('example')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                      >
                        <span>Ver Ejemplo Modelo</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STAGE 2: EXAMPLE MODEL */}
                {lessonStage === 'example' && (
                  <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-3">
                      <h5 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {activeLesson.exampleTitle}
                      </h5>
                      <button
                        type="button"
                        onClick={handleCopyScript}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        {copiedScript ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copiado</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar guion</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                      <p className="font-serif text-base text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-line">
                        {activeLesson.exampleScript}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setLessonStage('theory')}
                        className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Volver a Teoría
                      </button>
                      <button
                        type="button"
                        onClick={() => setLessonStage('practice')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                      >
                        <span>Ir a Práctica Guiada</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STAGE 3: GUIDED PRACTICE WITH TIMER */}
                {lessonStage === 'practice' && (
                  <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="space-y-2">
                      <h5 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {activeLesson.practiceTitle}
                      </h5>
                      <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                        {activeLesson.practiceInstructions}
                      </p>
                    </div>

                    {/* Interactive Practice Timer Deck */}
                    <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
                            Cronómetro de Ensayo en Voz Alta
                          </span>
                          <span className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                            {formatTimer(timerSecondsLeft)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setTimerRunning((prev) => !prev)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          {timerRunning ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>Pausar</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>Iniciar</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTimerRunning(false);
                            setTimerSecondsLeft(activeLesson.practiceSeconds || 120);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reiniciar</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={activeLesson.practiceCompleted || isSavingLessonState}
                        onClick={() => void handleMarkPracticeComplete()}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          activeLesson.practiceCompleted
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {activeLesson.practiceCompleted
                            ? 'Práctica marcada como realizada'
                            : 'Marcar práctica realizada'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setLessonStage('quiz')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                      >
                        <span>Pasar al Quiz</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* STAGE 4: INTERACTIVE QUIZ */}
                {lessonStage === 'quiz' && (
                  <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Comprobación Práctica del Tema
                      </h5>
                      {(quizSubmitted || activeLesson.status === 'completed') && (
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          Resultado: {activeLesson.quizScore}/{activeLesson.quizTotal} aciertos
                        </span>
                      )}
                    </div>

                    <div className="space-y-5">
                      {activeLesson.quiz.map((q, qIdx) => {
                        const selectedIdx = quizAnswers[qIdx];
                        const showFeedback =
                          quizSubmitted || activeLesson.status === 'completed';
                        return (
                          <div
                            key={qIdx}
                            className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-3"
                          >
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              <span className="tabular-nums text-indigo-600 dark:text-indigo-400 mr-1.5">
                                0{qIdx + 1}.
                              </span>
                              {q.question}
                            </p>

                            <div className="space-y-2">
                              {q.options.map((opt, oIdx) => {
                                const isSelected = selectedIdx === oIdx;
                                const isCorrectOption = oIdx === q.correctIndex;
                                let optionStyle =
                                  'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400';

                                if (showFeedback) {
                                  if (isCorrectOption) {
                                    optionStyle =
                                      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                                  } else if (isSelected && !isCorrectOption) {
                                    optionStyle =
                                      'bg-rose-50 dark:bg-rose-950/40 border-rose-400 text-rose-900 dark:text-rose-200';
                                  }
                                } else if (isSelected) {
                                  optionStyle =
                                    'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-600 text-indigo-900 dark:text-indigo-200 font-semibold';
                                }

                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    disabled={showFeedback}
                                    onClick={() =>
                                      setQuizAnswers((prev) => ({
                                        ...prev,
                                        [qIdx]: oIdx,
                                      }))
                                    }
                                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors flex items-center justify-between gap-2 cursor-pointer ${optionStyle}`}
                                  >
                                    <span>{opt}</span>
                                    {showFeedback && isCorrectOption && (
                                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                                        <CheckCircle2 className="w-4 h-4" />
                                        Correcta
                                      </span>
                                    )}
                                    {showFeedback && isSelected && !isCorrectOption && (
                                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300 shrink-0">
                                        <AlertCircle className="w-4 h-4" />
                                        Revisar
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>

                            {showFeedback && (
                              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                                <strong>Explicación:</strong> {q.explanation}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {activeLesson.status !== 'completed' && !quizSubmitted && (
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          Respondidas: {Object.keys(quizAnswers).length} de{' '}
                          {activeLesson.quiz.length}
                        </span>
                        <button
                          type="button"
                          disabled={
                            Object.keys(quizAnswers).length < activeLesson.quiz.length ||
                            isSavingLessonState
                          }
                          onClick={() => void handleSubmitQuiz()}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Comprobar respuestas y completar</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          SECONDARY LAB TOOLS IN CLEAN TABS
         ===================================================================== */}
      {activeTab === 'analyzer' && (
        <SpeechEditorialAnalyzer
          profile={{
            speakerName: displayName,
            level,
            scenario,
            currentTopic: activeLesson?.topic || 'Oratoria con propósito y liderazgo',
          }}
        />
      )}

      {activeTab === 'dictionary' && <RhetoricalDictionaryAI />}

      {activeTab === 'declamation' && <DeclamationAndEnglishLab />}

      {activeTab === 'arcade' && <StudentArcadeGames />}
    </div>
  );
}
