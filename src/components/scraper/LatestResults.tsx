import React, { useState, useEffect } from 'react';
import { Platform, ScrapeResult } from '../../types/scraper';
import { PLATFORM_CONFIG, formatNumber, formatDate, getSentimentVisual } from '../../utils/colorTheory';
import { scraperApi } from '../../services/scraperApi';

interface LatestResultsProps {
  onSelectPostComments: (postId: number, username: string, platform: Platform) => void;
}

export const LatestResults: React.FC<LatestResultsProps> = ({ onSelectPostComments }) => {
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [limit, setLimit] = useState<number>(50);
  const [results, setResults] = useState<ScrapeResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRawPost, setSelectedRawPost] = useState<ScrapeResult | null>(null);

  const fetchResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await scraperApi.getLatestResults({
        platform: platformFilter === 'all' ? undefined : platformFilter,
        limit
      });
      setResults(data);
    } catch (err: any) {
      setError(err.message || 'Error al obtener las publicaciones recientes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [platformFilter, limit]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">dynamic_feed</span>
              Feed de Resultados
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
              Últimas Publicaciones Extraídas
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Explora las extracciones persistidas en SQLite / Azure App Service con métricas de engagement, fecha de captura y desglose de sentimientos.
            </p>
          </div>

          <button
            onClick={fetchResults}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 flex items-center gap-2 transition-all cursor-pointer self-start md:self-auto"
          >
            <span className={`material-symbols-outlined text-sm ${loading ? 'animate-spin' : ''}`}>
              refresh
            </span>
            Actualizar Feed
          </button>
        </div>
      </div>

      {/* Barra de Filtros */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setPlatformFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              platformFilter === 'all'
                ? 'bg-slate-100 text-slate-900 shadow-md'
                : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            Todas ({results.length})
          </button>

          {(Object.keys(PLATFORM_CONFIG) as Platform[]).map(p => {
            const isSel = platformFilter === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPlatformFilter(p)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isSel
                    ? 'bg-slate-800 text-white border border-slate-600 shadow-sm'
                    : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: PLATFORM_CONFIG[p].accentColor }}
                />
                {PLATFORM_CONFIG[p].name}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Límite:</span>
          <select
            value={limit}
            onChange={e => setLimit(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none"
          >
            <option value={20}>20 registros</option>
            <option value={50}>50 registros</option>
            <option value={100}>100 registros</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-rose-400">error</span>
          <p>{error}</p>
        </div>
      )}

      {/* Grid de Publicaciones */}
      {loading ? (
        <div className="p-16 text-center rounded-3xl bg-slate-900/40 border border-slate-800">
          <span className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin inline-block mb-3" />
          <p className="text-sm text-slate-300">Cargando publicaciones recientes...</p>
        </div>
      ) : results.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-slate-900/40 border border-slate-800">
          <span className="material-symbols-outlined text-4xl text-slate-600 mb-2">inbox</span>
          <p className="text-sm font-semibold text-slate-300">No hay publicaciones disponibles</p>
          <p className="text-xs text-slate-500 mt-1">
            Usa el módulo de Post Unitario o Extracción Masiva para agregar nuevos registros.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map(post => {
            const pConfig = PLATFORM_CONFIG[post.platform] || PLATFORM_CONFIG.ig;
            const sVisual = getSentimentVisual(post.sentimiento_global);
            const engagementRate = post.followers
              ? (((post.likes + post.comments) / post.followers) * 100).toFixed(2)
              : '0.00';

            return (
              <div
                key={post.id}
                className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition-all duration-300 hover:shadow-xl flex flex-col justify-between group"
              >
                <div>
                  {/* Encabezado del Post */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm ${pConfig.badge}`}
                      >
                        <span className="material-symbols-outlined text-base">{pConfig.iconName}</span>
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                          @{post.username}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {formatDate(post.post_date)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {post.is_loto && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          🍀 LOTO
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${sVisual.badgeClass}`}>
                        {sVisual.label}
                      </span>
                    </div>
                  </div>

                  {/* Descripción corta */}
                  <p className="text-xs text-slate-300 line-clamp-3 mb-4 leading-relaxed font-sans">
                    {post.description || '(Sin descripción textual disponible)'}
                  </p>
                </div>

                <div>
                  {/* Métricas rápidas */}
                  <div className="grid grid-cols-4 gap-2 py-2.5 px-3 rounded-2xl bg-slate-950/60 border border-slate-800/60 text-center mb-3">
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Likes</p>
                      <p className="text-xs font-bold text-rose-400 font-mono">
                        {formatNumber(post.likes)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Comentarios</p>
                      <p className="text-xs font-bold text-cyan-400 font-mono">
                        {formatNumber(post.comments)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Vistas</p>
                      <p className="text-xs font-bold text-indigo-400 font-mono">
                        {formatNumber(post.views)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-medium">Engage</p>
                      <p className="text-xs font-bold text-emerald-400 font-mono">{engagementRate}%</p>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
                    <span className="text-[11px] text-slate-400 font-mono">
                      Post #{post.id} • {formatNumber(post.followers)} seg.
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedRawPost(post)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition-colors"
                        title="Ver JSON crudo"
                      >
                        <span className="material-symbols-outlined text-xs">code</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectPostComments(post.id, post.username, post.platform)}
                        className="px-3 py-1 rounded-xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-900/80 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-xs">forum</span>
                        Comentarios ({post.comments || 0})
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal para ver JSON crudo del post */}
      {selectedRawPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-4 max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400">code</span>
                Respuesta Cruda (raw_data) — Post #{selectedRawPost.id}
              </h3>
              <button
                onClick={() => setSelectedRawPost(null)}
                className="text-slate-400 hover:text-slate-200"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 font-mono overflow-auto flex-1 leading-relaxed">
              {selectedRawPost.raw_data || JSON.stringify(selectedRawPost, null, 2)}
            </pre>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedRawPost(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
