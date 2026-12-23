import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  MessageCircle,
  Mic,
  Send,
  Share2,
  Check,
  Users,
  Volume2,
  ShieldCheck,
  ArrowRight,
  Award,
  HeartHandshake,
  Compass,
  CreditCard,
  ChevronDown,
  Maximize2,
  X,
  LayoutGrid,
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  Palette,
  Camera,
  FileImage,
  Star,
  Target,
  FileText,
  Instagram,
} from 'lucide-react';
import { coursesData, PRESALE_2027_CONFIG } from '../data/coursesData';
import { useAuth } from '../context/AuthContext';
import {
  recordCourseRegistration,
  buildAisoWhatsAppUrl,
  recordOratoriaCaracasMicroEvent,
  syncMetaAdvancedMatching,
} from '../lib/leadsStorage';
import WebCheckoutModal from './WebCheckoutModal';

export type OratoriaVisualStyle = 'gala-nocturna' | 'editorial-luminoso' | 'conversion-directa';

const VISUAL_STYLE_OPTIONS: {
  id: OratoriaVisualStyle;
  name: string;
  badge: string;
  description: string;
}[] = [
  {
    id: 'gala-nocturna',
    name: 'Estilo 1 · Gala Ejecutiva & Escenario',
    badge: 'Azul Noche + Dorado',
    description: 'Atmósfera premium de escenario con mosaico fotográfico de graduados en Caracas',
  },
  {
    id: 'editorial-luminoso',
    name: 'Estilo 2 · Editorial Luminoso',
    badge: 'Blanco + Azul Real',
    description: 'Diseño limpio tipo revista ejecutiva con tipografía editorial y tarjetas luminosas',
  },
  {
    id: 'conversion-directa',
    name: 'Estilo 3 · Impacto Meta Ads',
    badge: 'Conversión Rápida',
    description: 'Enfoque 100% conversión con comparativa Antes/Después y reserva rápida en 1 clic',
  },
];

const CARACAS_VISUAL_GALLERY = [
  {
    id: 'graduacion-ccs',
    type: 'photo' as const,
    src: '/images/estudiantes-caracas-graduacion-completa.jpg',
    label: 'Graduación Caracas',
    caption:
      'Cohorte graduada en Sede Caracas (C.C. Millennium Mall) recibiendo su Certificado Oficial de Orador de Alto Impacto.',
    tag: 'Graduados Reales · Caracas',
  },
  {
    id: 'discurso-microfono',
    type: 'photo' as const,
    src: '/images/estudiante-discurso-final-gala.jpg',
    label: 'Práctica con Micrófono',
    caption:
      'Cada participante realiza prácticas reales en vivo frente al grupo con micrófono en mano desde la primera sesión.',
    tag: 'Metodología 80% Práctica',
  },
  {
    id: 'dinamica-vocal',
    type: 'photo' as const,
    src: '/images/estudiantes-dinamica-oratoria-caracas.jpg',
    label: 'Dinámica en Aula',
    caption:
      'Entrenamiento de proyección vocal, respiración diafragmática y lenguaje corporal persuasivo en nuestras aulas del C.C. Millennium Mall.',
    tag: 'C.C. Millennium Mall',
  },
  {
    id: 'diplomas-ccs',
    type: 'photo' as const,
    src: '/images/estudiantes-graduados-caracas-certificados.jpg',
    label: 'Certificado Oficial',
    caption:
      'Al culminar tu discurso final en la 3.ª clase recibes tu Certificado de Orador de Alto Impacto avalado por la Academia AISO.',
    tag: '21 Horas · 6 Clases',
  },
];

const PROFILE_OUTCOMES = [
  {
    id: 'profesional',
    label: 'Profesional y Ejecutivo',
    headline: 'Lidera reuniones, juntas directivas y presentaciones corporativas con autoridad',
    points: [
      'Estructura exposiciones claras y persuasivas que mantengan la atención de principio a fin.',
      'Proyecta seguridad a través de tu postura, contacto visual y manejo estratégico de la voz.',
      'Responde preguntas complejas e imprevistos en vivo con aplomo y solvencia ejecutiva.',
    ],
  },
  {
    id: 'emprendedor',
    label: 'Emprendedor y Dueño de Negocio',
    headline: 'Comunica el valor de tu marca y enamora a clientes, aliados e inversionistas',
    points: [
      'Domina el arte de presentar tus productos o servicios tanto en vivo como frente a cámara.',
      'Elimina muletillas y nerviosismo al defender propuestas comerciales de alto valor.',
      'Desarrolla historias de marca memorables que conecten emocionalmente con tu audiencia.',
    ],
  },
  {
    id: 'estudiante',
    label: 'Estudiante y Académico',
    headline: 'Defiende tesis, proyectos y exposiciones académicas con total confianza escénica',
    points: [
      'Transforma la ansiedad previa a exponer en energía enfocada y claridad mental.',
      'Organiza tus ideas con un hilo conductor sólido sin depender de leer láminas.',
      'Obtén tu Certificado de Orador de Alto Impacto avalado por la Academia AISO.',
    ],
  },
  {
    id: 'vocero',
    label: 'Creador y Conferencista',
    headline: 'Conquista escenarios, auditorios y medios digitales con autenticidad',
    points: [
      'Perfecciona tu respiración diafragmática, dicción, pausas dramáticas y matices vocales.',
      'Aprende técnicas de apertura y cierre de alto impacto para dejar huella en el público.',
      'Culmina el programa con tu discurso final con micrófono en mano ante invitados.',
    ],
  },
];

