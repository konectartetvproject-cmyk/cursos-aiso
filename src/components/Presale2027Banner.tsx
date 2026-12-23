import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  BookOpen,
  ArrowRight,
  Download,
  ExternalLink,
  Instagram,
  MessageCircle,
  CreditCard,
  CheckCircle2,
  Gift,
  X,
  FileText,
  Target,
} from 'lucide-react';
import { coursesData, PRESALE_2027_CONFIG } from '../data/coursesData';
import { Workshop } from '../types';
import WebCheckoutModal from './WebCheckoutModal';
import { buildAisoWhatsAppUrl, recordSectionVisit } from '../lib/leadsStorage';

interface Presale2027BannerProps {
  onNavigateCourseView?: (view: string) => void;
}

export default function Presale2027Banner({ onNavigateCourseView }: Presale2027BannerProps) {
  const [selectedSyllabusCourse, setSelectedSyllabusCourse] = useState<Workshop | null>(null);
  const [checkoutCourse, setCheckoutCourse] = useState<Workshop | null>(null);

  const handleOpenSyllabus = (course: Workshop) => {
    recordSectionVisit(course.id, `Temario Preventa 2027: ${course.title}`);
    setSelectedSyllabusCourse(course);
  };

  const handleGoToCoursePage = (course: Workshop) => {
    recordSectionVisit(course.viewKey, `Ir a Ficha 2027: ${course.title}`);
    if (onNavigateCourseView) {
      onNavigateCourseView(course.viewKey);
    }
  };

  return (
    <section
      id="preventa-2027"
      className="relative py-14 sm:py-20 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 scroll-mt-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* 1. Preventa de Navidad Header & Pricing Bento */}
        <div className="rounded-3xl bg-slate-900 dark:bg-slate-900 text-white border border-slate-800 shadow-xl overflow-hidden">
          <div className="grid lg:grid-cols-12">
            {/* Left 7 Cols: Campaign Value Proposition */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6 bg-[radial-gradient(ellipse_at_top_left,rgba(56,189,248,0.16),transparent_60%)]">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold tracking-wider uppercase text-cyan-300">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{PRESALE_2027_CONFIG.campaignTitle}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-amber-300">{PRESALE_2027_CONFIG.deadlineLabel}</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-[1.1]">
                  Precio de regalo hasta el 25 de diciembre de 2026
                </h2>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                  Asegura tu cupo para las cohortes presenciales de <strong>enero de 2027</strong>{' '}
                  en <strong>Caracas</strong> y <strong>Valencia</strong> ({PRESALE_2027_CONFIG.formatLabel}).
                </p>

                {/* Guía de estudio gratis banner */}
                <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs sm:text-sm font-bold">
                  <Gift className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{PRESALE_2027_CONFIG.bonusLabel}</span>
                </div>
              </div>

              {/* Venues & Direct Channels */}
              <div className="grid sm:grid-cols-2 gap-3 pt-2">
                {PRESALE_2027_CONFIG.sedes.map((sede) => (
                  <div
                    key={sede.city}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-cyan-300 uppercase tracking-wide">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>Sede {sede.city}</span>
                    </div>
                    <p className="text-sm font-bold text-white leading-snug">{sede.venue}</p>
                    <p className="text-xs text-slate-400">{sede.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 5 Cols: Pricing Comparison & Folleto PDF 2027 */}
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-slate-950/70 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Invierte en ti · Precio de Preventa por Curso
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block mb-1">
                      En Efectivo
                    </span>
                    <div className="text-3xl sm:text-4xl font-black text-amber-300 tabular-nums leading-none">
                      ${PRESALE_2027_CONFIG.priceCashUsd}
                      <span className="text-xs font-bold text-slate-300 ml-1">USD</span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-1.5 block">
                      Pago único o reserva desde $5
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/30">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 block mb-1">
                      Bolívares Tasa BCV
                    </span>
                    <div className="text-3xl sm:text-4xl font-black text-white tabular-nums leading-none">
                      ${PRESALE_2027_CONFIG.priceBcvUsd}
                      <span className="text-xs font-bold text-slate-300 ml-1">USD</span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-1.5 block">
                      Pago Móvil a tasa oficial BCV
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 space-y-1.5 leading-relaxed">
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <Instagram className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>¿Cómo reservo mi cupo?</span>
                  </p>
                  <p>
                    Escríbenos por Instagram a{' '}
                    <a
                      href={PRESALE_2027_CONFIG.instagramSocialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-300 font-bold hover:underline"
                    >
                      {PRESALE_2027_CONFIG.instagramSocialHandle}
                    </a>{' '}
                    (o por WhatsApp / Pago Móvil online) con el nombre del curso, tu ciudad y el
                    horario que prefieres.
                  </p>
                </div>
              </div>

              {/* PDF + Direct Actions */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={PRESALE_2027_CONFIG.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>Ver Folleto PDF 2027</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>

                  <a
                    href={PRESALE_2027_CONFIG.pdfUrl}
                    download={PRESALE_2027_CONFIG.pdfFilename}
                    className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Descargar Folleto</span>
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={PRESALE_2027_CONFIG.instagramSocialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-4 rounded-xl bg-pink-600/20 hover:bg-pink-600/30 border border-pink-400/30 text-pink-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5 shrink-0" />
                    <span>Escribir a @oratoriasocial</span>
                  </a>

                  <a
                    href={buildAisoWhatsAppUrl('Preventa Cursos AISO 2027', 'Caracas / Valencia')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Reservar por WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Calendario Oficial Enero de 2027 ("Elige tu horario") */}
        <div className="rounded-3xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-2xs">
          <div className="p-6 sm:px-8 border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Enero de 2027 · Elige tu horario</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Calendario de Inicios y Temarios Oficiales 2027
              </h3>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
              Toca el nombre de cualquier curso para abrir su página completa o consulta al instante
              los 6 módulos y la práctica final.
            </p>
          </div>

          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {coursesData.map((course) => (
              <div
                key={course.id}
                data-course-id={course.id}
                data-course-title={course.title}
                className="p-5 sm:px-8 bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4 sm:gap-6">
                  {/* Date Tile */}
                  <div className="w-16 sm:w-20 py-2.5 px-2 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/60 text-center shrink-0">
                    <span className="text-2xl sm:text-3xl font-black text-indigo-700 dark:text-indigo-300 tabular-nums leading-none block">
                      {course.calendarDay}
                    </span>
                    <span className="text-[10px] font-extrabold tracking-wider text-slate-600 dark:text-slate-300 uppercase mt-1 block">
                      {course.calendarDayName}
                    </span>
                  </div>

                  {/* Course Details */}
                  <div className="space-y-1.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleGoToCoursePage(course)}
                      className="text-left group/name cursor-pointer"
                    >
                      <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white group-hover/name:text-indigo-600 dark:group-hover/name:text-indigo-400 transition-colors">
                        {course.title.replace('Curso de ', '')}
                      </h4>
                    </button>

                    <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                      {course.subtitle}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                        <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        {course.schedule}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                        {course.city}
                      </span>
                      {course.academicHours && (
                        <span className="font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                          {course.academicHours}
                        </span>
                      )}
                    </div>

                    {/* 3 Turnos highlight for Atención al Cliente */}
                    {course.scheduleVariants && course.scheduleVariants.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-2 text-[11px]">
                        {course.scheduleVariants.map((variant) => (
                          <span
                            key={variant.id}
                            className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-semibold tabular-nums"
                          >
                            <strong>{variant.turnLabel}:</strong> {variant.schedule}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons per row */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 lg:pl-4">
                  <button
                    type="button"
                    onClick={() => handleOpenSyllabus(course)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                    <span>Ver Temario</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleGoToCoursePage(course)}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <span>Ver Ficha</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCheckoutCourse(course)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5 text-amber-300 dark:text-white" />
                    <span>Reservar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Temario & Práctica Modal */}
      {selectedSyllabusCourse && (
        <div
          data-course-id={selectedSyllabusCourse.id}
          data-course-title={selectedSyllabusCourse.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/75 backdrop-blur-xs"
          onClick={() => setSelectedSyllabusCourse(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block mb-1">
                  Temario Oficial 2027 · {selectedSyllabusCourse.startDate}
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {selectedSyllabusCourse.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  {selectedSyllabusCourse.schedule} · {selectedSyllabusCourse.venue}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSyllabusCourse(null)}
                aria-label="Cerrar temario"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-grow">
              {/* 4 Key Outcomes */}
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-800/50 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  {selectedSyllabusCourse.subtitle}
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {selectedSyllabusCourse.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 6 Modules */}
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {selectedSyllabusCourse.syllabus.map((mod, idx) => (
                  <div key={idx} className="py-4">
                    <div className="flex items-baseline gap-2.5 mb-2">
                      <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {mod.title}
                      </h4>
                    </div>
                    <ul className="space-y-1 pl-6">
                      {mod.points.map((pt, pIdx) => (
                        <li
                          key={pIdx}
                          className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2 leading-relaxed"
                        >
                          <span className="text-indigo-500 font-bold">·</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Práctica del Curso */}
              <div className="p-4 sm:p-5 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-700 dark:text-sky-300 mb-1.5">
                  <Target className="w-4 h-4 shrink-0" />
                  <span>Práctica del Curso</span>
                </div>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                  {selectedSyllabusCourse.coursePractice}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Preventa hasta 25 dic. 2026: <strong>$100 USD efectivo</strong> /{' '}
                <strong>$130 USD BCV</strong> · Guía gratis
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const c = selectedSyllabusCourse;
                    setSelectedSyllabusCourse(null);
                    handleGoToCoursePage(c);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  Abrir Página del Curso
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const c = selectedSyllabusCourse;
                    setSelectedSyllabusCourse(null);
                    setCheckoutCourse(c);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                >
                  Reservar Cupo ($100 / $130)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Web Checkout Modal */}
      <WebCheckoutModal
        isOpen={Boolean(checkoutCourse)}
        onClose={() => setCheckoutCourse(null)}
        course={checkoutCourse}
      />
    </section>
  );
}
