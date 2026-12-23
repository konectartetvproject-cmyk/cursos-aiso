import React, { useState, useEffect, useMemo } from 'react';
import {
  Mic2,
  Briefcase,
  Sparkles,
  Crown,
  Check,
  ArrowRight,
  ArrowLeft,
  MessageCircle,
  MapPin,
  Clock,
  Calendar as CalendarIcon,
  Monitor,
  Building2,
  User,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus,
  Minus,
  X,
} from 'lucide-react';
import {
  AISO_OFFICIAL_WHATSAPP_PHONE,
  recordOratoriaCaracasMicroEvent,
  recordWhatsAppClick,
  recordCourseRegistration,
  syncMetaAdvancedMatching,
} from '../lib/leadsStorage';

interface ArmaTuCursoOratoriaProps {
  onNavigateView?: (view: string) => void;
  embedded?: boolean;
}

interface FocusTopicOption {
  id: string;
  label: string;
  subtitle: string;
  tag: string;
  icon: React.ComponentType<{ className?: string }>;
}

const HOURLY_RATE_USD = 50; // $50 USD por hora
const MIN_CONTRACTABLE_HOURS = 2; // Mínimo contratable: 2 horas ($100 USD base)
const MAX_CONTRACTABLE_HOURS = 14;
const BASE_INCLUDED_PEOPLE = 3; // El precio mínimo cubre de 1 a 3 personas sin variar hacia abajo
const MAX_PEOPLE_LIMIT = 30; // Máximo 30 personas en la barra lineal
const EXTRA_PERSON_RATE_USD = 15; // +$15 USD por persona adicional a partir de la 4.ª persona

const FOCUS_TOPICS: FocusTopicOption[] = [
  {
    id: 'miedo-escenico',
    label: 'Vencer el miedo escénico y nervios',
    subtitle: 'Transforma la ansiedad en seguridad, serenidad y dominio frente al público.',
    tag: 'Control Escénico',
    icon: Mic2,
  },
  {
    id: 'negocios-ventas',
    label: 'Hablar en público para negocios y ventas',
    subtitle: 'Comunica propuestas comerciales, cierres de venta y pitches con alto impacto.',
    tag: 'Negocios y Ventas',
    icon: Briefcase,
  },
  {
    id: 'improvisacion-fluidez',
    label: 'Improvisación, fluidez y lenguaje corporal',
    subtitle: 'Elimina muletillas, proyecta tu voz con fuerza y domina tus gestos en escena.',
    tag: 'Voz y Cuerpo',
    icon: Sparkles,
  },
  {
    id: 'liderazgo-persuasion',
    label: 'Liderazgo y persuasión en presentaciones',
    subtitle: 'Estructura discursos memorables que inspiren, convenzan y movilicen audiencias.',
    tag: 'Persuasión AISO',
    icon: Crown,
  },
];

const MODALITY_OPTIONS = [
  {
    id: 'Presencial',
    label: 'Presencial',
    desc: 'En sede AISO (Caracas / Valencia) o In-Company en tu empresa',
    icon: Building2,
  },
  {
    id: 'Online en vivo',
    label: 'Online en vivo',
    desc: 'Sesiones interactivas en directo desde cualquier lugar',
    icon: Monitor,
  },
];

const CITY_OPTIONS = [
  {
    id: 'Caracas (C.C. Millennium Mall)',
    label: 'Caracas · Sede AISO (C.C. Millennium Mall)',
    promo: 'Salón ejecutivo en Los Dos Caminos · Caracas',
  },
  {
    id: 'Valencia (Urb. La Viña)',
    label: 'Valencia · Sede AISO (Urb. La Viña)',
    promo: 'Salón ejecutivo en C.C. Siglo XXI · Valencia',
  },
  {
    id: 'En las instalaciones de mi empresa (In-Company)',
    label: 'En mi Empresa / Oficina (In-Company)',
    promo: 'El facilitador AISO asiste directamente a tu organización',
  },
];

const SCHEDULE_OPTIONS = [
  'Mañanas (9:30 a.m. - 12:30 p.m.)',
  'Tardes (2:00 p.m. - 5:00 p.m.)',
  'Noches (5:30 p.m. - 8:00 p.m.)',
  'Fines de semana (Sábados)',
];

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const WEEKDAYS_SHORT_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function formatIsoDateEs(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  const weekdayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const monthShort = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ];
  return `${weekdayNames[dateObj.getDay()]} ${String(d).padStart(2, '0')} ${
    monthShort[m - 1]
  }`;
}

