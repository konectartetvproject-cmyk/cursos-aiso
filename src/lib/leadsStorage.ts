import { coursesData } from '../data/coursesData';

export const ACADEMY_NOTIFICATION_EMAIL = 'academyaiso@icloud.com';
export const AISO_OFFICIAL_WHATSAPP_PHONE = '584144036175';
export const AISO_OFFICIAL_WHATSAPP_SHORTLINK = 'https://wa.me/message/IIBLPHIKQJIIE1';

export interface AdminRegistrationRecord {
  id: string;
  dbId?: number;
  nombre: string;
  cedula?: string;
  correo: string;
  telefono: string;
  ciudad: string;
  taller: string;
  sede?: string;
  duracion?: string;
  fechaInicio?: string;
  horario?: string;
  modalidadPago: string;
  precioEfectivo?: string;
  notaReserva?: string;
  origen: string;
  estado: 'nuevo' | 'contactado' | 'inscrito';
  notas?: string;
  emailNotifiedTo?: string;
  createdAt: string;
  syncedToCloud?: boolean;
}

export interface AdminInquiryRecord {
  id: string;
  dbId?: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  preferredContact?: string;
  message: string;
  estado: 'nuevo' | 'respondido';
  createdAt: string;
  syncedToCloud?: boolean;
}

export interface AdminSubscriberRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  visitorId?: string;
  type: 'section_view' | 'whatsapp_click' | 'checkout_click';
  section: string;
  sectionLabel: string;
  buttonLabel?: string;
  createdAt: string;
}

export interface VisitorProfileSummary {
  visitorId: string;
  shortCode: string;
  firstSeen: string;
  lastSeen: string;
  sectionsVisited: string[];
  totalViews: number;
  whatsappClicks: number;
  checkoutClicks: number;
}

export interface AnalyticsSummary {
  uniqueVisitors: number;
  uniqueVisitorsToday: number;
  uniqueVisitorsLast7Days: number;
  uniqueWhatsAppClickers: number;
  totalWhatsAppClicks: number;
  totalCheckoutClicks: number;
  totalSectionViews: number;
  totalAllInteractions: number;
  sectionViewsByKey: Record<string, number>;
  uniqueVisitorsBySection: Record<string, number>;
  whatsappClicksBySection: Record<string, number>;
  checkoutClicksBySection: Record<string, number>;
  recentEvents: AnalyticsEvent[];
  visitorDirectory: VisitorProfileSummary[];
}

export const SECTION_LABELS: Record<string, string> = {
  home: 'Inicio / Portada Principal (Preventa 2027)',
  'arma-tu-curso': 'Configurador: Arma tu Curso de Oratoria (?curso=arma-tu-curso)',
  'ventas-only': 'Curso Exclusivo 2027: Ventas de Alto Impacto (?curso=ventas)',
  'liderazgo-only': 'Curso Exclusivo 2027: Liderazgo de Alto Impacto (?curso=liderazgo)',
  'cm-ia-only': 'Curso Exclusivo 2027: Community Manager IA Expert (?curso=community-manager-ia)',
  'ia-only': 'Curso Exclusivo 2027: Community Manager IA Expert (?curso=ia)',
  'oratoria-caracas': 'Curso Exclusivo 2027: Oratoria Caracas y Valencia (?curso=oratoria-caracas)',
  'oratoria-valencia': 'Curso Exclusivo 2027: Oratoria Valencia Auditorio AISO (?curso=oratoria-valencia)',
  'oratoria-only': 'Curso Exclusivo 2027: Oratoria General (?curso=oratoria)',
  'atencion-only': 'Curso Exclusivo 2027: Atención al Cliente (?curso=atencion)',
  'etiqueta-only': 'Curso Exclusivo: Etiqueta y Protocolo Barinas (?curso=etiqueta)',
  'caracas-only': 'Cursos Exclusivos 2027: Sede Caracas (?sede=caracas)',
  'instagram-bio': 'Enlace Perfil de Instagram (?ig=aiso)',
  workshops: 'Catálogo General de Cursos 2027 (#talleres)',
  registration: 'Formulario de Inscripciones (#inscripciones)',
  corporate: 'Formación Corporativa Empresas (#corporativo)',
  about: 'Metodología AISO (#nosotros)',
  contact: 'Contacto y Sedes (#contacto)',
  faq: 'Preguntas Frecuentes (#faq)',
  testimonials: 'Testimonios (#testimonios)',
  students: 'Portal de Estudiantes: Oratoria',
  'students-ia': 'Portal de Estudiantes: Community Manager IA',
  verification: 'Validación de Certificados',
  privacy: 'Política de Privacidad',
};

export function getSectionLabel(sectionKey: string): string {
  return SECTION_LABELS[sectionKey] || sectionKey;
}

/**
 * Resolves the specific individual course section key ('ventas-only', 'liderazgo-only', 'cm-ia-only',
 * 'ia-only', 'oratoria-caracas', 'oratoria-valencia', 'atencion-only', 'etiqueta-only',
 * 'caracas-only', 'instagram-bio', 'corporate', 'arma-tu-curso')
 * from a course ID, course title, or WhatsApp URL text.
 */
export function resolveCourseSectionKey(
  courseHint?: string,
  fallbackSection: string = 'home'
): string {
  if (!courseHint) return fallbackSection;
  let decoded = courseHint;
  try {
    decoded = decodeURIComponent(courseHint);
  } catch {
    decoded = courseHint;
  }
  const q = decoded.toLowerCase();

  if (
    q.includes('arma-tu-curso') ||
    q.includes('arma tu curso') ||
    q.includes('armé mi curso') ||
    q.includes('arme mi curso') ||
    q.includes('curso personalizado')
  ) {
    return 'arma-tu-curso';
  }

  if (
    q.includes('barinas-etiqueta') ||
    q.includes('etiqueta-only') ||
    q.includes('etiqueta') ||
    q.includes('protocolo') ||
    q.includes('eduardo salguero') ||
    q.includes('hotel bristol') ||
    q === 'barinas'
  ) {
    return 'etiqueta-only';
  }

  if (
    q.includes('ventas-2027') ||
    q.includes('ventas-only') ||
    q.includes('ventas de alto impacto') ||
    q.includes('curso=ventas') ||
    q === 'ventas'
  ) {
    return 'ventas-only';
  }

  if (
    q.includes('liderazgo-2027') ||
    q.includes('liderazgo-only') ||
    q.includes('liderazgo de alto impacto') ||
    q.includes('curso=liderazgo') ||
    q === 'liderazgo'
  ) {
    return 'liderazgo-only';
  }

  if (
    q.includes('community-ia-2027') ||
    q.includes('cm-ia-only') ||
    q.includes('community manager') ||
    q.includes('community-manager-ia') ||
    q.includes('community-ia')
  ) {
    return 'cm-ia-only';
  }

  if (
    q.includes('caracas-ia') ||
    q.includes('inteligencia artificial') ||
    q.includes('curso de ia') ||
    q.includes('curso=ia') ||
    q === 'ia' ||
    q === 'ia-only'
  ) {
    return 'ia-only';
  }

  if (
    q.includes('valencia-oratoria') ||
    q.includes('oratoria-valencia') ||
    (q.includes('oratoria') && q.includes('valencia'))
  ) {
    return 'oratoria-valencia';
  }

  if (
    q.includes('oratoria-2027') ||
    q.includes('caracas-oratoria') ||
    q.includes('oratoria-caracas') ||
    (q.includes('oratoria') && q.includes('caracas')) ||
    q === 'oratoria'
  ) {
    return 'oratoria-caracas';
  }

  if (
    q.includes('atencion-2027') ||
    q.includes('caracas-atencion') ||
    q.includes('valencia-atencion') ||
    q.includes('atencion-only') ||
    q.includes('atención al cliente') ||
    q.includes('atencion al cliente') ||
    q === 'atencion'
  ) {
    return 'atencion-only';
  }

  if (
    q.includes('sede=caracas') ||
    q.includes('caracas-only') ||
    q.includes('sede exclusiva caracas') ||
    q.includes('cursos presenciales sede caracas')
  ) {
    return 'caracas-only';
  }

  if (q.includes('corporativ') || q.includes('in-company')) {
    return 'corporate';
  }

  if (q.includes('ig=aiso') || q.includes('instagram-bio')) {
    return 'instagram-bio';
  }

  return fallbackSection;
}

