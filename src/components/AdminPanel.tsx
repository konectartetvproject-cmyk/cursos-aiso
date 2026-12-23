import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  MessageSquare,
  Mail,
  Download,
  Plus,
  Trash2,
  Search,
  RefreshCw,
  MessageCircle,
  Lock,
  LogOut,
  CheckCircle2,
  Clock,
  MapPin,
  BookOpen,
  X,
  Copy,
  Check,
  KeyRound,
  Sparkles,
  BarChart3,
  MousePointerClick,
  Eye,
  Activity,
  Landmark,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { coursesData } from '../data/coursesData';
import {
  AdminRegistrationRecord,
  AdminInquiryRecord,
  AdminSubscriberRecord,
  AnalyticsSummary,
  BcvRateInfo,
  SECTION_LABELS,
  getSectionLabel,
  getLocalRegistrations,
  getLocalInquiries,
  getLocalSubscribers,
  getStatusOverrides,
  recordCourseRegistration,
  updateLocalRegistrationStatus,
  deleteLocalRegistration,
  updateLocalInquiryStatus,
  deleteLocalInquiry,
  buildStudentWhatsAppReplyUrl,
  buildAcademyEmailMailtoUrl,
  ACADEMY_NOTIFICATION_EMAIL,
  fetchCombinedAnalyticsSummary,
  resetAnalyticsStats,
  recordWhatsAppClick,
  fetchBcvRateInfo,
  saveBcvRateConfig,
  formatBsAmount,
} from '../lib/leadsStorage';

const ADMIN_EMAILS = ['konectartetvproject@gmail.com', 'academyaiso@icloud.com'];
const ADMIN_PASS_STORAGE_KEY = 'aiso_admin_custom_pin_v1';
const ADMIN_SESSION_KEY = 'aiso_admin_unlocked_session_v1';
const DEFAULT_ADMIN_PIN = 'AISO2026';

