/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Workshops from './components/Workshops';
import CorporateTraining from './components/CorporateTraining';
import Testimonials from './components/Testimonials';
import Registration from './components/Registration';
import Contact from './components/Contact';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import StudentPortal from './components/StudentPortal';
import AIStudentPortal from './components/AIStudentPortal';
import CaracasCoursesOnly from './components/CaracasCoursesOnly';
import AICourseOnly from './components/AICourseOnly';
import OratoriaCourseOnly from './components/OratoriaCourseOnly';
import AtencionCourseOnly from './components/AtencionCourseOnly';
import VentasCourseOnly from './components/VentasCourseOnly';
import LiderazgoCourseOnly from './components/LiderazgoCourseOnly';
import EtiquetaCourseOnly from './components/EtiquetaCourseOnly';
import Presale2027Banner from './components/Presale2027Banner';
import ArmaTuCursoOratoria from './components/ArmaTuCursoOratoria';
import InstagramBioHub from './components/InstagramBioHub';
import AdminPanel from './components/AdminPanel';
import CertificateVerification from './components/CertificateVerification';
import PrivacyPolicy from './components/PrivacyPolicy';
import WhatsAppButton from './components/WhatsAppButton';
import AisoIAChatWidget from './components/AisoIAChatWidget';
import InstagramGallery from './components/InstagramGallery';
import {
  recordSectionVisit,
  recordWhatsAppClick,
  recordWebCheckoutClick,
  resolveCourseSectionKey,
} from './lib/leadsStorage';


const HASH_TO_VIEW: Record<string, string> = {
  '#inicio': 'home',
  '#preventa-2027': 'home',
  '#nosotros': 'about',
  '#talleres': 'workshops',
  '#arma-tu-curso': 'arma-tu-curso',
  '#caracas': 'caracas-only',
  '#curso-ia': 'ia-only',
  '#curso-cm-ia': 'cm-ia-only',
  '#curso-ventas': 'ventas-only',
  '#curso-liderazgo': 'liderazgo-only',
  '#oratoria-caracas': 'oratoria-caracas',
  '#oratoria-valencia': 'oratoria-valencia',
  '#curso-oratoria': 'oratoria-caracas',
  '#curso-atencion': 'atencion-only',
  '#curso-etiqueta': 'etiqueta-only',
  '#etiqueta': 'etiqueta-only',
  '#instagram': 'instagram-bio',
  '#bio': 'instagram-bio',
  '#admin': 'admin',
  '#corporativo': 'corporate',
  '#testimonios': 'testimonials',
  '#inscripciones': 'registration',
  '#faq': 'faq',
  '#contacto': 'contact',
};

const VIEW_TO_HASH: Record<string, string> = {
  home: '#inicio',
  about: '#nosotros',
  workshops: '#talleres',
  'arma-tu-curso': '#arma-tu-curso',
  'caracas-only': '#caracas',
  'ia-only': '#curso-ia',
  'cm-ia-only': '#curso-cm-ia',
  'ventas-only': '#curso-ventas',
  'liderazgo-only': '#curso-liderazgo',
  'oratoria-caracas': '#oratoria-caracas',
  'oratoria-valencia': '#oratoria-valencia',
  'atencion-only': '#curso-atencion',
  'etiqueta-only': '#curso-etiqueta',
  'instagram-bio': '#instagram',
  admin: '#admin',
  corporate: '#corporativo',
  testimonials: '#testimonios',
  registration: '#inscripciones',
  faq: '#faq',
  contact: '#contacto',
};

function resolveViewFromLocation(): string {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  const rawHash = window.location.hash.toLowerCase();
  const hash = rawHash.split('?')[0].split('&')[0];
  const portalParam = params.get('portal');
  const sedeParam = params.get('sede')?.toLowerCase();
  const cursoParam = params.get('curso')?.toLowerCase();
  const igParam = params.get('ig') || params.get('bio');
  const adminParam = params.get('admin');

  if (adminParam) return 'admin';
  if (igParam) return 'instagram-bio';
  if (params.get('verify')) return 'verification';
  if (cursoParam === 'arma-tu-curso' || cursoParam === 'personalizar') return 'arma-tu-curso';
  if (cursoParam === 'ventas' || cursoParam === 'ventas-de-alto-impacto') return 'ventas-only';
  if (cursoParam === 'liderazgo' || cursoParam === 'liderazgo-de-alto-impacto') return 'liderazgo-only';
  if (cursoParam === 'community-manager-ia' || cursoParam === 'community-ia' || cursoParam === 'cm-ia') return 'cm-ia-only';
  if (cursoParam === 'ia') return 'ia-only';
  if (cursoParam === 'oratoria-valencia') return 'oratoria-valencia';
  if (cursoParam === 'oratoria-caracas' || cursoParam === 'oratoria') return 'oratoria-caracas';
  if (cursoParam === 'atencion' || cursoParam === 'atencion-al-cliente') return 'atencion-only';
  if (cursoParam === 'etiqueta' || cursoParam === 'etiqueta-y-protocolo' || cursoParam === 'protocolo') return 'etiqueta-only';
  if (sedeParam === 'caracas') return 'caracas-only';
  if (portalParam === 'ia') return 'students-ia';
  if (portalParam) return 'students';
  if (params.get('privacy')) return 'privacy';
  if (hash && HASH_TO_VIEW[hash]) return HASH_TO_VIEW[hash];
  return 'home';
}

