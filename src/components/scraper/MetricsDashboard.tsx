import React, { useState, useEffect } from 'react';
import { MetricsData, Platform } from '../../types/scraper';
import { PLATFORM_CONFIG, formatNumber } from '../../utils/colorTheory';
import { scraperApi } from '../../services/scraperApi';

export const MetricsDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await scraperApi.getMetrics();
      setMetrics(data);
    } catch (err: any) {
      setError(err.message || 'Error al obtener métricas agregadas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const totalDist = metrics
    ? Object.values(metrics.platform_distribution).reduce((a, b) => a + b, 0) || 1
    : 1;

  const maxWeekly = metrics
    ? Math.max(...Object.values(metrics.weekly_volume), 1)
    : 1;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">monitoring</span>
              Dashboard Ejecutivo
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
              Métricas y Rendimiento del Scraper
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Estadísticas consolidadas de extracción, engagement rate mediano, distribución por plataforma y consumo de API por usuario.
            </p>
          </div>

          <button
            onClick={fetchMetrics}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-all cursor-pointer self-start md:self-auto"
          >
            <span className={`material-symbols-outlined text-sm ${loading ? 'animate-spin' : ''}`}>
              refresh
            </span>
            Refrescar Métricas
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-rose-400">error</span>
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="p-16 text-center rounded-3xl bg-slate-900/40 border border-slate-800">
          <span className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-400 rounded-full animate-spin inline-block mb-3" />
          <p className="text-sm text-slate-300">Calculando métricas agregadas del sistema...</p>
        </div>
      )}

      {metrics && !loading && (
        <div className="space-y-6 animate-fadeIn">
          {/* Tarjetas KPI Superiores */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800/80 flex items-center gap-4 shadow-lg">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-blue-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <span className="material-symbols-outlined text-3xl">cloud_sync</span>
              </span>
              <div>
                <p className="text-xs text-slate-400 font-medium">Total Extraído</p>
                <p className="text-2xl font-bold text-slate-100 font-mono mt-0.5">
                  {formatNumber(metrics.total_extracted)}
                </p>
                <p className="text-[11px] text-slate-500">Publicaciones registradas</p>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800/80 flex items-center gap-4 shadow-lg">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <span className="material-symbols-outlined text-3xl">group</span>
              </span>
              <div>
                <p className="text-xs text-slate-400 font-medium">Perfiles Monitoreados</p>
                <p className="text-2xl font-bold text-slate-100 font-mono mt-0.5">
                  {formatNumber(metrics.total_profiles)}
                </p>
                <p className="text-[11px] text-slate-500">DimUsuario únicos</p>
              </div>
            </div>

            <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800/80 flex items-center gap-4 shadow-lg">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <span className="material-symbols-outlined text-3xl">insights</span>
              </span>
              <div>
                <p className="text-xs text-slate-400 font-medium">Engagement Rate Promedio</p>
                <p className="text-2xl font-bold text-emerald-400 font-mono mt-0.5">
                  {metrics.avg_engagement.toFixed(2)}%
                </p>
                <p className="text-[11px] text-slate-500">Mediana (likes+comentarios)/seguidores</p>
              </div>
            </div>
          </div>

          {/* Gráfico 1: Distribución por Plataforma con Teoría del Color */}
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-400">pie_chart</span>
                  Distribución de Publicaciones por Plataforma
                </h3>
                <p className="text-xs text-slate-400">Volumen total segmentado por red social</p>
              </div>
            </div>

            {/* Barra de Progreso Multi-color Segmentada */}
            <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-950 border border-slate-800 p-0.5 gap-0.5">
              {(Object.keys(PLATFORM_CONFIG) as Platform[]).map(p => {
                const count = metrics.platform_distribution[p] || 0;
                const percentage = ((count / totalDist) * 100).toFixed(1);
                const cfg = PLATFORM_CONFIG[p];

                return (
                  <div
                    key={p}
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: cfg.accentColor
                    }}
                    title={`${cfg.name}: ${count} (${percentage}%)`}
                    className="h-full rounded-sm transition-all duration-700 hover:brightness-125 cursor-pointer"
                  />
                );
              })}
            </div>

            {/* Tarjetas de cada plataforma */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
              {(Object.keys(PLATFORM_CONFIG) as Platform[]).map(p => {
                const count = metrics.platform_distribution[p] || 0;
                const percentage = ((count / totalDist) * 100).toFixed(1);
                const cfg = PLATFORM_CONFIG[p];

                return (
                  <div
                    key={p}
                    className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/60 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: cfg.accentColor }}
                        />
                        {cfg.name}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{percentage}%</span>
                    </div>

                    <p className="text-base font-bold text-slate-100 font-mono">
                      {formatNumber(count)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Gráfico 2: Volumen Semanal */}
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span className="material-symbols-outlined text-cyan-400">bar_chart</span>
                  Volumen Semanal de Extracción
                </h3>
                <p className="text-xs text-slate-400">Publicaciones extraídas de Lunes a Domingo</p>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-48 pt-6 px-2">
              {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map(day => {
                const val = metrics.weekly_volume[day] || 0;
                const heightPct = Math.max(Math.round((val / maxWeekly) * 100), 8);
                const dayNames: Record<string, string> = {
                  Mon: 'Lun',
                  Tue: 'Mar',
                  Wed: 'Mié',
                  Thu: 'Jue',
                  Fri: 'Vie',
                  Sat: 'Sáb',
                  Sun: 'Dom'
                };

                return (
                  <div key={day} className="flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="text-[10px] text-slate-400 font-mono font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                      {val}
                    </span>

                    <div className="w-full bg-slate-950/80 rounded-xl h-full flex items-end p-1 border border-slate-800/60">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full rounded-lg bg-gradient-to-t from-cyan-600 to-indigo-500 group-hover:from-cyan-500 group-hover:to-indigo-400 transition-all duration-500 shadow-md shadow-cyan-500/20"
                      />
                    </div>

                    <span className="text-xs font-semibold text-slate-300 font-mono">
                      {dayNames[day]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tabla de Consumo por Usuario del Sistema */}
          {metrics.users_api_calls && (
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span className="material-symbols-outlined text-amber-400">leaderboard</span>
                  Llamadas a la API por Usuario del Sistema
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(metrics.users_api_calls).map(([usr, calls]) => (
                  <div
                    key={usr}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl bg-slate-800 text-slate-200 flex items-center justify-center font-bold text-xs font-mono">
                        {usr.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-200">@{usr}</p>
                        <p className="text-[10px] text-slate-500">Usuario activo</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold font-mono text-cyan-400">
                      {calls} <span className="text-[10px] text-slate-500 font-normal">reqs</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
