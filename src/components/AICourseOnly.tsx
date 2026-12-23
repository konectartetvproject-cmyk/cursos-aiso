import React from 'react';
import { coursesData } from '../data/coursesData';
import HighImpactCoursePage, { CourseProfileOutcome } from './HighImpactCoursePage';

const CM_IA_PROFILES: CourseProfileOutcome[] = [
  {
    id: 'emprendedor',
    label: 'Emprendedor / Marca Propia',
    headline: 'Convierte tus ideas en campañas reales con calendarios, flyers y ventas por WhatsApp',
    points: [
      'Define la voz de tu marca y planifica publicaciones para educar, conversar y vender.',
      'Crea ganchos, imágenes, historias y carruseles profesionales con Canva e IA.',
      'Configura respuestas rápidas en WhatsApp Business y mide resultados con Meta Ads.',
    ],
  },
  {
    id: 'freelance',
    label: 'Community Manager / Freelance',
    headline: 'Arma tu portafolio profesional y presenta propuestas con servicios y tarifas',
    points: [
      'Delimita tus servicios, audita cuentas de clientes y construye perfiles de cliente ideal.',
      'Compara ChatGPT, Gemini y Claude para crear asistentes propios para cada marca.',
      'Programa calendarios en Meta Business Suite e interpreta métricas reales de rentabilidad.',
    ],
  },
  {
    id: 'equipo',
    label: 'Equipo de Marketing y Ventas',
    headline: 'Atiende comunidades con estrategia y transforma consultas en oportunidades comerciales',
    points: [
      'Organiza la producción semanal de contenido adaptando una oferta a varios formatos.',
      'Gestiona comentarios, mensajes directos y simula la atención de críticas públicas.',
      'Prepara informes automatizados con IA recomendando mejoras basadas en datos.',
    ],
  },
];

export default function AICourseOnly() {
  const cmIaCourse = coursesData.find((c) => c.id === 'community-ia-2027') || coursesData[3];

  return (
    <HighImpactCoursePage
      course={cmIaCourse}
      accent="sky"
      kicker="Formación Presencial · Community Manager IA Expert de Alto Impacto"
      heroQuestion="Convierte una idea en una campaña de redes."
      shareQueryParam="community-manager-ia"
      toolsOrFrameworks={[
        'ChatGPT',
        'Gemini',
        'Claude',
        'Canva',
        'Meta Business Suite',
        'WhatsApp Business',
        'Meta Ads',
      ]}
      profiles={CM_IA_PROFILES}
    />
  );
}
