import React from 'react';
import { EmotionalPetals, SentimentType } from '../../types/scraper';
import { EMOTIONS_PALETTE, getSentimentVisual } from '../../utils/colorTheory';

interface SentimentPlutchikProps {
  emotions: EmotionalPetals;
  sentimientoGlobal?: SentimentType;
  showTitle?: boolean;
  compact?: boolean;
}

export const SentimentPlutchik: React.FC<SentimentPlutchikProps> = ({
  emotions,
  sentimientoGlobal = 'Positivo',
  showTitle = true,
  compact = false
}) => {
  const globalVis = getSentimentVisual(sentimientoGlobal);

  // Calcular la suma total para porcentajes normalizados
  const emotionKeys = Object.keys(EMOTIONS_PALETTE);
  const rawValues = emotionKeys.map(k => (emotions as any)[k] || 0);
  const maxVal = Math.max(...rawValues, 1);
  const sumVal = rawValues.reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="rounded-2xl p-5 bg-slate-900/80 border border-slate-800/80 backdrop-blur-md shadow-xl">
      {showTitle && (
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/60 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-400 border border-amber-500/30">
              <span className="material-symbols-outlined text-lg leading-none">psychology</span>
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                Análisis Emocional Databricks
                <span className="text-[11px] font-normal px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  Rueda de Plutchik
                </span>
              </h3>
              <p className="text-xs text-slate-400">Ponderación de emociones acumuladas</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Predominante:</span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 ${globalVis.badgeClass}`}>
              <span className="material-symbols-outlined text-sm">{globalVis.icon}</span>
              {globalVis.label}
            </span>
          </div>
        </div>
      )}

      {/* Grid de emociones con teoría del color de Plutchik */}
      <div className={`grid gap-3 ${compact ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
        {emotionKeys.map(key => {
          const cfg = EMOTIONS_PALETTE[key];
          const val = (emotions as any)[key] || 0;
          const percentage = Math.min(Math.round((val / maxVal) * 100), 100);
          const sharePercentage = Math.round((val / sumVal) * 100);

          return (
            <div
              key={key}
              className="p-3.5 rounded-xl border transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between"
              style={{
                backgroundColor: cfg.bgLight,
                borderColor: cfg.border
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shadow-sm"
                    style={{ backgroundColor: cfg.color }}
                  />
                  {cfg.name}
                </span>
                <span className="text-xs font-bold font-mono" style={{ color: cfg.color }}>
                  {val.toFixed(1)}
                  <span className="text-[10px] text-slate-400 ml-1">({sharePercentage}%)</span>
                </span>
              </div>

              {/* Barra de intensidad visual con gradiente suave */}
              <div className="w-full bg-slate-950/60 rounded-full h-2 overflow-hidden border border-slate-800/40 my-1">
                <div
                  className="h-full rounded-full transition-all duration-700 ease-out"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: cfg.color,
                    boxShadow: `0 0 8px ${cfg.color}88`
                  }}
                />
              </div>

              {!compact && (
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-1 italic">
                  {cfg.description}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