export default function App() {
  const [currentView, setCurrentViewState] = useState<string>(() => resolveViewFromLocation());
  const [selectedCourseId, setSelectedCourseId] = useState<string>('oratoria-2027');
  const lastTrackedViewRef = useRef<string | null>(
    typeof window !== 'undefined' ? (window as any).__AISO_INITIAL_TRACKED_VIEW__ || null : null
  );

  const setCurrentView = useCallback((view: string) => {
    setCurrentViewState(view);
    if (view && view !== 'admin') {
      lastTrackedViewRef.current = view;
      recordSectionVisit(view);
    }
    if (view === 'verification') {
      window.history.pushState({}, '', '?verify=search');
    } else if (view === 'students') {
      window.history.pushState({}, '', '?portal=oratoria');
    } else if (view === 'students-ia') {
      window.history.pushState({}, '', '?portal=ia');
    } else if (view === 'caracas-only') {
      window.history.pushState({}, '', '?sede=caracas');
    } else if (view === 'arma-tu-curso') {
      window.history.pushState({}, '', '?curso=arma-tu-curso');
    } else if (view === 'ventas-only') {
      window.history.pushState({}, '', '?curso=ventas');
    } else if (view === 'liderazgo-only') {
      window.history.pushState({}, '', '?curso=liderazgo');
    } else if (view === 'cm-ia-only') {
      window.history.pushState({}, '', '?curso=community-manager-ia');
    } else if (view === 'ia-only') {
      window.history.pushState({}, '', '?curso=ia');
    } else if (view === 'oratoria-caracas') {
      window.history.pushState({}, '', '?curso=oratoria-caracas');
    } else if (view === 'oratoria-valencia') {
      window.history.pushState({}, '', '?curso=oratoria-valencia');
    } else if (view === 'atencion-only') {
      window.history.pushState({}, '', '?curso=atencion');
    } else if (view === 'etiqueta-only') {
      window.history.pushState({}, '', '?curso=etiqueta');
    } else if (view === 'instagram-bio') {
      window.history.pushState({}, '', '?ig=aiso');
    } else if (view === 'admin') {
      window.history.pushState({}, '', '?admin=aiso');
    } else if (view === 'privacy') {
      window.history.pushState({}, '', '?privacy=true');
    } else if (VIEW_TO_HASH[view]) {
      window.history.pushState({}, '', VIEW_TO_HASH[view]);
    } else {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      setCurrentViewState(resolveViewFromLocation());
    };

    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  // Automatically record section visits when user enters or switches a section via URL/initial load
  useEffect(() => {
    if (currentView && currentView !== 'admin' && lastTrackedViewRef.current !== currentView) {
      lastTrackedViewRef.current = currentView;
      recordSectionVisit(currentView);
    }
  }, [currentView]);

  const extractCourseContextFromElement = (el: HTMLElement): { courseSection: string; courseTitleHint: string } => {
    const courseContainer = el.closest('[data-course-id]') as HTMLElement | null;
    const dataCourseId =
      el.getAttribute('data-course-id') ||
      courseContainer?.getAttribute('data-course-id') ||
      '';
    const dataCourseTitle =
      el.getAttribute('data-course-title') ||
      courseContainer?.getAttribute('data-course-title') ||
      '';

    const anchorTarget = el.closest('a');
    const href = anchorTarget?.getAttribute('href') || '';
    let decodedHref = href;
    try {
      decodedHref = decodeURIComponent(href);
    } catch {
      decodedHref = href;
    }

    const combinedHint = `${dataCourseId} ${dataCourseTitle} ${decodedHref}`;
    const resolved = resolveCourseSectionKey(combinedHint, currentView);
    return {
      courseSection: resolved,
      courseTitleHint: dataCourseTitle || decodedHref,
    };
  };

  // Capture-phase listener: guarantees clicks inside modals (which use stopPropagation)
  // and clicks on external wa.me links or Web Checkout buttons are NEVER missed.
  const handleGlobalClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    if (!el || currentView === 'admin') return;

    // 1. Track clicks on any "Comprar Ahora en la Web" / Pago Móvil button
    const buttonTarget = el.closest('button');
    if (buttonTarget) {
      const btnText = (buttonTarget.textContent || '').trim();
      const lowerBtn = btnText.toLowerCase();
      if (
        lowerBtn.includes('comprar ahora en la web') ||
        lowerBtn.includes('pagar reserva') ||
        lowerBtn.includes('pagar monto completo') ||
        lowerBtn.includes('reportar pago')
      ) {
        const { courseSection, courseTitleHint } = extractCourseContextFromElement(buttonTarget);
        recordWebCheckoutClick(courseSection, btnText.slice(0, 90), courseTitleHint);
      }
    }

    // 2. Track clicks on any anchor tag (WhatsApp links or internal hashes)
    const anchorTarget = el.closest('a');
    if (!anchorTarget) return;
    const href = anchorTarget.getAttribute('href');
    if (!href) return;

    if (href.includes('wa.me') || href.includes('whatsapp.com')) {
      const { courseSection, courseTitleHint } = extractCourseContextFromElement(anchorTarget);
      const rawText =
        anchorTarget.textContent?.trim() ||
        anchorTarget.getAttribute('aria-label') ||
        anchorTarget.getAttribute('title') ||
        'Escribir por WhatsApp';
      recordWhatsAppClick(courseSection, rawText, `${courseTitleHint} ${href}`);

      // If the user clicked a specific course's WhatsApp button from the general catalog or home,
      // also count it as a visit to that specific course section
      if (
        courseSection !== currentView &&
        [
          'ia-only',
          'cm-ia-only',
          'ventas-only',
          'liderazgo-only',
          'oratoria-caracas',
          'oratoria-valencia',
          'atencion-only',
          'etiqueta-only',
          'caracas-only',
        ].includes(courseSection)
      ) {
        recordSectionVisit(courseSection, `Interés WhatsApp: ${rawText}`);
      }
      return;
    }

    if (HASH_TO_VIEW[href.toLowerCase()]) {
      e.preventDefault();
      setCurrentView(HASH_TO_VIEW[href.toLowerCase()]);
    }
  };

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    recordSectionVisit(courseId, `Selección de Curso: ${courseId}`);
    setCurrentView('registration');
  };

  return (
    <ThemeProvider>
      <AuthProvider>
        <div
          onClickCapture={handleGlobalClickCapture}
          className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500/30 font-sans transition-colors duration-200"
        >
          <Navbar currentView={currentView} setCurrentView={setCurrentView} />
          <main className="flex-grow">
            {currentView === 'home' && (
              <>
                <Hero />
                <Presale2027Banner onNavigateCourseView={setCurrentView} />
                <ArmaTuCursoOratoria onNavigateView={setCurrentView} />
                <Workshops
                  onSelectCourse={handleSelectCourse}
                  onNavigateCourseView={setCurrentView}
                />
              </>
            )}
            {currentView === 'arma-tu-curso' && (
              <ArmaTuCursoOratoria onNavigateView={setCurrentView} />
            )}
            {currentView === 'about' && <About />}
            {currentView === 'workshops' && (
              <Workshops
                onSelectCourse={handleSelectCourse}
                onNavigateCourseView={setCurrentView}
              />
            )}
            {currentView === 'caracas-only' && (
              <CaracasCoursesOnly onNavigateCourseView={setCurrentView} />
            )}

            {(currentView === 'ia-only' || currentView === 'cm-ia-only') && <AICourseOnly />}
            {currentView === 'ventas-only' && <VentasCourseOnly />}
            {currentView === 'liderazgo-only' && <LiderazgoCourseOnly />}
            {currentView === 'oratoria-caracas' && <OratoriaCourseOnly city="caracas" />}
            {currentView === 'oratoria-valencia' && <OratoriaCourseOnly city="valencia" />}
            {currentView === 'atencion-only' && <AtencionCourseOnly />}
            {currentView === 'etiqueta-only' && <EtiquetaCourseOnly />}
            {currentView === 'instagram-bio' && (
              <InstagramBioHub onGoToCourses={() => setCurrentView('workshops')} />
            )}
            {currentView === 'admin' && <AdminPanel />}
            {currentView === 'corporate' && <CorporateTraining />}
            {currentView === 'testimonials' && <Testimonials />}
            {currentView === 'registration' && (
              <Registration selectedCourseId={selectedCourseId} onCourseChange={setSelectedCourseId} />
            )}
            {currentView === 'faq' && <FAQ />}
            {currentView === 'contact' && <Contact />}
            {currentView === 'students' && <StudentPortal />}
            {currentView === 'students-ia' && <AIStudentPortal />}
            {currentView === 'verification' && <CertificateVerification />}
            {currentView === 'privacy' && <PrivacyPolicy />}
            {/* Galería y conector de Instagram ocultos temporalmente a solicitud del usuario */}
            {false &&
              currentView !== 'admin' &&
              currentView !== 'students' &&
              currentView !== 'students-ia' &&
              currentView !== 'verification' &&
              currentView !== 'privacy' && (
                <InstagramGallery onNavigateView={setCurrentView} />
              )}
          </main>
          {currentView === 'students' ||
          currentView === 'students-ia' ||
          currentView === 'caracas-only' ||
          currentView === 'ia-only' ||
          currentView === 'cm-ia-only' ||
          currentView === 'ventas-only' ||
          currentView === 'liderazgo-only' ||
          currentView === 'oratoria-caracas' ||
          currentView === 'oratoria-valencia' ||
          currentView === 'atencion-only' ||
          currentView === 'etiqueta-only' ||
          currentView === 'instagram-bio' ? (
            <footer className="bg-slate-900 dark:bg-slate-950 py-8 border-t border-slate-800 text-center">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <p className="text-slate-400 text-sm font-medium">
                  {currentView === 'instagram-bio'
                    ? `© ${new Date().getFullYear()} AISO — Academia International Social Oratory · @oratoriasocial · @oratoria_aiso.`
                    : currentView === 'ia-only' || currentView === 'cm-ia-only'
                    ? `© ${new Date().getFullYear()} AISO — Community Manager IA Expert de Alto Impacto 2027 · Caracas (Millennium Mall) y Valencia (Auditorio AISO La Viña). Todos los derechos reservados.`
                    : currentView === 'ventas-only'
                    ? `© ${new Date().getFullYear()} AISO — Ventas de Alto Impacto 2027 · Caracas (Millennium Mall) y Valencia (Auditorio AISO La Viña). Todos los derechos reservados.`
                    : currentView === 'liderazgo-only'
                    ? `© ${new Date().getFullYear()} AISO — Liderazgo de Alto Impacto 2027 · Caracas (Millennium Mall) y Valencia (Auditorio AISO La Viña). Todos los derechos reservados.`
                    : currentView === 'oratoria-caracas'
                    ? `© ${new Date().getFullYear()} AISO — Curso de Oratoria 2027 · Sede Caracas (C.C. Millennium Mall) y Valencia (Auditorio AISO). Todos los derechos reservados.`
                    : currentView === 'oratoria-valencia'
                    ? `© ${new Date().getFullYear()} AISO — Curso de Oratoria 2027 · Sede Valencia (Urb. La Viña, Auditorio AISO). Todos los derechos reservados.`
                    : currentView === 'atencion-only'
                    ? `© ${new Date().getFullYear()} AISO — Curso de Atención al Cliente 2027 · Caracas (Millennium Mall) y Valencia (Auditorio AISO La Viña). Todos los derechos reservados.`
                    : currentView === 'etiqueta-only'
                    ? `© ${new Date().getFullYear()} AISO — Clase de Introducción a la Etiqueta y al Protocolo · Hotel Bristol, Barinas. Todos los derechos reservados.`
                    : currentView === 'caracas-only'
                    ? `© ${new Date().getFullYear()} AISO — Sede Caracas · C.C. Millennium Mall · Calendario Oficial 2027. Todos los derechos reservados.`
                    : `© ${new Date().getFullYear()} AISO — Portal Exclusivo de Estudiantes. Todos los derechos reservados.`}
                </p>
              </div>
            </footer>
          ) : (
            <Footer setCurrentView={setCurrentView} />
          )}
          <AisoIAChatWidget currentView={currentView} onNavigateView={setCurrentView} />
          <WhatsAppButton currentView={currentView} />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

