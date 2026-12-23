import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  BookOpen,
  ChevronDown,
  X,
  MessageCircle,
  GraduationCap,
  Laptop,
  Image as ImageIcon,
  Cpu,
  Mic2,
  Users,
  Send,
  Share2,
  Check,
  CreditCard,
  ArrowUpRight,
  TrendingUp,
  Crown,
} from 'lucide-react';
import { coursesData } from '../data/coursesData';
import { Workshop } from '../types';
import CourseCoverHeader from './CourseCoverHeader';
import WebCheckoutModal from './WebCheckoutModal';
import { useAuth } from '../context/AuthContext';
import {
  recordCourseRegistration,
  buildAisoWhatsAppUrl,
  recordSectionVisit,
  recordOratoriaCaracasMicroEvent,
} from '../lib/leadsStorage';

interface CaracasCoursesOnlyProps {
  onNavigateCourseView?: (view: string) => void;
}

export default function CaracasCoursesOnly({ onNavigateCourseView }: CaracasCoursesOnlyProps) {
  const { user, getToken } = useAuth();
  const caracasCourses = coursesData.filter((course) =>
    course.city.toLowerCase().includes('caracas')
  );

  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'oratoria' | 'ventas' | 'liderazgo' | 'community-ia' | 'atencion'
  >('all');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({
    'atencion-2027': 'manana',
  });
  const [selectedPriceMode, setSelectedPriceMode] = useState<Record<string, 'efectivo' | 'bcv'>>(
    {}
  );
  const [openInlineSyllabus, setOpenInlineSyllabus] = useState<Record<string, boolean>>({
    'oratoria-2027': true,
    'ventas-2027': true,
  });
  const [expandedSyllabusModule, setExpandedSyllabusModule] = useState<
    Record<string, number | null>
  >({});

  const [activeModalCourse, setActiveModalCourse] = useState<Workshop | null>(null);
  const [modalTab, setModalTab] = useState<'flyer' | 'syllabus'>('syllabus');

  // Self-contained Caracas Registration Modal state
  const [enrollCourse, setEnrollCourse] = useState<Workshop | null>(null);
  const [checkoutCourse, setCheckoutCourse] = useState<Workshop | null>(null);
  const [nombre, setNombre] = useState(user?.displayName || '');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState(user?.email || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const resolveCourseWithVariant = (baseCourse: Workshop): Workshop => {
    if (!baseCourse.scheduleVariants || baseCourse.scheduleVariants.length === 0) {
      return baseCourse;
    }
    const activeVariantId = selectedVariants[baseCourse.id] || baseCourse.scheduleVariants[0].id;
    const variant =
      baseCourse.scheduleVariants.find((v) => v.id === activeVariantId) ||
      baseCourse.scheduleVariants[0];
    return {
      ...baseCourse,
      badgeText: variant.badgeText,
      highlightBanner: variant.highlightBanner,
      startDate: variant.startDate,
      dates: variant.dates,
      schedule: variant.schedule,
      duration: variant.duration,
      academicHours: variant.academicHours,
      image: variant.image || baseCourse.image,
      imageAlt: variant.imageAlt || baseCourse.imageAlt,
      whatsappMessageText: variant.whatsappMessageText,
      syllabus: variant.syllabus.length > 0 ? variant.syllabus : baseCourse.syllabus,
    };
  };

  const filteredCaracasCourses = caracasCourses
    .filter((course) => {
      if (selectedCategory === 'all') return true;
      return course.category === selectedCategory;
    })
    .map(resolveCourseWithVariant);

  const handleOpenFlyer = (course: Workshop) => {
    recordSectionVisit(course.id, `Ver Flyer Caracas: ${course.title}`);
    setActiveModalCourse(course);
    setModalTab('flyer');
  };

  const handleOpenSyllabus = (course: Workshop) => {
    recordSectionVisit(course.id, `Ver Pensum Caracas: ${course.title}`);
    setActiveModalCourse(course);
    setModalTab('syllabus');
  };

  const handleToggleInlineSyllabus = (course: Workshop) => {
    const nextOpen = !openInlineSyllabus[course.id];
    setOpenInlineSyllabus((prev) => ({ ...prev, [course.id]: nextOpen }));
    if (nextOpen) {
      recordSectionVisit(course.id, `Desplegar Pensum Interactivo Caracas: ${course.title}`);
      if (expandedSyllabusModule[course.id] === undefined) {
        setExpandedSyllabusModule((prev) => ({ ...prev, [course.id]: 0 }));
      }
    }
  };

  const handleToggleModuleItem = (course: Workshop, moduleIndex: number, moduleTitle: string) => {
    const current =
      expandedSyllabusModule[course.id] === undefined ? 0 : expandedSyllabusModule[course.id];
    const nextIndex = current === moduleIndex ? null : moduleIndex;
    setExpandedSyllabusModule((prev) => ({ ...prev, [course.id]: nextIndex }));
    if (nextIndex !== null && course.id === 'oratoria-2027') {
      recordOratoriaCaracasMicroEvent('view_module', `${moduleIndex + 1}. ${moduleTitle}`, 100);
    }
  };

  const handlePriceModeChange = (course: Workshop, mode: 'efectivo' | 'bcv') => {
    setSelectedPriceMode((prev) => ({ ...prev, [course.id]: mode }));
    if (course.id === 'oratoria-2027') {
      recordOratoriaCaracasMicroEvent(
        'select_plan',
        mode === 'efectivo' ? 'Sede Caracas 2027: Efectivo $100' : 'Sede Caracas 2027: Tasa BCV $130',
        mode === 'efectivo' ? 100 : 130
      );
    }
  };

  const handleOpenEnroll = (course: Workshop) => {
    recordSectionVisit(course.id, `Pre-Inscripción Caracas: ${course.title}`);
    setEnrollCourse(course);
    setSubmitted(false);
  };

  const getWhatsAppMessage = (course?: Workshop) => {
    return buildAisoWhatsAppUrl(
      course?.title || 'Cursos Presenciales Sede Caracas',
      course?.city || 'Caracas'
    );
  };

  const handleCopyDirectLink = () => {
    const url = `${window.location.origin}/?sede=caracas`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollCourse) return;
    setIsSubmitting(true);
    try {
      await recordCourseRegistration(
        {
          nombre,
          telefono,
          correo,
          ciudad: 'Caracas',
          taller: enrollCourse.title,
          modalidadPago: enrollCourse.priceStandard,
          origen: 'Sección Exclusiva Caracas',
        },
        getToken
      );
    } catch (err) {
      console.error('Caracas registration error:', err);
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-5rem)] py-12 sm:py-20 bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-200 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_75%_50%_at_50%_0%,rgba(79,70,229,0.07),transparent_70%)]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Exclusive Caracas Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 pb-8 border-b border-slate-200/80 dark:border-slate-800">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 tracking-wide">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Sede Exclusiva Caracas</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-slate-400 font-medium">
                C.C. Millennium Mall, Los Dos Caminos
              </span>
            </div>

            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white leading-[1.08] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Cursos Presenciales en{' '}
              <span className="font-serif italic font-semibold text-indigo-600 dark:text-indigo-400">
                Caracas
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Formación 100% práctica en nuestra sede de <strong>C.C. Millennium Mall</strong>.
              Revisa fechas confirmadas, compara planes en efectivo o tasa BCV y despliega el pensum de cada sesión.
            </p>
          </div>

          {/* Filter Segmented Control + Share Direct Link */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl shadow-2xs">
              {[
                { id: 'all', label: `Todos en Caracas (${caracasCourses.length})`, icon: GraduationCap },
                { id: 'oratoria', label: 'Oratoria', icon: Mic2 },
                { id: 'ventas', label: 'Ventas', icon: TrendingUp },
                { id: 'liderazgo', label: 'Liderazgo', icon: Crown },
                { id: 'community-ia', label: 'Community IA', icon: Cpu },
                { id: 'atencion', label: 'Atención al Cliente', icon: Users },
              ].map((cat) => {
                const Icon = cat.icon;
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(
                        cat.id as 'all' | 'oratoria' | 'ventas' | 'liderazgo' | 'community-ia' | 'atencion'
                      );
                      if (cat.id !== 'all') {
                        recordSectionVisit(cat.id, `Filtro Caracas: ${cat.label}`);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCopyDirectLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Copiar enlace directo exclusivo de Caracas"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 dark:text-emerald-400">Enlace Copiado</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Compartir Sede Caracas</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Caracas Bento Courses Grid */}
        <div className="grid md:grid-cols-2 gap-8 lg:gap-10 items-start">
          {filteredCaracasCourses.map((course) => {
            const hasCashOffer = Boolean(course.priceCashOffer);
            const activePriceMode =
              selectedPriceMode[course.id] || (hasCashOffer ? 'efectivo' : 'bcv');
            const isSyllabusDrawerOpen = Boolean(openInlineSyllabus[course.id]);
            const activeModuleIdx =
              expandedSyllabusModule[course.id] === undefined
                ? 0
                : expandedSyllabusModule[course.id];

            return (
              <article
                key={course.id}
                data-course-id={course.id}
                data-course-title={course.title}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700/70 flex flex-col overflow-hidden transition-colors duration-200 shadow-2xs"
              >
                {/* 1. Asymmetric Bento Vitrine Header */}
                <CourseCoverHeader course={course} onViewFlyer={handleOpenFlyer} />

                {/* 2. Card Interactive Bento Body */}
                <div className="p-6 sm:p-7 flex flex-col flex-grow space-y-5">
                  {/* Schedule Variant Switcher (e.g. Caracas Oratoria: Martes/Jueves vs Sábados) */}
                  {course.scheduleVariants && course.scheduleVariants.length > 0 && (
                    <div className="p-1.5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/70">
                      <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        <span>Selecciona tu grupo presencial en Caracas:</span>
                        <span className="text-indigo-600 dark:text-indigo-400 tabular-nums">
                          {course.scheduleVariants.length} opciones
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {course.scheduleVariants.map((variant) => {
                          const activeVariantId =
                            selectedVariants[course.id] || course.scheduleVariants![0].id;
                          const isSelected = activeVariantId === variant.id;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [course.id]: variant.id,
                                }))
                              }
                              className={`text-left px-3.5 py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                isSelected
                                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs border border-indigo-200/90 dark:border-indigo-700'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="text-xs font-extrabold block truncate">
                                  {variant.tabLabel}
                                </span>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate tabular-nums">
                                  {variant.shortLabel} · {variant.schedule}
                                </span>
                              </div>
                              <div
                                className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                                  isSelected
                                    ? 'bg-indigo-600 border-indigo-600 text-white'
                                    : 'border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {isSelected && <CheckCircle2 className="w-3 h-3" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Executive 2x2 Bento Summary Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 rounded-2xl border border-slate-200/90 dark:border-slate-800 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 overflow-hidden bg-slate-50/50 dark:bg-slate-900/50">
                    <div className="divide-y divide-slate-200/80 dark:divide-slate-800 flex flex-col justify-between">
                      <div className="p-4 space-y-1">
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 block">
                          01. Fecha y Sesiones
                        </span>
                        <span className="font-display text-sm sm:text-base font-extrabold text-slate-900 dark:text-white block tabular-nums">
                          {course.startDate}
                        </span>
                        <span className="text-xs text-slate-600 dark:text-slate-400 block leading-snug">
                          {course.dates}
                        </span>
                      </div>

                      <div className="p-4 space-y-1">
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                          02. Horario y Sede
                        </span>
                        <span className="font-display text-xs sm:text-sm font-bold text-slate-900 dark:text-white block tabular-nums">
                          {course.schedule} ({course.duration})
                        </span>
                        <span className="text-xs text-slate-600 dark:text-slate-400 block truncate">
                          {course.venue}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 flex flex-col justify-between bg-white dark:bg-slate-900">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            03. Inversión
                          </span>
                          {hasCashOffer && (
                            <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                              <button
                                type="button"
                                onClick={() => handlePriceModeChange(course, 'efectivo')}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                                  activePriceMode === 'efectivo'
                                    ? 'bg-emerald-600 text-white'
                                    : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                Efectivo
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePriceModeChange(course, 'bcv')}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                                  activePriceMode === 'bcv'
                                    ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                                    : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                Tasa BCV
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums">
                            {hasCashOffer && activePriceMode === 'efectivo'
                              ? course.priceCashOffer
                              : course.priceStandard}
                          </span>
                          {hasCashOffer && activePriceMode === 'efectivo' ? (
                            <span className="text-xs font-semibold text-slate-400 line-through tabular-nums">
                              {course.priceStandard} BCV
                            </span>
                          ) : (
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              Tasa Oficial BCV
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                          {hasCashOffer && activePriceMode === 'efectivo'
                            ? `Promoción en efectivo · Valor BCV: ${course.priceStandard}`
                            : `Pagadero en bolívares a tasa BCV${
                                course.priceCashOffer ? ` (${course.priceCashOffer} en efectivo)` : ''
                              }`}
                        </p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">
                          {course.registrationFee ? 'Inscripción:' : 'Certificado:'}
                        </span>
                        <span className="font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                          {course.registrationFee || 'Oficial AISO Incluido'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Executive Summary & Top Outcomes */}
                  <div className="space-y-3">
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {course.description}
                    </p>

                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                      {course.features.slice(0, 3).map((feature, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-snug">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 3. INTERACTIVE COLLAPSIBLE SYLLABUS EXPLORER */}
                  <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden bg-slate-50/60 dark:bg-slate-800/30">
                    <div className="px-4 py-3 flex items-center justify-between gap-2 bg-white dark:bg-slate-900 border-b border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleToggleInlineSyllabus(course)}
                        className="flex items-center gap-2 text-left text-xs font-extrabold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <span>
                          Pensum Interactivo ({course.syllabus.length}{' '}
                          {course.syllabus.length === 1 ? 'Sesión' : 'Módulos'})
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                            isSyllabusDrawerOpen ? 'rotate-180 text-indigo-600' : ''
                          }`}
                        />
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenSyllabus(course)}
                          className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Ficha completa
                        </button>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenFlyer(course)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap"
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>Flyer</span>
                        </button>
                      </div>
                    </div>

                    {isSyllabusDrawerOpen && (
                      <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                        {course.syllabus.map((cls, idx) => {
                          const isModuleExpanded = activeModuleIdx === idx;
                          return (
                            <div key={idx} className="bg-white/70 dark:bg-slate-900/60">
                              <button
                                type="button"
                                onClick={() => handleToggleModuleItem(course, idx, cls.title)}
                                className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                              >
                                <div className="flex items-baseline gap-2 min-w-0">
                                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                                    0{idx + 1}.
                                  </span>
                                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                    {cls.title}
                                  </span>
                                </div>
                                <ChevronDown
                                  className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
                                    isModuleExpanded ? 'rotate-180 text-indigo-600' : ''
                                  }`}
                                />
                              </button>

                              {isModuleExpanded && (
                                <div className="px-4 pb-3.5 pt-1 pl-9 space-y-1.5">
                                  {cls.subtitle && (
                                    <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                                      {cls.subtitle}
                                    </p>
                                  )}
                                  <ul className="space-y-1">
                                    {cls.points.map((pt, pIdx) => (
                                      <li
                                        key={pIdx}
                                        className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2 leading-snug"
                                      >
                                        <span className="text-indigo-500 font-bold">·</span>
                                        <span>{pt}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* 4. STREAMLINED CONVERSION ACTION BAR */}
                  <div className="pt-3 mt-auto space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <a
                        href={getWhatsAppMessage(course)}
                        target="_blank"
                        rel="noreferrer"
                        className="py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-extrabold shadow-2xs transition-colors text-center flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>Inscribirme por WhatsApp</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => setCheckoutCourse(course)}
                        className="py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs sm:text-sm font-extrabold shadow-2xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4 text-amber-400 dark:text-white shrink-0" />
                        <span>Comprar Ahora en la Web</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 px-1 text-xs">
                      <button
                        type="button"
                        onClick={() => handleOpenEnroll(course)}
                        className="font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span>Reserva rápida Caracas</span>
                      </button>

                      {onNavigateCourseView && (
                        <button
                          type="button"
                          onClick={() => {
                            onNavigateCourseView(course.viewKey || 'workshops');
                          }}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Explorar página del curso</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Syllabus & Full Original Flyer Modal */}
      {activeModalCourse && (
        <div
          data-course-id={activeModalCourse.id}
          data-course-title={activeModalCourse.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setActiveModalCourse(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                    <span>{activeModalCourse.city}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeModalCourse.duration}</span>
                    {activeModalCourse.academicHours && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeModalCourse.academicHours}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {activeModalCourse.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeModalCourse.venue}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalCourse(null)}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Cerrar detalles"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 dark:bg-slate-900 border border-slate-300/60 dark:border-slate-800 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setModalTab('flyer')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      modalTab === 'flyer'
                        ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Flyer Original Completo
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab('syllabus')}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      modalTab === 'syllabus'
                        ? 'bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Pensum y Requisitos
                  </button>
                </div>

                <a
                  href={getWhatsAppMessage(activeModalCourse)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-2xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Escribir por WhatsApp
                </a>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-grow bg-white dark:bg-slate-900">
              {modalTab === 'flyer' ? (
                <div className="flex flex-col items-center">
                  <div className="w-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center p-3">
                    <img
                      src={activeModalCourse.image}
                      alt={activeModalCourse.imageAlt}
                      referrerPolicy="no-referrer"
                      className="max-h-[70vh] w-auto object-contain rounded-xl shadow-md"
                    />
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">
                    Flyer oficial del programa en Caracas · Haz clic en la pestaña{' '}
                    <strong>Pensum y Requisitos</strong> para ver el desglose completo por clase.
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 grid sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                        Fechas programadas
                      </span>
                      <span className="text-slate-900 dark:text-white font-medium">
                        {activeModalCourse.dates}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                        Horario de clases
                      </span>
                      <span className="text-slate-900 dark:text-white font-medium">
                        {activeModalCourse.schedule}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                        Inversión
                      </span>
                      <span className="text-slate-900 dark:text-white font-bold font-mono tabular-nums block">
                        {activeModalCourse.priceStandard} BCV
                        {activeModalCourse.priceCashOffer &&
                          ` (${activeModalCourse.priceCashOffer} ef.)`}
                      </span>
                      {activeModalCourse.reservationNote && (
                        <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold block mt-0.5">
                          {activeModalCourse.reservationNote}
                        </span>
                      )}
                    </div>
                  </div>

                  {activeModalCourse.requirements && activeModalCourse.requirements.length > 0 && (
                    <div className="p-5 rounded-xl bg-sky-50/60 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-800/60">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                        <Laptop className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                        Requisitos y Equipamiento para las Prácticas
                      </h4>
                      <ul className="space-y-2">
                        {activeModalCourse.requirements.map((req, idx) => (
                          <li
                            key={idx}
                            className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 leading-relaxed"
                          >
                            <span className="text-sky-600 dark:text-sky-400 font-bold">·</span>
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Programa Académico Detallado
                    </h4>

                    <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                      {activeModalCourse.syllabus.map((cls, idx) => (
                        <div key={idx} className="py-4">
                          <div className="flex items-baseline gap-2.5 mb-1">
                            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                              0{idx + 1}.
                            </span>
                            <h5 className="font-bold text-slate-900 dark:text-white text-sm">
                              {cls.title}
                            </h5>
                          </div>
                          {cls.subtitle && (
                            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mb-2.5 pl-6">
                              {cls.subtitle}
                            </p>
                          )}
                          <ul className="space-y-1.5 pl-6">
                            {cls.points.map((pt, pIdx) => (
                              <li
                                key={pIdx}
                                className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2"
                              >
                                <span className="text-slate-400">·</span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Sede Caracas · C.C. Millennium Mall · Cupos limitados.
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={getWhatsAppMessage(activeModalCourse)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Inscribirme por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const courseToBuy = activeModalCourse;
                    setActiveModalCourse(null);
                    setCheckoutCourse(courseToBuy);
                  }}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 text-amber-400 dark:text-white" />
                  Comprar Ahora en la Web
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModalCourse(null)}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Self-Contained Caracas Pre-Registration Modal */}
      {enrollCourse && (
        <div
          data-course-id={enrollCourse.id}
          data-course-title={enrollCourse.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setEnrollCourse(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-1">
                  Inscripción Directa · Sede Caracas
                </span>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {enrollCourse.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {enrollCourse.dates} · {enrollCourse.schedule}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnrollCourse(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Cerrar reserva"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {submitted ? (
                <div className="text-center py-6">
                  <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    ¡Solicitud Registrada para Caracas!
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                    Hemos registrado tus datos para <strong>{enrollCourse.title}</strong> en C.C. Millennium Mall. Confirma ahora por WhatsApp para recibir los datos de pago (BCV / Pago Móvil / Efectivo).
                  </p>
                  <div className="flex flex-col gap-2.5">
                    <a
                      href={getWhatsAppMessage(enrollCourse)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Confirmar Cupo en WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => setEnrollCourse(null)}
                      className="py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                    >
                      Volver a los Cursos de Caracas
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnrollSubmit} className="space-y-4">
                  <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                    <a
                      href={getWhatsAppMessage(enrollCourse)}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 shadow-xs"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Inscripción Directa por WhatsApp Ahora</span>
                    </a>
                    <span className="block text-center text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-2.5">
                      O registra tus datos en el formulario:
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800/60 text-xs flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Inversión: <strong>{enrollCourse.priceStandard} BCV</strong>
                      {enrollCourse.priceCashOffer && ` (${enrollCourse.priceCashOffer} efectivo)`}
                    </span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">
                      C.C. Millennium Mall
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Nombre y Apellido
                    </label>
                    <input
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. María Fernanda Gómez"
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Teléfono / WhatsApp
                      </label>
                      <input
                        type="tel"
                        required
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        placeholder="+58 412 000 0000"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        required
                        value={correo}
                        onChange={(e) => setCorreo(e.target.value)}
                        placeholder="tu@correo.com"
                        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? 'Registrando...' : 'Apartar Mi Cupo en Caracas'}
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <WebCheckoutModal
        isOpen={!!checkoutCourse}
        onClose={() => setCheckoutCourse(null)}
        course={checkoutCourse}
      />
    </section>
  );
}
