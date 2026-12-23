import React, { useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Users,
  Send,
  Share2,
  Check,
  HeartHandshake,
  Sun,
  Sunset,
  Moon,
  CreditCard,
  ChevronDown,
  LayoutGrid,
  BookOpen,
  Calendar,
  Clock,
  MapPin,
  Gift,
  Target,
  Instagram,
  FileText,
} from 'lucide-react';
import { coursesData, PRESALE_2027_CONFIG } from '../data/coursesData';
import { useAuth } from '../context/AuthContext';
import { recordCourseRegistration, buildAisoWhatsAppUrl } from '../lib/leadsStorage';
import WebCheckoutModal from './WebCheckoutModal';

const PROFILE_OUTCOMES = [
  {
    id: 'comercial',
    label: 'Equipos Comerciales y Ventas',
    headline: 'Atiende consultas y reclamos fortaleciendo la confianza del cliente',
    points: [
      'Identifica lo que el cliente realmente espera de la conversación desde el primer saludo.',
      'Cuida el tono de voz, la postura y los gestos cuando hay tensión o inconformidad.',
      'Cierra cada atención con un acuerdo concreto y un próximo paso claro.',
    ],
  },
  {
    id: 'negocios',
    label: 'Tiendas, Clínicas y Oficinas',
    headline: 'Eleva el estándar de servicio presencial y telefónico de toda tu sede',
    points: [
      'Adapta tu forma de atender a distintos perfiles de clientes manteniendo la calidez.',
      'Sustituye frases que cierran la conversación por opciones útiles y viables.',
      'Practica explicaciones breves y claras tanto en persona como por teléfono.',
    ],
  },
  {
    id: 'soporte',
    label: 'Ejecutivos de Atención y Reclamos',
    headline: 'Responde quejas con empatía, límites respetuosos y soluciones cumplibles',
    points: [
      'Regula tu respuesta emocional cuando trabajas bajo presión o ante clientes molestos.',
      'Distingue el problema concreto de la reacción emocional sin prometer imposibles.',
      'Aplica escucha activa, preguntas abiertas y confirmación antes de actuar.',
    ],
  },
];

const SHIFTS_2027 = [
  {
    id: 'manana' as const,
    label: 'Turno Mañana',
    schedule: '9:30 a.m. a 1:00 p.m.',
    icon: Sun,
  },
  {
    id: 'tarde' as const,
    label: 'Turno Tarde',
    schedule: '2:00 p.m. a 6:00 p.m.',
    icon: Sunset,
  },
  {
    id: 'noche' as const,
    label: 'Turno Noche',
    schedule: '6:00 p.m. a 9:00 p.m.',
    icon: Moon,
  },
];