const REG_STORAGE_KEY = 'aiso_admin_registrations_v1';
const INQ_STORAGE_KEY = 'aiso_admin_inquiries_v1';
const SUB_STORAGE_KEY = 'aiso_admin_subscribers_v1';
const STATUS_MAP_KEY = 'aiso_admin_status_overrides_v1';
const ANALYTICS_EVENTS_KEY = 'aiso_admin_analytics_events_v1';
const VISITOR_ID_STORAGE_KEY = 'aiso_unique_visitor_id_v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'server_visitor';
  let existing = localStorage.getItem(VISITOR_ID_STORAGE_KEY);
  if (!existing) {
    existing = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem(VISITOR_ID_STORAGE_KEY, existing);
  }
  return existing;
}

export function getLocalAnalyticsEvents(): AnalyticsEvent[] {
  if (typeof window === 'undefined') return [];
  return safeParse<AnalyticsEvent[]>(localStorage.getItem(ANALYTICS_EVENTS_KEY), []);
}

function saveLocalAnalyticsEvent(event: AnalyticsEvent) {
  if (typeof window === 'undefined') return;
  const existing = getLocalAnalyticsEvents();
  const updated = [event, ...existing].slice(0, 3000);
  localStorage.setItem(ANALYTICS_EVENTS_KEY, JSON.stringify(updated));
  try {
    window.dispatchEvent(new CustomEvent('aiso-analytics-updated', { detail: event }));
  } catch {
    // Ignore
  }
}

const META_USER_DATA_KEY = 'aiso_meta_user_data_v1';
const META_FBC_KEY = 'aiso_meta_fbc_v1';
const META_PIXEL_ID = '1477529244259900';

export interface MetaCourseCatalogMeta {
  content_ids: string[];
  content_name: string;
  content_category: string;
  content_type: 'product';
  value: number;
  currency: 'USD';
  sede?: string;
  fecha_inicio?: string;
  horario?: string;
}

export function getMetaCourseCatalogParams(sectionOrCourseKey: string): MetaCourseCatalogMeta {
  const resolved = resolveCourseSectionKey(sectionOrCourseKey, sectionOrCourseKey || 'home');
  if (resolved === 'arma-tu-curso') {
    return {
      content_ids: ['oratoria-2027', 'arma-tu-curso'],
      content_name:
        'Arma tu Curso de Oratoria Personalizado ($50 USD/hora · Mínimo 2 horas · 1 a 30 personas)',
      content_category: 'oratoria-caracas',
      content_type: 'product',
      value: 100,
      currency: 'USD',
      sede: 'C.C. Millennium Mall Caracas / Urb. La Viña Auditorio AISO Valencia / In-Company / Online',
      fecha_inicio: 'Fechas a elección en Calendario Interactivo',
      horario: 'Horario personalizado (Mínimo 2 horas a $50/h)',
    };
  }
  if (resolved === 'oratoria-caracas') {
    return {
      content_ids: ['oratoria-2027'],
      content_name:
        'Curso de Oratoria 2027 · Caracas y Valencia (Inicia Jueves 7 de enero de 2027)',
      content_category: 'oratoria-caracas',
      content_type: 'product',
      value: 100,
      currency: 'USD',
      sede: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
      fecha_inicio: 'Jueves 7 de enero de 2027',
      horario: 'Martes y jueves de 9:30 a.m. a 1:00 p.m. (21 horas)',
    };
  }
  if (resolved === 'ventas-only') {
    return {
      content_ids: ['ventas-2027'],
      content_name: 'Ventas de Alto Impacto 2027 · Caracas y Valencia (Inicia Sábado 9 de enero)',
      content_category: 'ventas-only',
      content_type: 'product',
      value: 100,
      currency: 'USD',
      sede: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
      fecha_inicio: 'Sábado 9 de enero de 2027',
      horario: '6 sábados de 9:30 a.m. a 1:00 p.m. (21 horas)',
    };
  }
  if (resolved === 'liderazgo-only') {
    return {
      content_ids: ['liderazgo-2027'],
      content_name: 'Liderazgo de Alto Impacto 2027 · Caracas y Valencia (Inicia Sábado 9 de enero)',
      content_category: 'liderazgo-only',
      content_type: 'product',
      value: 100,
      currency: 'USD',
      sede: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
      fecha_inicio: 'Sábado 9 de enero de 2027',
      horario: '6 sábados de 2:00 p.m. a 6:00 p.m. (24 horas)',
    };
  }
  if (resolved === 'ia-only' || resolved === 'cm-ia-only') {
    return {
      content_ids: ['community-ia-2027'],
      content_name: 'Community Manager IA Expert de Alto Impacto 2027 · Caracas y Valencia',
      content_category: 'cm-ia-only',
      content_type: 'product',
      value: 100,
      currency: 'USD',
      sede: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
      fecha_inicio: 'Domingo 10 de enero de 2027',
      horario: '6 domingos de 9:30 a.m. a 1:00 p.m. (21 horas)',
    };
  }
  if (resolved === 'oratoria-valencia') {
    return {
      content_ids: ['oratoria-2027'],
      content_name: 'Curso de Oratoria 2027 en Valencia · Urb. La Viña Auditorio AISO',
      content_category: 'oratoria-valencia',
      content_type: 'product',
      value: 100,
      currency: 'USD',
      sede: 'Urb. La Viña, Auditorio AISO · Valencia',
      fecha_inicio: 'Jueves 7 de enero de 2027',
      horario: 'Martes y jueves de 9:30 a.m. a 1:00 p.m.',
    };
  }
  if (resolved === 'atencion-only') {
    return {
      content_ids: ['atencion-2027'],
      content_name: 'Curso de Atención al Cliente 2027 · Caracas y Valencia (Inicia 14 de enero)',
      content_category: 'atencion-only',
      content_type: 'product',
      value: 100,
      currency: 'USD',
      sede: 'C.C. Millennium Mall (Caracas) · Urb. La Viña Auditorio AISO (Valencia)',
      fecha_inicio: 'Jueves 14 de enero de 2027',
      horario: '6 jueves · Turnos Mañana, Tarde o Noche',
    };
  }
  if (resolved === 'etiqueta-only') {
    return {
      content_ids: ['barinas-etiqueta'],
      content_name: 'Clase de Introducción a la Etiqueta y al Protocolo (Barinas)',
      content_category: 'etiqueta-only',
      content_type: 'product',
      value: 30,
      currency: 'USD',
    };
  }
  if (resolved === 'caracas-only') {
    return {
      content_ids: ['oratoria-2027', 'ventas-2027', 'liderazgo-2027', 'community-ia-2027', 'atencion-2027'],
      content_name: 'Cursos Presenciales 2027 Sede Caracas · C.C. Millennium Mall',
      content_category: 'caracas-only',
      content_type: 'product',
      value: 100,
      currency: 'USD',
    };
  }
  return {
    content_ids: [resolved],
    content_name: getSectionLabel(resolved),
    content_category: resolved,
    content_type: 'product',
    value: 100,
    currency: 'USD',
  };
}

function readBrowserCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : undefined;
}

export function getMetaBrowserIdentifiers(): {
  fbp?: string;
  fbc?: string;
  visitorId: string;
  pageUrl: string;
  email?: string;
  phone?: string;
  fullName?: string;
  city?: string;
} {
  const visitorId = getOrCreateVisitorId();
  if (typeof window === 'undefined') {
    return { visitorId, pageUrl: 'https://www.aiso.website/' };
  }

  let fbc = readBrowserCookie('_fbc') || localStorage.getItem(META_FBC_KEY) || undefined;
  try {
    const params = new URLSearchParams(window.location.search);
    const fbclid = params.get('fbclid');
    if (fbclid && !fbc) {
      fbc = `fb.1.${Date.now()}.${fbclid}`;
      localStorage.setItem(META_FBC_KEY, fbc);
      document.cookie = `_fbc=${fbc}; path=/; max-age=7776000; SameSite=Lax`;
    }
  } catch {
    // Ignore
  }

  const fbp = readBrowserCookie('_fbp');
  const savedUser = safeParse<{
    em?: string;
    ph?: string;
    fn?: string;
    ln?: string;
    fullName?: string;
    ct?: string;
  }>(localStorage.getItem(META_USER_DATA_KEY), {});

  return {
    fbp,
    fbc,
    visitorId,
    pageUrl: window.location.href,
    email: savedUser.em,
    phone: savedUser.ph,
    fullName:
      savedUser.fullName ||
      [savedUser.fn, savedUser.ln].filter(Boolean).join(' ') ||
      undefined,
    city: savedUser.ct,
  };
}

export function syncMetaAdvancedMatching(userData: {
  email?: string;
  phone?: string;
  nombre?: string;
  ciudad?: string;
}) {
  if (typeof window === 'undefined') return;
  try {
    const current = safeParse<Record<string, string>>(
      localStorage.getItem(META_USER_DATA_KEY),
      {}
    );
    if (userData.email && userData.email.trim().includes('@')) {
      current.em = userData.email.trim().toLowerCase();
    }
    if (userData.phone && userData.phone.replace(/\D/g, '').length >= 7) {
      let digits = userData.phone.replace(/\D/g, '');
      if (digits.startsWith('0') && digits.length === 11) {
        digits = '58' + digits.slice(1);
      } else if (digits.length === 10 && /^(412|414|424|416|426)/.test(digits)) {
        digits = '58' + digits;
      }
      current.ph = digits;
    }
    if (userData.nombre && userData.nombre.trim()) {
      const parts = userData.nombre.trim().toLowerCase().split(/\s+/);
      current.fn = parts[0];
      if (parts.length > 1) {
        current.ln = parts.slice(1).join(' ');
      }
      current.fullName = userData.nombre.trim();
    }
    if (userData.ciudad && userData.ciudad.trim()) {
      current.ct = userData.ciudad.trim().toLowerCase();
    } else if (!current.ct) {
      current.ct = 'caracas';
    }
    current.country = 've';
    current.external_id = getOrCreateVisitorId();

    localStorage.setItem(META_USER_DATA_KEY, JSON.stringify(current));

    const fbq = (window as any).fbq;
    if (typeof fbq === 'function') {
      fbq('init', META_PIXEL_ID, {
        em: current.em,
        ph: current.ph,
        fn: current.fn,
        ln: current.ln,
        ct: current.ct,
        country: 've',
        external_id: current.external_id,
      });
    }
  } catch {
    // Ignore
  }
}

function triggerMetaBrowserEvent(
  eventName:
    | 'PageView'
    | 'ViewContent'
    | 'Contact'
    | 'InitiateCheckout'
    | 'AddToCart'
    | 'CustomizeProduct'
    | 'CompleteRegistration'
    | 'Lead',
  params: Record<string, any>,
  eventId: string,
  customEventName?: string
) {
  if (typeof window === 'undefined') return;
  const fbq = (window as any).fbq;
  if (typeof fbq === 'function') {
    try {
      fbq('track', eventName, params, { eventID: eventId });
      if (customEventName) {
        fbq('trackCustom', customEventName, params, { eventID: `${eventId}_custom` });
      }
    } catch {
      // Ignore fbq errors
    }
  }
}

