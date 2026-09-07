// Tipos para la suite Multi-Scraper Media Pro

export type Platform = 'ig' | 'tk' | 'x' | 'yt' | 'fb';

export type SentimentType = 'Positivo' | 'Negativo' | 'Neutro' | string;

export interface DimUsuario {
  id?: number;
  platform: Platform;
  username: string;
  followers: number;
  followers_updated_at?: string;
}

export interface EmotionalPetals {
  alegria: number;
  confianza: number;
  miedo: number;
  sorpresa: number;
  tristeza: number;
  aversion: number;
  ira: number;
  anticipacion: number;
}

export interface ScrapeResult extends EmotionalPetals {
  id: number;
  platform: Platform;
  username: string;
  dim_usuario?: number | DimUsuario;
  followers: number;
  post_date: string;
  likes: number;
  comments: number;
  views: number;
  description: string;
  raw_data?: string;
  created_at: string;
  is_loto: boolean;
  sentimiento_global: SentimentType;
  usuario?: DimUsuario;
}

export interface PostComment {
  id: number;
  post: number;
  texto: string;
  platform: Platform;
  created_at: string;
}

export interface SinglePostResponse {
  status: 'created' | 'already_exists';
  post_id: number;
  username: string;
  platform: Platform;
  comments_saved: number;
  post: ScrapeResult;
}

export interface UserCommentsResponse {
  username: string;
  platform: Platform;
  total_posts: number;
  total_comments: number;
  comments: PostComment[];
}

export interface MetricsData {
  total_extracted: number;
  total_profiles: number;
  avg_engagement: number;
  platform_distribution: Record<Platform, number>;
  weekly_volume: {
    Mon: number;
    Tue: number;
    Wed: number;
    Thu: number;
    Fri: number;
    Sat: number;
    Sun: number;
  };
  users_api_calls: Record<string, number>;
}

export interface InfluencerProfileData {
  username: string;
  total_posts: number;
  latest_platform: Platform;
  latest_followers: number;
  latest_post_date: string;
  last_updated: string;
  sentimiento_global: SentimentType;
  is_loto: boolean;
  alegria: number;
  confianza: number;
  miedo: number;
  sorpresa: number;
  tristeza: number;
  aversion: number;
  ira: number;
  anticipacion: number;
  posts: ScrapeResult[];
}

export interface InfluencerHistoryResponse {
  influencer?: InfluencerProfileData;
  influencers_list?: string[];
  results?: ScrapeResult[];
}

export interface ServerStatus {
  status: string;
  version: string;
}

export type UserRole = 'Admin_Scraper' | 'Director' | 'Gerente' | 'Usuario' | 'Colaborador';

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  role?: UserRole;
  is_staff?: boolean;
}

export interface TriggerExtractionPayload {
  platform: Platform;
  targets: string[];
}