export default function AtencionCourseOnly() {
  const { user, getToken } = useAuth();
  const atencionCourse =
    coursesData.find((c) => c.id === 'atencion-2027') || coursesData[4];

  const [selectedCity, setSelectedCity] = useState<'Caracas' | 'Valencia'>('Caracas');
  const [selectedShift, setSelectedShift] = useState<'manana' | 'tarde' | 'noche'>('manana');
  const [selectedPlan, setSelectedPlan] = useState<'efectivo' | 'bcv'>('efectivo');

  const [nombre, setNombre] = useState(user?.displayName || '');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState(user?.email || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [activeModule, setActiveModule] = useState<number | null>(0);
  const [syllabusLayout, setSyllabusLayout] = useState<'accordion' | 'grid'>('accordion');
  const [activeProfile, setActiveProfile] = useState<string>('comercial');
  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);

  const currentShiftObj =
    SHIFTS_2027.find((s) => s.id === selectedShift) || SHIFTS_2027[0];
  const currentSede =
    PRESALE_2027_CONFIG.sedes.find((s) => s.city === selectedCity) ||
    PRESALE_2027_CONFIG.sedes[0];
  const currentProfileObj =
    PROFILE_OUTCOMES.find((p) => p.id === activeProfile) || PROFILE_OUTCOMES[0];

  const WHATSAPP_OFFICIAL_URL = buildAisoWhatsAppUrl(
    `${atencionCourse.title} (${currentShiftObj.label}: ${currentShiftObj.schedule})`,
    selectedCity
  );

  const handleCopyDirectLink = () => {
    const url = `${window.location.origin}/?curso=atencion`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !telefono.trim()) return;
    setIsSubmitting(true);
    try {
      await recordCourseRegistration(
        {
          nombre,
          telefono,
          correo,
          ciudad: selectedCity,
          taller: `${atencionCourse.title} (${selectedCity} · ${currentShiftObj.label})`,
          modalidadPago: `${currentShiftObj.label} (${currentShiftObj.schedule}) · ${
            selectedPlan === 'efectivo'
              ? 'Preventa $100 USD Efectivo'
              : 'Preventa $130 USD BCV'
          }`,
          origen: 'Landing Dedicada Atención al Cliente 2027',
        },
        getToken
      );
      setSubmitted(true);
    } catch (err) {
      console.error('Error al registrar solicitud en Atención al Cliente:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      data-course-id="atencion-2027"
      data-course-title={atencionCourse.title}
      className="relative min-h-[calc(100vh-5rem)] py-10 sm:py-16 bg-[#F8FAFC] dark:bg-slate-950 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* 1. HERO SPLIT */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 Cols */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <HeartHandshake className="w-4 h-4 shrink-0" />
                <span>Curso de Atención al Cliente · 2027</span>
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                <span className="text-slate-600 dark:text-slate-400">6 Jueves Presenciales</span>
              </div>

              <button
                type="button"
                onClick={handleCopyDirectLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 hover:border-emerald-400 cursor-pointer transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Enlace copiado</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartir curso</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.08]">
                {atencionCourse.title}
              </h1>
              <p className="text-lg sm:text-2xl font-serif italic font-semibold text-emerald-700 dark:text-emerald-400">
                {atencionCourse.subtitle}
              </p>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {atencionCourse.description}
              </p>
            </div>

            {/* 4 Key Outcomes */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Competencias clave del programa
              </span>
              <div className="grid sm:grid-cols-2 gap-3">
                {atencionCourse.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span className="leading-snug font-medium">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* KPI Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Inicio 2027</span>
                </div>
                <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                  {atencionCourse.startDate}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Turno elegido</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
                  {currentShiftObj.label} · {currentShiftObj.schedule}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <Users className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Duración</span>
                </div>
                <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white leading-snug">
                  6 jueves presenciales
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Sedes</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
                  Caracas y Valencia
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 Cols: City, Shift Selector & Presale */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-lg overflow-hidden">
              <div className="relative h-44 bg-slate-900 overflow-hidden">
                <img
                  src={atencionCourse.image}
                  alt={atencionCourse.imageAlt}
                  className="w-full h-full object-cover object-center opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="inline-block px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-600 mb-1">
                    PREVENTA 2027 · 3 TURNOS A ELEGIR
                  </span>
                  <p className="text-xs font-semibold text-slate-200">
                    Caracas y Valencia · Hasta el 25 de dic. 2026
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-5">
                {/* 1. City Selector */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                    1. Selecciona tu ciudad
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Caracas', 'Valencia'] as const).map((cityOpt) => (
                      <button
                        key={cityOpt}
                        type="button"
                        onClick={() => setSelectedCity(cityOpt)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedCity === cityOpt
                            ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <span className="text-xs font-black text-slate-900 dark:text-white block">
                          {cityOpt}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                          {cityOpt === 'Caracas' ? 'C.C. Millennium Mall' : 'Urb. La Viña'}
                        </span>
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>
                      {currentSede.venue} · {currentSede.detail}
                    </span>
                  </p>
                </div>

                {/* 2. Three Shifts Selector */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                    2. Elige tu turno (6 jueves)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {SHIFTS_2027.map((shift) => {
                      const ShiftIcon = shift.icon;
                      const active = selectedShift === shift.id;
                      return (
                        <button
                          key={shift.id}
                          type="button"
                          onClick={() => setSelectedShift(shift.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35'
                              : 'border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-1 text-[11px] font-black text-slate-900 dark:text-white mb-0.5">
                            <ShiftIcon className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{shift.label.replace('Turno ', '')}</span>
                          </div>
                          <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 leading-tight block tabular-nums">
                            {shift.schedule}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Presale Price Toggle */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                    3. Modalidad de inversión
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPlan('efectivo')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedPlan === 'efectivo'
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                        En Efectivo
                      </span>
                      <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                        ${PRESALE_2027_CONFIG.priceCashUsd} USD
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPlan('bcv')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedPlan === 'bcv'
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                        Bolívares BCV
                      </span>
                      <span className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                        ${PRESALE_2027_CONFIG.priceBcvUsd} USD
                      </span>
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-cyan-50 dark:bg-cyan-950/30 border border-cyan-200/80 dark:border-cyan-800/60 flex items-center gap-2 text-xs font-bold text-cyan-900 dark:text-cyan-200">
                  <Gift className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span>{PRESALE_2027_CONFIG.bonusLabel}</span>
                </div>

                {/* CTAs */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Comprar o Reservar Cupo en la Web</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={WHATSAPP_OFFICIAL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0 text-emerald-400" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={PRESALE_2027_CONFIG.instagramSocialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Instagram className="w-4 h-4 shrink-0 text-pink-400" />
                      <span>@oratoriasocial</span>
                    </a>
                  </div>

                  <a
                    href={PRESALE_2027_CONFIG.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Ver Folleto Oficial Cursos AISO 2027 (PDF)</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. PROFILE APPLICATION */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                Impacto Inmediato en el Servicio
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                Resultados prácticos según tu rol
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PROFILE_OUTCOMES.map((prof) => (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => setActiveProfile(prof.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    currentProfileObj.id === prof.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {prof.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {currentProfileObj.headline}
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {currentProfileObj.points.map((pt, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. FULL 6-MODULE SYLLABUS + PRACTICE + ENROLLMENT FORM */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                  Temario Oficial 2027 · 6 Jueves Presenciales
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Programa Académico Completo
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
                <button
                  type="button"
                  onClick={() => setSyllabusLayout('accordion')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    syllabusLayout === 'accordion'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Por Módulo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSyllabusLayout('grid')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    syllabusLayout === 'grid'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Ver los 6 completos</span>
                </button>
              </div>
            </div>

            {syllabusLayout === 'accordion' ? (
              <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800 overflow-hidden shadow-2xs">
                {atencionCourse.syllabus.map((mod, idx) => {
                  const isOpen = activeModule === idx;
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setActiveModule(isOpen ? null : idx)}
                        className="w-full p-5 sm:px-6 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                      >
                        <div className="flex items-baseline gap-3 min-w-0">
                          <span className="text-sm font-mono font-black text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                            0{idx + 1}
                          </span>
                          <div>
                            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                              {mod.title}
                            </h3>
                            {mod.subtitle && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {mod.subtitle}
                              </p>
                            )}
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180 text-emerald-600' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-6 pb-6 pt-1 pl-12 sm:pl-14 space-y-2">
                          {mod.points.map((pt, pIdx) => (
                            <div
                              key={pIdx}
                              className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                              <span>{pt}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {atencionCourse.syllabus.map((mod, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-sm font-mono font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                        0{idx + 1}
                      </span>
                      <h3 className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                        {mod.title}
                      </h3>
                    </div>
                    <ul className="space-y-1.5">
                      {mod.points.map((pt, pIdx) => (
                        <li
                          key={pIdx}
                          className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2 leading-snug"
                        >
                          <span className="text-emerald-500 font-bold">·</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {/* Práctica del Curso */}
            <div className="p-6 rounded-3xl border bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/60">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-2">
                <Target className="w-4 h-4 shrink-0" />
                <span>Práctica del Curso · Simulación Real Presencial</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                {atencionCourse.coursePractice}
              </p>
            </div>
          </div>

          {/* Right 4 Cols: Pre-Registration Form */}
          <div className="lg:col-span-4">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs sticky top-28 space-y-5">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">
                  Pre-inscripción Rápida
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Aparta tu Turno en Preventa
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {selectedCity} · {currentShiftObj.label} ({currentShiftObj.schedule})
                </p>
              </div>

              {submitted ? (
                <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h4 className="text-base font-black text-slate-900 dark:text-white">
                    ¡Solicitud registrada!
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Reservamos tu solicitud para <strong>{atencionCourse.title}</strong> en{' '}
                    <strong>{selectedCity}</strong> ({currentShiftObj.label}).
                  </p>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                  >
                    Completar Pago Móvil Ahora
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnrollSubmit} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Nombre y Apellido *
                    </label>
                    <input
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. Carlos Eduardo Méndez"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="Ej. 0424-0000000"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      placeholder="tucorreo@ejemplo.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    <span>{isSubmitting ? 'Registrando...' : 'Apartar Cupo + Guía Gratis'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <WebCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        course={atencionCourse}
        extraLabel={`${selectedCity} · ${currentShiftObj.label} (${currentShiftObj.schedule})`}
      />
    </section>
  );
}