export function recordOratoriaCaracasMicroEvent(
  actionType:
    | 'select_plan'
    | 'view_module'
    | 'select_profile'
    | 'start_form'
    | 'open_checkout'
    | 'share_link',
  detail: string,
  valueUsd: number = 100
) {
  if (typeof window === 'undefined') return;
  const catalog = getMetaCourseCatalogParams('oratoria-caracas');
  const metaIds = getMetaBrowserIdentifiers();
  const eventId = `evt_ora_ccs_${actionType}_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;

  const standardEvent:
    | 'AddToCart'
    | 'ViewContent'
    | 'CustomizeProduct'
    | 'InitiateCheckout' =
    actionType === 'select_plan'
      ? 'AddToCart'
      : actionType === 'open_checkout' || actionType === 'start_form'
      ? 'InitiateCheckout'
      : actionType === 'select_profile'
      ? 'CustomizeProduct'
      : 'ViewContent';

  const customEventName =
    actionType === 'select_plan'
      ? 'OratoriaCaracas_SelectPlan'
      : actionType === 'view_module'
      ? 'OratoriaCaracas_ViewModule'
      : actionType === 'select_profile'
      ? 'OratoriaCaracas_SelectProfile'
      : actionType === 'open_checkout'
      ? 'OratoriaCaracas_InitiateCheckout'
      : 'OratoriaCaracas_Engagement';

  const richParams = {
    ...catalog,
    value: valueUsd,
    action_type: actionType,
    interaction_detail: detail,
  };

  triggerMetaBrowserEvent(standardEvent, richParams, eventId, customEventName);

  try {
    fetch('/api/conversions/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventName: standardEvent === 'AddToCart' || standardEvent === 'InitiateCheckout' ? 'InitiateCheckout' : 'ViewContent',
        eventId,
        eventSourceUrl: metaIds.pageUrl,
        fbp: metaIds.fbp,
        fbc: metaIds.fbc,
        externalId: metaIds.visitorId,
        email: metaIds.email,
        phone: metaIds.phone,
        fullName: metaIds.fullName,
        city: metaIds.city || 'Caracas',
        contentIds: catalog.content_ids,
        contentName: `${catalog.content_name} — ${detail}`,
        contentCategory: 'oratoria-caracas',
        value: valueUsd,
        currency: 'USD',
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

function dispatchEventToServer(event: AnalyticsEvent): Promise<void> {
  const catalog = getMetaCourseCatalogParams(event.section);
  const metaIds = getMetaBrowserIdentifiers();
  const isOratoriaCaracas = event.section === 'oratoria-caracas';

  const enrichedPayload = JSON.stringify({
    ...event,
    pageUrl: metaIds.pageUrl,
    fbp: metaIds.fbp,
    fbc: metaIds.fbc,
    email: metaIds.email,
    phone: metaIds.phone,
    fullName: metaIds.fullName,
    city: isOratoriaCaracas ? 'Caracas' : metaIds.city,
    contentIds: catalog.content_ids,
    value: catalog.value,
    currency: catalog.currency,
  });

  const richMetaParams = {
    ...catalog,
    content_name: event.buttonLabel
      ? `${catalog.content_name} (${event.buttonLabel})`
      : catalog.content_name,
    section_key: event.section,
  };

  // Fire synchronized Meta Pixel event with matching eventID for CAPI deduplication
  if (event.type === 'whatsapp_click') {
    triggerMetaBrowserEvent(
      'Contact',
      richMetaParams,
      event.id,
      isOratoriaCaracas ? 'OratoriaCaracas_WhatsAppLead' : undefined
    );
    // Also fire Lead event so Meta campaigns optimized for Leads receive WhatsApp conversions
    triggerMetaBrowserEvent('Lead', richMetaParams, `${event.id}_lead`);
  } else if (event.type === 'checkout_click') {
    triggerMetaBrowserEvent(
      'InitiateCheckout',
      richMetaParams,
      event.id,
      isOratoriaCaracas ? 'OratoriaCaracas_InitiateCheckout' : undefined
    );
    triggerMetaBrowserEvent('AddToCart', richMetaParams, `${event.id}_cart`);
  } else {
    // Virtual SPA route view: fire PageView + ViewContent
    if (typeof window !== 'undefined' && typeof (window as any).fbq === 'function') {
      try {
        (window as any).fbq('track', 'PageView');
      } catch {
        // Ignore
      }
    }
    triggerMetaBrowserEvent(
      'ViewContent',
      richMetaParams,
      event.id,
      isOratoriaCaracas ? 'OratoriaCaracas_ViewContent' : undefined
    );
  }

  // Also queue sendBeacon for WhatsApp clicks as a backup in case the browser switches apps
  if (
    event.type === 'whatsapp_click' &&
    typeof navigator !== 'undefined' &&
    typeof navigator.sendBeacon === 'function'
  ) {
    try {
      const blob = new Blob([enrichedPayload], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/event', blob);
    } catch {
      // Ignore beacon error, fetch below handles primary delivery
    }
  }

  // Always send immediate fetch with keepalive: true so Cloud SQL & CAPI record the event right away
  try {
    return fetch('/api/analytics/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: enrichedPayload,
      keepalive: true,
    })
      .then(() => {})
      .catch(() => {
        if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
          try {
            const blob = new Blob([enrichedPayload], { type: 'application/json' });
            navigator.sendBeacon('/api/analytics/event', blob);
          } catch {
            // Ignore
          }
        }
      });
  } catch {
    return Promise.resolve();
  }
}

let lastRecordedSignature = '';
let lastRecordedTimestamp = 0;

function isSameSyntheticEvent(signature: string, windowMs = 60): boolean {
  const now = Date.now();
  if (signature === lastRecordedSignature && now - lastRecordedTimestamp < windowMs) {
    return true;
  }
  lastRecordedSignature = signature;
  lastRecordedTimestamp = now;
  return false;
}

export function recordSectionVisit(sectionKey: string, buttonLabel?: string): Promise<void> {
  if (!sectionKey || sectionKey === 'admin') return Promise.resolve();
  const resolvedSection = resolveCourseSectionKey(sectionKey, sectionKey);
  if (isSameSyntheticEvent(`view:${resolvedSection}:${buttonLabel || ''}`, 60)) {
    return Promise.resolve();
  }
  const visitorId = getOrCreateVisitorId();
  const event: AnalyticsEvent = {
    id: `evt_view_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    visitorId,
    type: 'section_view',
    section: resolvedSection,
    sectionLabel: getSectionLabel(resolvedSection),
    buttonLabel: buttonLabel ? buttonLabel.trim().slice(0, 80) : undefined,
    createdAt: new Date().toISOString(),
  };
  saveLocalAnalyticsEvent(event);
  return dispatchEventToServer(event);
}

export function recordWhatsAppClick(
  sectionKey: string,
  buttonLabel?: string,
  courseHint?: string
): Promise<void> {
  if (sectionKey === 'admin') return Promise.resolve();
  const cleanSection = resolveCourseSectionKey(
    courseHint || buttonLabel || sectionKey,
    sectionKey || 'home'
  );
  if (isSameSyntheticEvent(`wa:${cleanSection}:${buttonLabel || ''}`, 60)) {
    return Promise.resolve();
  }
  const visitorId = getOrCreateVisitorId();
  const event: AnalyticsEvent = {
    id: `evt_wa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    visitorId,
    type: 'whatsapp_click',
    section: cleanSection,
    sectionLabel: getSectionLabel(cleanSection),
    buttonLabel: (buttonLabel || 'Escribir por WhatsApp').trim().slice(0, 80),
    createdAt: new Date().toISOString(),
  };
  saveLocalAnalyticsEvent(event);
  return dispatchEventToServer(event);
}

export function recordWebCheckoutClick(
  sectionKey: string,
  buttonLabel?: string,
  courseHint?: string
): Promise<void> {
  if (sectionKey === 'admin') return Promise.resolve();
  const cleanSection = resolveCourseSectionKey(
    courseHint || buttonLabel || sectionKey,
    sectionKey || 'home'
  );
  if (isSameSyntheticEvent(`pay:${cleanSection}:${buttonLabel || ''}`, 60)) {
    return Promise.resolve();
  }
  const visitorId = getOrCreateVisitorId();
  const event: AnalyticsEvent = {
    id: `evt_pay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    visitorId,
    type: 'checkout_click',
    section: cleanSection,
    sectionLabel: getSectionLabel(cleanSection),
    buttonLabel: (buttonLabel || 'Comprar Ahora en la Web').trim().slice(0, 80),
    createdAt: new Date().toISOString(),
  };
  saveLocalAnalyticsEvent(event);
  return dispatchEventToServer(event);
}