export default function ArmaTuCursoOratoria({
  onNavigateView,
  embedded = false,
}: ArmaTuCursoOratoriaProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [bcvRate, setBcvRate] = useState<number>(46.5);

  // Step 1 state: Multiple focus topics
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    'Vencer el miedo escénico y nervios',
  ]);
  const [step1Error, setStep1Error] = useState(false);

  // Step 2 state: Interactive Calendar Dates, Linear Sliders (People & Hours), Modality & Schedule
  const [participants, setParticipants] = useState<number>(3);
  const [contractedHours, setContractedHours] = useState<number>(MIN_CONTRACTABLE_HOURS);
  const [modality, setModality] = useState<string>('Presencial');
  const [city, setCity] = useState<string>('Caracas (C.C. Millennium Mall)');
  const [schedule, setSchedule] = useState<string>('Mañanas (9:30 a.m. - 12:30 p.m.)');

  // Calendar state: defaults to December 2026 with Tuesday Dec 08 pre-selected
  const [calendarYear, setCalendarYear] = useState<number>(2026);
  const [calendarMonth, setCalendarMonth] = useState<number>(11); // 0-indexed: 11 = Diciembre
  const [selectedDates, setSelectedDates] = useState<string[]>(['2026-12-08']);
  const [step2DateError, setStep2DateError] = useState(false);

  // Step 3 state: Optional name
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    fetch('/api/bcv-rate')
      .then((r) => r.json())
      .then((d) => {
        if (d?.rate && Number(d.rate) > 1) {
          setBcvRate(Number(d.rate));
        }
      })
      .catch(() => {});
  }, []);

  // =========================================================================
  // DYNAMIC BUDGET FORMULA:
  // - $50 USD por hora, mínimo contratable 2 horas ($100 USD mínimo fijo).
  // - El precio mínimo cubre de 1 a 3 personas sin disminuir si son menos.
  // - A partir de la 4.ª persona (hasta 30 máx.) suma +$15 USD por persona.
  // =========================================================================
  const clampedHours = Math.max(
    MIN_CONTRACTABLE_HOURS,
    Math.min(MAX_CONTRACTABLE_HOURS, contractedHours)
  );
  const clampedPeople = Math.max(1, Math.min(MAX_PEOPLE_LIMIT, participants));

  const hoursBaseCostUsd = clampedHours * HOURLY_RATE_USD; // Mínimo 2h * $50 = $100 USD
  const extraParticipantsCount = Math.max(0, clampedPeople - BASE_INCLUDED_PEOPLE);
  const extraParticipantsCostUsd = extraParticipantsCount * EXTRA_PERSON_RATE_USD;
  const totalBudgetUsd = hoursBaseCostUsd + extraParticipantsCostUsd;
  const minGuaranteedPriceUsd = MIN_CONTRACTABLE_HOURS * HOURLY_RATE_USD; // $100 USD
  const averagePerPersonUsd = Math.round(totalBudgetUsd / clampedPeople);
  const totalBudgetBs = Math.round(totalBudgetUsd * bcvRate).toLocaleString('es-VE');

  // Build calendar days matrix for active month
  const calendarDaysGrid = useMemo(() => {
    const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1);
    const totalDaysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    // Convert JS Sunday=0..Saturday=6 to Monday=0..Sunday=6
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;

    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= totalDaysInMonth; d++) {
      const iso = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(
        d
      ).padStart(2, '0')}`;
      cells.push({ day: d, iso });
    }
    return cells;
  }, [calendarYear, calendarMonth]);

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarYear((y) => y - 1);
      setCalendarMonth(11);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarYear((y) => y + 1);
      setCalendarMonth(0);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const toggleCalendarDate = (iso: string) => {
    setStep2DateError(false);
    setSelectedDates((prev) => {
      const exists = prev.includes(iso);
      const next = exists
        ? prev.filter((item) => item !== iso)
        : [...prev, iso].sort();
      return next;
    });
  };

  const toggleTopic = (label: string) => {
    setStep1Error(false);
    setSelectedTopics((prev) => {
      const exists = prev.includes(label);
      const next = exists ? prev.filter((item) => item !== label) : [...prev, label];
      recordOratoriaCaracasMicroEvent(
        'select_profile',
        `Arma tu Curso Paso 1: ${next.join(', ') || 'Ninguno'}`,
        totalBudgetUsd
      );
      return next;
    });
  };

  const handleGoToStep2 = () => {
    if (selectedTopics.length === 0) {
      setStep1Error(true);
      return;
    }
    recordOratoriaCaracasMicroEvent(
      'select_profile',
      `Avanzó a Paso 2 con enfoques: ${selectedTopics.join(' + ')}`,
      totalBudgetUsd
    );
    setStep(2);
  };

  const handleGoToStep3 = () => {
    if (selectedDates.length === 0) {
      setStep2DateError(true);
      return;
    }
    recordOratoriaCaracasMicroEvent(
      'select_plan',
      `Avanzó a Paso 3: ${clampedPeople} pers. | ${clampedHours}h ($${totalBudgetUsd} USD) | Fechas: ${selectedDates.join(', ')}`,
      totalBudgetUsd
    );
    setStep(3);
  };

  const handleNameChange = (val: string) => {
    setUserName(val);
    if (val.trim().length >= 2) {
      syncMetaAdvancedMatching({
        nombre: val.trim(),
        ciudad: city.includes('Valencia') ? 'Valencia' : 'Caracas',
      });
    }
  };

  // Formatted strings for summary and WhatsApp message
  const cleanName = userName.trim();
  const nameSegment = cleanName ? `Soy ${cleanName} | ` : '';
  const topicsSegment = selectedTopics.join(', ');
  const modalitySegment =
    modality === 'Presencial' ? `${modality} (${city})` : modality;
  const formattedDatesList = selectedDates.map(formatIsoDateEs).join(', ');
  const scheduleAndDatesSegment = `${formattedDatesList} · ${schedule}`;
  const budgetAndGroupSegment = `${clampedPeople} ${
    clampedPeople === 1 ? 'persona' : 'personas'
  } | Duración: ${clampedHours} horas ($${HOURLY_RATE_USD}/h) | Presupuesto: $${totalBudgetUsd} USD`;

  const prefilledMessage = `Hola, vengo de aiso.website y quiero formalizar mi inscripción. Armé mi curso así: ${nameSegment}Enfoque: ${topicsSegment} | Modalidad: ${modalitySegment} | Fechas y Horario: ${scheduleAndDatesSegment} | Grupo: ${budgetAndGroupSegment}.`;

  const dynamicWhatsAppUrl = `https://wa.me/${AISO_OFFICIAL_WHATSAPP_PHONE}?text=${encodeURIComponent(
    prefilledMessage
  )}`;

  const handleFinalWhatsAppClick = () => {
    const resolvedSection = city.includes('Valencia')
      ? 'oratoria-valencia'
      : 'oratoria-caracas';

    if (cleanName) {
      syncMetaAdvancedMatching({
        nombre: cleanName,
        ciudad: city.includes('Valencia') ? 'Valencia' : 'Caracas',
      });
    }

    // 1. Track Meta Pixel + CAPI micro-event & WhatsApp Lead with exact calculated budget value
    recordOratoriaCaracasMicroEvent(
      'open_checkout',
      `Completó Arma tu Curso ($${totalBudgetUsd} USD · ${clampedPeople} pers. · ${clampedHours}h)`,
      totalBudgetUsd
    );
    recordWhatsAppClick(
      resolvedSection,
      `Formalizar Inscripción Arma tu Curso ($${totalBudgetUsd} USD)`,
      prefilledMessage
    );

    // 2. Persist in Admin Panel & Cloud SQL asynchronously
    recordCourseRegistration({
      courseId: 'oratoria-2027',
      nombre: cleanName || 'Participante (Arma tu Curso Web)',
      telefono: 'Vía WhatsApp Directo',
      correo: 'arma-tu-curso@aiso.website',
      ciudad: city.includes('Valencia') ? 'Valencia' : 'Caracas',
      taller: `Curso Personalizado AISO (${clampedPeople} pers. · ${clampedHours} horas)`,
      sede: modalitySegment,
      duracion: `${clampedHours} horas contratadas ($${HOURLY_RATE_USD}/hora)`,
      fechaInicio: formattedDatesList,
      horario: schedule,
      modalidadPago: `$${totalBudgetUsd} USD (~Bs. ${totalBudgetBs} BCV)`,
      origen: 'Configurador Interactivo: Arma tu Curso ($50/h · Meta Ads)',
      notas: `Enfoque: ${topicsSegment} | Fechas: ${formattedDatesList} | Personas: ${clampedPeople} | Horas: ${clampedHours}h | Total: $${totalBudgetUsd} USD`,
    }).catch(() => {});
  };

  const progressPercentage = step === 1 ? 33 : step === 2 ? 66 : 100;
  const peopleSliderPercent =
    ((clampedPeople - 1) / (MAX_PEOPLE_LIMIT - 1)) * 100;
  const hoursSliderPercent =
    ((clampedHours - MIN_CONTRACTABLE_HOURS) /
      (MAX_CONTRACTABLE_HOURS - MIN_CONTRACTABLE_HOURS)) *
    100;

  return (
    <section
      id="arma-tu-curso"
      data-course-id="caracas-oratoria"
      data-course-title="Arma tu Curso de Oratoria Personalizado — Academia AISO"
      className={`relative w-full ${
        embedded
          ? 'py-8'
          : 'py-10 sm:py-16 border-b border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950'
      } scroll-mt-20 transition-colors duration-200`}
    >
      {/* Subtle Architectural Grid Background */}
      {!embedded && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(79,70,229,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(79,70,229,0.035)_1px,transparent_1px)] bg-[size:44px_44px]"
        />
      )}

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6">
        {/* TOP HEADER: Mobile-First Conversion Copy */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400 mb-2">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Academia AISO · Cotizador y Configurador a la Medida</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Arma tu Curso de{' '}
            <span className="font-serif italic font-semibold text-indigo-600 dark:text-indigo-400">
              Oratoria
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-xl mx-auto leading-relaxed">
            Elige tus temas, selecciona tus fechas en el calendario y desliza la barra para calcular tu presupuesto al instante (<strong>$50 USD/hora · mínimo contratable 2 horas</strong>).
          </p>
        </div>

        {/* MAIN MOBILE-FIRST INTERACTIVE CARD */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-indigo-950/5 overflow-hidden">
          {/* PROGRESS BAR HEADER + LIVE BUDGET PILL */}
          <div className="px-5 pt-5 pb-4 sm:px-8 sm:pt-6 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-indigo-600 text-white text-xs font-black tracking-wide">
                  Paso {step} de 3
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-200">
                  {step === 1
                    ? 'Elige tu enfoque principal'
                    : step === 2
                    ? 'Personas, horas, fechas y modalidad'
                    : 'Resumen y envío a WhatsApp'}
                </span>
              </div>

              {/* Live Budget Badge Always Visible */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                   {clampedPeople} {clampedPeople === 1 ? 'pers.' : 'pers.'} · {clampedHours}h:
                </span>
                <span className="text-xs sm:text-sm font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  ${totalBudgetUsd} USD
                </span>
              </div>
            </div>

            {/* Smooth Progress Track */}
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-slate-900 via-indigo-600 to-emerald-500 transition-all duration-300 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          {/* STEP CONTENT CONTAINER */}
          <div className="p-5 sm:p-8">
            {/* =============================================================== */}
            {/* PASO 1: ENFOQUE / TEMA (SELECCIÓN MÚLTIPLE CON TARJETAS GRANDES) */}
            {/* =============================================================== */}
            {step === 1 && (
              <div className="space-y-5 animate-in fade-in duration-200">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                    1. ¿Qué deseas lograr con tu curso personalizado?
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Puedes tocar <strong>una o varias opciones</strong> según tus objetivos o los de tu equipo:
                  </p>
                </div>

                {step1Error && (
                  <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-700 dark:text-rose-300">
                    Por favor selecciona al menos un enfoque para continuar al Paso 2.
                  </div>
                )}

                {/* Large Thumb-Friendly Multi-Select Cards */}
                <div className="grid grid-cols-1 gap-3.5">
                  {FOCUS_TOPICS.map((topic) => {
                    const Icon = topic.icon;
                    const isSelected = selectedTopics.includes(topic.label);

                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => toggleTopic(topic.label)}
                        className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 transition-all duration-150 flex items-center justify-between gap-4 cursor-pointer active:scale-[0.99] ${
                          isSelected
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-400 shadow-sm'
                            : 'bg-white dark:bg-slate-800/70 border-slate-200/90 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <Icon className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-0.5">
                              {topic.tag}
                            </span>
                            <span className="block text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
                              {topic.label}
                            </span>
                            <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                              {topic.subtitle}
                            </span>
                          </div>
                        </div>

                        {/* Large Check Circle Indicator */}
                        <div
                          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-600 text-white scale-105'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Step 1 Footer CTA */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleGoToStep2}
                    className="w-full py-4 px-6 rounded-2xl bg-slate-900 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-black text-sm sm:text-base shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99]"
                  >
                    <span>
                      Continuar a Personas, Fechas y Presupuesto ({selectedTopics.length}{' '}
                      {selectedTopics.length === 1 ? 'tema' : 'temas'})
                    </span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* PASO 2: BARRA DESLIZABLE DE PERSONAS/PRECIO + CALENDARIO FECHAS */}
            {/* =============================================================== */}
            {step === 2 && (
              <div className="space-y-7 animate-in fade-in duration-200">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                    2. Cantidad de personas, horas y fechas en el calendario
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Desliza las barras para ajustar el tamaño de tu grupo y la duración, y selecciona tus fechas en el calendario:
                  </p>
                </div>

                {/* =========================================================== */}
                {/* BLOQUE 1: CALCULADORA CON BARRA LINEAL DESLIZABLE           */}
                {/* =========================================================== */}
                <div className="p-5 sm:p-6 rounded-3xl bg-slate-50/90 dark:bg-slate-800/60 border-2 border-indigo-200/80 dark:border-indigo-800/70 space-y-6">
                  {/* Top Live Price Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-700/80">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                        Presupuesto en Tiempo Real · $50 USD / Hora
                      </span>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                        {clampedPeople} {clampedPeople === 1 ? 'Participante' : 'Participantes'} ·{' '}
                        {clampedHours} Horas de Formación
                      </h3>
                    </div>

                    <div className="text-left sm:text-right bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl border border-emerald-200 dark:border-emerald-800/70 shadow-2xs">
                      <div className="text-2xl sm:text-3xl font-black font-mono tabular-nums text-emerald-600 dark:text-emerald-400 leading-none">
                        ${totalBudgetUsd} USD
                      </div>
                      <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
                        ~Bs. {totalBudgetBs} BCV (${averagePerPersonUsd} USD/pers.)
                      </div>
                    </div>
                  </div>

                  {/* A. BARRA LINEAL DESLIZABLE: CANTIDAD DE PERSONAS (1 A 30 MÁX) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="slider-participants"
                        className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"
                      >
                        <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Cantidad de Personas:</span>
                      </label>

                      {/* Plus / Minus Stepper + Active Count */}
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setParticipants((p) => Math.max(1, p - 1))}
                          aria-label="Restar una persona"
                          className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[92px] text-center py-1 px-3 rounded-xl bg-indigo-600 text-white font-black text-xs sm:text-sm tabular-nums">
                          {clampedPeople} {clampedPeople === 1 ? 'persona' : 'personas'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setParticipants((p) => Math.min(MAX_PEOPLE_LIMIT, p + 1))
                          }
                          aria-label="Sumar una persona"
                          className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Linear Range Track for People */}
                    <div className="relative pt-1">
                      <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-150"
                          style={{ width: `${peopleSliderPercent}%` }}
                        />
                      </div>
                      <input
                        id="slider-participants"
                        type="range"
                        min={1}
                        max={MAX_PEOPLE_LIMIT}
                        step={1}
                        value={clampedPeople}
                        onChange={(e) => setParticipants(Number(e.target.value))}
                        className="w-full -mt-3 h-5 accent-indigo-600 cursor-pointer appearance-auto"
                      />
                    </div>

                    {/* Explicit Min Price & Max People Scale Labels */}
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span className="text-indigo-700 dark:text-indigo-300">
                        Mínimo fijo: ${minGuaranteedPriceUsd} USD (1 a {BASE_INCLUDED_PEOPLE} pers.)
                      </span>
                      <span>
                        4+ pers. (+${EXTRA_PERSON_RATE_USD}/p)
                      </span>
                      <span className="text-slate-800 dark:text-slate-200">
                        Máximo: {MAX_PEOPLE_LIMIT} personas
                      </span>
                    </div>

                    {/* Quick People Preset Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[1, 2, 3, 5, 10, 15, 20, 30].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setParticipants(num)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                            clampedPeople === num
                              ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-2xs'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                          }`}
                        >
                          {num === 1
                            ? '1 pers. (Individual)'
                            : num === 3
                            ? '3 pers. (Base)'
                            : num === 30
                            ? '30 pers. (Máx)'
                            : `${num} pers.`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* B. BARRA LINEAL DESLIZABLE: HORAS CONTRATADAS ($50/HORA · MÍNIMO 2 HORAS) */}
                  <div className="space-y-3 pt-4 border-t border-slate-200/80 dark:border-slate-700/80">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="slider-hours"
                        className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-2"
                      >
                        <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Horas Contratadas ($50 USD / hora):</span>
                      </label>

                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setContractedHours((h) => Math.max(MIN_CONTRACTABLE_HOURS, h - 1))
                          }
                          aria-label="Restar una hora"
                          className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[92px] text-center py-1 px-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white font-black text-xs sm:text-sm tabular-nums">
                          {clampedHours} horas (${hoursBaseCostUsd})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setContractedHours((h) => Math.min(MAX_CONTRACTABLE_HOURS, h + 1))
                          }
                          aria-label="Sumar una hora"
                          className="w-8 h-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Linear Range Track for Hours */}
                    <div className="relative pt-1">
                      <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-slate-900 via-indigo-600 to-sky-500 transition-all duration-150"
                          style={{ width: `${hoursSliderPercent}%` }}
                        />
                      </div>
                      <input
                        id="slider-hours"
                        type="range"
                        min={MIN_CONTRACTABLE_HOURS}
                        max={MAX_CONTRACTABLE_HOURS}
                        step={1}
                        value={clampedHours}
                        onChange={(e) => setContractedHours(Number(e.target.value))}
                        className="w-full -mt-3 h-5 accent-indigo-600 cursor-pointer appearance-auto"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      <span className="text-emerald-700 dark:text-emerald-400">
                        Mínimo contratable: 2 horas ($100 USD)
                      </span>
                      <span>$50 USD por cada hora</span>
                      <span>Máximo: 14 horas ($700 USD)</span>
                    </div>

                    {/* Quick Hours Preset Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[2, 3, 4, 6, 8, 14].map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setContractedHours(h)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                            clampedHours === h
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                          }`}
                        >
                          {h === 2
                            ? '2 horas (Mínimo · $100)'
                            : h === 14
                            ? '14 horas (Intensivo · $700)'
                            : `${h} horas ($${h * HOURLY_RATE_USD})`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* EXPLICIT NOTICE ABOUT FIXED MINIMUM PRICE */}
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200/80 dark:border-indigo-800/70 flex items-start gap-3">
                    <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong className="font-extrabold text-slate-900 dark:text-white">
                        Condición de Precio Mínimo Fijo:
                      </strong>{' '}
                      La tarifa es de <strong>$50 USD por hora</strong> con un{' '}
                      <strong>mínimo contratable de 2 horas ($100 USD base)</strong>. Este monto mínimo cubre de{' '}
                      <strong>1 a 3 personas</strong> y <strong>no disminuye aunque la cantidad de personas sea menor</strong>. A partir de la 4.ª persona (hasta 30 máx.) se adicionan +$15 USD por participante.
                    </div>
                  </div>
                </div>

                {/* =========================================================== */}
                {/* BLOQUE 2: CALENDARIO INTERACTIVO DE FECHAS (1 O VARIAS)     */}
                {/* =========================================================== */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Selecciona tus Fechas en el Calendario
                      </label>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Toca <strong>una fecha</strong> (para sesión única) o <strong>varias fechas</strong> (si deseas dividir tus horas en varias sesiones):
                      </p>
                    </div>

                    {selectedDates.length > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold border border-indigo-200/80 dark:border-indigo-800">
                        {selectedDates.length}{' '}
                        {selectedDates.length === 1 ? 'fecha elegida' : 'fechas elegidas'}
                      </span>
                    )}
                  </div>

                  {step2DateError && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 text-xs font-bold text-rose-700 dark:text-rose-300">
                      Selecciona al menos una fecha en el calendario para continuar.
                    </div>
                  )}

                  {/* Interactive Calendar Box */}
                  <div className="rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200/90 dark:border-slate-700 p-4 sm:p-5 shadow-2xs">
                    {/* Calendar Header: Month / Year Navigation */}
                    <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                        aria-label="Mes anterior"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <div className="text-center">
                        <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                          {MONTH_NAMES_ES[calendarMonth]} {calendarYear}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleNextMonth}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                        aria-label="Mes siguiente"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                      {WEEKDAYS_SHORT_ES.map((dayName) => (
                        <div
                          key={dayName}
                          className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 py-1"
                        >
                          {dayName}
                        </div>
                      ))}
                    </div>

                    {/* Calendar Days Grid */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {calendarDaysGrid.map((cell, idx) => {
                        if (!cell.day || !cell.iso) {
                          return <div key={`empty_${idx}`} className="h-10 sm:h-11" />;
                        }
                        const isSelected = selectedDates.includes(cell.iso);
                        const isOfficialAisoDate =
                          cell.iso === '2026-12-08' ||
                          cell.iso === '2026-12-10' ||
                          cell.iso === '2026-12-15';

                        return (
                          <button
                            key={cell.iso}
                            type="button"
                            onClick={() => toggleCalendarDate(cell.iso!)}
                            className={`relative h-10 sm:h-11 rounded-xl font-bold text-xs sm:text-sm transition-all flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
                              isSelected
                                ? 'bg-indigo-600 text-white font-black shadow-sm ring-2 ring-indigo-300 dark:ring-indigo-500'
                                : isOfficialAisoDate
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                                : 'bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/70'
                            }`}
                          >
                            <span>{cell.day}</span>
                            {isOfficialAisoDate && (
                              <span
                                className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                                  isSelected ? 'bg-white' : 'bg-emerald-500'
                                }`}
                                title="Fecha de Cohorte Oficial AISO"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Preset Cohorts + Selected Date Pills */}
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          Fechas seleccionadas:
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setCalendarYear(2026);
                            setCalendarMonth(11);
                            setSelectedDates(['2026-12-08', '2026-12-10', '2026-12-15']);
                          }}
                          className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          + Seleccionar las 3 fechas oficiales de Diciembre (08, 10 y 15 Dic)
                        </button>
                      </div>

                      {selectedDates.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedDates.map((iso) => (
                            <span
                              key={iso}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-xs font-extrabold text-indigo-800 dark:text-indigo-200"
                            >
                              <CalendarIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                              <span>{formatIsoDateEs(iso)}</span>
                              <button
                                type="button"
                                onClick={() => toggleCalendarDate(iso)}
                                className="text-indigo-400 hover:text-rose-600 ml-0.5 cursor-pointer"
                                aria-label={`Quitar fecha ${iso}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-400">
                          Toca cualquier día del calendario arriba para elegir tu fecha.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* =========================================================== */}
                {/* BLOQUE 3: MODALIDAD, SEDE Y HORARIO PREFERIDO               */}
                {/* =========================================================== */}
                <div className="space-y-4">
                  {/* Modalidad */}
                  <div className="space-y-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Modalidad preferida
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {MODALITY_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const active = modality === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setModality(opt.id);
                              if (opt.id === 'Online en vivo') {
                                setCity('Modalidad Online en Vivo');
                              } else if (city === 'Modalidad Online en Vivo') {
                                setCity('Caracas (C.C. Millennium Mall)');
                              }
                            }}
                            className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-start gap-3 cursor-pointer ${
                              active
                                ? 'bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-400 shadow-2xs'
                                : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                            }`}
                          >
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                active
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="block text-sm font-black text-slate-900 dark:text-white">
                                {opt.label}
                              </span>
                              <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                                {opt.desc}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sede (cuando es Presencial) */}
                  {modality === 'Presencial' && (
                    <div className="space-y-2">
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Ubicación / Sede presencial
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {CITY_OPTIONS.map((c) => {
                          const active = city === c.id;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => setCity(c.id)}
                              className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                active
                                  ? 'bg-indigo-50/70 dark:bg-indigo-950/50 border-indigo-600 dark:border-indigo-400'
                                  : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <MapPin
                                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                                    active
                                      ? 'text-indigo-600 dark:text-indigo-400'
                                      : 'text-slate-400'
                                  }`}
                                />
                                <div>
                                  <span className="block text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                                    {c.label}
                                  </span>
                                  <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                                    {c.promo}
                                  </span>
                                </div>
                              </div>
                              <div
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Horario preferido */}
                  <div className="space-y-2">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Franja horaria preferida
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SCHEDULE_OPTIONS.map((item) => {
                        const active = schedule === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setSchedule(item)}
                            className={`py-3 px-4 rounded-2xl border-2 text-xs font-extrabold transition-all flex items-center justify-center gap-2 text-center cursor-pointer active:scale-[0.98] ${
                              active
                                ? 'bg-slate-900 dark:bg-indigo-600 border-slate-900 dark:border-indigo-500 text-white shadow-xs'
                                : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-300'
                            }`}
                          >
                            <Clock className="w-4 h-4 shrink-0" />
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Step 2 Navigation Buttons */}
                <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="py-3.5 px-5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Atrás</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGoToStep3}
                    className="flex-1 py-4 px-6 rounded-2xl bg-slate-900 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-black text-sm sm:text-base shadow-md transition-all flex items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99]"
                  >
                    <span>
                      Ver Resumen (${totalBudgetUsd} USD) y Enviar a WhatsApp
                    </span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            {/* =============================================================== */}
            {/* PASO 3: RESUMEN VISUAL Y ENVÍO DIRECTO A WHATSAPP               */}
            {/* =============================================================== */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                    3. ¡Tu curso y presupuesto están listos!
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Revisa el desglose de tu curso personalizado y envíalo con un toque a nuestro WhatsApp oficial para confirmar tus fechas:
                  </p>
                </div>

                {/* Optional Name Input */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700">
                  <label
                    htmlFor="builder-optional-name"
                    className="block text-xs font-extrabold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1.5"
                  >
                    <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>¿Cómo te llamas o qué empresa representas? (Opcional)</span>
                  </label>
                  <input
                    id="builder-optional-name"
                    type="text"
                    value={userName}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Escribe tu nombre para atención personalizada..."
                    className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
                  />
                </div>

                {/* Visual Summary Bento Box */}
                <div className="rounded-2xl bg-gradient-to-b from-indigo-50/60 to-white dark:from-slate-800/90 dark:to-slate-900 border-2 border-indigo-200/80 dark:border-indigo-800/70 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-indigo-100 dark:border-slate-800">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      Resumen de tu Curso Personalizado AISO
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-indigo-600 dark:text-slate-400 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Ajustar</span>
                    </button>
                  </div>

                  {/* 2x2 Executive Summary Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Participantes y Horas
                      </span>
                      <span className="block text-sm font-black text-slate-900 dark:text-white mt-0.5">
                        {clampedPeople} {clampedPeople === 1 ? 'Persona' : 'Personas'} ·{' '}
                        {clampedHours} Horas ($50/h)
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                        {clampedPeople <= BASE_INCLUDED_PEOPLE
                          ? `Incluido en tarifa base mínima (1 a ${BASE_INCLUDED_PEOPLE} pers.)`
                          : `Base 1–3 pers. + ${extraParticipantsCount} pers. adicionales (+$${extraParticipantsCostUsd})`}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70">
                      <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                        <DollarSign className="w-3 h-3" />
                        Presupuesto Total Estimado
                      </span>
                      <span className="block text-xl font-black font-mono tabular-nums text-emerald-700 dark:text-emerald-300 mt-0.5">
                        ${totalBudgetUsd} USD
                      </span>
                      <span className="block text-[11px] font-bold text-emerald-800/80 dark:text-emerald-400/90">
                        ~Bs. {totalBudgetBs} BCV (${averagePerPersonUsd} USD por persona)
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Fechas Seleccionadas ({selectedDates.length})
                      </span>
                      <span className="block text-xs sm:text-sm font-black text-slate-900 dark:text-white mt-0.5">
                        {formattedDatesList}
                      </span>
                      <span className="block text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                        {schedule}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Modalidad y Ubicación
                      </span>
                      <span className="block text-xs sm:text-sm font-black text-slate-900 dark:text-white mt-0.5">
                        {modalitySegment}
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                        Certificado Oficial AISO Incluido
                      </span>
                    </div>
                  </div>

                  {/* Selected Topics List */}
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Enfoques seleccionados:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTopics.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 text-xs font-extrabold text-slate-900 dark:text-white"
                        >
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{t}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Preview of exact WhatsApp message */}
                  <div className="pt-2 border-t border-indigo-100 dark:border-slate-800">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Mensaje prellenado listo para enviar a WhatsApp:
                    </span>
                    <p className="text-xs italic text-slate-600 dark:text-slate-300 bg-white/80 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 leading-relaxed">
                      “{prefilledMessage}”
                    </p>
                  </div>
                </div>

                {/* PRIMARY WHATSAPP CONVERSION CTA BUTTON */}
                <div className="space-y-3 pt-1">
                  <a
                    href={dynamicWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleFinalWhatsAppClick}
                    className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base sm:text-lg shadow-xl shadow-emerald-600/25 ring-2 ring-emerald-400/50 transition-all flex items-center justify-center gap-3 group active:scale-[0.99]"
                  >
                    <MessageCircle className="w-6 h-6 fill-white/15 shrink-0" />
                    <span>Formalizar mi Curso (${totalBudgetUsd} USD) en WhatsApp</span>
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1 shrink-0" />
                  </a>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Volver a Fechas y Personas</span>
                    </button>

                    {onNavigateView && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigateView(
                            city.includes('Valencia')
                              ? 'oratoria-valencia'
                              : 'oratoria-caracas'
                          )
                        }
                        className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        Ver pensum grupal de Oratoria →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
