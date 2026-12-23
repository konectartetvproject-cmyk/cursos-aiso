import React from 'react';
import { coursesData } from '../data/coursesData';
import HighImpactCoursePage from './HighImpactCoursePage';

export default function VentasCourseOnly() {
  const ventasCourse = coursesData.find((c) => c.id === 'ventas-2027') || coursesData[1];

  return (
    <HighImpactCoursePage
      course={ventasCourse}
      accent="amber"
      kicker="Curso Presencial · Ventas de Alto Impacto"
      heroQuestion="¿Qué respondes cuando te dicen «está caro»?"
      shareQueryParam="ventas"
      toolsOrFrameworks={[
        'Psicología del Consumidor',
        'Efecto Señuelo y Anclaje',
        'Manejo de Objeciones',
        'Cierres por Resumen y Alternativas',
        'Seguimiento por WhatsApp',
      ]}
    />
  );
}