export default function OratoriaCourseOnly({
  city = 'caracas',
}: {
  city?: 'caracas' | 'valencia';
}) {
  const { user, getToken } = useAuth();
  const selectedCity = city;

  const activeCourse =
    coursesData.find((c) => c.id === 'oratoria-2027') || coursesData[0];

  const [visualStyle, setVisualStyle] = useState<OratoriaVisualStyle>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('aiso_oratoria_ccs_style');
      if (
        saved === 'gala-nocturna' ||
        saved === 'editorial-luminoso' ||
        saved === 'conversion-directa'
      ) {
        return saved;
      }
    }
    return 'gala-nocturna';
  });

  const handleSelectVisualStyle = (style: OratoriaVisualStyle) => {
    setVisualStyle(style);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('aiso_oratoria_ccs_style', style);
    }
  };

  const cityLabel = selectedCity === 'caracas' ? 'Caracas' : 'Valencia';
  const currentScheduleLabel = 'Martes y jueves · 9:30 a.m. a 1:00 p.m. · Inicia Jueves 7 de enero 2027';

  const WHATSAPP_OFFICIAL_URL = buildAisoWhatsAppUrl(
    `${activeCourse.title} (${currentScheduleLabel})`,
    cityLabel
  );
  const venueLabel =
    selectedCity === 'caracas'
      ? 'Caracas · C.C. Millennium Mall (Sede AISO)'
      : 'Valencia · Urbanización La Viña (Auditorio AISO)';

  const [activeMediaId, setActiveMediaId] = useState<string>('graduacion-ccs');
  const [nombre, setNombre] = useState(user?.displayName || '');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState(user?.email || '');
  const [selectedPlan, setSelectedPlan] = useState<'efectivo' | 'bcv'>('efectivo');
  const [modalidadPago, setModalidadPago] = useState(
    'Preventa 2027 (Inicia Jueves 7 Ene) · $100 USD Efectivo + Guía gratis'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [activeModule, setActiveModule] = useState<number | null>(0);
  const [syllabusLayout, setSyllabusLayout] = useState<'accordion' | 'grid'>('grid');
  const [activeProfile, setActiveProfile] = useState<string>('profesional');
  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);
  const [flyerLightboxOpen, setFlyerLightboxOpen] = useState<boolean>(false);
  const [lightboxImageSrc, setLightboxImageSrc] = useState<string | null>(null);
  const formStartedRef = useRef<boolean>(false);

  useEffect(() => {
    syncMetaAdvancedMatching({
      nombre: user?.displayName || undefined,
      email: user?.email || undefined,
      ciudad: cityLabel,
    });
  }, [user?.displayName, user?.email, cityLabel]);

  const currentProfileObj =
    PROFILE_OUTCOMES.find((p) => p.id === activeProfile) || PROFILE_OUTCOMES[0];

  const galleryItems = [
    ...CARACAS_VISUAL_GALLERY,
    {
      id: 'flyer-oficial',
      type: 'flyer' as const,
      src: activeCourse.image,
      label: 'Afiche Oficial',
      caption: `${activeCourse.title} · ${activeCourse.dates} · ${activeCourse.schedule}`,
      tag: 'Convocatoria Oficial',
    },
  ];

  const activeMediaItem =
    galleryItems.find((item) => item.id === activeMediaId) || galleryItems[0];

  const handleCopyDirectLink = () => {
    const slug = selectedCity === 'caracas' ? 'oratoria-caracas' : 'oratoria-valencia';
    const url = `${window.location.origin}/?curso=${slug}`;
    navigator.clipboard?.writeText(url);
    setCopiedLink(true);
    if (selectedCity === 'caracas') {
      recordOratoriaCaracasMicroEvent(
        'share_link',
        'Enlace Directo Oratoria Caracas Copiado',
        100
      );
    }
    setTimeout(() => setCopiedLink(false), 3000);
  };

  const handleSelectPlan = (plan: 'efectivo' | 'bcv') => {
    setSelectedPlan(plan);
    if (plan === 'efectivo') {
      setModalidadPago('Preventa 2027 (Inicia Jueves 7 Ene) · $100 USD Efectivo + Guía gratis');
      if (selectedCity === 'caracas') {
        recordOratoriaCaracasMicroEvent('select_plan', 'Preventa 2027 Efectivo $100', 100);
      }
    } else {
      setModalidadPago('Preventa 2027 (Inicia Jueves 7 Ene) · $130 USD Tasa BCV + Guía gratis');
      if (selectedCity === 'caracas') {
        recordOratoriaCaracasMicroEvent('select_plan', 'Preventa 2027 Tasa BCV $130', 130);
      }
    }
  };

  const handleFormFieldFocus = () => {
    if (!formStartedRef.current && selectedCity === 'caracas') {
      formStartedRef.current = true;
      recordOratoriaCaracasMicroEvent(
        'start_form',
        'Inicio de Formulario de Reserva Oratoria 2027',
        selectedPlan === 'efectivo' ? 100 : 130
      );
    }
  };

  const handleFormFieldBlur = () => {
    syncMetaAdvancedMatching({
      nombre,
      phone: telefono,
      email: correo,
      ciudad: cityLabel,
    });
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await recordCourseRegistration(
        {
          nombre,
          telefono,
          correo,
          ciudad: cityLabel,
          taller: `${activeCourse.title} (${currentScheduleLabel})`,
          modalidadPago,
          origen: `Acceso Exclusivo Oratoria 2027 · ${cityLabel}`,
        },
        getToken
      );
    } catch (err) {
      console.error('Oratoria course registration error:', err);
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
    }
  };

  const bentoPillars = [
    {
      number: '01',
      icon: Mic,
      title: 'Dominio escénico y control del miedo',
      desc: 'Aplica nuestra metodología práctica desde el primer día de clase para transformar los nervios y el miedo escénico en seguridad, presencia y temple frente a cualquier público.',
      outcome: 'Seguridad real frente al auditorio desde el día 1',
      span: 'lg:col-span-7',
      featured: true,
    },
    {
      number: '02',
      icon: Compass,
      title: 'Estructuración de discursos memorables',
      desc: 'Aprende a construir aperturas que capten la atención en segundos, desarrollar un hilo conductor claro y cerrar tu intervención con un mensaje contundente.',
      outcome: 'Discursos estructurados con impacto',
      span: 'lg:col-span-5',
      featured: false,
    },
    {
      number: '03',
      icon: Volume2,
      title: 'Voz, dicción y respiración diafragmática',
      desc: 'Proyecta tu voz con firmeza, modula el ritmo y las pausas estratégicas, y elimina las muletillas que restan autoridad a tu mensaje.',
      outcome: 'Proyección vocal clara y elocuente',
      span: 'lg:col-span-4',
      featured: false,
    },
    {
      number: '04',
      icon: Users,
      title: 'Lenguaje corporal y persuasión',
      desc: 'Sincroniza tu postura, ademanes, desplazamiento en el escenario y contacto visual con tus palabras para inspirar credibilidad inmediata.',
      outcome: 'Comunicación no verbal coherente',
      span: 'lg:col-span-4',
      featured: false,
    },
    {
      number: '05',
      icon: HeartHandshake,
      title: 'Inteligencia emocional e imprevistos en vivo',
      desc: 'Domina técnicas para manejar preguntas difíciles, interrupciones o fallas técnicas conservando la elegancia y el liderazgo del escenario.',
      outcome: 'Discurso final con micrófono ante invitados',
      span: 'lg:col-span-4',
      featured: false,
    },
  ];

  const modulePhotos = [
    '/images/estudiantes-dinamica-oratoria-caracas.jpg',
    '/images/estudiante-discurso-final-gala.jpg',
    '/images/estudiantes-caracas-graduacion-completa.jpg',
  ];

  const cashPrice = '$100';
  const standardPrice = '$130';
  const totalCashWithReg = '$100';

  const isDarkGala = true;
  const isConversionStyle = false;

  return (
    <section
      data-course-id="oratoria-2027"
      data-course-title={activeCourse.title}
      className="relative min-h-[calc(100vh-5rem)] bg-gradient-to-br from-[#0B276C] via-[#123D9E] to-[#071A4E] text-white transition-colors duration-300 overflow-hidden"
    >
      {/* Ambient Royal Blue & Cyan Stage Lighting Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_15%_0%,rgba(56,189,248,0.28),transparent_70%),radial-gradient(ellipse_60%_50%_at_85%_15%,rgba(37,99,235,0.42),transparent_70%),radial-gradient(ellipse_60%_50%_at_50%_95%,rgba(245,158,11,0.16),transparent_75%)]"
      />

      {/* Top Editorial Hairline Header */}
      <div
        className={`relative border-b backdrop-blur-md ${
          isDarkGala
            ? 'border-sky-300/20 bg-blue-950/40 text-blue-100'
            : 'border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2.5 tracking-wide">
            <span
              className={`font-extrabold ${
                isDarkGala ? 'text-amber-400' : 'text-indigo-700 dark:text-indigo-400'
              }`}
            >
              Academia AISO
            </span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="font-semibold">{venueLabel}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span>Certificado Oficial de Orador de Alto Impacto</span>
          </div>

          <div className="flex items-center gap-3 tabular-nums">
            <span
              className={`font-extrabold ${
                isDarkGala ? 'text-emerald-400' : 'text-slate-900 dark:text-indigo-300'
              }`}
            >
              {activeCourse.startDate}
            </span>
            <span aria-hidden="true" className="opacity-40">
              /
            </span>
            <span className="font-semibold">{activeCourse.schedule}</span>
          </div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 space-y-16 sm:space-y-20">
        {/* =====================================================================
            1. MULTI-STYLE HERO SHOWCASE FOR ORATORIA CARACAS
           ===================================================================== */}
        <div className="space-y-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left 7 Columns: Editorial Headline, Interactive Schedule Cards & Primary Conversion Suite */}
            <motion.div
              key={`hero-left-${visualStyle}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className={`lg:col-span-7 flex flex-col justify-between space-y-6 ${
                isConversionStyle
                  ? 'p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-indigo-950/5'
                  : ''
              }`}
            >
              <div className="space-y-5">
                {/* Top Eyebrow Line */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm tracking-wide">
                  <span
                    className={`font-extrabold inline-flex items-center gap-1.5 ${
                      isDarkGala ? 'text-amber-400' : 'text-indigo-700 dark:text-indigo-400'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    Preventa Navidad 2027 · Hasta el 25 de dic. 2026
                  </span>
                  <span aria-hidden="true" className="opacity-30">
                    ·
                  </span>
                  <span
                    className={`font-semibold ${
                      isDarkGala ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    6 Clases Presenciales (21 Horas Académicas)
                  </span>
                </div>

                {/* Display Headline */}
                <div className="space-y-3">
                  <h1
                    className={`text-4xl sm:text-5xl lg:text-[3.65rem] font-black leading-[1.05] tracking-tight ${
                      isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                    }`}
                    style={{ textWrap: 'balance' }}
                  >
                    Habla en público sin depender de un{' '}
                    <span
                      className={`font-serif italic font-semibold bg-clip-text text-transparent ${
                        isDarkGala
                          ? 'bg-gradient-to-r from-amber-300 via-amber-200 to-indigo-300'
                          : 'bg-gradient-to-r from-indigo-700 via-blue-700 to-amber-600 dark:from-indigo-400 dark:via-sky-300 dark:to-amber-300'
                      }`}
                    >
                      guion en {cityLabel}
                    </span>
                  </h1>

                  <p
                    className={`text-base sm:text-xl font-semibold leading-snug ${
                      isDarkGala ? 'text-slate-200' : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    Inicia el Jueves 7 de enero de 2027 (martes y jueves de 9:30 a.m. a 1:00 p.m.). ¡Inscríbete hoy y recibe una guía de estudio gratis!
                  </p>
                </div>

                {/* Social Proof Strip with Real Graduated Students Avatars */}
                <div
                  className={`p-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-4 ${
                    isDarkGala
                      ? 'bg-white/[0.04] border-white/10'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2.5 overflow-hidden">
                      <img
                        src="/images/estudiantes-graduados-caracas-certificados.jpg"
                        alt="Graduados Caracas"
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-amber-400"
                      />
                      <img
                        src="/images/estudiante-discurso-final-gala.jpg"
                        alt="Discurso Final"
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500"
                      />
                      <img
                        src="/images/estudiantes-dinamica-oratoria-caracas.jpg"
                        alt="Clase Práctica"
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-1 text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span
                          className={`text-xs font-extrabold ml-1 ${
                            isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          4.9/5 · +8,000 Graduados
                        </span>
                      </div>
                      <span
                        className={`text-xs block ${
                          isDarkGala ? 'text-slate-300' : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Grupos reducidos · Práctica real frente al público + Certificado Oficial
                      </span>
                    </div>
                  </div>

                  <span
                    className={`text-xs font-extrabold px-3 py-1.5 rounded-xl tabular-nums ${
                      isDarkGala
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    }`}
                  >
                    Reserva hoy con $5
                  </span>
                </div>

                {/* Official 2027 Key Outcomes Banner */}
                <div
                  className={`p-4 rounded-2xl border space-y-2.5 ${
                    isDarkGala
                      ? 'bg-blue-950/55 backdrop-blur-md border-sky-300/20'
                      : 'bg-slate-100/90 dark:bg-slate-900 border-slate-200/90 dark:border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                    <span className="text-amber-300">
                      Lo que dominarás en las 6 clases (21 horas):
                    </span>
                    <a
                      href={PRESALE_2027_CONFIG.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Ver Folleto PDF 2027</span>
                    </a>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {activeCourse.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Style 3 Exclusive: Before vs After 3 Classes Quick Comparison */}
                {isConversionStyle && (
                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/60 space-y-1.5">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-400 block">
                        Antes del Curso
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        Nervios al pasar al frente, mente en blanco, voz temblorosa, muletillas y dificultad para estructurar tus ideas bajo presión.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200/90 dark:border-emerald-900/60 space-y-1.5">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                        Después de las 3 Clases
                      </span>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        Dominio total del escenario, proyección vocal firme, lenguaje corporal persuasivo y discurso final con micrófono ante invitados.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Suite & Financial Summary */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={WHATSAPP_OFFICIAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-7 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm sm:text-base font-extrabold shadow-lg shadow-emerald-600/25 transition-all inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Inscribirme por WhatsApp</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className={`px-6 py-4 rounded-2xl text-sm sm:text-base font-extrabold transition-all inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0 ${
                      isDarkGala
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Reservar Cupo en la Web ($5)</span>
                  </button>

                  <a
                    href={PRESALE_2027_CONFIG.instagramSocialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-4 rounded-2xl border bg-white/5 hover:bg-white/10 text-slate-200 border-white/15 text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Instagram className="w-4 h-4 text-pink-400" />
                    <span>@oratoriasocial</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyDirectLink}
                    className={`px-4 py-4 rounded-2xl border text-xs sm:text-sm font-bold transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                      isDarkGala
                        ? 'bg-white/5 hover:bg-white/10 text-slate-200 border-white/15'
                        : 'bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-700'
                    }`}
                    title="Copiar enlace directo del curso"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span className="text-emerald-500">Enlace Copiado</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-indigo-500" />
                        <span>Compartir</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Financial Summary Strip */}
                <div
                  className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm tabular-nums ${
                    isDarkGala ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <span>
                    Preventa hasta 25 dic.:{' '}
                    <strong className={isDarkGala ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'}>
                      $100 USD Efectivo
                    </strong>
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span>
                    Bolívares Tasa BCV:{' '}
                    <strong className={isDarkGala ? 'text-amber-300' : 'text-slate-900 dark:text-white'}>
                      $130 USD
                    </strong>
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span>
                    Incluye:{' '}
                    <strong className="text-cyan-300">Guía de estudio gratis</strong>
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Right 5 Columns: Interactive Student & Flyer Visual Showcase Mosaic */}
            <motion.div
              key={`hero-right-${visualStyle}-${activeMediaItem.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className={`lg:col-span-5 flex flex-col justify-between rounded-3xl border p-4 sm:p-5 ${
                isDarkGala
                  ? 'bg-blue-950/55 backdrop-blur-md border-sky-300/20 shadow-2xl shadow-black/50'
                  : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-lg shadow-slate-900/5'
              }`}
            >
              {/* Top Media Switcher Header */}
              <div
                className={`flex items-center justify-between gap-2 pb-3 mb-3 border-b text-xs ${
                  isDarkGala
                    ? 'border-white/10 text-slate-300'
                    : 'border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <div className="inline-flex items-center gap-2 font-extrabold">
                  <Camera className={isDarkGala ? 'w-4 h-4 text-amber-400' : 'w-4 h-4 text-indigo-600'} />
                  <span className={isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'}>
                    {activeMediaItem.label} · Sede {cityLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxImageSrc(activeMediaItem.src);
                    setFlyerLightboxOpen(true);
                  }}
                  className={`inline-flex items-center gap-1.5 font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isDarkGala
                      ? 'text-amber-400 hover:text-amber-300'
                      : 'text-indigo-600 hover:text-indigo-800 dark:text-indigo-400'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Ampliar Imagen</span>
                </button>
              </div>

              {/* Main Featured Visual Frame (Student Photo or Official Flyer) */}
              <div
                onClick={() => {
                  setLightboxImageSrc(activeMediaItem.src);
                  setFlyerLightboxOpen(true);
                }}
                className="relative group rounded-2xl overflow-hidden bg-slate-950 border border-white/10 cursor-pointer flex-grow flex items-center justify-center min-h-[300px] sm:min-h-[340px]"
              >
                <img
                  src={activeMediaItem.src}
                  alt={activeMediaItem.label}
                  referrerPolicy="no-referrer"
                  className={`w-full transition-transform duration-500 group-hover:scale-[1.03] ${
                    activeMediaItem.type === 'flyer'
                      ? 'h-auto max-h-[420px] object-contain'
                      : 'h-[320px] sm:h-[360px] object-cover object-center'
                  }`}
                />

                {/* Top Floating Badge */}
                <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/15 text-[11px] font-extrabold text-amber-300 flex items-center gap-1.5 shadow-md">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>{activeMediaItem.tag}</span>
                </div>

                {/* Bottom Glassmorphic Caption Overlay */}
                <div className=" inset-x-0 bottom-0 absolute bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-4 pt-10 flex items-end justify-between gap-3">
                  <p className="text-xs text-slate-200 font-medium leading-relaxed line-clamp-2">
                    {activeMediaItem.caption}
                  </p>
                  <span className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold shrink-0 backdrop-blur-xs">
                    Ver grande
                  </span>
                </div>
              </div>

              {/* Interactive 5-Thumbnail Selector Strip (4 Real Student Photos + 1 Official Flyer) */}
              <div className="mt-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold opacity-80 px-1">
                  <span>Explora fotos reales de Caracas y el afiche oficial:</span>
                  <span>{galleryItems.length} vistas</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {galleryItems.map((item) => {
                    const isSelected = item.id === activeMediaItem.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveMediaId(item.id)}
                        className={`group relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer ${
                          isSelected
                            ? isDarkGala
                              ? 'border-amber-400 ring-2 ring-amber-400/30 scale-[1.02]'
                              : 'border-indigo-600 ring-2 ring-indigo-600/20 scale-[1.02]'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={item.src}
                          alt={item.label}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-slate-950/80 py-0.5 px-1 text-[9px] font-extrabold text-white truncate text-center">
                          {item.type === 'flyer' ? 'Afiche' : item.label.split(' ')[0]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Full-Width 4-Column Executive Bento KPI Ribbon */}
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-3xl border divide-y sm:divide-y-0 sm:divide-x ${
              isDarkGala
                ? 'bg-blue-950/55 backdrop-blur-md border-sky-300/20 divide-white/10'
                : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 divide-slate-200/80 dark:divide-slate-800 shadow-sm'
            }`}
          >
            <div className="p-5 sm:p-6 space-y-1">
              <span
                className={`text-xs font-extrabold inline-flex items-center gap-1.5 ${
                  isDarkGala ? 'text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                01. Fecha de Inicio
              </span>
              <span
                className={`font-display text-lg sm:text-xl font-black block tabular-nums ${
                  isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                {activeCourse.startDate}
              </span>
              <span
                className={`text-xs block ${
                  isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {activeCourse.dates}
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-1">
              <span
                className={`text-xs font-extrabold inline-flex items-center gap-1.5 ${
                  isDarkGala ? 'text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                02. Horario Académico
              </span>
              <span
                className={`font-display text-lg sm:text-xl font-black block tabular-nums ${
                  isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                {activeCourse.schedule}
              </span>
              <span
                className={`text-xs block tabular-nums ${
                  isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {activeCourse.duration} · {activeCourse.academicHours || '21 horas académicas'}
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-1">
              <span
                className={`text-xs font-extrabold inline-flex items-center gap-1.5 ${
                  isDarkGala ? 'text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                03. Sede Presencial
              </span>
              <span
                className={`font-display text-lg sm:text-xl font-black block ${
                  isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                {selectedCity === 'caracas' ? 'C.C. Millennium Mall' : 'Urb. La Viña'}
              </span>
              <span
                className={`text-xs block ${
                  isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {selectedCity === 'caracas'
                  ? 'Sede AISO · Los Dos Caminos'
                  : 'Auditorio AISO · Valencia'}
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-1">
              <span
                className={`text-xs font-extrabold inline-flex items-center gap-1.5 ${
                  isDarkGala ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                04. Inversión y Reserva
              </span>
              <span
                className={`font-display text-lg sm:text-xl font-black block tabular-nums ${
                  isDarkGala ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {cashPrice} Efectivo · {standardPrice} BCV
              </span>
              <span
                className={`text-xs block tabular-nums ${
                  isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Aparta tu cupo hoy con $5 (Pago Móvil BCV)
              </span>
            </div>
          </div>
        </div>

        {/* =====================================================================
            2. VISUAL 3-CLASS JOURNEY & INTERACTIVE INVESTMENT / REGISTRATION
           ===================================================================== */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left 7 Columns: Visual 3-Class Roadmap with Student Photos + Methodology */}
          <div className="lg:col-span-7 space-y-8">
            <div
              className={`rounded-3xl border p-6 sm:p-8 space-y-6 ${
                isDarkGala
                  ? 'bg-blue-950/55 backdrop-blur-md border-sky-300/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-sm'
              }`}
            >
              <div
                className={`flex flex-wrap items-center justify-between gap-4 pb-5 border-b ${
                  isDarkGala ? 'border-white/10' : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div>
                  <span
                    className={`text-xs font-extrabold uppercase tracking-wider block mb-1 ${
                      isDarkGala ? 'text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    Temario Oficial 2027 · 6 Clases Presenciales
                  </span>
                  <h2
                    className={`text-2xl sm:text-3xl font-black tracking-tight ${
                      isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    ¿Qué vivirás en cada clase presencial?
                  </h2>
                </div>

                {/* View Mode Toggle: Tarjetas Visuales vs Acordeón */}
                <div
                  className={`inline-flex items-center gap-1 p-1 rounded-xl border ${
                    isDarkGala
                      ? 'bg-slate-950 border-white/10'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSyllabusLayout('grid')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                      syllabusLayout === 'grid'
                        ? isDarkGala
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : isDarkGala
                        ? 'text-slate-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Ruta Visual (6 Módulos)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSyllabusLayout('accordion')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      syllabusLayout === 'accordion'
                        ? isDarkGala
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : isDarkGala
                        ? 'text-slate-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Vista Compacta
                  </button>
                </div>
              </div>

              {syllabusLayout === 'grid' ? (
                <div className="space-y-5">
                  {activeCourse.syllabus.map((cls, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl border overflow-hidden grid sm:grid-cols-12 transition-all ${
                        isDarkGala
                          ? 'bg-blue-950/65 border-sky-300/15 hover:border-amber-400/50'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/90 dark:border-slate-800 hover:border-indigo-300'
                      }`}
                    >
                      {/* Left Photo Column for Each Session */}
                      <div className="sm:col-span-4 relative min-h-[180px] bg-slate-950 overflow-hidden">
                        <img
                          src={modulePhotos[idx % modulePhotos.length]}
                          alt={cls.title}
                          className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex flex-col justify-between p-3.5">
                          <span className="self-start px-2.5 py-1 rounded-lg bg-indigo-600/95 text-white text-[11px] font-extrabold tabular-nums shadow-xs">
                            SESIÓN 0{idx + 1}
                          </span>
                          {cls.subtitle && (
                            <span className="text-xs font-extrabold text-amber-300 drop-shadow-xs">
                              {cls.subtitle}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Content Column */}
                      <div className="sm:col-span-8 p-5 flex flex-col justify-between space-y-3">
                        <div>
                          <h3
                            className={`text-base sm:text-lg font-extrabold leading-snug ${
                              isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {cls.title}
                          </h3>
                          <ul className="mt-3 space-y-2">
                            {cls.points.map((pt, pIdx) => (
                              <li
                                key={pIdx}
                                className={`text-xs sm:text-sm flex items-start gap-2.5 leading-relaxed ${
                                  isDarkGala
                                    ? 'text-slate-300'
                                    : 'text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                <CheckCircle2
                                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                                    isDarkGala
                                      ? 'text-amber-400'
                                      : 'text-indigo-600 dark:text-indigo-400'
                                  }`}
                                />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className={`divide-y rounded-2xl border overflow-hidden ${
                    isDarkGala
                      ? 'divide-white/10 border-white/10'
                      : 'divide-slate-200/80 dark:divide-slate-800 border-slate-200/90 dark:border-slate-800'
                  }`}
                >
                  {activeCourse.syllabus.map((cls, idx) => {
                    const isOpen = activeModule === idx;
                    return (
                      <div
                        key={idx}
                        className={isDarkGala ? 'bg-slate-950/60' : 'bg-white dark:bg-slate-900'}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const next = isOpen ? null : idx;
                            setActiveModule(next);
                            if (next !== null && selectedCity === 'caracas') {
                              recordOratoriaCaracasMicroEvent(
                                'view_module',
                                `${cls.title} (${cls.subtitle || ''})`,
                                selectedPlan === 'efectivo' ? 100 : 130
                              );
                            }
                          }}
                          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 transition-colors cursor-pointer"
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span
                              className={`text-xs font-mono font-extrabold tabular-nums shrink-0 ${
                                isDarkGala
                                  ? 'text-amber-400'
                                  : 'text-indigo-600 dark:text-indigo-400'
                              }`}
                            >
                              0{idx + 1}.
                            </span>
                            <div className="min-w-0">
                              <h3
                                className={`text-sm sm:text-base font-extrabold ${
                                  isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                                }`}
                              >
                                {cls.title}
                              </h3>
                              {cls.subtitle && (
                                <p
                                  className={`text-xs font-semibold mt-0.5 ${
                                    isDarkGala
                                      ? 'text-amber-300'
                                      : 'text-amber-700 dark:text-amber-400'
                                  }`}
                                >
                                  {cls.subtitle}
                                </p>
                              )}
                            </div>
                          </div>

                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-indigo-500' : ''
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="px-5 pb-5 pt-1 pl-12 space-y-2">
                            <ul className="space-y-2">
                              {cls.points.map((pt, pIdx) => (
                                <li
                                  key={pIdx}
                                  className={`text-xs sm:text-sm flex items-start gap-2.5 leading-relaxed ${
                                    isDarkGala
                                      ? 'text-slate-300'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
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

              {activeCourse.coursePractice && (
                <div className="p-5 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                    <Target className="w-4 h-4 shrink-0" />
                    <span>Práctica del Curso · Evaluación Real</span>
                  </div>
                  <p className="text-sm font-bold text-white leading-relaxed">
                    {activeCourse.coursePractice}
                  </p>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div
                  className={`inline-flex items-center gap-2 font-bold ${
                    isDarkGala ? 'text-slate-200' : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Incluye Certificado Oficial de Orador de Alto Impacto + Guía gratis</span>
                </div>
                <a
                  href={WHATSAPP_OFFICIAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-extrabold hover:underline inline-flex items-center gap-1 ${
                    isDarkGala ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  <span>Consultar dudas del programa por WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Methodology & Benefits Bento Card */}
            <div
              className={`p-6 sm:p-8 rounded-3xl border space-y-5 ${
                isDarkGala
                  ? 'bg-blue-950/55 backdrop-blur-md border-sky-300/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-sm'
              }`}
            >
              <div>
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider block mb-0.5 ${
                    isDarkGala ? 'text-amber-400' : 'text-indigo-700 dark:text-indigo-400'
                  }`}
                >
                  Experiencia Vivencial en Escenario
                </span>
                <h3
                  className={`text-lg sm:text-xl font-extrabold flex items-center gap-2 ${
                    isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  <Award className="w-5 h-5 text-amber-500" />
                  <span>¿Qué incluye tu entrenamiento como Orador AISO?</span>
                </h3>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {activeCourse.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 leading-snug ${
                      isDarkGala
                        ? 'bg-slate-950/60 border-white/10 text-slate-200'
                        : 'bg-slate-50/80 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 Columns: Interactive Bento Investment Calculator + Direct Registration Form */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            {/* Executive Pricing Bento Card */}
            <div
              className={`p-6 sm:p-7 rounded-3xl border ${
                isDarkGala
                  ? 'bg-gradient-to-b from-blue-900/80 to-blue-950/90 backdrop-blur-md border-amber-400/40 shadow-2xl shadow-blue-950/60'
                  : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-md'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider ${
                    isDarkGala ? 'text-amber-400' : 'text-indigo-700 dark:text-indigo-400'
                  }`}
                >
                  Calculadora de Inversión · {cityLabel}
                </span>
                <span
                  className={`text-xs font-extrabold px-2.5 py-1 rounded-lg tabular-nums ${
                    isDarkGala
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  Inscripción $5
                </span>
              </div>

              {/* Interactive Modality Switch */}
              <div
                className={`grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl border mb-5 ${
                  isDarkGala
                    ? 'bg-slate-950 border-white/10'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectPlan('efectivo')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer text-center whitespace-nowrap ${
                    selectedPlan === 'efectivo'
                      ? isDarkGala
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-900 dark:bg-indigo-600 text-white shadow-2xs'
                      : isDarkGala
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  Promo Efectivo ({cashPrice})
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPlan('bcv')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer text-center whitespace-nowrap ${
                    selectedPlan === 'bcv'
                      ? isDarkGala
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-sm'
                        : 'bg-slate-900 dark:bg-indigo-600 text-white shadow-2xs'
                      : isDarkGala
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                  }`}
                >
                  Tasa Oficial BCV ({standardPrice})
                </button>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selectedCity}-${selectedPlan}-${visualStyle}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className={`p-5 rounded-2xl border mb-5 space-y-4 ${
                    isDarkGala
                      ? 'bg-white/[0.04] border-white/10'
                      : 'bg-slate-50/90 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span
                        className={`text-xs sm:text-sm font-extrabold block ${
                          isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {selectedPlan === 'efectivo'
                          ? 'Oferta Especial en Efectivo'
                          : 'Valor del Curso a Tasa BCV'}
                      </span>
                      <span
                        className={`text-xs ${
                          isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        6 clases presenciales · 21 horas académicas
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      {selectedPlan === 'efectivo' && (
                        <span className="text-sm font-bold line-through text-slate-400 tabular-nums">
                          {standardPrice}
                        </span>
                      )}
                      <span
                        className={`font-display text-4xl font-black tracking-tight tabular-nums ${
                          isDarkGala ? 'text-amber-400' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {selectedPlan === 'efectivo' ? cashPrice : standardPrice}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`grid grid-cols-2 gap-3 pt-3 border-t ${
                      isDarkGala ? 'border-white/10' : 'border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-[11px] font-semibold block ${
                          isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Reserva inicial:
                      </span>
                      <span
                        className={`font-display text-xl font-black tabular-nums ${
                          isDarkGala ? 'text-white' : 'text-indigo-700 dark:text-indigo-400'
                        }`}
                      >
                        $5
                      </span>
                      <span className="text-[11px] text-slate-400 block">Deducible del curso</span>
                    </div>

                    <div>
                      <span
                        className={`text-[11px] font-semibold block ${
                          isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Preventa Navidad:
                      </span>
                      <span
                        className={`font-display text-xl font-black tabular-nums ${
                          isDarkGala ? 'text-emerald-400' : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {selectedPlan === 'efectivo' ? '$100 USD' : '$130 USD'}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        {selectedPlan === 'efectivo' ? 'En efectivo + Guía gratis' : 'A tasa BCV + Guía gratis'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={WHATSAPP_OFFICIAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Reservar en WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className={`py-3.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap ${
                    isDarkGala
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      : 'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Comprar en la Web</span>
                </button>
              </div>
            </div>

            {/* Direct Registration Form Card */}
            <div
              id="reserva-oratoria"
              className={`p-6 sm:p-7 rounded-3xl border scroll-mt-24 ${
                isDarkGala
                  ? 'bg-blue-950/55 backdrop-blur-md border-sky-300/20'
                  : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-sm'
              }`}
            >
              {submitted ? (
                <div className="text-center py-6">
                  <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3
                    className={`text-xl font-bold mb-2 ${
                      isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    ¡Reserva Registrada!
                  </h3>
                  <p
                    className={`text-xs sm:text-sm mb-5 leading-relaxed ${
                      isDarkGala ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Hemos recibido tus datos para el <strong>{activeCourse.title}</strong>. Haz clic abajo para comunicarte a nuestro WhatsApp oficial y formalizar tu inscripción.
                  </p>
                  <a
                    href={WHATSAPP_OFFICIAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Confirmar mi Inscripción por WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-3 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                  >
                    Registrar otro participante
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEnrollSubmit} className="space-y-4">
                  <div>
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wider block mb-0.5 ${
                        isDarkGala ? 'text-amber-400' : 'text-indigo-700 dark:text-indigo-400'
                      }`}
                    >
                      Formulario de Reserva Directa
                    </span>
                    <h3
                      className={`text-lg font-extrabold ${
                        isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      Aparta tu Cupo en Oratoria ({cityLabel})
                    </h3>
                  </div>

                  <div>
                    <label
                      className={`block text-xs font-semibold mb-1 ${
                        isDarkGala ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Nombre y Apellido
                    </label>
                    <input
                      type="text"
                      required
                      value={nombre}
                      onFocus={handleFormFieldFocus}
                      onBlur={handleFormFieldBlur}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Ej. María Fernanda Gómez"
                      className={`w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none border ${
                        isDarkGala
                          ? 'bg-blue-950/70 border-sky-300/20 text-white placeholder:text-blue-200/50 focus:border-amber-400'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-indigo-600'
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        className={`block text-xs font-semibold mb-1 ${
                          isDarkGala ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Teléfono / WhatsApp
                      </label>
                      <input
                        type="tel"
                        required
                        value={telefono}
                        onFocus={handleFormFieldFocus}
                        onBlur={handleFormFieldBlur}
                        onChange={(e) => setTelefono(e.target.value)}
                        placeholder="+58 412 000 0000"
                        className={`w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none border ${
                          isDarkGala
                            ? 'bg-blue-950/70 border-sky-300/20 text-white placeholder:text-blue-200/50 focus:border-amber-400'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-indigo-600'
                        }`}
                      />
                    </div>

                    <div>
                      <label
                        className={`block text-xs font-semibold mb-1 ${
                          isDarkGala ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Correo Electrónico
                      </label>
                      <input
                        type="email"
                        required
                        value={correo}
                        onFocus={handleFormFieldFocus}
                        onBlur={handleFormFieldBlur}
                        onChange={(e) => setCorreo(e.target.value)}
                        placeholder="tu@correo.com"
                        className={`w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none border ${
                          isDarkGala
                            ? 'bg-blue-950/70 border-sky-300/20 text-white placeholder:text-blue-200/50 focus:border-amber-400'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-indigo-600'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      className={`block text-xs font-semibold mb-1 ${
                        isDarkGala ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Grupo y Modalidad de Pago
                    </label>
                    <select
                      value={modalidadPago}
                      onChange={(e) => setModalidadPago(e.target.value)}
                      className={`w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none border ${
                        isDarkGala
                          ? 'bg-blue-950/70 border-sky-300/20 text-white focus:border-amber-400'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:border-indigo-600'
                      }`}
                    >
                      <option value="Preventa 2027 (Inicia Jueves 7 Ene) · $100 USD Efectivo + Guía gratis">
                        Martes y Jueves (Inicia 7 Ene) · $100 USD Efectivo + Guía gratis
                      </option>
                      <option value="Preventa 2027 (Inicia Jueves 7 Ene) · $130 USD Tasa BCV + Guía gratis">
                        Martes y Jueves (Inicia 7 Ene) · $130 USD Tasa BCV + Guía gratis
                      </option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-3.5 font-extrabold rounded-xl text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isDarkGala
                        ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {isSubmitting ? 'Procesando...' : 'Apartar Mi Cupo Ahora'}
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* =====================================================================
            3. ASYMMETRIC BENTO GRID: 5 COMPETENCIAS ESCÉNICAS AISO
           ===================================================================== */}
        <div
          className={`space-y-8 pt-6 border-t ${
            isDarkGala ? 'border-white/10' : 'border-slate-200/80 dark:border-slate-800'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span
                className={`text-xs font-extrabold uppercase tracking-wider block mb-1 ${
                  isDarkGala ? 'text-amber-400' : 'text-indigo-700 dark:text-indigo-400'
                }`}
              >
                Metodología Práctica · Escenario Real
              </span>
              <h2
                className={`text-2xl sm:text-4xl font-black tracking-tight ${
                  isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                Cinco competencias escénicas que dominarás en clase
              </h2>
            </div>
            <p
              className={`text-xs sm:text-sm max-w-sm ${
                isDarkGala ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              Ejercicios dinámicos frente al grupo desde la primera sesión hasta tu presentación de gala con micrófono.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {bentoPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.number}
                  className={`${pillar.span} p-7 rounded-3xl border transition-colors flex flex-col justify-between ${
                    isDarkGala
                      ? pillar.featured
                        ? 'bg-gradient-to-br from-blue-900/90 via-indigo-900/85 to-blue-950/90 border-amber-400/50'
                        : 'bg-blue-950/60 border-sky-300/20 hover:border-sky-300/50'
                      : pillar.featured
                      ? 'bg-gradient-to-br from-indigo-50/70 via-white to-amber-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 border-indigo-200/90 dark:border-indigo-800 shadow-2xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <span
                        className={`text-xs font-mono font-extrabold tabular-nums ${
                          isDarkGala ? 'text-amber-400' : 'text-indigo-700 dark:text-indigo-400'
                        }`}
                      >
                        {pillar.number}. Competencia Escénica
                      </span>
                      <div
                        className={`w-10 h-10 rounded-2xl border flex items-center justify-center ${
                          isDarkGala
                            ? 'bg-white/5 border-white/10 text-amber-400'
                            : 'bg-indigo-50 dark:bg-indigo-950 border-indigo-200/80 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>

                    <h3
                      className={`text-lg sm:text-xl font-extrabold mb-2 leading-snug ${
                        isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {pillar.title}
                    </h3>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isDarkGala ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pillar.desc}
                    </p>
                  </div>

                  <div
                    className={`mt-6 pt-4 border-t flex items-center justify-between text-xs font-bold ${
                      isDarkGala
                        ? 'border-white/10 text-slate-200'
                        : 'border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span>{pillar.outcome}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* =====================================================================
            4. INTERACTIVE PROFILE SELECTOR
           ===================================================================== */}
        <div
          className={`rounded-3xl border p-7 sm:p-10 ${
            isDarkGala
              ? 'bg-blue-950/55 backdrop-blur-md border-sky-300/20'
              : 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 shadow-sm'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-xl">
              <span
                className={`text-xs font-extrabold uppercase tracking-wider block mb-1 ${
                  isDarkGala ? 'text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                }`}
              >
                Impacto en tu Crecimiento Personal y Profesional
              </span>
              <h2
                className={`text-2xl sm:text-3xl font-black tracking-tight ${
                  isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                }`}
              >
                Selecciona tu perfil y descubre lo que lograrás en el escenario
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROFILE_OUTCOMES.map((prof) => (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => {
                    setActiveProfile(prof.id);
                    if (selectedCity === 'caracas') {
                      recordOratoriaCaracasMicroEvent(
                        'select_profile',
                        `Perfil: ${prof.label}`,
                        selectedPlan === 'efectivo' ? 100 : 130
                      );
                    }
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeProfile === prof.id
                      ? isDarkGala
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'bg-slate-900 dark:bg-indigo-600 text-white shadow-2xs'
                      : isDarkGala
                      ? 'bg-slate-950 text-slate-300 border border-white/10 hover:text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 hover:text-slate-900'
                  }`}
                >
                  {prof.label}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentProfileObj.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className={`p-6 sm:p-8 rounded-2xl border flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                isDarkGala
                  ? 'bg-blue-950/65 border-sky-300/20'
                  : 'bg-slate-50/80 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="space-y-3 max-w-2xl">
                <h3
                  className={`text-lg sm:text-xl font-extrabold ${
                    isDarkGala ? 'text-white' : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {currentProfileObj.headline}
                </h3>
                <ul className="space-y-2.5">
                  {currentProfileObj.points.map((pt, idx) => (
                    <li
                      key={idx}
                      className={`text-xs sm:text-sm flex items-start gap-2.5 ${
                        isDarkGala ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          isDarkGala ? 'text-amber-400' : 'text-indigo-600 dark:text-indigo-400'
                        }`}
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                <a
                  href={WHATSAPP_OFFICIAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold shadow-xs transition-all whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Reservar mi Cupo por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(true)}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                    isDarkGala
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                      : 'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Comprar en la Web</span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Full-Screen Image / Flyer Lightbox */}
      {flyerLightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/85 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setFlyerLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {activeCourse.title} · Sede {cityLabel}
              </span>
              <button
                type="button"
                onClick={() => setFlyerLightboxOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center">
              <img
                src={lightboxImageSrc || activeCourse.image}
                alt={activeCourse.imageAlt}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      <WebCheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        course={activeCourse}
      />
    </section>
  );
}
