import React, { useState, useEffect } from 'react';
import { scraperApi } from '../../services/scraperApi';
import { ServerStatus } from '../../types/scraper';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverStatus: ServerStatus;
  onRefreshHealth: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  serverStatus,
  onRefreshHealth
}) => {
  const [backendUrl, setBackendUrl] = useState<string>(scraperApi.getBaseUrl());
  const [demoMode, setDemoMode] = useState<boolean>(
    localStorage.getItem('scraper_demo_mode') === 'true'
  );
  const [tokenInput, setTokenInput] = useState<string>(scraperApi.getToken() || '');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Bulk update keys state
  const [keysJson, setKeysJson] = useState<string>(
    JSON.stringify(
      {
        ig: { general: ['TU_RAPIDAPI_KEY_AQUI'] },
        tk: { search: ['KEY_A'], posts: ['KEY_B'] }
      },
      null,
      2
    )
  );
  const [keysStatus, setKeysStatus] = useState<string | null>(null);

  useEffect(() => {
    setBackendUrl(scraperApi.getBaseUrl());
    setTokenInput(scraperApi.getToken() || '');
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSaveConfig = () => {
    scraperApi.setBaseUrl(backendUrl);
    localStorage.setItem('scraper_demo_mode', String(demoMode));
    if (tokenInput.trim()) {
      scraperApi.setToken(tokenInput.trim());
    } else {
      scraperApi.clearAuth();
    }
    setSaveSuccess(true);
    onRefreshHealth();
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleBulkUpdateKeys = async () => {
    setKeysStatus(null);
    try {
      const parsed = JSON.parse(keysJson);
      await scraperApi.bulkUpdateKeys(parsed);
      setKeysStatus('¡Llaves actualizadas exitosamente en ScraperKey!');
    } catch (err: any) {
      setKeysStatus(`Error: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-slate-800 text-cyan-400 border border-slate-700">
              <span className="material-symbols-outlined text-xl">settings</span>
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Configuración del Backend y Conexión</h2>
              <p className="text-xs text-slate-400">Ajusta endpoints, tokens JWT y modo de simulación</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {/* Estado del Servidor */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className={`w-3 h-3 rounded-full animate-pulse ${
                serverStatus.status === 'Servidor Vivo' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <div>
              <p className="text-xs font-semibold text-slate-200">
                Estado: <span className="font-bold">{serverStatus.status}</span>
              </p>
              <p className="text-[11px] text-slate-400">Versión: {serverStatus.version || 'Offline'}</p>
            </div>
          </div>

          <button
            onClick={onRefreshHealth}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-xs">sync</span>
            Probar Conexión
          </button>
        </div>

        {/* Formulario Principal de Configuración */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              URL Base de la API REST de Django
            </label>
            <input
              type="text"
              value={backendUrl}
              onChange={e => setBackendUrl(e.target.value)}
              placeholder="http://127.0.0.1:8000"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              En local usar <code className="text-slate-400 font-mono">http://127.0.0.1:8000</code>. En Azure App Service usar la URL de despliegue.
            </p>
          </div>

          {/* Switch de Modo Demo */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-200">Modo Demostración / Fallback Visual</p>
              <p className="text-[11px] text-slate-400">
                Provee respuestas completas con datos simulados si el backend local no está encendido.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={demoMode}
                onChange={e => setDemoMode(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Bearer Token JWT (<code className="text-cyan-400 font-mono">access_token</code>)
            </label>
            <input
              type="password"
              value={tokenInput}
              onChange={e => setTokenInput(e.target.value)}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Token de sesión utilizado en el header <code className="text-slate-400">Authorization: Bearer</code>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveConfig}
            className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-md shadow-cyan-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {saveSuccess ? (
              <>
                <span className="material-symbols-outlined text-sm">check</span>
                ¡Configuración Guardada!
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">save</span>
                Guardar Configuración
              </>
            )}
          </button>
        </div>

        {/* Sección de Llaves API Bulk Update */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-amber-400">key</span>
              Actualización Masiva de Llaves (Admin - /bulk_update/)
            </h3>
          </div>

          <textarea
            rows={4}
            value={keysJson}
            onChange={e => setKeysJson(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-mono focus:outline-none"
          />

          <div className="flex items-center justify-between gap-2">
            {keysStatus && <span className="text-xs text-amber-400">{keysStatus}</span>}
            <button
              type="button"
              onClick={handleBulkUpdateKeys}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 ml-auto cursor-pointer"
            >
              Enviar a /bulk_update/
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
