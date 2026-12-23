import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Maximize2,
  Sparkles,
  Mic2,
  Cpu,
  Users,
  Crown,
  TrendingUp,
} from 'lucide-react';
import { Workshop } from '../types';

interface CourseCoverHeaderProps {
  course: Workshop;
  onViewFlyer: (course: Workshop) => void;
}

export default function CourseCoverHeader({ course, onViewFlyer }: CourseCoverHeaderProps) {
  const [imgError, setImgError] = useState(false);

  const isAI = course.category === 'community-ia' || course.id.includes('ia');
  const isAtencion = course.category === 'atencion' || course.id.includes('atencion');
  const isVentas = course.category === 'ventas' || course.id.includes('ventas');
  const isLiderazgo = course.category === 'liderazgo' || course.id.includes('liderazgo');

  const CategoryIcon = isAI
    ? Cpu
    : isAtencion
    ? Users
    : isVentas
    ? TrendingUp
    : isLiderazgo
    ? Crown
    : Mic2;

  const categoryLabel = isAI
    ? 'Community Manager IA Expert · 2027'
    : isAtencion
    ? 'Atención al Cliente · 2027'
    : isVentas
    ? 'Ventas de Alto Impacto · 2027'
    : isLiderazgo
    ? 'Liderazgo de Alto Impacto · 2027'
    : 'Oratoria Presencial · 2027';

  const accentTheme = isAI
    ? {
        surface:
          'bg-gradient-to-br from-sky-50/90 via-white to-indigo-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/40',
        kicker: 'text-sky-700 dark:text-sky-400',
        iconBox:
          'bg-sky-100/80 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-800',
        flyerRing: 'border-sky-200/90 dark:border-sky-800/70 group-hover/flyer:border-sky-500',
      }
    : isAtencion
    ? {
        surface:
          'bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/35',
        kicker: 'text-emerald-700 dark:text-emerald-400',
        iconBox:
          'bg-emerald-100/80 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800',
        flyerRing:
          'border-emerald-200/90 dark:border-emerald-800/70 group-hover/flyer:border-emerald-500',
      }
    : isVentas
    ? {
        surface:
          'bg-gradient-to-br from-amber-50/85 via-white to-orange-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/35',
        kicker: 'text-amber-800 dark:text-amber-400',
        iconBox:
          'bg-amber-100/80 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800',
        flyerRing:
          'border-amber-200/90 dark:border-amber-800/70 group-hover/flyer:border-amber-500',
      }
    : isLiderazgo
    ? {
        surface:
          'bg-gradient-to-br from-blue-50/85 via-white to-indigo-50/45 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/40',
        kicker: 'text-blue-700 dark:text-blue-400',
        iconBox:
          'bg-blue-100/80 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200/80 dark:border-blue-800',
        flyerRing:
          'border-blue-200/90 dark:border-blue-800/70 group-hover/flyer:border-blue-500',
      }
    : {
        surface:
          'bg-gradient-to-br from-indigo-50/80 via-white to-blue-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40',
        kicker: 'text-indigo-700 dark:text-indigo-400',
        iconBox:
          'bg-indigo-100/80 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-800',
        flyerRing:
          'border-indigo-200/90 dark:border-indigo-800/70 group-hover/flyer:border-indigo-500',
      };

  return (
    <div
      className={`relative overflow-hidden ${accentTheme.surface} text-slate-900 dark:text-white p-6 sm:p-7 border-b border-slate-200/80 dark:border-slate-800 transition-colors`}
    >
      {/* Top Unboxed Metadata Row + Flyer Inspection Trigger */}
      <div className="relative z-10 flex items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className={`font-extrabold tracking-tight ${accentTheme.kicker}`}>
            Academia AISO
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
            ·
          </span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {course.city.includes('y') ? course.city : `Sede ${course.city}`}
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
            ·
          </span>
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            {course.academicHours || course.duration}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onViewFlyer(course)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-700 text-xs font-bold shadow-2xs transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Maximize2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Ampliar Flyer</span>
        </button>
      </div>

      {/* Asymmetric Bento Split: Executive Typography (7 Cols) + Official Flyer Showcase (5 Cols) */}
      <div className="relative z-10 grid sm:grid-cols-12 gap-5 items-center">
        <div className="sm:col-span-7 space-y-3">
          <div className="inline-flex items-center gap-2">
            <div
              className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${accentTheme.iconBox}`}
            >
              <CategoryIcon className="w-3.5 h-3.5" />
            </div>
            <span className={`text-xs font-bold tracking-wide ${accentTheme.kicker}`}>
              {categoryLabel}
            </span>
          </div>

          <h3
            className="text-2xl sm:text-[1.7rem] font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            {course.title}
          </h3>

          {course.subtitle && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
              {course.subtitle}
            </p>
          )}

          {/* Quick Bento Fact Strip */}
          <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                {course.startDate}
              </span>
            </div>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <div className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span className="font-semibold tabular-nums">{course.schedule}</span>
            </div>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 hidden sm:inline">
              ·
            </span>
            <div className="inline-flex items-center gap-1.5 w-full sm:w-auto">
              <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="truncate">{course.venue}</span>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Interactive Flyer Vitrina */}
        <div className="sm:col-span-5 flex justify-center sm:justify-end">
          <div
            onClick={() => onViewFlyer(course)}
            title={`Ampliar flyer oficial: ${course.title}`}
            className={`relative group/flyer w-full max-w-[230px] rounded-2xl overflow-hidden border bg-slate-950 shadow-md transition-all duration-200 cursor-pointer ${accentTheme.flyerRing}`}
          >
            {!imgError ? (
              <img
                src={course.image}
                alt={course.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-auto max-h-[250px] object-contain block mx-auto transition-transform duration-300 group-hover/flyer:scale-[1.02]"
              />
            ) : (
              <div className="p-6 text-center space-y-2 text-white bg-slate-900">
                <Sparkles className="w-6 h-6 text-amber-400 mx-auto" />
                <p className="text-xs font-bold">{course.title}</p>
                <p className="text-[11px] text-slate-400">{course.city}</p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent px-3 py-2 opacity-0 group-hover/flyer:opacity-100 transition-opacity flex items-center justify-between text-[11px] font-semibold text-white">
              <span>Ver afiche oficial</span>
              <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
