import React from 'react';
import { coursesData } from '../data/coursesData';
import HighImpactCoursePage from './HighImpactCoursePage';

export default function LiderazgoCourseOnly() {
  const liderazgoCourse = coursesData.find((c) => c.id === 'liderazgo-2027') || coursesData[2];

  return (
    <HighImpactCoursePage
      course={liderazgoCourse}
      accent="blue"
      kicker="Curso Presencial · 24 Horas · Liderazgo de Alto Impacto"
      heroQuestion="Dirige un equipo que sepa cómo avanzar."
      shareQueryParam="liderazgo"
      toolsOrFrameworks={[
        'Liderazgo Situacional',
        'Autocontrol Bajo Presión',
        'Método SMART',
        'Matriz de Eisenhower',
        'Resolución de Conflictos',
      ]}
    />
  );
}
