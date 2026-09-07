import React, { useState, useEffect } from 'react';
import { Platform, PostComment, UserCommentsResponse } from '../../types/scraper';
import { PLATFORM_CONFIG, formatDate, formatNumber } from '../../utils/colorTheory';
import { scraperApi } from '../../services/scraperApi';

interface CommentsViewerProps {
  initialPostId?: number | null;
  initialUsername?: string;
  initialPlatform?: Platform;
}

export const CommentsViewer: React.FC<CommentsViewerProps> = ({
  initialPostId = null,
  initialUsername = '',
  initialPlatform = 'ig'
}) => {
  const [activeMode, setActiveMode] = useState<'byPost' | 'byUser'>(
    initialPostId ? 'byPost' : initialUsername ? 'byUser' : 'byPost'
  );

  // Inputs
  const [postIdInput, setPostIdInput] = useState<string>(initialPostId ? String(initialPostId) : '');
  const [usernameInput, setUsernameInput] = useState<string>(initialUsername || '');
  const [platformInput, setPlatformInput] = useState<Platform>(initialPlatform);
  const [limitInput, setLimitInput] = useState<number>(500);

  // Estado de datos
  const [comments, setComments] = useState<PostComment[]>([]);
  const [userSummary, setUserSummary] = useState<{ total_posts: number; total_comments: number } | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Si llegan props iniciales, cargar automáticamente
  useEffect(() => {
    if (initialPostId) {
      setPostIdInput(String(initialPostId));
      setActiveMode('byPost');
      fetchPostComments(initialPostId);
    } else if (initialUsername) {
      setUsernameInput(initialUsername);
      if (initialPlatform) setPlatformInput(initialPlatform);
      setActiveMode('byUser');
      fetchUserComments(initialUsername, initialPlatform);
    }
  }, [initialPostId, initialUsername, initialPlatform]);

  const fetchPostComments = async (id: number) => {
    setLoading(true);
    setError(null);
    setUserSummary(null);

    try {
      const data = await scraperApi.getPostComments(id);
      setComments(data);
    } catch (err: any) {
      setError(err.message || 'No se pudieron recuperar los comentarios del post.');
      setComments([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserComments = async (username: string, platform: Platform) => {
    setLoading(true);
    setError(null);

    try {
      const data: UserCommentsResponse = await scraperApi.getUserComments(username, platform, limitInput);
      setComments(data.comments || []);
      setUserSummary({
        total_posts: data.total_posts || 0,
        total_comments: data.total_comments || 0
      });
    } catch (err: any) {
      setError(err.message || 'No se pudieron recuperar los comentarios del usuario.');
      setComments([]);
      setUserSummary(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeMode === 'byPost') {
      const id = parseInt(postIdInput.trim(), 10);
      if (isNaN(id)) {
        setError('Ingresa un ID numérico de publicación válido.');
        return;
      }
      fetchPostComments(id);
    } else {
      if (!usernameInput.trim()) {
        setError('Ingresa el nombre de usuario o handle.');
        return;
      }
      fetchUserComments(usernameInput.trim(), platformInput);
    }
  };

  // Filtrado local por término de búsqueda en vivo
  const filteredComments = comments.filter(c =>
    (c.texto || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExportCSV = () => {
    if (!comments.length) return;
    const headers = ['ID', 'Post_ID', 'Plataforma', 'Fecha', 'Texto'];
    const rows = filteredComments.map(c => [
      c.id,
      c.post,
      c.platform,
      `"${c.created_at}"`,
      `"${c.texto.replace(/"/g, '""')}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `comentarios_${activeMode}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2">
              <span className="material-symbols-outlined text-sm">forum</span>
              Explorador de Comentarios
            </div>
            <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
              Visor de Comentarios de Redes Sociales
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl">
              Inspecciona los comentarios individuales guardados en <code className="text-slate-300 font-mono">PostComment</code> por publicación individual o consulta el universo agregado de comentarios por influencer.
            </p>
          </div>

          {/* Switch de Modo */}
          <div className="flex items-center p-1 rounded-2xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setActiveMode('byPost');
                setError(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeMode === 'byPost'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-sm">article</span>
              Por Publicación (Post ID)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveMode('byUser');
                setError(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeMode === 'byUser'
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-sm">person</span>
              Por Usuario (Historial)
            </button>
          </div>
        </div>
      </div>

      {/* Formulario de Consulta */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800/80 backdrop-blur-md shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          {activeMode === 'byPost' ? (
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                ID de la Publicación (<code className="text-cyan-400 font-mono">post_id</code> en ScrapeResult)
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="number"
                    value={postIdInput}
                    onChange={e => setPostIdInput(e.target.value)}
                    placeholder="Ej. 123"
                    className="w-full px-4 py-3 pl-11 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-sm font-mono"
                  />
                  <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-500 text-xl">
                    tag
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm shadow-lg shadow-cyan-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-base">search</span>
                  )}
                  Consultar Comentarios
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Endpoint correspondiente: <code className="text-slate-300 font-mono">GET /api/scraper/post-comments/?post_id={postIdInput || '123'}</code>
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    Plataforma
                  </label>
                  <select
                    value={platformInput}
                    onChange={e => setPlatformInput(e.target.value as Platform)}
                    className="w-full px-4 py-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
                  >
                    {(Object.keys(PLATFORM_CONFIG) as Platform[]).map(p => (
                      <option key={p} value={p}>
                        {PLATFORM_CONFIG[p].name} ({p.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-200 mb-2">
                    Username / Handle del Usuario
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={e => setUsernameInput(e.target.value)}
                      placeholder="Ej. will, loto_honduras, diario_diez"
                      className="w-full px-4 py-3 pl-11 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 text-sm font-mono"
                    />
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-slate-500 text-xl">
                      alternate_email
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                <p className="text-xs text-slate-400">
                  Endpoint: <code className="text-slate-300 font-mono">GET /api/scraper/user-comments/?username={usernameInput || 'usuario'}&platform={platformInput}&limit={limitInput}</code>
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm shadow-lg shadow-cyan-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-base">search</span>
                  )}
                  Buscar Comentarios del Usuario
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Error si ocurre */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-rose-400">error</span>
          <p>{error}</p>
        </div>
      )}

      {/* Resumen de Comentarios de Usuario */}
      {userSummary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 animate-fadeIn">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Publicaciones Analizadas</p>
            <p className="text-xl font-bold text-slate-100 font-mono mt-1">
              {formatNumber(userSummary.total_posts)}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <p className="text-xs text-slate-400 font-medium">Total de Comentarios</p>
            <p className="text-xl font-bold text-cyan-400 font-mono mt-1">
              {formatNumber(userSummary.total_comments)}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 col-span-2 sm:col-span-1">
            <p className="text-xs text-slate-400 font-medium">Plataforma</p>
            <p className="text-base font-bold text-slate-200 mt-1 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              {PLATFORM_CONFIG[platformInput].name}
            </p>
          </div>
        </div>
      )}

      {/* Barra de Filtro y Exportación de Comentarios */}
      {comments.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Filtrar por palabra clave en comentario..."
              className="w-full px-3 py-2 pl-9 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
            <span className="material-symbols-outlined absolute left-2.5 top-2 text-slate-500 text-base">
              filter_list
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <span className="text-xs text-slate-400">
              Mostrando <span className="font-bold text-slate-200">{filteredComments.length}</span> de{' '}
              <span className="font-bold text-slate-200">{comments.length}</span> comentarios
            </span>

            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-700 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              Exportar CSV
            </button>
          </div>
        </div>
      )}

      {/* Lista de Comentarios */}
      <div className="space-y-3">
        {loading && (
          <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800">
            <span className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin inline-block mb-3" />
            <p className="text-sm text-slate-300 font-medium">Recuperando comentarios de la base de datos...</p>
          </div>
        )}

        {!loading && comments.length === 0 && !error && (
          <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800">
            <span className="material-symbols-outlined text-4xl text-slate-600 mb-2">forum</span>
            <p className="text-sm font-semibold text-slate-300">No hay comentarios cargados</p>
            <p className="text-xs text-slate-500 mt-1">
              Ingresa un ID de post o usuario para visualizar la conversación y opiniones extraídas.
            </p>
          </div>
        )}

        {!loading &&
          filteredComments.map((comment, index) => {
            const platformCfg = PLATFORM_CONFIG[comment.platform as Platform] || PLATFORM_CONFIG.ig;

            return (
              <div
                key={comment.id || index}
                className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-all hover:bg-slate-900 group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 text-xs font-mono font-bold">
                      #{index + 1}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${platformCfg.badge}`}
                    >
                      {platformCfg.name}
                    </span>
                    <span className="text-xs text-slate-400">
                      Post Ref: <span className="font-mono text-slate-300 font-semibold">#{comment.post}</span>
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-500 font-mono">
                    {formatDate(comment.created_at)}
                  </span>
                </div>

                <div className="pl-9 pr-2">
                  <p className="text-sm text-slate-200 leading-relaxed font-sans">
                    {comment.texto}
                  </p>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};
