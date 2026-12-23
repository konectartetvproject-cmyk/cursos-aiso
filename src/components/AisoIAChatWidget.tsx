import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  Send,
  ArrowRight,
  MessageCircle,
  Calendar,
  Clock,
  MapPin,
  Mic2,
  Cpu,
  Users,
  Crown,
  Building2,
  Compass,
  DollarSign,
  ExternalLink,
  Search,
} from 'lucide-react';
import {
  buildAisoWhatsAppUrl,
  recordSectionVisit,
  recordWhatsAppClick,
  recordOratoriaCaracasMicroEvent,
} from '../lib/leadsStorage';

interface AisoIAChatWidgetProps {
  currentView: string;
  onNavigateView: (view: string) => void;
}

interface InteractiveCourseCardData {
  id: string;
  viewKey: string;
  title: string;
  city: string;
  startDate: string;
  schedule: string;
  venue: string;
  duration: string;
  priceCashUsd: number;
  priceBcvUsd: number;
  inscriptionUsd: number;
  priceCashLabel: string;
  priceBcvLabel: string;
  reservationLabel: string;
  coverImage: string;
  highlights: string[];
  whatsappUrl: string;
  accentColor: string;
}

const COURSE_CARDS_CATALOG: Record<string, InteractiveCourseCardData> = {
  'oratoria-caracas': {
    id: 'oratoria-caracas',
    viewKey: 'oratoria-caracas',
    title: 'Curso de Oratoria 2027 (6 clases)',
    city: 'Caracas y Valencia',
    startDate: 'Inicia Jueves 7 de enero de 2027',
    schedule: 'Martes y jueves · 9:30 a.m. a 1:00 p.m.',
    venue: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
    duration: '6 clases presenciales · 21 horas',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo (+ guía de estudio gratis)',
    priceBcvLabel: '$130 USD en bolívares a tasa BCV',
    reservationLabel: 'Preventa hasta 25 dic. 2026 · Reserva con $5 o escribe a @oratoriasocial',
    coverImage: '/assets/aistudio/definitivo_domingos__21__f6be11e1.png',
    highlights: [
      'Los 11 pasos para hablar en público y manejo del miedo escénico',
      'Arquitectura del discurso, voz, dicción y presencia escénica',
      'Persuasión, improvisación y discurso final de 3 minutos sin leer',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Oratoria 2027 (Inicia 7 de enero)', 'Caracas y Valencia'),
    accentColor: 'indigo',
  },
  'ventas-only': {
    id: 'ventas-only',
    viewKey: 'ventas-only',
    title: 'Ventas de Alto Impacto 2027',
    city: 'Caracas y Valencia',
    startDate: 'Inicia Sábado 9 de enero de 2027',
    schedule: '6 sábados · 9:30 a.m. a 1:00 p.m.',
    venue: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
    duration: '6 sábados presenciales · 21 horas',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo (+ guía de estudio gratis)',
    priceBcvLabel: '$130 USD en bolívares a tasa BCV',
    reservationLabel: 'Preventa hasta 25 dic. 2026 · Reserva con $5 o escribe a @oratoriasocial',
    coverImage: '/assets/aistudio/WhatsApp_Image_2026-11-16_at_11.35.23_AM__1__5114a17f.jpeg',
    highlights: [
      'Psicología del consumidor, comunicación persuasiva y oferta atractiva',
      'Percepción de valor y precio: responde con solvencia a «está caro»',
      'Negociación cuidando el margen, cierre y seguimiento por WhatsApp',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Ventas de Alto Impacto 2027 (Inicia 9 de enero)', 'Caracas y Valencia'),
    accentColor: 'amber',
  },
  'liderazgo-only': {
    id: 'liderazgo-only',
    viewKey: 'liderazgo-only',
    title: 'Liderazgo de Alto Impacto 2027',
    city: 'Caracas y Valencia',
    startDate: 'Inicia Sábado 9 de enero de 2027',
    schedule: '6 sábados · 2:00 p.m. a 6:00 p.m.',
    venue: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
    duration: '6 sábados presenciales · 24 horas',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo (+ guía de estudio gratis)',
    priceBcvLabel: '$130 USD en bolívares a tasa BCV',
    reservationLabel: 'Preventa hasta 25 dic. 2026 · Reserva con $5 o escribe a @oratoriasocial',
    coverImage: '/assets/aistudio/definitivo_domingos__7__cd34e15a.png',
    highlights: [
      'Liderazgo moderno, autocontrol emocional y feedback sin desmotivar',
      'Delegación efectiva con método SMART y matriz de Eisenhower',
      'Resolución de conflictos y toma de decisiones bajo presión',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Liderazgo de Alto Impacto 2027 (Inicia 9 de enero)', 'Caracas y Valencia'),
    accentColor: 'violet',
  },
  'cm-ia-only': {
    id: 'cm-ia-only',
    viewKey: 'cm-ia-only',
    title: 'Community Manager IA Expert 2027',
    city: 'Caracas y Valencia',
    startDate: 'Inicia Domingo 10 de enero de 2027',
    schedule: '6 domingos · 9:30 a.m. a 1:00 p.m.',
    venue: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
    duration: '6 domingos presenciales · 21 horas',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo (+ guía de estudio gratis)',
    priceBcvLabel: '$130 USD en bolívares a tasa BCV',
    reservationLabel: 'Preventa hasta 25 dic. 2026 · Reserva con $5 o escribe a @oratoriasocial',
    coverImage: '/assets/aistudio/WhatsApp_Image_2026-11-16_at_11.13.18_AM_4a00cae2.jpeg',
    highlights: [
      'Domina ChatGPT, Gemini, Claude, Canva, Meta Business Suite y WhatsApp Business',
      'Estrategia editorial, ganchos, flyers, carruseles y asistente de marca',
      'Campañas en Meta Ads, métricas y portafolio con servicios y tarifas',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Community Manager IA Expert de Alto Impacto 2027 (Inicia 10 de enero)', 'Caracas y Valencia'),
    accentColor: 'sky',
  },
  'ia-only': {
    id: 'ia-only',
    viewKey: 'cm-ia-only',
    title: 'Community Manager IA Expert 2027',
    city: 'Caracas y Valencia',
    startDate: 'Inicia Domingo 10 de enero de 2027',
    schedule: '6 domingos · 9:30 a.m. a 1:00 p.m.',
    venue: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
    duration: '6 domingos presenciales · 21 horas',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo (+ guía de estudio gratis)',
    priceBcvLabel: '$130 USD en bolívares a tasa BCV',
    reservationLabel: 'Preventa hasta 25 dic. 2026 · Reserva con $5 o escribe a @oratoriasocial',
    coverImage: '/assets/aistudio/WhatsApp_Image_2026-11-16_at_11.13.18_AM_4a00cae2.jpeg',
    highlights: [
      'ChatGPT, Gemini, Claude, Canva y Meta Business Suite en vivo',
      'Calendario de contenidos, producción de piezas y WhatsApp Business',
      'Publicidad en Meta Ads, informes con IA y propuesta comercial',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Community Manager IA Expert de Alto Impacto 2027 (Inicia 10 de enero)', 'Caracas y Valencia'),
    accentColor: 'sky',
  },
  'oratoria-valencia': {
    id: 'oratoria-valencia',
    viewKey: 'oratoria-valencia',
    title: 'Curso de Oratoria 2027 · Valencia',
    city: 'Valencia · Auditorio AISO',
    startDate: 'Inicia Jueves 7 de enero de 2027',
    schedule: 'Martes y jueves · 9:30 a.m. a 1:00 p.m.',
    venue: 'Urbanización La Viña · Auditorio AISO',
    duration: '6 clases presenciales · 21 horas',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo (+ guía de estudio gratis)',
    priceBcvLabel: '$130 USD en bolívares a tasa BCV',
    reservationLabel: 'Preventa hasta 25 dic. 2026 · Reserva con $5 o escribe a @oratoriasocial',
    coverImage: '/assets/aistudio/WhatsApp_Image_2026-11-23_at_2.50.35_PM_83adca84.jpeg',
    highlights: [
      'Los 11 pasos para hablar en público y control del miedo escénico',
      'Arquitectura del discurso, voz, dicción y presencia escénica',
      'Improvisación y discurso final de 3 minutos sin leer',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Oratoria 2027 (Inicia 7 de enero)', 'Valencia'),
    accentColor: 'blue',
  },
  'atencion-only': {
    id: 'atencion-only',
    viewKey: 'atencion-only',
    title: 'Curso de Atención al Cliente 2027',
    city: 'Caracas y Valencia',
    startDate: 'Inicia Jueves 14 de enero de 2027',
    schedule: 'Mañana (9:30 a.m.), Tarde (2:00 p.m.) o Noche (6:00 p.m.)',
    venue: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
    duration: '6 jueves presenciales · 3 turnos a elegir',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo (+ guía de estudio gratis)',
    priceBcvLabel: '$130 USD en bolívares a tasa BCV',
    reservationLabel: 'Preventa hasta 25 dic. 2026 · Reserva con $5 o escribe a @oratoriasocial',
    coverImage: '/assets/aistudio/Dise_o_sin_t_tulo__5__982c2d7c.png',
    highlights: [
      'Elige turno Mañana, Tarde o Noche durante 6 jueves presenciales',
      'Inteligencia emocional, escucha activa y comunicación verbal/no verbal',
      'Manejo de quejas, límites con respeto, cierre y fidelización',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Atención al Cliente 2027 (Inicia 14 de enero)', 'Caracas y Valencia'),
    accentColor: 'emerald',
  },
  'caracas-only': {
    id: 'caracas-only',
    viewKey: 'caracas-only',
    title: 'Todos los Cursos 2027 en Sede Caracas',
    city: 'Caracas · C.C. Millennium Mall',
    startDate: 'Inicios en Enero 2027 (Preventa hasta 25 dic. 2026)',
    schedule: 'Martes/Jueves, Sábados, Domingos y 3 turnos de Jueves',
    venue: 'Centro Comercial Millennium Mall · Sede AISO',
    duration: '5 cursos presenciales · 6 clases cada uno',
    priceCashUsd: 100,
    priceBcvUsd: 130,
    inscriptionUsd: 5,
    priceCashLabel: '$100 USD en efectivo por curso (+ guía gratis)',
    priceBcvLabel: '$130 USD a tasa BCV por curso',
    reservationLabel: 'Preventa disponible hasta el 25 de diciembre de 2026',
    coverImage: '/assets/aistudio/definitivo_domingos__7__cd34e15a.png',
    highlights: [
      'Oratoria (7 ene.) · Ventas (9 ene.) · Liderazgo (9 ene.)',
      'Community Manager IA Expert (10 ene.) · Atención al Cliente (14 ene.)',
      'Preventa navideña: $100 efectivo / $130 BCV + guía de estudio gratis',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Cursos Presenciales 2027 en Sede Caracas (Millennium Mall)', 'Caracas'),
    accentColor: 'indigo',
  },
  corporate: {
    id: 'corporate',
    viewKey: 'corporate',
    title: 'Formación Corporativa In-Company para Empresas',
    city: 'Cobertura Nacional · Sedes AISO o En tu Empresa',
    startDate: 'Fechas y Horarios Adaptados a tu Organización',
    schedule: 'Formatos Intensivos y Ejecutivos a la Medida',
    venue: 'En las instalaciones de tu empresa o Sedes AISO (Caracas y Valencia)',
    duration: 'Oratoria ($100/p) · Liderazgo ($40/p) · Atención al Cliente ($40/p)',
    priceCashUsd: 40,
    priceBcvUsd: 40,
    inscriptionUsd: 0,
    priceCashLabel: 'Desde $40 USD por participante',
    priceBcvLabel: 'Facturación Corporativa BCV / Divisas',
    reservationLabel: 'Simulador y Cotizador Instantáneo en la Web',
    coverImage: '/assets/aistudio/WhatsApp_Image_2026-11-16_at_11.35.23_AM__1__5114a17f.jpeg',
    highlights: [
      'Oratoria de Alto Impacto para Líderes y Equipos ($100 USD/participante)',
      'Liderazgo Estratégico y Comunicación Efectiva ($40 USD/participante)',
      'Atención al Cliente y Protocolo Comercial ($40 USD/participante)',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Formación Corporativa In-Company para Empresas', 'Venezuela'),
    accentColor: 'indigo',
  },
  'arma-tu-curso': {
    id: 'arma-tu-curso',
    viewKey: 'arma-tu-curso',
    title: 'Arma tu Curso de Oratoria Personalizado ($50/hora)',
    city: 'Caracas · Valencia · In-Company · Online',
    startDate: 'Tú eliges una o varias fechas en el calendario',
    schedule: 'Mínimo contratable: 2 horas · De 1 a 30 personas',
    venue: 'Sede AISO (Millennium Mall / La Viña), tu empresa u Online',
    duration: '$50 USD por hora (Mínimo 2 horas = $100 USD base)',
    priceCashUsd: 100,
    priceBcvUsd: 100,
    inscriptionUsd: 0,
    priceCashLabel: '$50/hora · Mínimo 2 horas = $100 USD (1 a 3 pers.)',
    priceBcvLabel: '$100 USD base a Tasa BCV (+$15 por pers. desde la 4.ª)',
    reservationLabel: 'El precio mínimo ($100) cubre de 1 a 3 personas sin variar',
    coverImage: '/assets/aistudio/definitivo_domingos__21__f6be11e1.png',
    highlights: [
      'Elige tus temas, fechas en el calendario y horario a tu medida',
      'Desliza la barra lineal de 1 a 30 personas y de 2 a 14 horas',
      'Presupuesto instantáneo y envío directo a WhatsApp',
    ],
    whatsappUrl: buildAisoWhatsAppUrl('Curso de Oratoria Personalizado (Arma tu Curso $50/h)', 'Caracas'),
    accentColor: 'emerald',
  },
};

const QUICK_SEARCH_CHIPS = [
  {
    label: 'Oratoria (7 Ene)',
    prompt: 'Quiero información del Curso de Oratoria 2027 que inicia el jueves 7 de enero',
    directId: 'oratoria-caracas',
  },
  {
    label: 'Ventas (9 Ene)',
    prompt: 'Quiero información del Curso de Ventas de Alto Impacto 2027',
    directId: 'ventas-only',
  },
  {
    label: 'Liderazgo (9 Ene)',
    prompt: 'Quiero información del Curso de Liderazgo de Alto Impacto 2027',
    directId: 'liderazgo-only',
  },
  {
    label: 'Community IA (10 Ene)',
    prompt: 'Quiero información de Community Manager IA Expert 2027',
    directId: 'cm-ia-only',
  },
  {
    label: 'Atención Cliente (14 Ene)',
    prompt: 'Quiero información de Atención al Cliente 2027 y sus 3 turnos',
    directId: 'atencion-only',
  },
  {
    label: 'Arma tu Curso ($50/h)',
    prompt: 'Quiero armar mi curso personalizado con fechas a medida y calculadora de personas',
    directId: 'arma-tu-curso',
  },
  {
    label: 'Preventa $100 / $130',
    prompt: 'Explícame los precios de preventa de Navidad 2027, sedes y guía gratis',
    directId: 'caracas-only',
  },
];

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  matchedCourseIds?: string[];
  primaryActionView?: string;
  primaryActionLabel?: string;
  suggestedPrompts?: string[];
}

function renderFormattedReply(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-extrabold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function AisoIAChatWidget({
  currentView,
  onNavigateView,
}: AisoIAChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [bcvRate, setBcvRate] = useState<number>(46.5);
  const [priceModeByCard, setPriceModeByCard] = useState<Record<string, 'cash' | 'bcv'>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-aiso-ia',
      role: 'assistant',
      text: '¡Hola! Soy **AISO IA**. Consulta nuestro calendario oficial **Enero 2027** en **Caracas y Valencia** (6 clases presenciales por curso · Preventa **$100 efectivo / $130 BCV** hasta el 25 de dic. 2026 + **guía gratis**): **Oratoria**, **Ventas de Alto Impacto**, **Liderazgo de Alto Impacto**, **Community Manager IA Expert** y **Atención al Cliente**:',
      matchedCourseIds: ['oratoria-caracas', 'ventas-only', 'cm-ia-only'],
      primaryActionView: 'oratoria-caracas',
      primaryActionLabel: 'Ir directo a Oratoria 2027 (7 de enero)',
      suggestedPrompts: [
        'Ver Ventas y Liderazgo de Alto Impacto (9 de enero)',
        '¿Qué incluye Community Manager IA Expert?',
        'Horarios de Atención al Cliente y Preventa $100 / $130',
      ],
    },
  ]);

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

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, [messages, isOpen, isLoading]);

  const handleGoToCourseView = (viewKey: string, courseTitle: string) => {
    recordSectionVisit(viewKey, `Navegación Directa desde AISO IA: ${courseTitle}`);
    if (viewKey === 'oratoria-caracas') {
      recordOratoriaCaracasMicroEvent(
        'view_module',
        `Navegación Directa desde AISO IA: ${courseTitle}`,
        100
      );
    }
    onNavigateView(viewKey);
    setIsOpen(false);
  };

  const toggleCardPriceMode = (cardKey: string, mode: 'cash' | 'bcv') => {
    setPriceModeByCard((prev) => ({
      ...prev,
      [cardKey]: mode,
    }));
  };

  const sendQueryToAisoIA = async (promptText: string) => {
    const cleanPrompt = promptText.trim();
    if (!cleanPrompt || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: cleanPrompt,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/aiso-ia/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: cleanPrompt,
          currentView,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('Error consultando AISO IA');
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        role: 'assistant',
        text:
          data.reply ||
          'Aquí tienes la información directa del programa que buscas en Academia AISO:',
        matchedCourseIds: Array.isArray(data.matchedCourseIds)
          ? data.matchedCourseIds
          : ['oratoria-caracas'],
        primaryActionView: data.primaryActionView || 'oratoria-caracas',
        primaryActionLabel: data.primaryActionLabel || 'Ir directo a la información',
        suggestedPrompts: Array.isArray(data.suggestedPrompts)
          ? data.suggestedPrompts
          : [],
      };

      if (
        assistantMsg.matchedCourseIds?.includes('oratoria-caracas') ||
        assistantMsg.primaryActionView === 'oratoria-caracas'
      ) {
        recordOratoriaCaracasMicroEvent(
          'view_module',
          `Consulta en AISO IA: ${cleanPrompt}`,
          100
        );
      }

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const fallbackMsg: ChatMessage = {
        id: `ai_fallback_${Date.now()}`,
        role: 'assistant',
        text: 'Aquí tienes el acceso directo a nuestros cursos oficiales **2027** en **Academia AISO** (Caracas y Valencia · Preventa **$100 efectivo / $130 BCV**):',
        matchedCourseIds: ['oratoria-caracas', 'ventas-only', 'liderazgo-only', 'cm-ia-only', 'atencion-only'],
        primaryActionView: 'oratoria-caracas',
        primaryActionLabel: 'Ir directo a Oratoria 2027',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQueryToAisoIA(inputValue);
  };

  if (currentView === 'admin') return null;

  return (
    <div
      id="aiso-ia-floating-root"
      className="fixed bottom-6 left-4 sm:left-6 z-40 flex flex-col items-start pointer-events-auto"
    >
      {/* CHAT WINDOW MODAL */}
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[430px] max-h-[82vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl shadow-indigo-950/20 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Top Header */}
          <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-sky-500 flex items-center justify-center shadow-sm shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-black tracking-tight text-white">
                    AISO IA
                  </h3>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    Acceso Directo
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  Pregunta y ve directo al curso, precios o WhatsApp
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Cerrar chat de AISO IA"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Course Chips Bar */}
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200/80 dark:border-slate-800 overflow-x-auto hide-scrollbar">
            <div className="flex items-center gap-1.5 min-w-max">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1 flex items-center gap-1">
                <Search className="w-3 h-3 text-indigo-500" />
                Ir rápido:
              </span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => sendQueryToAisoIA(chip.prompt)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200/90 dark:border-slate-700 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8FAFC] dark:bg-slate-950/50 max-h-[54vh]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                {/* Bubble */}
                <div
                  className={`max-w-[92%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white font-semibold rounded-br-sm shadow-2xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800 rounded-bl-sm shadow-2xs'
                  }`}
                >
                  {msg.role === 'assistant' ? (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        <Sparkles className="w-3 h-3" />
                        <span>Respuesta de AISO IA</span>
                      </div>
                      <p className="leading-relaxed">{renderFormattedReply(msg.text)}</p>
                    </div>
                  ) : (
                    msg.text
                  )}
                </div>

                {/* INTERACTIVE COURSE CARDS INSIDE ASSISTANT RESPONSE */}
                {msg.role === 'assistant' &&
                  Array.isArray(msg.matchedCourseIds) &&
                  msg.matchedCourseIds.length > 0 && (
                    <div className="w-full mt-2.5 space-y-2.5">
                      {msg.matchedCourseIds.map((courseId) => {
                        const card = COURSE_CARDS_CATALOG[courseId];
                        if (!card) return null;
                        const cardUniqueKey = `${msg.id}_${card.id}`;
                        const activePriceMode = priceModeByCard[cardUniqueKey] || 'cash';
                        const totalBcvBs = Math.round(card.priceBcvUsd * bcvRate).toLocaleString(
                          'es-VE'
                        );
                        const inscrBcvBs = Math.round(
                          card.inscriptionUsd * bcvRate
                        ).toLocaleString('es-VE');

                        return (
                          <div
                            key={cardUniqueKey}
                            data-course-id={card.id}
                            data-course-title={card.title}
                            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm overflow-hidden"
                          >
                            {/* Top Strip: Thumbnail + Title + City */}
                            <div className="p-3.5 flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-0.5">
                                  <span>{card.city}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="text-slate-500 dark:text-slate-400">
                                    {card.duration}
                                  </span>
                                </div>
                                <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                                  {card.title}
                                </h4>
                              </div>
                              <img
                                src={card.coverImage}
                                alt={card.title}
                                className="w-12 h-12 rounded-xl object-cover object-top border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                            </div>

                            {/* Quick Facts Grid */}
                            <div className="p-3 bg-slate-50/70 dark:bg-slate-950/40 space-y-1.5 text-[11px]">
                              <div className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
                                <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                                <span>
                                  <strong className="font-bold">Inicio:</strong> {card.startDate}
                                </span>
                              </div>
                              <div className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
                                <Clock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                                <span>
                                  <strong className="font-bold">Horario:</strong> {card.schedule}
                                </span>
                              </div>
                              <div className="flex items-start gap-2 text-slate-700 dark:text-slate-200">
                                <MapPin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                                <span>
                                  <strong className="font-bold">Sede:</strong> {card.venue}
                                </span>
                              </div>
                            </div>

                            {/* Interactive Price Switcher (Efectivo vs Tasa BCV) */}
                            <div className="px-3.5 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                  <DollarSign className="w-3 h-3 text-emerald-500" />
                                  Inversión y Reserva:
                                </span>
                                <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700">
                                  <button
                                    type="button"
                                    onClick={() => toggleCardPriceMode(cardUniqueKey, 'cash')}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition-all cursor-pointer ${
                                      activePriceMode === 'cash'
                                        ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-2xs'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    Efectivo $
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleCardPriceMode(cardUniqueKey, 'bcv')}
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition-all cursor-pointer ${
                                      activePriceMode === 'bcv'
                                        ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-400 shadow-2xs'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  >
                                    Tasa BCV
                                  </button>
                                </div>
                              </div>

                              {activePriceMode === 'cash' ? (
                                <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/60">
                                  <div className="text-xs font-black text-emerald-900 dark:text-emerald-300">
                                    {card.priceCashLabel}
                                  </div>
                                  <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                                    {card.reservationLabel}
                                    {card.inscriptionUsd > 0 ? ` (~Bs. ${inscrBcvBs} BCV)` : ''}
                                  </div>
                                </div>
                              ) : (
                                <div className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/60">
                                  <div className="text-xs font-black text-indigo-900 dark:text-indigo-300">
                                    {card.priceBcvLabel} (~Bs. {totalBcvBs})
                                  </div>
                                  <div className="text-[10px] font-semibold text-indigo-700 dark:text-indigo-400 mt-0.5">
                                    Tasa BCV activa: Bs. {bcvRate.toFixed(2)}/$ ·{' '}
                                    {card.reservationLabel}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Direct Action Buttons: Ver Curso + WhatsApp Directo */}
                            <div className="p-3 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleGoToCourseView(card.viewKey, card.title)}
                                className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                              >
                                <span>Abrir Página del Curso</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>

                              <a
                                href={card.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  recordWhatsAppClick(
                                    card.viewKey,
                                    `WhatsApp Directo desde AISO IA: ${card.title}`,
                                    card.title
                                  );
                                }}
                                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors inline-flex items-center justify-center gap-1.5 shrink-0 shadow-2xs"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                {/* Primary Direct Navigation Button if view is general (e.g. verification / workshops) */}
                {msg.role === 'assistant' &&
                  msg.primaryActionView &&
                  !COURSE_CARDS_CATALOG[msg.primaryActionView] && (
                    <button
                      type="button"
                      onClick={() =>
                        handleGoToCourseView(
                          msg.primaryActionView!,
                          msg.primaryActionLabel || msg.primaryActionView!
                        )
                      }
                      className="mt-2.5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-extrabold transition-colors cursor-pointer shadow-2xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{msg.primaryActionLabel || 'Ir directo a esta sección'}</span>
                    </button>
                  )}

                {/* Suggested Follow-up Prompts */}
                {msg.role === 'assistant' &&
                  Array.isArray(msg.suggestedPrompts) &&
                  msg.suggestedPrompts.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {msg.suggestedPrompts.map((sPrompt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => sendQueryToAisoIA(sPrompt)}
                          className="text-left px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/70 text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          {sPrompt} →
                        </button>
                      ))}
                    </div>
                  )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit text-xs font-bold text-slate-500 dark:text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                <span>AISO IA está buscando la información exacta...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200/90 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Escribe qué curso, sede o precio buscas..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Buscar</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* FLOATING TRIGGER BUTTON */}
      <button
        id="aiso-ia-floating-trigger"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Abrir asistente inteligente AISO IA"
        className="group relative flex items-center gap-2.5 px-4 py-3 sm:px-5 sm:py-3.5 rounded-full bg-slate-950 hover:bg-indigo-950 text-white border-2 border-indigo-500/80 shadow-xl shadow-indigo-950/25 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-sky-500 text-white shrink-0">
          <Sparkles className="w-4 h-4" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950" />
        </span>

        <div className="text-left pr-1">
          <span className="block text-xs sm:text-sm font-black tracking-tight leading-none text-white">
            AISO IA
          </span>
          <span className="block text-[10px] font-semibold text-indigo-200 mt-0.5 leading-none">
            {isOpen ? 'Cerrar buscador' : '¿Qué curso buscas?'}
          </span>
        </div>
      </button>
    </div>
  );
}
