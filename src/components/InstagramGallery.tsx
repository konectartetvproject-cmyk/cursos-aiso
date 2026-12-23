import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Instagram,
  Heart,
  MessageCircle,
  ExternalLink,
  MapPin,
  Sparkles,
  X,
  ArrowRight,
  Award,
  Camera,
} from 'lucide-react';

import { buildAisoWhatsAppUrl, recordSectionVisit } from '../lib/leadsStorage';

const WHATSAPP_OFFICIAL_URL = buildAisoWhatsAppUrl();
const INSTAGRAM_PROFILE_URL = 'https://instagram.com/oratoria_aiso';

export interface InstagramPostItem {
  id: string;
  image: string;
  title: string;
  category: 'graduados' | 'practicas';
  location: string;
  likes: string;
  comments: string;
  dateLabel: string;
  caption: string;
  courseView?: string;
  courseButtonLabel?: string;
}

const INSTAGRAM_POSTS: InstagramPostItem[] = [
  {
    id: 'ig-estudiantes-graduacion-caracas',
    image: '/images/estudiantes-caracas-graduacion-completa.jpg',
    title: 'Cohorte Graduada de Oratoria · Sede Caracas (C.C. Millennium Mall)',
    category: 'graduados',
    location: 'Caracas · C.C. Millennium Mall',
    likes: '642',
    comments: '94',
    dateLabel: 'Graduación Oradores de Alto Impacto · Caracas',
    caption:
      '🎓 ¡Felicidades a nuestra nueva cohorte graduada en Caracas! Después de 3 sesiones intensivas de práctica escénica, proyección vocal y dominio del discurso, nuestros estudiantes reciben su Certificado Oficial de Orador de Alto Impacto en el C.C. Millennium Mall.',
    courseView: 'oratoria-caracas',
    courseButtonLabel: 'Ver Curso de Oratoria en Caracas',
  },
  {
    id: 'ig-estudiantes-graduacion-valencia',
    image: '/images/estudiantes-valencia-graduacion-completa.jpg',
    title: 'Estudiantes Graduados de Oratoria · Sede Valencia (Urb. La Viña)',
    category: 'graduados',
    location: 'Valencia · Urb. La Viña',
    likes: '589',
    comments: '83',
    dateLabel: 'Graduación Oradores de Alto Impacto · Valencia',
    caption:
      '👏 ¡Orgullo AISO en Valencia! Nuestros estudiantes culminaron su formación presencial en la Sede Urb. La Viña tras presentar su discurso final frente al público y recibir su certificación avalada por la Academia AISO.',
    courseView: 'oratoria-valencia',
    courseButtonLabel: 'Ver Curso de Oratoria en Valencia',
  },
  {
    id: 'ig-estudiante-discurso-final-caracas',
    image: '/images/estudiante-discurso-final-gala.jpg',
    title: 'Discurso Final con Micrófono en Mano · Práctica Escénica en Vivo',
    category: 'practicas',
    location: 'Sede AISO · Caracas',
    likes: '534',
    comments: '71',
    dateLabel: 'Presentación Final · Metodología 80% Práctica',
    caption:
      '🎙️ En AISO se aprende hablando frente al público real. Cada estudiante pasa al frente con micrófono en mano para aplicar técnicas de estructura persuasiva, contacto visual y dominio del lenguaje corporal.',
    courseView: 'oratoria-caracas',
    courseButtonLabel: 'Inscribirme en Oratoria Caracas',
  },
  {
    id: 'ig-estudiantes-entrega-certificado',
    image: '/images/estudiantes-entrega-certificado-aiso.jpg',
    title: 'Entrega del Certificado Oficial «Orador de Alto Impacto»',
    category: 'graduados',
    location: 'Auditorio AISO · Venezuela',
    likes: '612',
    comments: '88',
    dateLabel: 'Reconocimiento Académico AISO',
    caption:
      '🏆 El momento en que el miedo escénico se transforma en seguridad y aplausos. Cada graduado recibe su certificado oficial tras superar los 3 módulos prácticos de nuestra formación.',
    courseView: 'workshops',
    courseButtonLabel: 'Explorar Próximas Fechas',
  },
  {
    id: 'ig-estudiante-practica-microfono',
    image: '/images/estudiante-practica-microfono-aiso.jpg',
    title: 'Práctica de Expresión Oral, Voz y Dominio del Escenario',
    category: 'practicas',
    location: 'Aula Práctica AISO · Valencia y Caracas',
    likes: '497',
    comments: '64',
    dateLabel: 'Entrenamiento Presencial en Aula',
    caption:
      '✨ Desde la primera clase nuestros alumnos entrenan con ejercicios reales de improvisación, dicción y manejo del micrófono en un ambiente de apoyo, retroalimentación personalizada y crecimiento profesional.',
    courseView: 'arma-tu-curso',
    courseButtonLabel: 'Armar mi Curso de Oratoria',
  },
  {
    id: 'ig-estudiantes-dinamica-grupal',
    image: '/images/estudiantes-dinamica-oratoria-caracas.jpg',
    title: 'Dinámica Grupal de Proyección Vocal y Lenguaje Corporal',
    category: 'practicas',
    location: 'Caracas · C.C. Millennium Mall',
    likes: '468',
    comments: '59',
    dateLabel: 'Módulo 2 · Voz y Lenguaje Corporal',
    caption:
      '🗣️ Ejercicios prácticos en equipo para liberar la tensión, proyectar la voz con respiración diafragmática y utilizar las manos con naturalidad y liderazgo al comunicar.',
    courseView: 'oratoria-caracas',
    courseButtonLabel: 'Ver Pensum de Oratoria',
  },
  {
    id: 'ig-estudiantes-primer-plano-caracas',
    image: '/images/estudiantes-graduados-caracas-certificados.jpg',
    title: 'Nuevos Oradores Certificados · Gala de Graduación Caracas',
    category: 'graduados',
    location: 'Caracas · C.C. Millennium Mall',
    likes: '521',
    comments: '76',
    dateLabel: '+8,000 Estudiantes Graduados',
    caption:
      '🌟 Rostros de satisfacción y logro tras completar las 14 horas académicas de entrenamiento intensivo en nuestra sede de Caracas. ¡Tú también puedes ser parte de la próxima cohorte!',
    courseView: 'oratoria-caracas',
    courseButtonLabel: 'Reservar Cupo en Caracas',
  },
  {
    id: 'ig-estudiantes-primer-plano-valencia',
    image: '/images/estudiantes-graduados-valencia-certificados.jpg',
    title: 'Alumnas Certificadas en Oratoria de Alto Impacto · Valencia',
    category: 'graduados',
    location: 'Valencia · Urb. La Viña',
    likes: '483',
    comments: '67',
    dateLabel: 'Comunidad de Graduados @oratoria_aiso',
    caption:
      '💫 Profesionales, emprendedoras y líderes en Valencia celebrando su graduación con su diploma oficial AISO. ¡Inscripciones abiertas desde $5!',
    courseView: 'oratoria-valencia',
    courseButtonLabel: 'Reservar Cupo en Valencia',
  },
];

