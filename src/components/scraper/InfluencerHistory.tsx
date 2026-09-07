import React, { useState } from 'react';
import { Platform, InfluencerProfileData } from '../../types/scraper';
import { PLATFORM_CONFIG, formatNumber, formatDate, getSentimentVisual } from '../../utils/colorTheory';
import { scraperApi } from '../../services/scraperApi';
import { SentimentPlutchik } from './SentimentPlutchik';

interface InfluencerHistoryProps {
  onViewComments: (postId: number, username: string, platform: Platform) => void;
}

export const InfluencerHistory: React.FC<InfluencerHistoryProps> = ({ onViewComments }) => {
  const [query, setQuery] = useState<string>('loto_honduras');
  const [profile, setProfile] = useState<InfluencerProfileData | null>(null);
  const [availableList, setAvailableList] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (targetUsername?: string) => {
    const userToSearch = (targetUsername || query).trim();
    if (!userToSearch) return;

    setLoading(true);
    setError(null);

    try {
      const response = await scraperApi.getInfluencerProfile(userToSearch);
      setProfile(response.influencer || null);
      setAvailableList(response.influencers_list || []);
    } catch (err: any) {
      setError(err.message || 'Error al consultar el perfil del influencer.');
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">badge</span>
              Perfil e Historial de Creador
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
              Análisis Histórico de Influencer
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Consulta el perfil acumulado, seguimiento de seguidores, sentimiento predominante y distribución emocional de todas las publicaciones del usuario.
            </p>
          </div>
        </div>
      </div>

      {/* Buscador */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md shadow-xl">
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Ingresa el handle del influencer (ej. loto_honduras, will)"
              className="w-full px-4 py-3.5 pl-11 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm font-mono"
            />
            <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-slate-500 text-xl">
              search
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm shadow-lg shadow-purple-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-lg">person_search</span>
            )}
            Consultar Influencer
          </button>
        </form>

        {/* Chips sugeridos */}
        {availableList.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-400">Influencers registrados:</span>
            {availableList.map(u => (
              <button
                key={u}
                type="button"
                onClick={() => {
                  setQuery(u);
                  handleSearch(u);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 hover:border-purple-500/40 text-xs text-purple-300 font-mono transition-all"
              >
                @{u}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-rose-400">error</span>
          <p>{error}</p>
        </div>
      )}

      {/* Perfil del Influencer */}
      {profile && (
        <div className="space-y-6 animate-fadeIn">
          {/* Card de Cabecera del Influencer */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold font-mono shadow-lg shadow-purple-600/30">
                  {profile.username.charAt(0).toUpperCase()}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold text-slate-100">@{profile.username}</h2>
                    {profile.is_loto && (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        🍀 Contenido Loto
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Última actualización: {formatDate(profile.last_updated)} • Plataforma habitual:{' '}
                    <span className="font-semibold text-slate-300 uppercase">
                      {profile.latest_platform}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Sentimiento General:</span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    getSentimentVisual(profile.sentimiento_global).badgeClass
                  }`}
                >
                  {getSentimentVisual(profile.sentimiento_global).label}
                </span>
              </div>
            </div>

            {/* KPIs del Perfil */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/60">
                <p className="text-xs text-slate-400 font-medium">Seguidores Actuales</p>
                <p className="text-xl font-bold text-purple-400 font-mono mt-1">
                  {formatNumber(profile.latest_followers)}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/60">
                <p className="text-xs text-slate-400 font-medium">Posts Analizados</p>
                <p className="text-xl font-bold text-slate-100 font-mono mt-1">
                  {formatNumber(profile.total_posts)}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/60">
                <p className="text-xs text-slate-400 font-medium">Última Publicación</p>
                <p className="text-xs font-bold text-slate-200 mt-2 font-mono truncate">
                  {formatDate(profile.latest_post_date)}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/60">
                <p className="text-xs text-slate-400 font-medium">Plataforma</p>
                <p className="text-base font-bold text-slate-200 mt-1 uppercase flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: PLATFORM_CONFIG[profile.latest_platform]?.accentColor || '#A855F7' }}
                  />
                  {profile.latest_platform}
                </p>
              </div>
            </div>

            {/* Pétalos Emocionales de Databricks para el Influencer */}
            <SentimentPlutchik
              emotions={profile}
              sentimientoGlobal={profile.sentimiento_global}
            />
          </div>

          {/* Timeline de Publicaciones del Influencer */}
          {profile.posts && profile.posts.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-400">history_edu</span>
                Historial de Publicaciones Monitoreadas ({profile.posts.length})
              </h3>

              <div className="space-y-3">
                {profile.posts.map(p => (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-slate-300 font-mono">#{p.id}</span>
                        <span className="text-xs text-slate-400 font-mono">{formatDate(p.post_date)}</span>
                        {p.is_loto && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            🍀 Loto
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2">{p.description || '(Sin texto)'}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right text-xs">
                        <p className="font-bold text-slate-200 font-mono">{formatNumber(p.likes)} likes</p>
                        <p className="text-slate-400 font-mono">{formatNumber(p.comments)} comentarios</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onViewComments(p.id, p.username, p.platform)}
                        className="px-3 py-1.5 rounded-xl bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-900/80 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-xs">forum</span>
                        Ver Comentarios
                      </button>
                    </div>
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