/**
 * Infers a deterministic visitor key for legacy events that were recorded before visitorId existed,
 * grouping events within 30-minute windows so historical visits are also accurately counted as people.
 */
function resolveEventVisitorKey(ev: AnalyticsEvent): string {
  if (ev.visitorId && ev.visitorId.trim()) {
    return ev.visitorId.trim();
  }
  const ts = new Date(ev.createdAt).getTime();
  if (!isNaN(ts)) {
    const windowBucket = Math.floor(ts / (30 * 60 * 1000));
    return `legacy_person_${windowBucket}`;
  }
  return `legacy_${ev.id}`;
}

export async function fetchCombinedAnalyticsSummary(): Promise<AnalyticsSummary> {
  const localEvents = getLocalAnalyticsEvents();
  let serverEvents: AnalyticsEvent[] = [];

  try {
    const res = await fetch(`/api/analytics/summary?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.events)) {
        serverEvents = data.events;
      }
    }
  } catch {
    // Fallback to local events
  }

  // Push any local-only events to the server DB so all devices see the exact same counts
  const serverIds = new Set(serverEvents.map((e) => e.id));
  for (const locEv of localEvents.slice(0, 150)) {
    if (locEv && locEv.id && !serverIds.has(locEv.id)) {
      dispatchEventToServer(locEv);
    }
  }

  // Merge by unique event ID
  const map = new Map<string, AnalyticsEvent>();
  for (const ev of [...serverEvents, ...localEvents]) {
    if (ev && ev.id && !map.has(ev.id)) {
      const normalizedSection = resolveCourseSectionKey(
        `${ev.section} ${ev.buttonLabel || ''} ${ev.sectionLabel || ''}`,
        ev.section
      );
      map.set(ev.id, {
        ...ev,
        section: normalizedSection,
        sectionLabel: getSectionLabel(normalizedSection),
      });
    }
  }


  const allEvents = Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const sectionViewsByKey: Record<string, number> = {};
  const whatsappClicksBySection: Record<string, number> = {};
  const checkoutClicksBySection: Record<string, number> = {};
  const sectionUniqueSets: Record<string, Set<string>> = {};

  const allUniqueVisitorsSet = new Set<string>();
  const todayUniqueVisitorsSet = new Set<string>();
  const last7DaysUniqueVisitorsSet = new Set<string>();
  const uniqueWhatsAppClickersSet = new Set<string>();

  const visitorProfilesMap = new Map<
    string,
    {
      visitorId: string;
      firstSeen: string;
      lastSeen: string;
      sectionsSet: Set<string>;
      totalViews: number;
      whatsappClicks: number;
      checkoutClicks: number;
    }
  >();

  const now = new Date();
  const todayDateStr = now.toLocaleDateString('es-VE');
  const sevenDaysAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  let totalWhatsAppClicks = 0;
  let totalCheckoutClicks = 0;
  let totalSectionViews = 0;

  for (const ev of allEvents) {
    const vKey = resolveEventVisitorKey(ev);
    allUniqueVisitorsSet.add(vKey);

    const evDate = new Date(ev.createdAt);
    const evTimeMs = evDate.getTime();
    if (!isNaN(evTimeMs)) {
      if (evDate.toLocaleDateString('es-VE') === todayDateStr) {
        todayUniqueVisitorsSet.add(vKey);
      }
      if (evTimeMs >= sevenDaysAgoMs) {
        last7DaysUniqueVisitorsSet.add(vKey);
      }
    }

    let profile = visitorProfilesMap.get(vKey);
    if (!profile) {
      profile = {
        visitorId: vKey,
        firstSeen: ev.createdAt,
        lastSeen: ev.createdAt,
        sectionsSet: new Set<string>(),
        totalViews: 0,
        whatsappClicks: 0,
        checkoutClicks: 0,
      };
      visitorProfilesMap.set(vKey, profile);
    } else {
      if (new Date(ev.createdAt).getTime() < new Date(profile.firstSeen).getTime()) {
        profile.firstSeen = ev.createdAt;
      }
      if (new Date(ev.createdAt).getTime() > new Date(profile.lastSeen).getTime()) {
        profile.lastSeen = ev.createdAt;
      }
    }

    profile.sectionsSet.add(ev.section);

    if (!sectionUniqueSets[ev.section]) {
      sectionUniqueSets[ev.section] = new Set<string>();
    }
    sectionUniqueSets[ev.section].add(vKey);

    if (ev.type === 'section_view') {
      totalSectionViews += 1;
      profile.totalViews += 1;
      sectionViewsByKey[ev.section] = (sectionViewsByKey[ev.section] || 0) + 1;
    } else if (ev.type === 'whatsapp_click') {
      totalWhatsAppClicks += 1;
      profile.whatsappClicks += 1;
      uniqueWhatsAppClickersSet.add(vKey);
      whatsappClicksBySection[ev.section] =
        (whatsappClicksBySection[ev.section] || 0) + 1;
    } else if (ev.type === 'checkout_click') {
      totalCheckoutClicks += 1;
      profile.checkoutClicks += 1;
      checkoutClicksBySection[ev.section] =
        (checkoutClicksBySection[ev.section] || 0) + 1;
    }
  }

  const uniqueVisitorsBySection: Record<string, number> = {};
  for (const [secKey, set] of Object.entries(sectionUniqueSets)) {
    uniqueVisitorsBySection[secKey] = set.size;
  }

  const visitorDirectory: VisitorProfileSummary[] = Array.from(visitorProfilesMap.values())
    .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime())
    .map((p, index) => ({
      visitorId: p.visitorId,
      shortCode: `Visitante #${visitorProfilesMap.size - index}`,
      firstSeen: p.firstSeen,
      lastSeen: p.lastSeen,
      sectionsVisited: Array.from(p.sectionsSet),
      totalViews: p.totalViews || 1,
      whatsappClicks: p.whatsappClicks,
      checkoutClicks: p.checkoutClicks,
    }));

  return {
    uniqueVisitors: allUniqueVisitorsSet.size,
    uniqueVisitorsToday: todayUniqueVisitorsSet.size,
    uniqueVisitorsLast7Days: last7DaysUniqueVisitorsSet.size,
    uniqueWhatsAppClickers: uniqueWhatsAppClickersSet.size,
    totalWhatsAppClicks,
    totalCheckoutClicks,
    totalSectionViews,
    totalAllInteractions: totalSectionViews + totalWhatsAppClicks + totalCheckoutClicks,
    sectionViewsByKey,
    uniqueVisitorsBySection,
    whatsappClicksBySection,
    checkoutClicksBySection,
    recentEvents: allEvents.slice(0, 120),
    visitorDirectory: visitorDirectory.slice(0, 100),
  };
}

