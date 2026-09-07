import React, { useState } from 'react';
import { Platform, SinglePostResponse } from '../../types/scraper';
import { PLATFORM_CONFIG, formatNumber, formatDate, getSentimentVisual } from '../../utils/colorTheory';
import { scraperApi } from '../../services/scraperApi';
import { SentimentPlutchik } from './SentimentPlutchik';

interface SinglePostScraperProps {
  onViewComments: (postId: number, username: string, platform: Platform) => void;
}

export const SinglePostScraper: React.FC<SinglePostScraperProps> = ({ onViewComments }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('ig');
  const [inputValue, setInputValue] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<SinglePostResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedRaw, setCopiedRaw] = useState<boolean>(false);

  const currentConfig = PLATFORM_CONFIG[selectedPlatform];

  const handlePlatformChange = (platform: Platform) => {
    setSelectedPlatform(platform);
    setError(null);
    setInputValue('');
  };

  const handlePasteSample = () => {
    setInputValue(currentConfig.sampleValue);
    setError(null);
  };

  const handleScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) {
      setError('Por favor ingresa una URL o identificador válido.');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await scraperApi.scrapeSinglePost(selectedPlatform, inputValue.trim());
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'Error al conectar con el backend de scraping.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyRaw = () => {
    if (!result?.post) return;
    const raw = result.post.raw_data || JSON.stringify(result.post, null, 2);
    navigator.clipboard.writeText(raw);
    setCopiedRaw(true);
    setTimeout(() => setCopiedRaw(false), 2500);
  };

  const engagementRate = result?.post?.followers
    ? (((result.post.likes + result.post.comments) / result.post.followers) * 100).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header descriptivo con teoría visual */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">target</span>
              Módulo de Extracción Unitaria
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
              Análisis y Scraping de Post Individual
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Procesa un único post en tiempo real según los nuevos endpoints del backend. Extrae métricas, persiste en base de datos, extrae comentarios y procesa el modelo de sentimientos en Azure Databricks.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Endpoint activo:</span>
            <code className="text-xs font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 text-cyan-400">
              /api/scraper/{selectedPlatform === 'ig' ? 'instagram' : selectedPlatform === 'tk' ? 'tiktok' : selectedPlatform === 'x' ? 'x' : selectedPlatform === 'fb' ? 'facebook' : 'youtube'}-post/
            </code>
          </div>
        </div>
      </div>

      {/* Selector de Plataforma interactivo */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {(Object.keys(PLATFORM_CONFIG) as Platform[]).map(platform => {
          const cfg = PLATFORM_CONFIG[platform];
          const isSelected = selectedPlatform === platform;

          return (
            <button
              key={platform}
              type="button"
              onClick={() => handlePlatformChange(platform)}
              className={`p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 text-left relative overflow-hidden group ${
                isSelected
                  ? 'bg-slate-900 border-slate-700 shadow-lg scale-[1.02]'
                  : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900/60 hover:border-slate-700/60 opacity-80 hover:opacity-100'
              }`}
            >
              {isSelected && (
                <div
                  className="absolute inset-x-0 bottom-0 h-1"
                  style={{ backgroundColor: cfg.accentColor }}
                />
              )}
              <span
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-transform group-hover:scale-110 ${cfg.badge}`}
              >
                <span className="material-symbols-outlined">{cfg.iconName}</span>
              </span>
              <span className="text-sm font-semibold text-slate-200">{cfg.name}</span>
            </button>
          );
        })}
      </div>

      {/* Formulario de Entrada */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md shadow-xl">
        <form onSubmit={handleScrape} className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-200 flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: currentConfig.accentColor }}
              />
              {currentConfig.inputLabel}
            </label>
            <button
              type="button"
              onClick={handlePasteSample}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 font-medium"
            >
              <span className="material-symbols-outlined text-sm">content_paste</span>
              Pegar ejemplo
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder={currentConfig.inputPlaceholder}
              className="w-full px-4 py-3.5 pl-11 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-sm font-mono transition-all"
            />
            <span className="material-symbols-outlined absolute left-3.5 top-3.5 text-slate-500 text-xl">
              {currentConfig.iconName}
            </span>
            {inputValue && (
              <button
                type="button"
                onClick={() => setInputValue('')}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">cancel</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <p className="text-xs text-slate-400">
              {selectedPlatform === 'fb' && 'Nota: Los URLs de Facebook con "&" se codifican automáticamente.'}
              {selectedPlatform === 'tk' && 'Puedes pegar la URL del video; se extraerá automáticamente el videoId.'}
              {selectedPlatform === 'x' && 'Puedes pegar la URL del tweet; se extraerá automáticamente el tweet_id.'}
              {selectedPlatform === 'yt' && 'Puedes pegar el enlace de YouTube o el video_id directo.'}
              {selectedPlatform === 'ig' && 'Requiere la URL pública del post o reel de Instagram.'}
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Extrayendo y Analizando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-lg">search_insights</span>
                  Extraer Publicación
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Mensaje de Error si ocurre */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-start gap-3 backdrop-blur-md">
          <span className="material-symbols-outlined text-rose-400 mt-0.5">error</span>
          <div className="flex-1">
            <p className="font-semibold">Error al procesar la solicitud</p>
            <p className="text-xs text-rose-400 mt-0.5">{error}</p>
            <div className="mt-2 text-xs text-slate-400">
              Sugerencia: Verifica que el backend Django esté corriendo en <code className="text-slate-300">http://127.0.0.1:8000</code> y que la llave API de {currentConfig.name} esté configurada en <code className="text-slate-300">ScraperKey</code>. También puedes activar el modo Demo en configuración para probar la interfaz visual.
            </div>
          </div>
        </div>
      )}

      {/* Tarjeta de Resultado del Post Unitario */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Badge de Estado del Backend: created vs already_exists */}
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between flex-wrap gap-3 ${
              result.status === 'created'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.15)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-2xl">
                {result.status === 'created' ? 'verified' : 'history'}
              </span>
              <div>
                <p className="font-bold text-sm">
                  {result.status === 'created'
                    ? '✨ Publicación Nueva Extraída y Registrada con Éxito'
                    : '📋 Publicación Previamente Registrada en Base de Datos'}
                </p>
                <p className="text-xs opacity-80">
                  ID en Base de Datos: <span className="font-mono font-bold">#{result.post_id}</span> | Usuario:{' '}
                  <span className="font-semibold">@{result.username}</span> | Comentarios guardados:{' '}
                  <span className="font-bold">{result.comments_saved}</span>
                </p>
              </div>
            </div>

            <button
              onClick={() => onViewComments(result.post_id, result.username, result.platform)}
              className="px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700 hover:bg-slate-800 text-slate-100 text-xs font-semibold flex items-center gap-2 shadow-sm transition-all"
            >
              <span className="material-symbols-outlined text-sm text-cyan-400">forum</span>
              Ver Comentarios Extraídos ({result.comments_saved || result.post.comments || 0})
            </button>
          </div>

          {/* Tarjeta Principal de la Publicación */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white ${currentConfig.badge}`}
                >
                  <span className="material-symbols-outlined text-2xl">{currentConfig.iconName}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-slate-100">@{result.post.username}</h2>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium border border-slate-700">
                      {currentConfig.name}
                    </span>
                    {result.post.is_loto && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 font-semibold">
                        🍀 Contenido Loto
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Publicado el: {formatDate(result.post.post_date)} • Extraído el: {formatDate(result.post.created_at)}
                  </p>
                </div>
              </div>

              {/* Acciones de post */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyRaw}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700"
                >
                  <span className="material-symbols-outlined text-sm">
                    {copiedRaw ? 'check' : 'content_copy'}
                  </span>
                  {copiedRaw ? 'Copiado' : 'Copiar JSON'}
                </button>
              </div>
            </div>

            {/* Métricas Clave en Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/60 flex items-center gap-3">
                <span className="p-2 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
                  <span className="material-symbols-outlined text-lg leading-none">favorite</span>
                </span>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Likes</p>
                  <p className="text-base font-bold text-slate-100 font-mono">
                    {formatNumber(result.post.likes)}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/60 flex items-center gap-3">
                <span className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                  <span className="material-symbols-outlined text-lg leading-none">chat_bubble</span>
                </span>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Comentarios</p>
                  <p className="text-base font-bold text-slate-100 font-mono">
                    {formatNumber(result.post.comments)}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/60 flex items-center gap-3">
                <span className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                  <span className="material-symbols-outlined text-lg leading-none">visibility</span>
                </span>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Vistas</p>
                  <p className="text-base font-bold text-slate-100 font-mono">
                    {formatNumber(result.post.views)}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/60 flex items-center gap-3">
                <span className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="material-symbols-outlined text-lg leading-none">trending_up</span>
                </span>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Engagement</p>
                  <p className="text-base font-bold text-emerald-400 font-mono">
                    {engagementRate}%
                  </p>
                </div>
              </div>
            </div>

            {/* Texto o Caption del Post */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">subject</span>
                Descripción / Caption
              </h4>
              <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line font-sans">
                {result.post.description || '(Sin descripción de texto registrada)'}
              </p>
            </div>

            {/* Análisis Emocional de Databricks */}
            <SentimentPlutchik
              emotions={result.post}
              sentimientoGlobal={result.post.sentimiento_global}
            />
          </div>
        </div>
      )}
    </div>
  );
};