interface InstagramGalleryProps {
  onNavigateView?: (view: string) => void;
}

export default function InstagramGallery({ onNavigateView }: InstagramGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'graduados' | 'practicas'>('all');
  const [selectedPost, setSelectedPost] = useState<InstagramPostItem | null>(null);

  const graduadosCount = INSTAGRAM_POSTS.filter((p) => p.category === 'graduados').length;
  const practicasCount = INSTAGRAM_POSTS.filter((p) => p.category === 'practicas').length;

  const filteredPosts =
    activeFilter === 'all'
      ? INSTAGRAM_POSTS
      : INSTAGRAM_POSTS.filter((p) => p.category === activeFilter);

  return (
    <section
      id="galeria-instagram"
      className="relative py-16 sm:py-20 bg-gradient-to-b from-white via-slate-50/80 to-white dark:from-slate-950 dark:via-slate-900/90 dark:to-slate-950 border-t border-slate-200/80 dark:border-slate-800 transition-colors duration-200 overflow-hidden"
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Instagram Profile Header Card */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-lg shadow-slate-900/5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative shrink-0 mx-auto sm:mx-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl p-1 bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-600 shadow-md">
                <img
                  src="/assets/aistudio/Dise_o_sin_t_tulo__24__e1fc85ad.png"
                  alt="Logo @oratoria_aiso en Instagram"
                  className="w-full h-full rounded-[20px] object-contain bg-black p-1"
                />
              </div>
              <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-gradient-to-tr from-pink-600 to-amber-500 text-white flex items-center justify-center shadow-sm">
                <Instagram className="w-4 h-4" />
              </span>
            </div>

            <div className="text-center sm:text-left space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-pink-600 dark:text-pink-400">
                <Camera className="w-3.5 h-3.5" />
                <span>Galería de Estudiantes · @oratoria_aiso</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                Nuestros Estudiantes en{' '}
                <span className="text-indigo-600 dark:text-indigo-400">@oratoria_aiso</span>
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                Conoce las graduaciones, prácticas con micrófono en mano y entregas de certificados de nuestros estudiantes en las sedes de Caracas y Valencia.
              </p>

              <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs font-bold text-slate-700 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  <strong className="font-black text-slate-900 dark:text-white">+8,000</strong>{' '}
                  Estudiantes Graduados
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  <strong className="font-black text-slate-900 dark:text-white">+95</strong>{' '}
                  Cohortes Presenciales
                </span>
                <span className="text-slate-300 dark:text-slate-700">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-500" />
                  Caracas y Valencia
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 shrink-0">
            <a
              href={WHATSAPP_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-all inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Escribir por WhatsApp</span>
            </a>

            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-3.5 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-600 to-amber-500 hover:opacity-95 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-all inline-flex items-center justify-center gap-2"
            >
              <Instagram className="w-4 h-4" />
              <span>Ver Instagram @oratoria_aiso</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
            {[
              { id: 'all', label: `Todas las Fotos de Estudiantes (${INSTAGRAM_POSTS.length})` },
              { id: 'graduados', label: `Graduaciones y Certificados (${graduadosCount})` },
              { id: 'practicas', label: `Prácticas en Clase con Micrófono (${practicasCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id as 'all' | 'graduados' | 'practicas')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  activeFilter === tab.id
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Haz clic en cualquier fotografía de nuestros estudiantes para ampliarla
          </p>
        </div>

        {/* Instagram Photo Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredPosts.map((post, idx) => (
            <motion.div
              key={post.id}
              data-course-id={post.courseView || 'instagram-bio'}
              data-course-title={post.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              whileHover={{ y: -4 }}
              onClick={() => {
                if (post.courseView) {
                  recordSectionVisit(post.courseView, `Instagram Estudiantes: ${post.title}`);
                }
                setSelectedPost(post);
              }}
              className="group rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-400 dark:hover:border-indigo-500 transition-all overflow-hidden cursor-pointer flex flex-col"
            >
              {/* Post Top Bar */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src="/assets/aistudio/Dise_o_sin_t_tulo__24__e1fc85ad.png"
                    alt="AISO"
                    className="w-7 h-7 rounded-full object-contain bg-black p-0.5 shrink-0"
                  />
                  <div className="truncate">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white block leading-none">
                      oratoria_aiso
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate block mt-0.5">
                      {post.location}
                    </span>
                  </div>
                </div>
                <Instagram className="w-4 h-4 text-pink-600 dark:text-pink-400 shrink-0" />
              </div>

              {/* Clean Student Photo Frame */}
              <div className="relative aspect-square w-full bg-slate-900 overflow-hidden flex items-center justify-center">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center p-4 text-center">
                  <div className="flex items-center gap-5 text-white font-extrabold text-sm mb-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Heart className="w-4 h-4 fill-white text-white" />
                      {post.likes}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4 fill-white text-white" />
                      {post.comments}
                    </span>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-xl bg-white/95 text-slate-900 text-xs font-extrabold shadow-sm">
                    Ampliar Foto de Estudiantes
                  </span>
                </div>
              </div>

              {/* Post Caption Preview Footer */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                    <span className="truncate pr-2">{post.dateLabel}</span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 shrink-0">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      {post.likes}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-1">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {post.caption}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                  <span>Ver foto completa</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal for Selected Instagram Student Photo */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            data-course-id={selectedPost.courseView || 'instagram-bio'}
            data-course-title={selectedPost.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPost(null)}
            className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden grid md:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Cerrar vista previa"
                className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="md:col-span-7 bg-slate-950 flex items-center justify-center p-3 sm:p-5 max-h-[75vh]">
                <img
                  src={selectedPost.image}
                  alt={selectedPost.title}
                  className="max-h-[68vh] w-auto object-contain rounded-xl"
                />
              </div>

              <div className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <img
                      src="/assets/aistudio/Dise_o_sin_t_tulo__24__e1fc85ad.png"
                      alt="Logo AISO"
                      className="w-11 h-11 rounded-xl object-contain bg-black p-1"
                    />
                    <div>
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white block">
                        @oratoria_aiso
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                        {selectedPost.location}
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                      {selectedPost.dateLabel}
                    </span>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
                      {selectedPost.title}
                    </h3>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedPost.caption}
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <a
                    href={buildAisoWhatsAppUrl(selectedPost.title, selectedPost.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Inscribirme por WhatsApp</span>
                  </a>

                  {selectedPost.courseView && onNavigateView && (
                    <button
                      type="button"
                      onClick={() => {
                        const targetView = selectedPost.courseView!;
                        setSelectedPost(null);
                        onNavigateView(targetView);
                      }}
                      className="w-full py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>{selectedPost.courseButtonLabel || 'Ver Curso en la Web'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  <a
                    href={INSTAGRAM_PROFILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    <Instagram className="w-4 h-4 text-pink-600" />
                    <span>Abrir @oratoria_aiso en Instagram</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