export async function resetAnalyticsStats(): Promise<void> {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(ANALYTICS_EVENTS_KEY);
  }
  try {
    await fetch('/api/analytics/reset', { method: 'DELETE' });
  } catch {
    // Ignore
  }
}

export function getStatusOverrides(): Record<string, 'nuevo' | 'contactado' | 'inscrito' | 'respondido'> {
  if (typeof window === 'undefined') return {};
  return safeParse(localStorage.getItem(STATUS_MAP_KEY), {});
}

export function setRecordStatusOverride(
  recordKey: string,
  status: 'nuevo' | 'contactado' | 'inscrito' | 'respondido'
) {
  if (typeof window === 'undefined') return;
  const current = getStatusOverrides();
  current[recordKey] = status;
  localStorage.setItem(STATUS_MAP_KEY, JSON.stringify(current));
  try {
    fetch('/api/admin/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recordKey, status }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

export function getLocalRegistrations(): AdminRegistrationRecord[] {
  if (typeof window === 'undefined') return [];
  return safeParse<AdminRegistrationRecord[]>(localStorage.getItem(REG_STORAGE_KEY), []);
}

export function getLocalInquiries(): AdminInquiryRecord[] {
  if (typeof window === 'undefined') return [];
  return safeParse<AdminInquiryRecord[]>(localStorage.getItem(INQ_STORAGE_KEY), []);
}

export function getLocalSubscribers(): AdminSubscriberRecord[] {
  if (typeof window === 'undefined') return [];
  return safeParse<AdminSubscriberRecord[]>(localStorage.getItem(SUB_STORAGE_KEY), []);
}

/**
 * Builds the official Academia AISO WhatsApp link (to the exact number behind https://wa.me/message/IIBLPHIKQJIIE1)
 * with a pre-filled message mentioning the course the user clicked on on the website.
 */
export function buildAisoWhatsAppUrl(
  courseTitle?: string,
  city?: string,
  extraDetail?: string
): string {
  const cleanTitle = (courseTitle || '').trim();
  const cleanCity = (city || '').trim();
  const message = cleanTitle
    ? `¡Hola! Estoy interesado en inscribirme en el *${cleanTitle}*${
        cleanCity ? ` (${cleanCity})` : ''
      }. Vi la información en el sitio web y deseo recibir los detalles para reservar mi cupo.${
        extraDetail ? ` ${extraDetail}` : ''
      }`
    : `¡Hola! Estoy interesado en inscribirme en los cursos de la Academia AISO${
        cleanCity ? ` en ${cleanCity}` : ''
      }. Vi la información en el sitio web y deseo recibir asesoría.`;

  return `https://wa.me/${AISO_OFFICIAL_WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export function buildAcademyEmailMailtoUrl(reg: {
  nombre: string;
  telefono: string;
  correo: string;
  ciudad: string;
  taller: string;
  sede?: string;
  fechaInicio?: string;
  horario?: string;
  duracion?: string;
  modalidadPago: string;
  precioEfectivo?: string;
  notaReserva?: string;
  notas?: string;
}): string {
  const subject = `Nueva Inscripción Web AISO: ${reg.nombre} — ${reg.taller} (${reg.ciudad})`;
  const body = [
    `NUEVA SOLICITUD DE INSCRIPCIÓN — ACADEMIA AISO`,
    `--------------------------------------------------`,
    `DATOS DEL PARTICIPANTE:`,
    `• Nombre y Apellido: ${reg.nombre}`,
    `• Teléfono / WhatsApp: ${reg.telefono}`,
    `• Correo Electrónico: ${reg.correo}`,
    `--------------------------------------------------`,
    `DATOS DEL CURSO SELECCIONADO:`,
    `• Curso: ${reg.taller}`,
    `• Ciudad: ${reg.ciudad}`,
    reg.sede ? `• Sede / Dirección: ${reg.sede}` : null,
    reg.fechaInicio ? `• Fecha de Inicio: ${reg.fechaInicio}` : null,
    reg.horario ? `• Horario: ${reg.horario}` : null,
    reg.duracion ? `• Duración: ${reg.duracion}` : null,
    `• Inversión / Modalidad: ${reg.modalidadPago}`,
    reg.precioEfectivo ? `• Oferta en Efectivo: ${reg.precioEfectivo}` : null,
    reg.notaReserva ? `• Condición de Reserva: ${reg.notaReserva}` : null,
    reg.notas ? `• Notas / Detalles: ${reg.notas}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return `mailto:${ACADEMY_NOTIFICATION_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

function findMatchingCourseDetails(courseIdOrTitle: string, city: string) {
  const q = (courseIdOrTitle || '').toLowerCase();
  const c = (city || '').toLowerCase();

  return (
    coursesData.find((item) => item.id.toLowerCase() === q) ||
    coursesData.find((item) => item.title.toLowerCase() === q) ||
    coursesData.find(
      (item) =>
        (item.city.toLowerCase().includes(c) || c === '') &&
        ((q.includes('ventas') && item.id.includes('ventas')) ||
          (q.includes('liderazgo') && item.id.includes('liderazgo')) ||
          ((q.includes('community') || q.includes('inteligencia artificial') || q.includes('ia')) && item.id.includes('community')) ||
          (q.includes('oratoria') && item.id.includes('oratoria')) ||
          ((q.includes('atención') || q.includes('atencion')) && item.id.includes('atencion')))
    )
  );
}

export async function recordCourseRegistration(
  data: {
    courseId?: string;
    nombre: string;
    telefono: string;
    correo: string;
    cedula?: string;
    ciudad: string;
    taller: string;
    sede?: string;
    duracion?: string;
    fechaInicio?: string;
    horario?: string;
    modalidadPago: string;
    precioEfectivo?: string;
    notaReserva?: string;
    origen?: string;
    notas?: string;
  },
  getToken?: () => Promise<string | null>
): Promise<AdminRegistrationRecord> {
  const matchedCourse = findMatchingCourseDetails(
    data.courseId || data.taller,
    data.ciudad
  );

  const newRecord: AdminRegistrationRecord = {
    id: `reg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    nombre: data.nombre.trim(),
    cedula: data.cedula?.trim(),
    correo: data.correo.trim(),
    telefono: data.telefono.trim(),
    ciudad: data.ciudad.trim() || matchedCourse?.city || 'Caracas y Valencia',
    taller: data.taller.trim() || matchedCourse?.title || 'Curso Presencial AISO 2027',
    sede: data.sede || matchedCourse?.venue || `Sede Oficial AISO ${data.ciudad || 'Caracas'}`,
    duracion: data.duracion || matchedCourse?.duration || '6 clases presenciales',
    fechaInicio: data.fechaInicio || matchedCourse?.startDate || 'Enero 2027',
    horario: data.horario || matchedCourse?.schedule || 'Horario oficial de cohorte',
    modalidadPago:
      data.modalidadPago.trim() ||
      (matchedCourse
        ? `${matchedCourse.priceStandard} BCV${
            matchedCourse.priceCashOffer ? ` (${matchedCourse.priceCashOffer} efectivo)` : ''
          }`
        : 'Estándar BCV'),
    precioEfectivo: data.precioEfectivo || matchedCourse?.priceCashOffer,
    notaReserva: data.notaReserva || matchedCourse?.reservationNote,
    origen: data.origen || 'Web AISO',
    estado: 'nuevo',
    notas: data.notas || '',
    emailNotifiedTo: ACADEMY_NOTIFICATION_EMAIL,
    createdAt: new Date().toISOString(),
    syncedToCloud: false,
  };

  // 1. Save immediately in browser storage so no submission is ever lost
  if (typeof window !== 'undefined') {
    const existing = getLocalRegistrations();
    localStorage.setItem(REG_STORAGE_KEY, JSON.stringify([newRecord, ...existing]));
    try {
      window.dispatchEvent(new CustomEvent('aiso-leads-updated', { detail: newRecord }));
    } catch {
      // Ignore
    }
  }

  // Update Advanced Matching with the participant's contact details immediately
  syncMetaAdvancedMatching({
    email: newRecord.correo,
    phone: newRecord.telefono,
    nombre: newRecord.nombre,
    ciudad: newRecord.ciudad,
  });

  const resolvedRegSection = resolveCourseSectionKey(
    `${data.courseId || ''} ${newRecord.taller} ${newRecord.ciudad}`,
    'oratoria-caracas'
  );
  const regCatalog = getMetaCourseCatalogParams(resolvedRegSection);
  const metaIds = getMetaBrowserIdentifiers();
  const isOratoriaCcsReg = resolvedRegSection === 'oratoria-caracas';

  // Fire Meta Pixel CompleteRegistration & Lead events with matching eventID for CAPI deduplication
  triggerMetaBrowserEvent(
    'CompleteRegistration',
    {
      ...regCatalog,
      content_name: newRecord.taller,
      content_category: resolvedRegSection,
      city: newRecord.ciudad,
      payment_modality: newRecord.modalidadPago,
    },
    newRecord.id,
    isOratoriaCcsReg ? 'OratoriaCaracas_CompleteRegistration' : undefined
  );
  triggerMetaBrowserEvent(
    'Lead',
    {
      ...regCatalog,
      content_name: newRecord.taller,
      content_category: resolvedRegSection,
      city: newRecord.ciudad,
    },
    `${newRecord.id}_lead`
  );

  // 2. Automatically dispatch email notification to academyaiso@icloud.com via server & FormSubmit AJAX relay
  const emailNotifPromise = fetch('/api/notifications/registration-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...newRecord,
      fbp: metaIds.fbp,
      fbc: metaIds.fbc,
      visitorId: metaIds.visitorId,
      pageUrl: metaIds.pageUrl,
      contentIds: regCatalog.content_ids,
      value: regCatalog.value,
    }),
    keepalive: true,
  }).catch(() => null);

  try {
    fetch(`https://formsubmit.co/ajax/${ACADEMY_NOTIFICATION_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `Nueva Inscripción Web AISO: ${newRecord.nombre} — ${newRecord.taller} (${newRecord.ciudad})`,
        _template: 'table',
        _captcha: 'false',
        Participante: newRecord.nombre,
        Telefono_WhatsApp: newRecord.telefono,
        Correo_Electronico: newRecord.correo,
        Curso_Seleccionado: newRecord.taller,
        Ciudad: newRecord.ciudad,
        Sede_Ubicacion: newRecord.sede,
        Fecha_Inicio: newRecord.fechaInicio,
        Horario: newRecord.horario,
        Duracion: newRecord.duracion,
        Inversion_Modalidad: newRecord.modalidadPago,
        Oferta_Efectivo: newRecord.precioEfectivo || 'Consultar',
        Condicion_Reserva: newRecord.notaReserva || 'Reserva con $20',
        Origen: newRecord.origen,
        Notas: newRecord.notas || 'Sin notas adicionales',
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }

  // 3. Always save directly to Cloud SQL PostgreSQL backend (with fast 400ms max token check)
  try {
    const token = getToken
      ? await Promise.race([
          getToken().catch(() => null),
          new Promise<string | null>((resolve) => setTimeout(() => resolve(null), 400)),
        ])
      : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const [res] = await Promise.all([
      fetch('/api/registrations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          id: newRecord.id,
          nombre: newRecord.nombre,
          cedula: newRecord.cedula || 'N/A',
          telefono: newRecord.telefono,
          correo: newRecord.correo,
          ciudad: newRecord.ciudad,
          taller: newRecord.taller,
          modalidadPago: newRecord.modalidadPago,
          motivacion: `[Origen: ${newRecord.origen}] [Sede: ${newRecord.sede}] [Inicio: ${newRecord.fechaInicio}] [Horario: ${newRecord.horario}] ${newRecord.notas || ''}`.trim(),
        }),
        keepalive: true,
      }).catch(() => null),
      emailNotifPromise,
    ]);

    if (res && res.ok) {
      const json = await res.json();
      newRecord.syncedToCloud = true;
      if (json?.registration?.id) {
        newRecord.dbId = json.registration.id;
      }
      if (typeof window !== 'undefined') {
        const updated = getLocalRegistrations().map((r) =>
          r.id === newRecord.id ? newRecord : r
        );
        localStorage.setItem(REG_STORAGE_KEY, JSON.stringify(updated));
        try {
          window.dispatchEvent(new CustomEvent('aiso-leads-updated', { detail: newRecord }));
        } catch {
          // Ignore
        }
      }
    }
  } catch (err) {
    console.error('Cloud registration sync warning:', err);
  }

  return newRecord;
}

export async function recordContactInquiry(
  data: {
    name: string;
    email: string;
    phone: string;
    subject: string;
    preferredContact?: string;
    message: string;
  },
  getToken?: () => Promise<string | null>
): Promise<AdminInquiryRecord> {
  const newInquiry: AdminInquiryRecord = {
    id: `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: data.name.trim(),
    email: data.email.trim(),
    phone: data.phone.trim(),
    subject: data.subject.trim(),
    preferredContact: data.preferredContact || 'whatsapp',
    message: data.message.trim(),
    estado: 'nuevo',
    createdAt: new Date().toISOString(),
    syncedToCloud: false,
  };

  if (typeof window !== 'undefined') {
    const existing = getLocalInquiries();
    localStorage.setItem(INQ_STORAGE_KEY, JSON.stringify([newInquiry, ...existing]));
    try {
      window.dispatchEvent(new CustomEvent('aiso-leads-updated', { detail: newInquiry }));
    } catch {
      // Ignore
    }
  }

  // Always save directly to Cloud SQL PostgreSQL backend (with fast 400ms max token check)
  try {
    const token = getToken
      ? await Promise.race([
          getToken().catch(() => null),
          new Promise<string | null>((resolve) => setTimeout(() => resolve(null), 400)),
        ])
      : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch('/api/inquiries', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        name: newInquiry.name,
        email: newInquiry.email,
        phone: newInquiry.phone,
        subject: newInquiry.subject,
        message: `[Canal preferido: ${newInquiry.preferredContact}] ${newInquiry.message}`,
      }),
      keepalive: true,
    });
    if (res.ok) {
      const json = await res.json();
      newInquiry.syncedToCloud = true;
      if (json?.inquiry?.id) {
        newInquiry.dbId = json.inquiry.id;
      }
      if (typeof window !== 'undefined') {
        const updated = getLocalInquiries().map((i) =>
          i.id === newInquiry.id ? newInquiry : i
        );
        localStorage.setItem(INQ_STORAGE_KEY, JSON.stringify(updated));
        try {
          window.dispatchEvent(new CustomEvent('aiso-leads-updated', { detail: newInquiry }));
        } catch {
          // Ignore
        }
      }
    }
  } catch (err) {
    console.error('Cloud inquiry sync warning:', err);
  }

  return newInquiry;
}

