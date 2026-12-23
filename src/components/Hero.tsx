import React, { useState } from 'react';
import {
  ArrowRight,
  Instagram,
  Linkedin,
  MessageCircle,
  Award,
  Mic2,
  Cpu,
  Users,
  MapPin,
  Crown,
  Building2,
  Compass,
  Calendar,
  Clock,
  ChevronDown,
  BookOpen,
  TrendingUp,
  FileText,
  DollarSign,
} from 'lucide-react';
import { PRESALE_2027_CONFIG } from '../data/coursesData';
import { buildAisoWhatsAppUrl } from '../lib/leadsStorage';

const WHATSAPP_MAIN_URL = 'https://wa.me/message/IIBLPHIKQJIIE1';

interface QuickBentoCourse {
  id: string;
  href: string;
  city: string;
  modality: string;
  duration: string;
  icon: React.ComponentType<{ className?: string }>;
  accentText: string;
  accentBg: string;
  accentBorderHover: string;
  title: string;
  startDate: string;
  schedule: string;
  venue: string;
  priceCash: string;
  priceBcv: string;
  reservation: string;
  coverImage: string;
  modules: string[];
  whatsappUrl: string;
  downloadUrl?: string;
}

const QUICK_BENTO_COURSES: QuickBentoCourse[] = [
  {
    id: 'oratoria-2027',
    href: '#oratoria-caracas',
    city: 'Caracas y Valencia',
    modality: 'Presencial Práctico',
    duration: '6 Clases · 21 Horas',
    icon: Mic2,
    accentText: 'text-indigo-600 dark:text-indigo-400',
    accentBg: 'bg-indigo-600 text-white',
    accentBorderHover: 'hover:border-indigo-400 dark:hover:border-indigo-500',
    title: 'Curso de Oratoria',
    startDate: 'Inicia Jueves 7 de enero 2027',
    schedule: 'Martes y jueves · 9:30 a.m. a 1:00 p.m.',
    venue: 'C.C. Millennium Mall (CCS) · La Viña (VLN)',
    priceCash: '$100 USD',
    priceBcv: '$130 BCV',
    reservation: 'Guía de estudio gratis · Reserva $5',
    coverImage: '/images/estudiante-discurso-final-gala.jpg',
    modules: [
      '01. Los 11 pasos para hablar en público y Manejo del miedo escénico',
      '02. Arquitectura del discurso, Voz, dicción y presencia escénica',
      '03. Persuasión, improvisación, interacción y presentación final',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Oratoria 2027', 'Caracas y Valencia'),
  },
  {
    id: 'ventas-2027',
    href: '#curso-ventas',
    city: 'Caracas y Valencia',
    modality: 'Preventa 2027',
    duration: '6 Sábados · 21 Horas',
    icon: TrendingUp,
    accentText: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-600 text-white',
    accentBorderHover: 'hover:border-amber-400 dark:hover:border-amber-500',
    title: 'Ventas de Alto Impacto',
    startDate: 'Inicia Sábado 9 de enero 2027',
    schedule: '6 sábados · 9:30 a.m. a 1:00 p.m.',
    venue: 'C.C. Millennium Mall (CCS) · La Viña (VLN)',
    priceCash: '$100 USD',
    priceBcv: '$130 BCV',
    reservation: 'Guía de estudio gratis · Reserva $5',
    coverImage: '/images/estudiantes-graduados-caracas-certificados.jpg',
    modules: [
      '01. Psicología del consumidor y Comunicación persuasiva',
      '02. Diseño de oferta atractiva y Percepción del valor y precio',
      '03. Objeciones («está caro»), negociación, cierre y WhatsApp',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Ventas de Alto Impacto 2027', 'Caracas y Valencia'),
  },
  {
    id: 'liderazgo-2027',
    href: '#curso-liderazgo',
    city: 'Caracas y Valencia',
    modality: 'Preventa 2027',
    duration: '6 Sábados · 24 Horas',
    icon: Crown,
    accentText: 'text-blue-600 dark:text-blue-400',
    accentBg: 'bg-blue-700 text-white',
    accentBorderHover: 'hover:border-blue-400 dark:hover:border-blue-500',
    title: 'Liderazgo de Alto Impacto',
    startDate: 'Inicia Sábado 9 de enero 2027',
    schedule: '6 sábados · 2:00 p.m. a 6:00 p.m.',
    venue: 'C.C. Millennium Mall (CCS) · La Viña (VLN)',
    priceCash: '$100 USD',
    priceBcv: '$130 BCV',
    reservation: 'Guía de estudio gratis · Reserva $5',
    coverImage: '/images/estudiantes-dinamica-oratoria-caracas.jpg',
    modules: [
      '01. Liderazgo moderno, Inteligencia emocional y autocontrol',
      '02. Comunicación, influencia, motivación y trabajo en equipo',
      '03. Delegación (SMART / Eisenhower), conflictos y decisiones',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Liderazgo de Alto Impacto 2027', 'Caracas y Valencia'),
  },
  {
    id: 'community-ia-2027',
    href: '#curso-ia',
    city: 'Caracas y Valencia',
    modality: 'Preventa 2027',
    duration: '6 Domingos · 21 Horas',
    icon: Cpu,
    accentText: 'text-sky-600 dark:text-sky-400',
    accentBg: 'bg-sky-600 text-white',
    accentBorderHover: 'hover:border-sky-400 dark:hover:border-sky-500',
    title: 'Community Manager IA Expert',
    startDate: 'Inicia Domingo 10 de enero 2027',
    schedule: '6 domingos · 9:30 a.m. a 1:00 p.m.',
    venue: 'C.C. Millennium Mall (CCS) · La Viña (VLN)',
    priceCash: '$100 USD',
    priceBcv: '$130 BCV',
    reservation: 'Guía de estudio gratis · Reserva $5',
    coverImage: '/images/chica-grabandose-instagram.jpg',
    modules: [
      '01. Community Manager e IA (ChatGPT, Gemini, Claude)',
      '02. Estrategia editorial, Meta Business Suite y Canva con IA',
      '03. Ventas, WhatsApp Business, Meta Ads y tarifas',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Community Manager IA Expert 2027', 'Caracas y Valencia'),
  },
  {
    id: 'atencion-2027',
    href: '#curso-atencion',
    city: 'Caracas y Valencia',
    modality: '3 Turnos Disponibles',
    duration: '6 Jueves Presenciales',
    icon: Users,
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-600 text-white',
    accentBorderHover: 'hover:border-emerald-400 dark:hover:border-emerald-500',
    title: 'Curso de Atención al Cliente',
    startDate: 'Inicia Jueves 14 de enero 2027',
    schedule: 'Mañana (9:30) · Tarde (2:00) · Noche (6:00)',
    venue: 'C.C. Millennium Mall (CCS) · La Viña (VLN)',
    priceCash: '$100 USD',
    priceBcv: '$130 BCV',
    reservation: 'Guía de estudio gratis · Reserva $5',
    coverImage: '/images/estudiantes-entrega-certificado-aiso.jpg',
    modules: [
      '01. Fundamentos, Inteligencia emocional y Comunicación verbal',
      '02. Escucha activa, preguntas efectivas y Manejo de reclamos',
      '03. Cierre de atención, fidelización y caso práctico completo',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Atención al Cliente 2027', 'Caracas y Valencia'),
  },
  {
    id: 'catalogo-2027',
    href: '#preventa-2027',
    city: 'Folleto Oficial 2027',
    modality: 'Preventa de Navidad',
    duration: 'Hasta el 25 de diciembre',
    icon: FileText,
    accentText: 'text-indigo-600 dark:text-indigo-400',
    accentBg: 'bg-slate-900 text-white dark:bg-indigo-600',
    accentBorderHover: 'hover:border-indigo-400 dark:hover:border-indigo-500',
    title: 'Preventa Navidad y Folleto PDF 2027',
    startDate: 'Todos los inicios: Enero 2027',
    schedule: '6 clases presenciales por curso en Caracas y Valencia',
    venue: 'C.C. Millennium Mall · Auditorio AISO La Viña',
    priceCash: '$100 USD',
    priceBcv: '$130 BCV',
    reservation: '¡Guía de estudio gratis hoy!',
    coverImage: '/images/estudiantes-caracas-graduacion-completa.jpg',
    modules: [
      '01. Consulta el calendario completo de inicios Enero 2027',
      '02. Revisa los temarios detallados (01 al 06) y prácticas',
      '03. Descarga el PDF oficial o escribe a @oratoriasocial',
    ],
    whatsappUrl: WHATSAPP_MAIN_URL,
    downloadUrl: PRESALE_2027_CONFIG.pdfUrl,
  },
];

export default function Hero() {
  const [priceMode, setPriceMode] = useState<'cash' | 'bcv'>('cash');
  const [openModulesById, setOpenModulesById] = useState<Record<string, boolean>>({});

  const toggleCourseModules = (id: string) => {
    setOpenModulesById((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      id="inicio"
      className="relative w-full border-b border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950 scroll-mt-20 transition-colors duration-200 overflow-hidden"
    >
      {/* Subtle Luminous Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.035)_1px,transparent_1px)] bg-[size:48px_48px]"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14 sm:pt-10 sm:pb-20">
        {/* ===================================================================== */}
        {/* 1. BENTO HUB DE ENTRADA: SELECCIÓN INTERACTIVA DE CURSOS + WHATSAPP   */}
        {/* ===================================================================== */}
        <div className="mb-14 sm:mb-20">
          {/* Header Bento Panel */}
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs p-6 sm:p-8 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wider uppercase text-indigo-600 dark:text-indigo-400">
                  <span>Academia AISO · Preventa 2027</span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-slate-500 dark:text-slate-400">Precio de regalo hasta el 25 de dic. 2026</span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-emerald-600 dark:text-emerald-400">¡Guía de estudio gratis!</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                  Elige tu curso presencial AISO 2027 en Caracas o Valencia
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  5 programas de 6 clases presenciales: <strong>Oratoria, Ventas, Liderazgo, Community Manager IA Expert y Atención al Cliente</strong>. Preventa por $100 USD en efectivo o $130 USD a tasa BCV.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                {/* Interactive Global Price Mode Switcher */}
                <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setPriceMode('cash')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      priceMode === 'cash'
                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Oferta Efectivo $
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriceMode('bcv')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      priceMode === 'bcv'
                        ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Tasa BCV (Bs.)
                  </button>
                </div>

                {/* Primary Direct WhatsApp CTA */}
                <a
                  href={WHATSAPP_MAIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-xs transition-all group"
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-60" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
                  </span>
                  <MessageCircle className="w-4 h-4" />
                  <span>Escribir al WhatsApp Oficial</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Bento Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {QUICK_BENTO_COURSES.map((item) => {
              const Icon = item.icon;
              const isExpanded = !!openModulesById[item.id];
              const displayedPrice = priceMode === 'cash' ? item.priceCash : item.priceBcv;

              return (
                <article
                  key={item.id}
                  data-course-id={item.id}
                  data-course-title={item.title}
                  className={`group flex flex-col justify-between rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 ${item.accentBorderHover} shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden`}
                >
                  <div>
                    {/* Top Visual Header Strip with Flyer Thumbnail */}
                    <div className="p-5 pb-4 flex items-start justify-between gap-3.5 border-b border-slate-100 dark:border-slate-800/80">
                      <div className="space-y-1.5 min-w-0">
                        {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold tracking-wide text-slate-500 dark:text-slate-400">
                          <span className={item.accentText}>{item.city}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.duration}</span>
                        </div>

                        <a
                          href={item.href}
                          className="block group/title focus:outline-none"
                        >
                          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white group-hover/title:text-indigo-600 dark:group-hover/title:text-indigo-400 transition-colors leading-snug">
                            {item.title}
                          </h3>
                        </a>
                      </div>

                      {/* Flyer Thumbnail Preview */}
                      <a
                        href={item.href}
                        className="relative w-14 h-14 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shrink-0 group-hover:scale-105 transition-transform"
                        title={`Ver detalles de ${item.title}`}
                      >
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-full h-full object-cover object-top"
                          loading="lazy"
                        />
                        <div className={`absolute bottom-1 right-1 w-5 h-5 rounded-md ${item.accentBg} flex items-center justify-center shadow-xs`}>
                          <Icon className="w-3 h-3" />
                        </div>
                      </a>
                    </div>

                    {/* 2x2 Executive Bento Summary Cells */}
                    <div className="p-4 grid grid-cols-2 gap-2.5 bg-slate-50/60 dark:bg-slate-950/40">
                      <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                          <Calendar className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span>Inicio</span>
                        </div>
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                          {item.startDate}
                        </p>
                      </div>

                      <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                          <Clock className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span>Horario</span>
                        </div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug line-clamp-2">
                          {item.schedule}
                        </p>
                      </div>

                      <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                          <MapPin className="w-3 h-3 text-indigo-500 shrink-0" />
                          <span>Ubicación</span>
                        </div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug line-clamp-2">
                          {item.venue}
                        </p>
                      </div>

                      <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
                          <span className="inline-flex items-center gap-1">
                            <DollarSign className="w-3 h-3 text-emerald-500 shrink-0" />
                            <span>{priceMode === 'cash' ? 'Efectivo' : 'Tasa BCV'}</span>
                          </span>
                        </div>
                        <p className="text-sm font-black font-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                          {displayedPrice}
                        </p>
                        <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                          {item.reservation}
                        </p>
                      </div>
                    </div>

                    {/* Interactive Collapsible Syllabus Preview */}
                    <div className="px-4 pt-2 pb-3 border-t border-slate-100 dark:border-slate-800/80">
                      <button
                        type="button"
                        onClick={() => toggleCourseModules(item.id)}
                        className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/70 dark:hover:bg-slate-800 text-left flex items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                          <span>Pensum resumido ({item.modules.length} bloques)</span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-indigo-600' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <ul className="mt-2.5 space-y-1.5 px-2 pb-1 text-xs text-slate-600 dark:text-slate-300">
                          {item.modules.map((mod, idx) => (
                            <li
                              key={idx}
                              className="py-1.5 px-2.5 rounded-lg bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 font-medium leading-snug"
                            >
                              {mod}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Streamlined Dual Action Conversion Bar */}
                  <div className="p-4 pt-3 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2.5">
                    <a
                      href={item.href}
                      className="flex-1 py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-indigo-600 dark:bg-slate-800 dark:hover:bg-indigo-600 text-white text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Ver Curso</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={item.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors inline-flex items-center justify-center gap-1.5 shrink-0"
                      title={`Consultar ${item.title} por WhatsApp`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Bottom Bento Quick Strip: Arma tu Curso, Sede Caracas & Corporate */}
          <div className="mt-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="#arma-tu-curso"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-extrabold transition-colors shadow-2xs"
              >
                <span>Arma tu Curso de Oratoria en 3 Pasos</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>

              <a
                href="#caracas"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50/80 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 text-xs font-extrabold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Ver Exclusivamente Cursos en Sede Caracas (Millennium Mall)</span>
              </a>

              <a
                href={PRESALE_2027_CONFIG.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ver Folleto Oficial 2027 (PDF)</span>
              </a>

              <a
                href="#corporativo"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                <Building2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Formación In-Company para Empresas</span>
              </a>
            </div>

            <a
              href={PRESALE_2027_CONFIG.instagramSocialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-extrabold text-indigo-700 dark:text-indigo-400 hover:underline"
            >
              <Instagram className="w-4 h-4" />
              <span>Escribir a @oratoriasocial en Instagram →</span>
            </a>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* 2. PRESENTACIÓN INSTITUCIONAL AISO Y PROPUESTA DE VALOR              */}
        {/* ===================================================================== */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Hero & Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <span>Academia International Social Oratory</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                Caracas (C.C. Millennium Mall) · Valencia (Urb. La Viña · Auditorio AISO)
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl xl:text-6xl font-extrabold text-slate-900 dark:text-white leading-[1.08] tracking-tight">
              Domina el arte de la{' '}
              <span className="font-serif italic font-semibold text-indigo-600 dark:text-indigo-400">
                palabra
              </span>
              , las ventas, el liderazgo y la IA.
            </h1>

            <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl">
              Programas presenciales 2027 de 6 clases prácticas en <strong>Oratoria</strong>,{' '}
              <strong>Ventas de Alto Impacto</strong>, <strong>Liderazgo de Alto Impacto</strong>,{' '}
              <strong>Community Manager IA Expert</strong> y <strong>Atención al Cliente</strong>.
            </p>

            {/* Primary CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3.5 max-w-xl">
              <a
                href={WHATSAPP_MAIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-4 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <MessageCircle className="w-5 h-5" />
                Escribir por WhatsApp
              </a>
              <a
                href="#talleres"
                className="flex-1 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                Explorar Cursos y Sedes
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            {/* Social Proof & Direct Links */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-200/70 dark:border-slate-800 max-w-2xl">
              <div className="flex items-center gap-3.5">
                <div className="flex -space-x-2.5">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                    alt="Egresada AISO"
                    className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-slate-900"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80"
                    alt="Egresado AISO"
                    className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-slate-900"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80"
                    alt="Egresada AISO"
                    className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-slate-900"
                  />
                  <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
                    alt="Egresado AISO"
                    className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-slate-900"
                  />
                </div>
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <strong className="font-bold text-slate-900 dark:text-white tabular-nums">
                    +8,000 graduados
                  </strong>{' '}
                  certificados en Venezuela
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <a
                  href="https://instagram.com/oratoria_aiso"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Academia AISO"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://linkedin.com/company/aiso-oratoria"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn de Academia AISO"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href={WHATSAPP_MAIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp Oficial de Academia AISO"
                  className="w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 text-slate-600 dark:text-slate-300 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Showcase */}
          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-xl border-4 border-white dark:border-slate-800 ring-1 ring-slate-200/80 dark:ring-slate-800 group">
              <img
                src="https://images.unsplash.com/photo-1544531585-9847b68c8c86?q=80&w=2070&auto=format&fit=crop"
                alt="Orador en el escenario durante la Gran Gala AISO"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/80 p-5 rounded-2xl shadow-sm">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                    <Award className="w-4 h-4 shrink-0" />
                    <span>Experiencia Presencial AISO</span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1">
                    Práctica Real y Certificación Oficial
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
                    Cada programa culmina con proyectos reales, presentaciones con micrófono en mano
                    y entrega de certificado avalado.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
