import React, { useState, useEffect } from 'react';
import { Platform, ServerStatus } from './types/scraper';
import { scraperApi } from './services/scraperApi';
import { Navbar, ActiveTab } from './components/scraper/Navbar';
import { SinglePostScraper } from './components/scraper/SinglePostScraper';
import { CommentsViewer } from './components/scraper/CommentsViewer';
import { LatestResults } from './components/scraper/LatestResults';
import { InfluencerHistory } from './components/scraper/InfluencerHistory';
import { MetricsDashboard } from './components/scraper/MetricsDashboard';
import { TriggerExtraction } from './components/scraper/TriggerExtraction';
import { SettingsModal } from './components/scraper/SettingsModal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('single');
  const [serverStatus, setServerStatus] = useState<ServerStatus>({
    status: 'Comprobando...',
    version: ''
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [demoMode, setDemoMode] = useState<boolean>(
    localStorage.getItem('scraper_demo_mode') !== 'false' // Por defecto true para garantizar navegación visual inmediata
  );

  // Parámetros transferidos para el visor de comentarios
  const [selectedPostIdForComments, setSelectedPostIdForComments] = useState<number | null>(null);
  const [selectedUsernameForComments, setSelectedUsernameForComments] = useState<string>('');
  const [selectedPlatformForComments, setSelectedPlatformForComments] = useState<Platform>('ig');

  const refreshHealth = async () => {
    const status = await scraperApi.checkHealth();
    setServerStatus(status);
  };

  useEffect(() => {
    refreshHealth();
    const interval = setInterval(refreshHealth, 25000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleDemoMode = () => {
    const newVal = !demoMode;
    setDemoMode(newVal);
    localStorage.setItem('scraper_demo_mode', String(newVal));
  };

  // Navegación directa al visor de comentarios al hacer clic en un post
  const handleNavigateToComments = (postId: number, username: string, platform: Platform) => {
    setSelectedPostIdForComments(postId);
    setSelectedUsernameForComments(username);
    setSelectedPlatformForComments(platform);
    setActiveTab('comments');
  };

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100 font-sans flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Barra de Navegación Principal */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        serverStatus={serverStatus}
        onOpenSettings={() => setIsSettingsOpen(true)}
        demoMode={demoMode}
        onToggleDemoMode={handleToggleDemoMode}
      />

      {/* Contenido Principal con Fondos Ambientales */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        {/* Luces de fondo difuminadas para estética premium */}
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Notificación de Modo Demo si está activo */}
        {demoMode && (
          <div className="mb-6 p-3 rounded-2xl bg-gradient-to-r from-amber-950/30 via-slate-900/50 to-slate-900/50 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-base text-amber-400">info</span>
              <span>
                <strong>Modo Demostración Activo:</strong> Puedes explorar todas las funcionalidades interactivas (posts individuales, comentarios, métricas, pétalos de Databricks) con datos simulados si tu servidor Django local no está encendido.
              </span>
            </div>
            <button
              onClick={handleToggleDemoMode}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              Cambiar a Conexión Directa
            </button>
          </div>
        )}

        {/* Renderizado de Vistas según Pestaña Activa */}
        <div className="relative z-10">
          {activeTab === 'single' && (
            <SinglePostScraper onViewComments={handleNavigateToComments} />
          )}

          {activeTab === 'comments' && (
            <CommentsViewer
              initialPostId={selectedPostIdForComments}
              initialUsername={selectedUsernameForComments}
              initialPlatform={selectedPlatformForComments}
            />
          )}

          {activeTab === 'latest' && (
            <LatestResults onSelectPostComments={handleNavigateToComments} />
          )}

          {activeTab === 'influencers' && (
            <InfluencerHistory onViewComments={handleNavigateToComments} />
          )}

          {activeTab === 'metrics' && <MetricsDashboard />}

          {activeTab === 'trigger' && <TriggerExtraction />}
        </div>
      </main>

      {/* Footer Tecnológico */}
      <footer className="border-t border-slate-900 bg-slate-950/90 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400">Multi-Scraper Media Pro</span>
            <span>•</span>
            <span>Django 5 + REST Framework</span>
            <span>•</span>
            <span>Azure Databricks MLflow</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              Instagram • TikTok • X • Facebook • YouTube
            </span>
          </div>
        </div>
      </footer>

      {/* Modal de Configuración */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        serverStatus={serverStatus}
        onRefreshHealth={refreshHealth}
      />
    </div>
  );
};

export default App;