export function recordLocalSubscriber(email: string) {
  if (typeof window === 'undefined') return;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;
  const existing = getLocalSubscribers();
  if (!existing.some((s) => s.email.toLowerCase() === normalized)) {
    const item: AdminSubscriberRecord = {
      id: `sub_${Date.now()}`,
      email: normalized,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(SUB_STORAGE_KEY, JSON.stringify([item, ...existing]));
  }
  try {
    fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: normalized }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

export function updateLocalRegistrationStatus(
  id: string,
  estado: 'nuevo' | 'contactado' | 'inscrito'
) {
  setRecordStatusOverride(id, estado);
  if (typeof window === 'undefined') return;
  const list = getLocalRegistrations().map((r) => (r.id === id ? { ...r, estado } : r));
  localStorage.setItem(REG_STORAGE_KEY, JSON.stringify(list));
}

export function deleteLocalRegistration(id: string) {
  if (typeof window === 'undefined') return;
  const list = getLocalRegistrations().filter((r) => r.id !== id);
  localStorage.setItem(REG_STORAGE_KEY, JSON.stringify(list));
}

export function updateLocalInquiryStatus(id: string, estado: 'nuevo' | 'respondido') {
  setRecordStatusOverride(id, estado);
  if (typeof window === 'undefined') return;
  const list = getLocalInquiries().map((i) => (i.id === id ? { ...i, estado } : i));
  localStorage.setItem(INQ_STORAGE_KEY, JSON.stringify(list));
}

export function deleteLocalInquiry(id: string) {
  if (typeof window === 'undefined') return;
  const list = getLocalInquiries().filter((i) => i.id !== id);
  localStorage.setItem(INQ_STORAGE_KEY, JSON.stringify(list));
}

/**
 * Formats a Venezuelan or international phone number into a clean wa.me link
 */
export function buildStudentWhatsAppReplyUrl(phone: string, text: string): string {
  let digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    digits = '58' + digits.slice(1);
  } else if (digits.length === 10 && /^(412|414|424|416|426)/.test(digits)) {
    digits = '58' + digits;
  }
  if (!digits || digits.length < 8) {
    return 'https://wa.me/message/IIBLPHIKQJIIE1';
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export interface BcvRateInfo {
  rate: number;
  mode: 'auto' | 'manual';
  autoRate: number;
  manualRate: number | null;
  updatedAt?: string;
}

const LOCAL_BCV_KEY = 'aiso_admin_bcv_config_v1';

export async function fetchBcvRateInfo(): Promise<BcvRateInfo> {
  // Check local override first
  const localCfg =
    typeof window !== 'undefined'
      ? safeParse<{ mode: 'auto' | 'manual'; manualRate?: number } | null>(
          localStorage.getItem(LOCAL_BCV_KEY),
          null
        )
      : null;

  try {
    const res = await fetch('/api/bcv-rate');
    if (res.ok) {
      const data = await res.json();
      const serverRate = Number(data.rate) || 46.5;
      const autoRate = Number(data.autoRate) || serverRate;
      if (localCfg?.mode === 'manual' && localCfg.manualRate && localCfg.manualRate > 0) {
        return {
          rate: localCfg.manualRate,
          mode: 'manual',
          autoRate,
          manualRate: localCfg.manualRate,
          updatedAt: data.updatedAt,
        };
      }
      return {
        rate: serverRate,
        mode: data.mode === 'manual' ? 'manual' : 'auto',
        autoRate,
        manualRate: data.manualRate ? Number(data.manualRate) : null,
        updatedAt: data.updatedAt,
      };
    }
  } catch {
    // Fallback to client-side fetch of oficial BCV rate if server route is unavailable
  }

  try {
    const res = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
    if (res.ok) {
      const json = await res.json();
      const live = Number(json?.promedio);
      if (live && live > 1) {
        const rounded = Number(live.toFixed(2));
        if (localCfg?.mode === 'manual' && localCfg.manualRate && localCfg.manualRate > 0) {
          return {
            rate: localCfg.manualRate,
            mode: 'manual',
            autoRate: rounded,
            manualRate: localCfg.manualRate,
          };
        }
        return {
          rate: rounded,
          mode: 'auto',
          autoRate: rounded,
          manualRate: null,
        };
      }
    }
  } catch {
    // Fallback default
  }

  const fallbackRate =
    localCfg?.mode === 'manual' && localCfg.manualRate && localCfg.manualRate > 0
      ? localCfg.manualRate
      : 46.5;

  return {
    rate: fallbackRate,
    mode: localCfg?.mode || 'auto',
    autoRate: 46.5,
    manualRate: localCfg?.manualRate || null,
  };
}

export async function saveBcvRateConfig(
  mode: 'auto' | 'manual',
  manualRate?: number
): Promise<BcvRateInfo> {
  if (typeof window !== 'undefined') {
    localStorage.setItem(
      LOCAL_BCV_KEY,
      JSON.stringify({ mode, manualRate: manualRate && manualRate > 0 ? manualRate : undefined })
    );
  }
  try {
    const res = await fetch('/api/bcv-rate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, manualRate }),
    });
    if (res.ok) {
      const data = await res.json();
      return {
        rate: Number(data.rate) || 46.5,
        mode: data.mode === 'manual' ? 'manual' : 'auto',
        autoRate: Number(data.autoRate) || 46.5,
        manualRate: data.manualRate ? Number(data.manualRate) : null,
      };
    }
  } catch {
    // Fallback
  }
  return fetchBcvRateInfo();
}

export function formatBsAmount(usdAmount: number, bcvRate: number): string {
  const totalBs = usdAmount * bcvRate;
  return totalBs.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

