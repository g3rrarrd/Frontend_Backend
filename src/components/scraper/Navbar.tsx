import React from 'react';
import { ServerStatus } from '../../types/scraper';

export type ActiveTab = 'single' | 'comments' | 'latest' | 'influencers' | 'metrics' | 'trigger';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  serverStatus: ServerStatus;
  onOpenSettings: () => void;
  demoMode: boolean;
  onToggleDemoMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  serverStatus,
  onOpenSettings,
  demoMode,
  onToggleDemoMode
}) => {
  const tabs: { id: ActiveTab; label: string; icon: string; badge?: string }[] = [
    { id: 'single', label: 'Post Unitario', icon: 'target', badge: 'Nuevo' },
    { id: 'comments', label: 'Comentarios', icon: 'forum', badge: 'Nuevo' },
    { id: 'latest', label: 'Resultados Recientes', icon: 'dynamic_feed' },
    { id: 'influencers', label: 'Influencers e Historial', icon: 'badge' },
    { id: 'metrics', label: 'Dashboard de Métricas', icon: 'monitoring' },
    { id: 'trigger', label: 'Extracción Masiva', icon: 'rocket_launch' }
  ];

  const isServerOnline = serverStatus.status === 'Servidor Vivo';

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo y Nombre */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onTabChange('single')}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-rose-500 p-0.5 shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <span className="material-symbols-outlined text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-rose-400 text-xl font-bold">
                  hub
                </span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold text-slate-100 tracking-tight font-display">
                  Multi-Scraper <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">Media Pro</span>
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  v1.6.1
                </span>
              </div>
              <p className="text-[10px] text-slate-400">Extracción y Sentimientos Databricks</p>
            </div>
          </div>

          {/* Estado del Servidor & Controles Rápidos */}
          <div className="flex items-center gap-2.5">
            {/* Toggle Rápido Demo Mode */}
            <button
              type="button"
              onClick={onToggleDemoMode}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                demoMode
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-sm'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title="Alternar entre conexión en vivo y modo demo"
            >
              <span className="material-symbols-outlined text-sm">
                {demoMode ? 'smart_toy' : 'cloud'}
              </span>
              <span className="hidden sm:inline">
                {demoMode ? 'Modo Demo Activo' : 'Conexión Directa'}
              </span>
            </button>

            {/* Badge de Estado del Servidor */}
            <div
              className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium ${
                isServerOnline
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isServerOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                }`}
              />
              <span className="font-mono">{serverStatus.status}</span>
            </div>

            {/* Botón de Ajustes */}
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-slate-700 transition-colors cursor-pointer"
              title="Configuración del Servidor"
            >
              <span className="material-symbols-outlined text-lg">settings</span>
            </button>
          </div>
        </div>

        {/* Barra de Navegación de Pestañas */}
        <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/40">
          {tabs.map(tab => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 text-cyan-300 border border-slate-700 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <span className="material-symbols-outlined text-sm">{tab.icon}</span>
                {tab.label}
                {tab.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
