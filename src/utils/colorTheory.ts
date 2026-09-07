// Utilidades de Teoría del Color para Multi-Scraper Media Pro
// Basado en la Rueda de Emociones de Robert Plutchik y paletas armónicas para redes sociales

import { Platform, SentimentType } from '../types/scraper';

export interface EmotionColorConfig {
  name: string;
  key: string;
  color: string;
  bgLight: string;
  border: string;
  textColor: string;
  description: string;
}

export const EMOTIONS_PALETTE: Record<string, EmotionColorConfig> = {
  alegria: {
    name: 'Alegría',
    key: 'alegria',
    color: '#F59E0B',
    bgLight: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.35)',
    textColor: 'text-amber-400',
    description: 'Optimismo, deleite y euforia positiva'
  },
  confianza: {
    name: 'Confianza',
    key: 'confianza',
    color: '#10B981',
    bgLight: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.35)',
    textColor: 'text-emerald-400',
    description: 'Aprobación, seguridad y credibilidad'
  },
  miedo: {
    name: 'Miedo',
    key: 'miedo',
    color: '#14B8A6',
    bgLight: 'rgba(20, 184, 166, 0.12)',
    border: 'rgba(20, 184, 166, 0.35)',
    textColor: 'text-teal-400',
    description: 'Cautela, aprensión y alarma'
  },
  sorpresa: {
    name: 'Sorpresa',
    key: 'sorpresa',
    color: '#06B6D4',
    bgLight: 'rgba(6, 182, 212, 0.12)',
    border: 'rgba(6, 182, 212, 0.35)',
    textColor: 'text-cyan-400',
    description: 'Asombro, novedad e impacto'
  },
  tristeza: {
    name: 'Tristeza',
    key: 'tristeza',
    color: '#6366F1',
    bgLight: 'rgba(99, 102, 241, 0.12)',
    border: 'rgba(99, 102, 241, 0.35)',
    textColor: 'text-indigo-400',
    description: 'Melancolía, decepción y pesar'
  },
  aversion: {
    name: 'Aversión',
    key: 'aversion',
    color: '#A855F7',
    bgLight: 'rgba(168, 85, 247, 0.12)',
    border: 'rgba(168, 85, 247, 0.35)',
    textColor: 'text-purple-400',
    description: 'Rechazo, disgusto o desdén'
  },
  ira: {
    name: 'Ira',
    key: 'ira',
    color: '#EF4444',
    bgLight: 'rgba(239, 68, 68, 0.12)',
    border: 'rgba(239, 68, 68, 0.35)',
    textColor: 'text-rose-400',
    description: 'Indignación, enojo y confrontación'
  },
  anticipacion: {
    name: 'Anticipación',
    key: 'anticipacion',
    color: '#F97316',
    bgLight: 'rgba(249, 115, 22, 0.12)',
    border: 'rgba(249, 115, 22, 0.35)',
    textColor: 'text-orange-400',
    description: 'Expectativa, interés e intriga'
  }
};

export const PLATFORM_CONFIG: Record<Platform, {
  name: string;
  badge: string;
  gradient: string;
  accentColor: string;
  iconName: string;
  inputPlaceholder: string;
  inputLabel: string;
  sampleValue: string;
}> = {
  ig: {
    name: 'Instagram',
    badge: 'bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 text-white',
    gradient: 'from-pink-500/20 via-rose-500/10 to-purple-600/20',
    accentColor: '#E1306C',
    iconName: 'photo_camera',
    inputLabel: 'URL del Post o Reel de Instagram',
    inputPlaceholder: 'https://www.instagram.com/usuario/p/C_abc123/',
    sampleValue: 'https://www.instagram.com/loto_hn/p/C_abc123/'
  },
  tk: {
    name: 'TikTok',
    badge: 'bg-slate-900 border border-cyan-400/40 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.25)]',
    gradient: 'from-cyan-500/20 via-slate-900/30 to-rose-500/20',
    accentColor: '#00F2FE',
    iconName: 'music_note',
    inputLabel: 'Video ID de TikTok (o enlace completo)',
    inputPlaceholder: '7306132438047116586',
    sampleValue: '7306132438047116586'
  },
  x: {
    name: 'X (Twitter)',
    badge: 'bg-slate-800 border border-slate-600 text-slate-100 shadow-[0_0_10px_rgba(255,255,255,0.1)]',
    gradient: 'from-sky-500/15 via-slate-800/30 to-slate-900/40',
    accentColor: '#38BDF8',
    iconName: 'tag',
    inputLabel: 'Tweet ID (o enlace completo del Tweet)',
    inputPlaceholder: '1671370010743263233',
    sampleValue: '1671370010743263233'
  },
  fb: {
    name: 'Facebook',
    badge: 'bg-blue-600/90 border border-blue-400/30 text-white shadow-[0_0_12px_rgba(37,99,235,0.25)]',
    gradient: 'from-blue-600/20 via-indigo-900/30 to-slate-900/40',
    accentColor: '#1877F2',
    iconName: 'groups',
    inputLabel: 'URL del Post de Facebook (se codifica automáticamente)',
    inputPlaceholder: 'https://www.facebook.com/photo?fbid=1709187494547460',
    sampleValue: 'https://www.facebook.com/photo?fbid=1709187494547460'
  },
  yt: {
    name: 'YouTube',
    badge: 'bg-red-600/90 border border-red-500/30 text-white shadow-[0_0_12px_rgba(239,68,68,0.25)]',
    gradient: 'from-red-600/20 via-rose-950/30 to-slate-900/40',
    accentColor: '#FF0000',
    iconName: 'smart_display',
    inputLabel: 'Video ID de YouTube (o enlace watch?v=...)',
    inputPlaceholder: 'fX-g6XNrkiA',
    sampleValue: 'fX-g6XNrkiA'
  }
};

export const getSentimentVisual = (sentiment: SentimentType) => {
  const norm = (sentiment || '').toLowerCase();
  if (norm.includes('pos')) {
    return {
      label: 'Positivo',
      color: '#10B981',
      badgeClass: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
      icon: 'sentiment_very_satisfied',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]'
    };
  }
  if (norm.includes('neg')) {
    return {
      label: 'Negativo',
      color: '#EF4444',
      badgeClass: 'bg-rose-500/15 text-rose-300 border border-rose-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
      icon: 'sentiment_very_dissatisfied',
      glow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]'
    };
  }
  return {
    label: 'Neutro',
    color: '#94A3B8',
    badgeClass: 'bg-slate-700/30 text-slate-300 border border-slate-600/40 shadow-[0_0_10px_rgba(148,163,184,0.1)]',
    icon: 'sentiment_neutral',
    glow: ''
  };
};

export const formatNumber = (num: number = 0): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toLocaleString();
};

export const formatDate = (dateStr?: string): string => {
  if (!dateStr) return 'Fecha no disponible';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateStr;
  }
};