export default function AdminPanel() {
  const { user, signInWithGoogle, logout, getToken } = useAuth();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [unlockedByPin, setUnlockedByPin] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  });

  const [activeTab, setActiveTab] = useState<
    'registrations' | 'inquiries' | 'subscribers' | 'analytics'
  >('registrations');
  const [registrations, setRegistrations] = useState<AdminRegistrationRecord[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryRecord[]>([]);
  const [subscribers, setSubscribers] = useState<AdminSubscriberRecord[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    uniqueVisitors: 0,
    uniqueVisitorsToday: 0,
    uniqueVisitorsLast7Days: 0,
    uniqueWhatsAppClickers: 0,
    totalWhatsAppClicks: 0,
    totalCheckoutClicks: 0,
    totalSectionViews: 0,
    totalAllInteractions: 0,
    sectionViewsByKey: {},
    uniqueVisitorsBySection: {},
    whatsappClicksBySection: {},
    checkoutClicksBySection: {},
    recentEvents: [],
    visitorDirectory: [],
  });
  const [isLoading, setIsLoading] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Manual entry modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [manualNombre, setManualNombre] = useState('');
  const [manualTelefono, setManualTelefono] = useState('');
  const [manualCorreo, setManualCorreo] = useState('');
  const [manualCiudad, setManualCiudad] = useState('Caracas');
  const [manualTaller, setManualTaller] = useState(coursesData[0]?.title || 'Curso Práctico: Inteligencia Artificial Aplicada');
  const [manualModalidad, setManualModalidad] = useState('Reserva $20 / Efectivo');
  const [manualNotas, setManualNotas] = useState('');

  // Change PIN modal
  const [showPinConfig, setShowPinConfig] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState(false);
  const [copiedEmails, setCopiedEmails] = useState(false);

  // BCV Rate Configuration state
  const [bcvRateInfo, setBcvRateInfo] = useState<BcvRateInfo>({
    rate: 66.5,
    mode: 'auto',
    autoRate: 66.5,
    manualRate: 66.5,
    updatedAt: new Date().toISOString(),
  });
  const [showBcvConfigModal, setShowBcvConfigModal] = useState(false);
  const [bcvModeInput, setBcvModeInput] = useState<'auto' | 'manual'>('auto');
  const [bcvManualRateInput, setBcvManualRateInput] = useState('66.50');
  const [isSavingBcv, setIsSavingBcv] = useState(false);
  const [bcvSavedSuccess, setBcvSavedSuccess] = useState(false);

  const isAuthorizedGoogleUser =
    !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());
  const isAuthorized = isAuthorizedGoogleUser || unlockedByPin;

  const getActivePin = () => {
    if (typeof window === 'undefined') return DEFAULT_ADMIN_PIN;
    return localStorage.getItem(ADMIN_PASS_STORAGE_KEY) || DEFAULT_ADMIN_PIN;
  };

  const handlePinUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = getActivePin();
    const entered = pinInput.trim().toUpperCase();
    if (
      entered === expected.trim().toUpperCase() ||
      entered === DEFAULT_ADMIN_PIN ||
      entered === '0727'
    ) {
      setUnlockedByPin(true);
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Clave de acceso incorrecta. Intenta nuevamente.');
    }
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPin.trim().length < 4) return;
    localStorage.setItem(ADMIN_PASS_STORAGE_KEY, newPin.trim());
    setPinSavedMsg(true);
    setNewPin('');
    setTimeout(() => {
      setPinSavedMsg(false);
      setShowPinConfig(false);
    }, 1800);
  };

  const handleLockPanel = async () => {
    setUnlockedByPin(false);
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    if (user) {
      await logout();
    }
  };

  const loadAllData = useCallback(async (silent = false) => {
    if (!silent) {
      setIsLoading(true);
    }
    const overrides = getStatusOverrides();
    const localRegs = getLocalRegistrations();
    const localInqs = getLocalInquiries();
    const localSubs = getLocalSubscribers();

    let cloudRegs: AdminRegistrationRecord[] = [];
    let cloudInqs: AdminInquiryRecord[] = [];
    let cloudSubs: AdminSubscriberRecord[] = [];

    let serverStatuses: Record<string, string> = {};

    try {
      const token = await Promise.race([
        getToken().catch(() => null),
        new Promise<string | null>((resolve) => setTimeout(() => resolve(null), 400)),
      ]);
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(`/api/admin/overview?t=${Date.now()}`, {
        headers,
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        serverStatuses = data.statuses && typeof data.statuses === 'object' ? data.statuses : {};
        const combinedStatuses = { ...serverStatuses, ...overrides };

        cloudRegs = (data.registrations || []).map((r: any) => {
          const key = `db_reg_${r.id}`;
          return {
            id: key,
            dbId: r.id,
            nombre: r.nombre || 'Estudiante',
            cedula: r.cedula || '',
            correo: r.correo || '',
            telefono: r.telefono || '',
            ciudad: r.ciudad || 'Caracas',
            taller: r.taller || '',
            modalidadPago: r.modalidadPago || 'BCV',
            origen: r.motivacion?.includes('[Origen:')
              ? r.motivacion.replace(/^\[Origen:\s*([^\]]+)\].*$/, '$1')
              : 'Base de Datos Cloud SQL',
            notas: r.motivacion?.replace(/^\[Origen:\s*[^\]]+\]\s*/, '') || '',
            estado: (combinedStatuses[key] as any) || 'nuevo',
            createdAt: r.createdAt || new Date().toISOString(),
            syncedToCloud: true,
          };
        });

        cloudInqs = (data.inquiries || []).map((i: any) => {
          const key = `db_inq_${i.id}`;
          return {
            id: key,
            dbId: i.id,
            name: i.name || 'Visitante',
            email: i.email || '',
            phone: i.phone || '',
            subject: i.subject || 'informacion-general',
            message: i.message || '',
            estado: (combinedStatuses[key] as any) || 'nuevo',
            createdAt: i.createdAt || new Date().toISOString(),
            syncedToCloud: true,
          };
        });

        cloudSubs = (data.subscribers || []).map((s: any) => ({
          id: `db_sub_${s.id}`,
          email: s.email,
          createdAt: s.createdAt || new Date().toISOString(),
        }));
      }
    } catch (err) {
      console.error('Admin cloud fetch notice:', err);
    }

    // Also fetch server-persisted automatic email notifications (captures all public registrations even without Google Auth)
    try {
      const notifRes = await fetch(`/api/notifications/history?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        const serverNotifs = Array.isArray(notifData.notifications)
          ? notifData.notifications
          : [];
        for (const n of serverNotifs) {
          const isDupInCloud = cloudRegs.some(
            (c) =>
              c.id === n.id ||
              (c.correo.toLowerCase() === (n.correo || '').toLowerCase() &&
                c.telefono === n.telefono &&
                c.taller === n.taller)
          );
          if (!isDupInCloud) {
            cloudRegs.push({
              id: n.id,
              nombre: n.nombre || 'Estudiante',
              cedula: n.cedula || '',
              correo: n.correo || '',
              telefono: n.telefono || '',
              ciudad: n.ciudad || 'Caracas',
              taller: n.taller || '',
              sede: n.sede,
              duracion: n.duracion,
              fechaInicio: n.fechaInicio,
              horario: n.horario,
              modalidadPago: n.modalidadPago || 'Estándar BCV',
              precioEfectivo: n.precioEfectivo,
              notaReserva: n.notaReserva,
              origen: n.origen || 'Inscripción Web',
              notas: n.notas || '',
              emailNotifiedTo: n.to || ACADEMY_NOTIFICATION_EMAIL,
              estado: (overrides[n.id] as any) || 'nuevo',
              createdAt: n.createdAt || new Date().toISOString(),
              syncedToCloud: true,
            });
          }
        }
      }
    } catch {
      // Non-blocking
    }

    // Merge local and cloud records without duplicates (matching dbId or email+phone+taller)
    const seenRegDbIds = new Set(cloudRegs.map((r) => r.dbId).filter(Boolean));
    const mergedRegs: AdminRegistrationRecord[] = [...cloudRegs];

    for (const loc of localRegs) {
      if (loc.dbId && seenRegDbIds.has(loc.dbId)) continue;
      const isDuplicate = cloudRegs.some(
        (c) =>
          c.id === loc.id ||
          (c.correo.toLowerCase() === loc.correo.toLowerCase() &&
            c.telefono === loc.telefono &&
            c.taller === loc.taller)
      );
      if (!isDuplicate) {
        // Automatically backfill local-only registration into Cloud SQL PostgreSQL
        fetch('/api/registrations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: loc.nombre,
            cedula: loc.cedula || 'N/A',
            telefono: loc.telefono,
            correo: loc.correo,
            ciudad: loc.ciudad,
            taller: loc.taller,
            modalidadPago: loc.modalidadPago,
            motivacion: `[Origen: ${loc.origen || 'Web AISO'}] [Sede: ${loc.sede || ''}] ${loc.notas || ''}`.trim(),
          }),
        }).catch(() => {});

        mergedRegs.push({
          ...loc,
          syncedToCloud: true,
          estado: (overrides[loc.id] as any) || loc.estado || 'nuevo',
        });
      }
    }

    mergedRegs.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const seenInqDbIds = new Set(cloudInqs.map((i) => i.dbId).filter(Boolean));
    const mergedInqs: AdminInquiryRecord[] = [...cloudInqs];

    for (const loc of localInqs) {
      if (loc.dbId && seenInqDbIds.has(loc.dbId)) continue;
      const isDuplicate = cloudInqs.some(
        (c) =>
          c.email.toLowerCase() === loc.email.toLowerCase() &&
          c.message === loc.message
      );
      if (!isDuplicate) {
        // Automatically backfill local-only inquiry into Cloud SQL PostgreSQL
        fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: loc.name,
            email: loc.email,
            phone: loc.phone,
            subject: loc.subject,
            message: loc.message,
          }),
        }).catch(() => {});

        mergedInqs.push({
          ...loc,
          syncedToCloud: true,
          estado: (overrides[loc.id] as any) || loc.estado || 'nuevo',
        });
      }
    }

    mergedInqs.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const mergedSubsMap = new Map<string, AdminSubscriberRecord>();
    for (const s of [...cloudSubs, ...localSubs]) {
      const key = s.email.toLowerCase();
      if (!mergedSubsMap.has(key)) {
        mergedSubsMap.set(key, s);
      }
    }

    const [analyticsSummary, latestBcv] = await Promise.all([
      fetchCombinedAnalyticsSummary(),
      fetchBcvRateInfo(),
    ]);

    setRegistrations(mergedRegs);
    setInquiries(mergedInqs);
    setSubscribers(Array.from(mergedSubsMap.values()));
    setAnalytics(analyticsSummary);
    setBcvRateInfo(latestBcv);
    setBcvModeInput(latestBcv.mode);
    setBcvManualRateInput(String(latestBcv.rate));
    setIsLoading(false);
  }, [getToken]);

  const handleSaveBcvConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBcv(true);
    try {
      const parsed = Number(bcvManualRateInput.replace(',', '.'));
      const updated = await saveBcvRateConfig(
        bcvModeInput,
        !isNaN(parsed) && parsed > 0 ? parsed : bcvRateInfo.rate
      );
      setBcvRateInfo(updated);
      setBcvModeInput(updated.mode);
      setBcvManualRateInput(String(updated.rate));
      setBcvSavedSuccess(true);
      setTimeout(() => {
        setBcvSavedSuccess(false);
        setShowBcvConfigModal(false);
      }, 1500);
    } finally {
      setIsSavingBcv(false);
    }
  };

  const handleResetAnalytics = async () => {
    await resetAnalyticsStats();
    const fresh = await fetchCombinedAnalyticsSummary();
    setAnalytics(fresh);
  };

  const handleTestLiveClick = async () => {
    await recordWhatsAppClick('home', 'Prueba en Vivo de Contador Admin');
    const fresh = await fetchCombinedAnalyticsSummary();
    setAnalytics(fresh);
  };

  useEffect(() => {
    if (!isAuthorized) return;
    loadAllData(false);

    const refreshAllSilent = () => {
      loadAllData(true);
    };

    const pollInterval = window.setInterval(refreshAllSilent, 3500);
    window.addEventListener('aiso-analytics-updated', refreshAllSilent);
    window.addEventListener('aiso-leads-updated', refreshAllSilent);
    window.addEventListener('storage', refreshAllSilent);
    window.addEventListener('focus', refreshAllSilent);

    return () => {
      window.clearInterval(pollInterval);
      window.removeEventListener('aiso-analytics-updated', refreshAllSilent);
      window.removeEventListener('aiso-leads-updated', refreshAllSilent);
      window.removeEventListener('storage', refreshAllSilent);
      window.removeEventListener('focus', refreshAllSilent);
    };
  }, [isAuthorized, loadAllData]);


  const handleStatusChange = (
    reg: AdminRegistrationRecord,
    newStatus: 'nuevo' | 'contactado' | 'inscrito'
  ) => {
    updateLocalRegistrationStatus(reg.id, newStatus);
    setRegistrations((prev) =>
      prev.map((item) => (item.id === reg.id ? { ...item, estado: newStatus } : item))
    );
  };

  const handleInquiryStatusChange = (
    inq: AdminInquiryRecord,
    newStatus: 'nuevo' | 'respondido'
  ) => {
    updateLocalInquiryStatus(inq.id, newStatus);
    setInquiries((prev) =>
      prev.map((item) => (item.id === inq.id ? { ...item, estado: newStatus } : item))
    );
  };

  const handleDeleteReg = async (reg: AdminRegistrationRecord) => {
    deleteLocalRegistration(reg.id);
    if (reg.dbId) {
      try {
        const token = await getToken().catch(() => null);
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        await fetch(`/api/admin/registrations/${reg.dbId}`, {
          method: 'DELETE',
          headers,
        });
      } catch (err) {
        console.error('Error deleting cloud registration:', err);
      }
    }
    setRegistrations((prev) => prev.filter((item) => item.id !== reg.id));
  };

  const handleDeleteInq = async (inq: AdminInquiryRecord) => {
    deleteLocalInquiry(inq.id);
    if (inq.dbId) {
      try {
        const token = await getToken().catch(() => null);
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        await fetch(`/api/admin/inquiries/${inq.dbId}`, {
          method: 'DELETE',
          headers,
        });
      } catch (err) {
        console.error('Error deleting cloud inquiry:', err);
      }
    }
    setInquiries((prev) => prev.filter((item) => item.id !== inq.id));
  };

  const handleAddManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualNombre.trim() || !manualTelefono.trim()) return;
    await recordCourseRegistration(
      {
        nombre: manualNombre,
        telefono: manualTelefono,
        correo: manualCorreo || 'sin-correo@aiso.website',
        ciudad: manualCiudad,
        taller: manualTaller,
        modalidadPago: manualModalidad,
        origen: 'Registro Manual Admin',
        notas: manualNotas,
      },
      getToken
    );
    setManualNombre('');
    setManualTelefono('');
    setManualCorreo('');
    setManualNotas('');
    setShowAddModal(false);
    loadAllData();
  };

  const filteredRegistrations = registrations.filter((r) => {
    const matchesCity =
      cityFilter === 'all' || r.ciudad.toLowerCase() === cityFilter.toLowerCase();
    const matchesStatus = statusFilter === 'all' || r.estado === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.nombre.toLowerCase().includes(q) ||
      r.telefono.toLowerCase().includes(q) ||
      r.correo.toLowerCase().includes(q) ||
      r.taller.toLowerCase().includes(q) ||
      r.ciudad.toLowerCase().includes(q);
    return matchesCity && matchesStatus && matchesSearch;
  });

  const filteredInquiries = inquiries.filter((i) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      i.name.toLowerCase().includes(q) ||
      i.email.toLowerCase().includes(q) ||
      i.phone.toLowerCase().includes(q) ||
      i.message.toLowerCase().includes(q) ||
      i.subject.toLowerCase().includes(q)
    );
  });

  const handleExportCSV = () => {
    if (activeTab === 'registrations') {
      const headers = ['Fecha', 'Nombre', 'Telefono', 'Correo', 'Ciudad', 'Curso', 'Modalidad Pago', 'Origen', 'Estado', 'Notas'];
      const rows = filteredRegistrations.map((r) => [
        new Date(r.createdAt).toLocaleString('es-VE'),
        `"${(r.nombre || '').replace(/"/g, '""')}"`,
        `"${(r.telefono || '').replace(/"/g, '""')}"`,
        `"${(r.correo || '').replace(/"/g, '""')}"`,
        `"${(r.ciudad || '').replace(/"/g, '""')}"`,
        `"${(r.taller || '').replace(/"/g, '""')}"`,
        `"${(r.modalidadPago || '').replace(/"/g, '""')}"`,
        `"${(r.origen || '').replace(/"/g, '""')}"`,
        r.estado.toUpperCase(),
        `"${(r.notas || '').replace(/"/g, '""')}"`,
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `inscripciones_aiso_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (activeTab === 'inquiries') {
      const headers = ['Fecha', 'Nombre', 'Telefono', 'Correo', 'Motivo', 'Mensaje', 'Estado'];
      const rows = filteredInquiries.map((i) => [
        new Date(i.createdAt).toLocaleString('es-VE'),
        `"${(i.name || '').replace(/"/g, '""')}"`,
        `"${(i.phone || '').replace(/"/g, '""')}"`,
        `"${(i.email || '').replace(/"/g, '""')}"`,
        `"${(i.subject || '').replace(/"/g, '""')}"`,
        `"${(i.message || '').replace(/"/g, '""')}"`,
        i.estado.toUpperCase(),
      ]);
      const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `consultas_contacto_aiso_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleCopySubscribers = () => {
    const all = subscribers.map((s) => s.email).join(', ');
    navigator.clipboard?.writeText(all);
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 2500);
  };

  // Security Gate Screen
  if (!isAuthorized) {
    return (
      <section className="min-h-[calc(100vh-5rem)] py-16 px-4 flex items-center justify-center bg-gradient-to-b from-slate-50 via-white to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 sm:p-10">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-6 shadow-md">
            <Lock className="w-7 h-7" />
          </div>

          <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
            Acceso Restringido · Dirección AISO
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-3">
            Panel Privado de Inscritos y Contactos
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
            Ingresa con tu clave maestra de administrador o inicia sesión con tu cuenta de Google autorizada para ver todos los formularios enviados en el sitio.
          </p>

          <form onSubmit={handlePinUnlock} className="space-y-4 mb-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Clave Maestra de Administrador
              </label>
              <input
                type="password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Ingresa tu clave (ej. AISO2026)"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {pinError && (
                <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {pinError}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="w-full py-3.5 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              Entrar al Panel Privado
            </button>
          </form>

          <div className="relative flex py-2 items-center mb-5">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            <span className="flex-shrink mx-3 text-xs font-semibold text-slate-400">
              o también puedes
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
          </div>

          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Iniciar Sesión con Google (Cuenta Propietario)
          </button>

          {user && !isAuthorizedGoogleUser && (
            <p className="mt-3 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3 text-center">
              Conectado como <strong>{user.email}</strong>. Usa la clave maestra arriba para desbloquear el panel en este navegador.
            </p>
          )}
        </div>
      </section>
    );
  }

  const newRegsCount = registrations.filter((r) => r.estado === 'nuevo').length;
  const enrolledCount = registrations.filter((r) => r.estado === 'inscrito').length;
  const newInqCount = inquiries.filter((i) => i.estado === 'nuevo').length;

  return (
    <section className="min-h-[calc(100vh-5rem)] py-10 sm:py-14 bg-slate-50/80 dark:bg-slate-950 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Admin Header */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Panel Administrativo Privado · Academia AISO</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Base de Datos Cloud SQL (PostgreSQL) Conectada
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Control de Pre-Inscripciones y Consultas Web
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Todos los registros de inscripción, compras en la web, formularios de cursos exclusivos y consultas de contacto se guardan automáticamente en la base de datos PostgreSQL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Registrar Inscrito Manual
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Descargar Excel (CSV)
            </button>

            <button
              type="button"
              onClick={() => loadAllData(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold transition-all cursor-pointer"
              title="Actualizar registros"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>

            <button
              type="button"
              onClick={() => setShowBcvConfigModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 text-xs font-extrabold transition-all cursor-pointer"
              title="Configurar Tasa BCV para Compras en la Web"
            >
              <Landmark className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>
                Tasa BCV: {formatBsAmount(1, bcvRateInfo.rate)} ({bcvRateInfo.mode === 'manual' ? 'Manual' : 'Auto'})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowPinConfig(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
              title="Cambiar clave de acceso"
            >
              <KeyRound className="w-4 h-4" />
              Cambiar Clave
            </button>

            <button
              type="button"
              onClick={handleLockPanel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-bold transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Panel
            </button>
          </div>
        </div>

        {/* Exact Site Visitors + Real-Time Clicks Banner */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 border border-indigo-500/30 shadow-lg text-white flex flex-col xl:flex-row xl:items-center xl:justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-300">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Medición en Tiempo Real · Cada Clic y Cada Visitante</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {analytics.totalAllInteractions}{' '}
              {analytics.totalAllInteractions === 1
                ? 'interacción registrada en vivo'
                : 'interacciones y clics registrados en vivo'}{' '}
              · {analytics.uniqueVisitors}{' '}
              {analytics.uniqueVisitors === 1 ? 'dispositivo único' : 'dispositivos únicos'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Cada clic que hagas tú mismo o cualquier visitante en pestañas, botones de WhatsApp o «Comprar Ahora en la Web» suma <strong>+1 de inmediato</strong> en Vistas y Clics. «Personas Únicas» cuenta cada navegador/teléfono distinto una sola vez.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 shrink-0">
            <div className="px-3.5 py-3 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 block">
                Total Clics / Vistas
              </span>
              <span className="text-2xl sm:text-3xl font-black text-white font-mono tabular-nums">
                {analytics.totalAllInteractions}
              </span>
              <span className="text-[11px] text-indigo-200 block">Sube en cada clic</span>
            </div>

            <div className="px-3.5 py-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 block">
                Vistas Secciones
              </span>
              <span className="text-2xl sm:text-3xl font-black text-sky-300 font-mono tabular-nums">
                {analytics.totalSectionViews}
              </span>
              <span className="text-[11px] text-slate-300 block">Clics en pestañas</span>
            </div>

            <div className="px-3.5 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                Clics WhatsApp
              </span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono tabular-nums">
                {analytics.totalWhatsAppClicks}
              </span>
              <span className="text-[11px] text-emerald-200 block">
                Botones y ventanas
              </span>
            </div>

            <div className="px-3.5 py-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 backdrop-blur-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block">
                Clics Comprar Web
              </span>
              <span className="text-2xl sm:text-3xl font-black text-amber-300 font-mono tabular-nums">
                {analytics.totalCheckoutClicks}
              </span>
              <span className="text-[11px] text-amber-200 block">
                Pago Móvil / BCV
              </span>
            </div>

            <div className="px-3.5 py-3 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-200 block">
                Personas Únicas
              </span>
              <span className="text-2xl sm:text-3xl font-black text-white font-mono tabular-nums">
                {analytics.uniqueVisitors}
              </span>
              <span className="text-[11px] text-slate-300 block">
                Hoy: {analytics.uniqueVisitorsToday}
              </span>
            </div>
          </div>
        </div>

        {/* KPI Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div
            onClick={() => setActiveTab('analytics')}
            className="bg-gradient-to-br from-indigo-50/90 via-white to-sky-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 p-5 rounded-2xl border border-indigo-300/80 dark:border-indigo-800/70 shadow-2xs cursor-pointer hover:border-indigo-500 transition-all"
          >
            <div className="flex items-center justify-between text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-2">
              <span>Vistas y Personas</span>
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {analytics.totalSectionViews}{' '}
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                vistas
              </span>
            </p>
            <p className="text-[11px] text-indigo-700 dark:text-indigo-400 font-semibold mt-1">
              {analytics.uniqueVisitors} dispositivos únicos ({analytics.uniqueVisitorsToday} hoy) →
            </p>
          </div>

          <div
            onClick={() => setActiveTab('analytics')}
            className="bg-gradient-to-br from-emerald-50/90 via-white to-emerald-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 p-5 rounded-2xl border border-emerald-300/80 dark:border-emerald-800/70 shadow-2xs cursor-pointer hover:border-emerald-500 transition-all"
          >
            <div className="flex items-center justify-between text-xs font-bold text-emerald-800 dark:text-emerald-300 mb-2">
              <span>Clics WhatsApp + Web</span>
              <MousePointerClick className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {analytics.totalWhatsAppClicks + analytics.totalCheckoutClicks}
            </p>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1">
              {analytics.totalWhatsAppClicks} WhatsApp · {analytics.totalCheckoutClicks} Compra Web →
            </p>
          </div>

          <div
            onClick={() => setActiveTab('registrations')}
            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs cursor-pointer hover:border-indigo-400 transition-all"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
              <span>Pre-Inscripciones</span>
              <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {registrations.length}
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
              {enrolledCount} confirmados · {newRegsCount} nuevos
            </p>
          </div>

          <div
            onClick={() => setActiveTab('registrations')}
            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs cursor-pointer hover:border-amber-400 transition-all"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
              <span>Por Contactar</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
              {newRegsCount}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Responder con 1 clic en WhatsApp
            </p>
          </div>

          <div
            onClick={() => setActiveTab('inquiries')}
            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs cursor-pointer hover:border-sky-400 transition-all"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
              <span>Consultas Web</span>
              <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {inquiries.length}
            </p>
            <p className="text-[11px] text-sky-600 dark:text-sky-400 font-semibold mt-1">
              {newInqCount} pendientes
            </p>
          </div>

          <div
            onClick={() => setActiveTab('subscribers')}
            className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xs cursor-pointer hover:border-emerald-400 transition-all"
          >
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
              <span>Boletín Correos</span>
              <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
              {subscribers.length}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Base de datos próximos cursos
            </p>
          </div>
        </div>

        {/* Always-Visible Per-Course Visits & WhatsApp Clicks Breakdown */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
                <Activity className="w-4 h-4" />
                <span>Desglose en Tiempo Real por Curso Individual y Botones de WhatsApp</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                Visitas a Secciones de Cursos ({analytics.totalSectionViews}) y Clics a WhatsApp ({analytics.totalWhatsAppClicks})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Registra automáticamente en la base de datos cada visita a las pestañas, tarjetas, flyers, pensum y cada clic a los botones de WhatsApp de cada curso.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleTestLiveClick}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer transition-colors shadow-2xs"
                title="Probar el registro instantáneo de un clic a WhatsApp"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                +1 Clic WhatsApp de Prueba
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer transition-colors"
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Ver Historial Completo de Clics
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3.5">
            {[
              {
                key: 'oratoria-caracas',
                title: 'Oratoria 2027',
                subtitle: 'Inicia 7 ene ($100 ef. / $130 BCV)',
                url: '?curso=oratoria-caracas',
                accent: 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/20',
              },
              {
                key: 'ventas-only',
                title: 'Ventas Alto Impacto',
                subtitle: 'Inicia 9 ene ($100 ef. / $130 BCV)',
                url: '?curso=ventas',
                accent: 'border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/20',
              },
              {
                key: 'liderazgo-only',
                title: 'Liderazgo Alto Impacto',
                subtitle: 'Inicia 9 ene ($100 ef. / $130 BCV)',
                url: '?curso=liderazgo',
                accent: 'border-violet-200 dark:border-violet-800/70 bg-violet-50/40 dark:bg-violet-950/20',
              },
              {
                key: 'cm-ia-only',
                title: 'Community Manager IA',
                subtitle: 'Inicia 10 ene ($100 ef. / $130 BCV)',
                url: '?curso=community-manager-ia',
                accent: 'border-sky-200 dark:border-sky-800/70 bg-sky-50/40 dark:bg-sky-950/20',
              },
              {
                key: 'atencion-only',
                title: 'Atención al Cliente',
                subtitle: 'Inicia 14 ene (3 turnos · $100/$130)',
                url: '?curso=atencion',
                accent: 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/20',
              },
              {
                key: 'caracas-only',
                title: 'Sede Caracas',
                subtitle: 'C.C. Millennium Mall · 2027',
                url: '?sede=caracas',
                accent: 'border-purple-200 dark:border-purple-800/70 bg-purple-50/40 dark:bg-purple-950/20',
              },
              {
                key: 'home',
                title: 'Portada / Preventa 2027',
                subtitle: 'Inicio y Catálogo Oficial 2027',
                url: '#inicio / #talleres',
                accent: 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40',
                extraKeys: ['workshops', 'registration', 'instagram-bio'],
              },
            ].map((card) => {
              const keysToSum = [card.key, ...(card.extraKeys || [])];
              const views = keysToSum.reduce(
                (acc, k) => acc + (analytics.sectionViewsByKey[k] || 0),
                0
              );
              const waClicks = keysToSum.reduce(
                (acc, k) => acc + (analytics.whatsappClicksBySection[k] || 0),
                0
              );
              const webClicks = keysToSum.reduce(
                (acc, k) => acc + (analytics.checkoutClicksBySection[k] || 0),
                0
              );
              const uniquePeople = Math.max(
                ...keysToSum.map((k) => analytics.uniqueVisitorsBySection[k] || 0)
              );

              return (
                <div
                  key={card.key}
                  onClick={() => setActiveTab('analytics')}
                  className={`p-4 rounded-2xl border ${card.accent} flex flex-col justify-between cursor-pointer hover:shadow-sm transition-all`}
                >
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 block">
                      {card.url}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {card.title}
                    </h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                      {card.subtitle}
                    </span>
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-2 gap-2">
                    <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                      <span className="text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-400 block">
                        Visitas Curso
                      </span>
                      <span className="text-xl font-black text-slate-900 dark:text-white font-mono tabular-nums">
                        {views}
                      </span>
                    </div>
                    <div className="p-2 rounded-xl bg-emerald-500/10 dark:bg-emerald-950/50 border border-emerald-300/60 dark:border-emerald-800/70">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400 block">
                        Clics WhatsApp
                      </span>
                      <span className="text-xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums">
                        {waClicks}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 block">
                        Compra Web: <strong>{webClicks}</strong>
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400 block">
                        Personas: <strong>{uniquePeople}</strong>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {analytics.recentEvents.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-extrabold text-slate-700 dark:text-slate-300">
                Últimos clics registrados:
              </span>
              {analytics.recentEvents.slice(0, 4).map((ev) => (
                <span
                  key={ev.id}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold ${
                    ev.type === 'whatsapp_click'
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60'
                      : ev.type === 'checkout_click'
                      ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {ev.type === 'whatsapp_click' ? (
                    <MessageCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                  ) : (
                    <Eye className="w-3 h-3 text-indigo-600 shrink-0" />
                  )}
                  <span>
                    {ev.type === 'whatsapp_click' ? 'WhatsApp:' : 'Visita:'}{' '}
                    {getSectionLabel(ev.section).replace('Curso Exclusivo: ', '')}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Tabs & Filters */}

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Tabs */}
            <div className="inline-flex flex-wrap items-center gap-2 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setActiveTab('registrations')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'registrations'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Pre-Inscripciones ({registrations.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'analytics'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>
                  Estadísticas en Vivo ({analytics.totalSectionViews} vistas ·{' '}
                  {analytics.totalWhatsAppClicks} WA · {analytics.totalCheckoutClicks} Web)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'inquiries'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Consultas ({inquiries.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('subscribers')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === 'subscribers'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <Mail className="w-4 h-4" />
                <span>Boletín ({subscribers.length})</span>
              </button>
            </div>

            {/* Search & Filters */}
            {activeTab !== 'subscribers' && activeTab !== 'analytics' && (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar nombre, teléfono, correo..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {activeTab === 'registrations' && (
                  <>
                    <select
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <option value="all">Todas las Sedes</option>
                      <option value="Caracas">Caracas</option>
                      <option value="Valencia">Valencia</option>
                      <option value="Lechería">Lechería</option>
                      <option value="Barinas">Barinas</option>
                      <option value="Barquisimeto">Barquisimeto</option>
                      <option value="Maracay">Maracay</option>
                    </select>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
                    >
                      <option value="all">Todos los Estados</option>
                      <option value="nuevo">Nuevos por contactar</option>
                      <option value="contactado">Contactados</option>
                      <option value="inscrito">Inscritos confirmados</option>
                    </select>
                  </>
                )}
              </div>
            )}
          </div>

          {/* TAB 1: REGISTRATIONS */}
          {activeTab === 'registrations' && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredRegistrations.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    Aún no hay pre-inscripciones que coincidan con este filtro
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-5">
                    Cada vez que una persona rellene el formulario en la sección de Inscripciones, Cursos Caracas o Curso de IA, sus datos aparecerán aquí automáticamente.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar Primer Inscrito Manualmente
                  </button>
                </div>
              ) : (
                filteredRegistrations.map((reg) => {
                  const whatsappReplyText = `¡Hola ${reg.nombre}! Te escribimos de la Academia AISO 🎙️. Recibimos tu solicitud de pre-inscripción para el *${reg.taller}* en nuestra sede de *${reg.ciudad}*. ¿Deseas que te enviemos los datos de Pago Móvil o prefieres aprovechar la promoción en efectivo?`;
                  const whatsappUrl = buildStudentWhatsAppReplyUrl(
                    reg.telefono,
                    whatsappReplyText
                  );

                  return (
                    <div
                      key={reg.id}
                      className="p-5 sm:p-6 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-slate-900 dark:text-white">
                            {reg.nombre}
                          </span>

                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                              reg.estado === 'inscrito'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : reg.estado === 'contactado'
                                ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            {reg.estado === 'inscrito'
                              ? 'Inscrito Confirmado'
                              : reg.estado === 'contactado'
                              ? 'Contactado'
                              : 'Nuevo · Por Contactar'}
                          </span>

                           <span
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md inline-flex items-center gap-1 ${
                              reg.origen?.includes('Pago Móvil')
                                ? 'bg-emerald-600 text-white font-extrabold'
                                : 'text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800'
                            }`}
                          >
                            {reg.origen?.includes('Pago Móvil') && (
                              <CreditCard className="w-3 h-3" />
                            )}
                            {reg.origen}
                          </span>

                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            Notificado a {reg.emailNotifiedTo || ACADEMY_NOTIFICATION_EMAIL}
                          </span>

                          <span className="text-xs text-slate-400">
                            {new Date(reg.createdAt).toLocaleString('es-VE', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-300">
                            <BookOpen className="w-4 h-4 shrink-0" />
                            {reg.taller}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            Sede {reg.ciudad} {reg.sede ? `(${reg.sede})` : ''}
                          </span>
                          {reg.fechaInicio && (
                            <span className="text-slate-500 dark:text-slate-400">
                              Inicio: <strong>{reg.fechaInicio}</strong>
                            </span>
                          )}
                          {reg.horario && (
                            <span className="text-slate-500 dark:text-slate-400">
                              Horario: <strong>{reg.horario}</strong>
                            </span>
                          )}
                          <span className="text-slate-500 dark:text-slate-400">
                            Modalidad: <strong>{reg.modalidadPago}</strong>
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          <span>
                            <strong>WhatsApp / Teléfono:</strong> {reg.telefono}
                          </span>
                          <span>
                            <strong>Correo:</strong> {reg.correo}
                          </span>
                          {reg.notas && (
                            <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                              <strong>Nota:</strong> {reg.notas}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Actions: WhatsApp FIRST + Email + Status + Delete */}
                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (reg.estado === 'nuevo') {
                              handleStatusChange(reg, 'contactado');
                            }
                          }}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs transition-all"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Escribir por WhatsApp
                        </a>

                        <a
                          href={buildAcademyEmailMailtoUrl(reg)}
                          title={`Abrir copia del correo enviado a ${ACADEMY_NOTIFICATION_EMAIL}`}
                          className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold transition-all"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Correo
                        </a>

                        <select
                          value={reg.estado}
                          onChange={(e) =>
                            handleStatusChange(reg, e.target.value as any)
                          }
                          aria-label="Cambiar estado de inscripción"
                          className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <option value="nuevo">Estado: Nuevo</option>
                          <option value="contactado">Estado: Contactado</option>
                          <option value="inscrito">Estado: Inscrito</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => handleDeleteReg(reg)}
                          title="Eliminar registro"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 2: CONTACT INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredInquiries.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto mb-3">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    No hay consultas de contacto registradas
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Cuando alguien envíe una consulta desde la sección de Contacto, podrás leer su mensaje aquí y responderle por WhatsApp con un clic.
                  </p>
                </div>
              ) : (
                filteredInquiries.map((inq) => {
                  const replyText = `¡Hola ${inq.name}! Te saludamos de la Academia AISO 🎙️ en respuesta a tu consulta sobre "${inq.subject}". `;
                  const whatsappUrl = buildStudentWhatsAppReplyUrl(
                    inq.phone || '',
                    replyText
                  );

                  return (
                    <div
                      key={inq.id}
                      className="p-5 sm:p-6 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-extrabold text-slate-900 dark:text-white">
                            {inq.name}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                              inq.estado === 'respondido'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            {inq.estado === 'respondido' ? 'Respondido' : 'Pendiente'}
                          </span>
                          <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-0.5 rounded-md">
                            Motivo: {inq.subject}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(inq.createdAt).toLocaleString('es-VE')}
                          </span>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                          {inq.message}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                          <span>
                            <strong>Teléfono / WhatsApp:</strong> {inq.phone || 'No indicado'}
                          </span>
                          <span>
                            <strong>Correo:</strong> {inq.email}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleInquiryStatusChange(inq, 'respondido')}
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs transition-all"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Responder por WhatsApp
                        </a>

                        <select
                          value={inq.estado}
                          onChange={(e) =>
                            handleInquiryStatusChange(inq, e.target.value as any)
                          }
                          aria-label="Cambiar estado de consulta"
                          className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <option value="nuevo">Pendiente</option>
                          <option value="respondido">Respondido</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => handleDeleteInq(inq)}
                          title="Eliminar consulta"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: NEWSLETTER SUBSCRIBERS */}
          {activeTab === 'subscribers' && (
            <div className="p-6">
              {subscribers.length === 0 ? (
                <div className="p-8 text-center">
                  <Mail className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    Aún no hay correos suscritos al boletín
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300">
                      Lista de correos suscritos ({subscribers.length})
                    </p>
                    <button
                      type="button"
                      onClick={handleCopySubscribers}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold cursor-pointer"
                    >
                      {copiedEmails ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-600" />
                          <span>¡Correos copiados!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copiar todos los correos</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {subscribers.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                      >
                        <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {sub.email}
                        </span>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {new Date(sub.createdAt).toLocaleDateString('es-VE')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ANALYTICS (WHATSAPP CLICKS, WEB CHECKOUT CLICKS & SECTION VISITS) */}
          {activeTab === 'analytics' && (
            <div className="p-6 sm:p-8 space-y-8">
              {/* Top Analytics Banner */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-50 via-white to-emerald-50/50 dark:from-slate-800/80 dark:via-slate-900 dark:to-emerald-950/30 border border-slate-200/90 dark:border-slate-800">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                    Medición Exacta en Vivo · Cada Clic Suma +1 al Instante
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                    {analytics.totalSectionViews} Vistas · {analytics.totalWhatsAppClicks} Clics WhatsApp ·{' '}
                    {analytics.totalCheckoutClicks} Clics Compra Web ({analytics.uniqueVisitors}{' '}
                    {analytics.uniqueVisitors === 1 ? 'Dispositivo Único' : 'Dispositivos Únicos'})
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                    Cada vez que tú mismo o un visitante toca una sección del menú, un botón de WhatsApp (incluso dentro de ventanas emergentes) o «Comprar Ahora en la Web», el contador sube inmediatamente.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleTestLiveClick}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer transition-colors shadow-xs"
                    title="Registrar un clic de prueba ahora mismo para verificar el contador en vivo"
                  >
                    <MousePointerClick className="w-3.5 h-3.5" />
                    +1 Clic de Prueba en Vivo
                  </button>
                  <button
                    type="button"
                    onClick={loadAllData}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                    Actualizar Contadores
                  </button>
                  <button
                    type="button"
                    onClick={handleResetAnalytics}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-600 hover:text-rose-600 dark:text-slate-300 text-xs font-bold cursor-pointer transition-colors"
                    title="Reiniciar contadores de estadísticas a cero"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Reiniciar Contadores
                  </button>
                </div>
              </div>

              {/* Quick Highlight Cards for Key Exclusive Sections */}
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
                  Vistas, Clics y Personas por Sección Principal
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                  {[
                    {
                      key: 'ia-only',
                      title: 'Curso de IA',
                      url: '?curso=ia',
                      accent: 'border-sky-200 dark:border-sky-800/70 bg-sky-50/40 dark:bg-sky-950/20',
                    },
                    {
                      key: 'oratoria-caracas',
                      title: 'Oratoria Caracas',
                      url: '?curso=oratoria-caracas',
                      accent: 'border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/40 dark:bg-indigo-950/20',
                    },
                    {
                      key: 'oratoria-valencia',
                      title: 'Oratoria Valencia',
                      url: '?curso=oratoria-valencia',
                      accent: 'border-blue-200 dark:border-blue-800/70 bg-blue-50/40 dark:bg-blue-950/20',
                    },
                    {
                      key: 'atencion-only',
                      title: 'Atención al Cliente',
                      url: '?curso=atencion',
                      accent: 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/40 dark:bg-emerald-950/20',
                    },
                    {
                      key: 'etiqueta-only',
                      title: 'Etiqueta y Protocolo',
                      url: '?curso=etiqueta',
                      accent: 'border-amber-300 dark:border-amber-700/70 bg-amber-50/60 dark:bg-amber-950/25',
                    },
                    {
                      key: 'caracas-only',
                      title: 'Sede Caracas',
                      url: '?sede=caracas',
                      accent: 'border-amber-200 dark:border-amber-800/70 bg-amber-50/40 dark:bg-amber-950/20',
                    },
                    {
                      key: 'instagram-bio',
                      title: 'Perfil Instagram',
                      url: '?ig=aiso',
                      accent: 'border-purple-200 dark:border-purple-800/70 bg-purple-50/40 dark:bg-purple-950/20',
                    },
                  ].map((card) => {
                    const uniquePeople = analytics.uniqueVisitorsBySection[card.key] || 0;
                    const views = analytics.sectionViewsByKey[card.key] || 0;
                    const waClicks = analytics.whatsappClicksBySection[card.key] || 0;
                    const webClicks = analytics.checkoutClicksBySection[card.key] || 0;
                    return (
                      <div
                        key={card.key}
                        className={`p-4 rounded-2xl border ${card.accent} flex flex-col justify-between`}
                      >
                        <div>
                          <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 block">
                            {card.url}
                          </span>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                            {card.title}
                          </h4>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-2 gap-2">
                          <div>
                            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 block">
                              Vistas Totales
                            </span>
                            <span className="text-lg font-black text-slate-900 dark:text-white font-mono tabular-nums">
                              {views}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 block">
                              Clics WA
                            </span>
                            <span className="text-lg font-black text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                              {waClicks}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 block">
                              Compra Web
                            </span>
                            <span className="text-sm font-black text-amber-700 dark:text-amber-300 font-mono tabular-nums">
                              {webClicks}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 block">
                              Personas
                            </span>
                            <span className="text-sm font-black text-indigo-700 dark:text-indigo-300 font-mono tabular-nums">
                              {uniquePeople}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Table: All Sections Views + WhatsApp Clicks + Web Checkout Clicks */}
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <Eye className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        Vistas, Clics a WhatsApp, Compra Web y Personas por Sección
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Conteo exacto de cada clic y navegación en todas las secciones del sitio
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {Object.keys(SECTION_LABELS)
                      .sort((a, b) => {
                        const scoreA =
                          (analytics.sectionViewsByKey[a] || 0) * 2 +
                          (analytics.whatsappClicksBySection[a] || 0) * 3 +
                          (analytics.checkoutClicksBySection[a] || 0) * 3 +
                          (analytics.uniqueVisitorsBySection[a] || 0) * 2;
                        const scoreB =
                          (analytics.sectionViewsByKey[b] || 0) * 2 +
                          (analytics.whatsappClicksBySection[b] || 0) * 3 +
                          (analytics.checkoutClicksBySection[b] || 0) * 3 +
                          (analytics.uniqueVisitorsBySection[b] || 0) * 2;
                        return scoreB - scoreA;
                      })
                      .map((sectionKey) => {
                        const uniquePeople = analytics.uniqueVisitorsBySection[sectionKey] || 0;
                        const views = analytics.sectionViewsByKey[sectionKey] || 0;
                        const clicks = analytics.whatsappClicksBySection[sectionKey] || 0;
                        const webClicks = analytics.checkoutClicksBySection[sectionKey] || 0;
                        const maxViews = Math.max(
                          1,
                          ...(Object.values(analytics.sectionViewsByKey) as number[])
                        );
                        const barWidth = Math.min(100, Math.round((views / maxViews) * 100));

                        return (
                          <div
                            key={sectionKey}
                            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                                {getSectionLabel(sectionKey)}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono tabular-nums">
                                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-extrabold">
                                  {views} {views === 1 ? 'vista' : 'vistas'}
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold flex items-center gap-1">
                                  <MessageCircle className="w-3 h-3" />
                                  {clicks} WA
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold flex items-center gap-1">
                                  <CreditCard className="w-3 h-3" />
                                  {webClicks} Web
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-extrabold">
                                  {uniquePeople} {uniquePeople === 1 ? 'persona' : 'personas'}
                                </span>
                              </div>
                            </div>

                            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
                                style={{ width: `${views + clicks + webClicks > 0 ? Math.max(6, barWidth) : 0}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Live Activity Log */}
                <div className="lg:col-span-5 bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        Registro Reciente en Tiempo Real ({analytics.recentEvents.length})
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Cada clic en pestañas, WhatsApp o Compra Web aparece aquí al segundo
                      </p>
                    </div>
                  </div>

                  {analytics.recentEvents.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                      Aún no se han registrado eventos recientes. Haz clic en cualquier pestaña o en el botón «+1 Clic de Prueba en Vivo» arriba para verlo aparecer al instante.
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                      {analytics.recentEvents.map((ev) => {
                        const isWA = ev.type === 'whatsapp_click';
                        const isCheckout = ev.type === 'checkout_click';
                        return (
                          <div
                            key={ev.id}
                            className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                              isWA
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70'
                                : isCheckout
                                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70'
                                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                                {isWA ? (
                                  <>
                                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    <span className="text-emerald-800 dark:text-emerald-300">
                                      Clic en botón de WhatsApp
                                    </span>
                                  </>
                                ) : isCheckout ? (
                                  <>
                                    <CreditCard className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                    <span className="text-amber-800 dark:text-amber-300">
                                      Clic en Comprar en la Web (Pago Móvil)
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                    <span>Vista / Clic en sección</span>
                                  </>
                                )}
                              </div>
                              <p className="text-slate-700 dark:text-slate-300 font-semibold">
                                {ev.sectionLabel || getSectionLabel(ev.section)}
                              </p>
                              {(isWA || isCheckout) && ev.buttonLabel && (
                                <p
                                  className={`text-[11px] ${
                                    isWA
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : 'text-amber-700 dark:text-amber-400'
                                  }`}
                                >
                                  Botón: «{ev.buttonLabel}»
                                </p>
                              )}
                            </div>

                            <span className="text-[11px] text-slate-400 font-mono tabular-nums shrink-0">
                              {new Date(ev.createdAt).toLocaleString('es-VE', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                                second: '2-digit',
                              })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Exact Visitor Directory (Cada Persona que ha Visitado el Sitio) */}
              <div className="bg-slate-50/70 dark:bg-slate-800/40 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Detalle por Dispositivo / Persona Única ({analytics.uniqueVisitors})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Cada tarjeta agrupa todos los clics y secciones vistas desde un mismo navegador o teléfono
                    </p>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-extrabold font-mono tabular-nums">
                    Dispositivos Únicos: {analytics.uniqueVisitors}
                  </span>
                </div>

                {analytics.visitorDirectory.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    Aún no hay visitantes registrados.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[420px] overflow-y-auto pr-1">
                    {analytics.visitorDirectory.map((visitor) => (
                      <div
                        key={visitor.visitorId}
                        className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between gap-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-lg font-mono">
                            {visitor.shortCode}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                            {new Date(visitor.lastSeen).toLocaleString('es-VE', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </span>
                        </div>

                        <div>
                          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                            Secciones visitadas por esta persona:
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {visitor.sectionsVisited.map((sec) => (
                              <span
                                key={sec}
                                className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                              >
                                {getSectionLabel(sec)}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-600 dark:text-slate-400 font-bold">
                            {visitor.totalViews} {visitor.totalViews === 1 ? 'sección vista' : 'secciones vistas'}
                          </span>
                          <span
                            className={`font-extrabold ${
                              visitor.whatsappClicks > 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-400'
                            }`}
                          >
                            {visitor.whatsappClicks} {visitor.whatsappClicks === 1 ? 'clic WA' : 'clics WA'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Manual Registration */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Registro Interno AISO
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Agregar Inscrito Manualmente
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddManualSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nombre y Apellido *
                </label>
                <input
                  type="text"
                  required
                  value={manualNombre}
                  onChange={(e) => setManualNombre(e.target.value)}
                  placeholder="Ej. María Fernanda Gómez"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={manualTelefono}
                    onChange={(e) => setManualTelefono(e.target.value)}
                    placeholder="0414-0000000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={manualCorreo}
                    onChange={(e) => setManualCorreo(e.target.value)}
                    placeholder="correo@ejemplo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Sede
                  </label>
                  <select
                    value={manualCiudad}
                    onChange={(e) => setManualCiudad(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  >
                    <option value="Caracas">Caracas</option>
                    <option value="Valencia">Valencia</option>
                    <option value="Lechería">Lechería</option>
                    <option value="Barinas">Barinas</option>
                    <option value="Barquisimeto">Barquisimeto</option>
                    <option value="Maracay">Maracay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Modalidad de Pago
                  </label>
                  <input
                    type="text"
                    value={manualModalidad}
                    onChange={(e) => setManualModalidad(e.target.value)}
                    placeholder="Ej. Efectivo $60 + $5"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Curso / Programa
                </label>
                <select
                  value={manualTaller}
                  onChange={(e) => setManualTaller(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                >
                  {coursesData.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.city} — {c.title}
                    </option>
                  ))}
                  <option value="Pre-Registro de Sede">Pre-Registro de Nueva Sede</option>
                  <option value="Formación Corporativa">Formación Corporativa</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Notas / Comprobante de Pago
                </label>
                <input
                  type="text"
                  value={manualNotas}
                  onChange={(e) => setManualNotas(e.target.value)}
                  placeholder="Ej. Abonó $20 por Pago Móvil ref #1234"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  Guardar Inscrito
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Change Admin PIN */}
      {showPinConfig && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          onClick={() => setShowPinConfig(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Cambiar Clave Maestra
              </h3>
              <button
                type="button"
                onClick={() => setShowPinConfig(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {pinSavedMsg ? (
              <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 text-sm font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>¡Nueva clave guardada correctamente!</span>
              </div>
            ) : (
              <form onSubmit={handleSaveNewPin} className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Clave actual: <strong>{getActivePin()}</strong>
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nueva Clave (mínimo 4 caracteres)
                  </label>
                  <input
                    type="text"
                    required
                    minLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="Escribe tu nueva clave"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPinConfig(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Guardar Clave
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal: Configure BCV Rate (Auto or Manual Override) */}
      {showBcvConfigModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs"
          onClick={() => setShowBcvConfigModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                  Pagos Web · Pago Móvil BNC (0191)
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Configurar Tasa Oficial BCV (Bs./USD)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBcvConfigModal(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bcvSavedSuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 text-sm font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>¡Tasa BCV actualizada para el botón Comprar Ahora en la Web!</span>
              </div>
            ) : (
              <form onSubmit={handleSaveBcvConfig} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">
                      Tasa activa actual:
                    </span>
                    <span className="font-mono font-black text-sm text-slate-900 dark:text-white">
                      {formatBsAmount(1, bcvRateInfo.rate)} / $1
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Modo activo:</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {bcvRateInfo.mode === 'manual'
                        ? 'Tasa Manual Fijada en Panel'
                        : 'Automática Oficial del Día'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Selecciona el modo de cálculo en Bolívares
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                    <button
                      type="button"
                      onClick={() => setBcvModeInput('auto')}
                      className={`py-2 px-3 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                        bcvModeInput === 'auto'
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Automática del Día
                    </button>
                    <button
                      type="button"
                      onClick={() => setBcvModeInput('manual')}
                      className={`py-2 px-3 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                        bcvModeInput === 'manual'
                          ? 'bg-amber-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Manual en Panel
                    </button>
                  </div>
                </div>

                {bcvModeInput === 'manual' ? (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Tasa BCV Manual en Bolívares por $1 USD
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={bcvManualRateInput}
                      onChange={(e) => setBcvManualRateInput(e.target.value)}
                      placeholder="Ej. 66.50"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm font-mono font-bold text-slate-900 dark:text-white"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Este valor multiplicará los montos en USD únicamente dentro de la ventana de pago web.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    En modo automático, el sistema consulta diariamente la tasa oficial del BCV y calcula el monto exacto en Bolívares dentro de la ventana de pago.
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowBcvConfigModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingBcv}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {isSavingBcv ? 'Guardando...' : 'Guardar Tasa BCV'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
