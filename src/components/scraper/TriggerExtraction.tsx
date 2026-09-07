import React, { useState } from 'react';
import { Platform } from '../../types/scraper';
import { PLATFORM_CONFIG } from '../../utils/colorTheory';
import { scraperApi } from '../../services/scraperApi';

export const TriggerExtraction: React.FC = () => {
  const [platform, setPlatform] = useState<Platform>('ig');
  const [targetsText, setTargetsText] = useState<string>('loto_honduras\ndiario_diez');
  const [loading, setLoading] = useState<boolean>(false);
  const [statusResponse, setStatusResponse] = useState<{ status: string; platform: string; started_at: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targets = targetsText
      .split(/[\n,]+/)
      .map(t => t.trim().replace(/^@/, ''))
      .filter(Boolean);

    if (targets.length === 0) {
      setError('Por favor ingresa al menos un usuario o canal objetivo.');
      return;
    }

    setLoading(true);
    setError(null);
    setStatusResponse(null);

    try {
      const res = await scraperApi.triggerExtraction({ platform, targets });
      setStatusResponse(res);
    } catch (err: any) {
      setError(err.message || 'Error al iniciar la extracción masiva.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold mb-2">
            <span className="material-symbols-outlined text-sm">rocket_launch</span>
            Extracción Masiva en Hilos Daemon
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
            Disparador de Extracción Asíncrona
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Inicia la recolección multicanal para una lista de influencers o páginas. La extracción corre en hilos daemon en segundo plano para no bloquear peticiones HTTP.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Selector de plataforma */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Selecciona la Plataforma
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {(Object.keys(PLATFORM_CONFIG) as Platform[]).map(p => {
                const cfg = PLATFORM_CONFIG[p];
                const isSel = platform === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPlatform(p)}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-center gap-2 text-xs font-semibold ${
                      isSel
                        ? 'bg-slate-800 border-slate-600 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cfg.accentColor }}
                    />
                    {cfg.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Textarea para los targets */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-slate-200">
                Lista de Objetivos (Usuarios / Canales / Páginas)
              </label>
              <span className="text-xs text-slate-400">Separados por línea o comas</span>
            </div>
            <textarea
              rows={5}
              value={targetsText}
              onChange={e => setTargetsText(e.target.value)}
              placeholder="ejemplo_usuario_1&#10;ejemplo_usuario_2&#10;ejemplo_usuario_3"
              className="w-full p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-sm font-mono"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <p className="text-xs text-slate-400">
              Endpoint: <code className="text-slate-300 font-mono">POST /api/scraper/trigger_extraction/</code> (Respuesta 202 Accepted)
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-semibold text-sm shadow-lg shadow-amber-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span className="material-symbols-outlined text-lg">play_arrow</span>
              )}
              Lanzar Extracción Asíncrona
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-rose-400">error</span>
          <p>{error}</p>
        </div>
      )}

      {statusResponse && (
        <div className="p-5 rounded-3xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 shadow-xl space-y-2 animate-fadeIn">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-2xl text-emerald-400">task_alt</span>
            <p className="font-bold text-base">{statusResponse.status}</p>
          </div>
          <p className="text-xs text-slate-300 pl-9">
            Se ha iniciado el proceso daemon para la plataforma{' '}
            <span className="font-bold uppercase text-emerald-300">{statusResponse.platform}</span> en fecha{' '}
            <span className="font-mono text-slate-200">{statusResponse.started_at}</span>. Los nuevos posts aparecerán automáticamente en el Feed de Resultados al finalizar la extracción.
          </p>
        </div>
      )}
    </div>
  );
};
