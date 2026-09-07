// Cliente API para Django REST Framework Multi-Scraper Media Pro
// Maneja autenticación JWT, rotación de tokens, endpoints individuales y modo demostración interactivo

import {
  Platform,
  SinglePostResponse,
  PostComment,
  UserCommentsResponse,
  ScrapeResult,
  MetricsData,
  InfluencerProfileData,
  ServerStatus,
  TriggerExtractionPayload
} from '../types/scraper';

const DEFAULT_BASE_URL = 'http://127.0.0.1:8000';

export class ScraperApiService {
  private static instance: ScraperApiService;

  public static getInstance(): ScraperApiService {
    if (!ScraperApiService.instance) {
      ScraperApiService.instance = new ScraperApiService();
    }
    return ScraperApiService.instance;
  }

  public getBaseUrl(): string {
    const custom = localStorage.getItem('scraper_api_url');
    if (custom && custom.trim()) {
      return custom.replace(/\/+$/, '');
    }
    return (import.meta as any).env?.VITE_API_URL?.replace(/\/+$/, '') || DEFAULT_BASE_URL;
  }

  public setBaseUrl(url: string): void {
    if (!url) {
      localStorage.removeItem('scraper_api_url');
    } else {
      localStorage.setItem('scraper_api_url', url.trim());
    }
  }

  public getToken(): string | null {
    return localStorage.getItem('scraper_access_token');
  }

  public setToken(token: string, refreshToken?: string): void {
    localStorage.setItem('scraper_access_token', token);
    if (refreshToken) {
      localStorage.setItem('scraper_refresh_token', refreshToken);
    }
  }

  public clearAuth(): void {
    localStorage.removeItem('scraper_access_token');
    localStorage.removeItem('scraper_refresh_token');
    localStorage.removeItem('scraper_user_info');
  }

  private async fetchWithAuth<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const baseUrl = this.getBaseUrl();
    const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
    const token = this.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...((options.headers as Record<string, string>) || {})
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, { ...options, headers });

      if (response.status === 401 && localStorage.getItem('scraper_refresh_token')) {
        // Intentar refresh de token
        const refreshed = await this.refreshToken();
        if (refreshed) {
          headers['Authorization'] = `Bearer ${this.getToken()}`;
          const retryResponse = await fetch(url, { ...options, headers });
          if (!retryResponse.ok) {
            throw new Error(`Error ${retryResponse.status}: ${await retryResponse.text()}`);
          }
          return await retryResponse.json();
        }
      }

      if (!response.ok) {
        let errorMsg = `Error HTTP ${response.status}`;
        try {
          const errData = await response.json();
          errorMsg = errData.detail || errData.error || errData.message || JSON.stringify(errData);
        } catch {
          errorMsg = await response.text();
        }
        throw new Error(errorMsg);
      }

      return await response.json();
    } catch (err: any) {
      // Si la conexión falla (servidor no levantado en local), permitir fallback elegante
      console.warn(`[ScraperApi] Llamada fallida a ${url}:`, err.message);
      throw err;
    }
  }

  public async refreshToken(): Promise<boolean> {
    const refresh = localStorage.getItem('scraper_refresh_token');
    if (!refresh) return false;

    try {
      const baseUrl = this.getBaseUrl();
      const response = await fetch(`${baseUrl}/api/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.access) {
          localStorage.setItem('scraper_access_token', data.access);
          if (data.refresh) {
            localStorage.setItem('scraper_refresh_token', data.refresh);
          }
          return true;
        }
      }
    } catch (e) {
      console.error('Error al refrescar token', e);
    }
    return false;
  }

  // --- Endpoints Principales ---

  public async checkHealth(): Promise<ServerStatus> {
    try {
      const baseUrl = this.getBaseUrl();
      const res = await fetch(`${baseUrl}/api/scraper/public_status/`);
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Silencioso
    }
    return { status: 'Desconectado', version: 'Offline' };
  }

  // Helper para extraer IDs de URLs si el usuario pegó el enlace entero
  public cleanTargetInput(platform: Platform, input: string): string {
    const trimmed = input.trim();
    if (!trimmed) return '';

    if (platform === 'tk') {
      // Si es URL de TikTok: https://www.tiktok.com/@user/video/7306132438047116586
      const match = trimmed.match(/video\/(\d+)/i);
      if (match) return match[1];
    } else if (platform === 'x') {
      // Si es URL de Twitter/X: https://x.com/user/status/1671370010743263233
      const match = trimmed.match(/status\/(\d+)/i);
      if (match) return match[1];
    } else if (platform === 'yt') {
      // Si es URL de YouTube: https://www.youtube.com/watch?v=fX-g6XNrkiA o youtu.be/fX-g6XNrkiA
      const matchV = trimmed.match(/[?&]v=([a-zA-Z0-9_-]+)/);
      if (matchV) return matchV[1];
      const matchShort = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
      if (matchShort) return matchShort[1];
    }

    return trimmed;
  }

  // POST UNITARIO SEGÚN PLATAFORMA
  public async scrapeSinglePost(platform: Platform, rawInput: string): Promise<SinglePostResponse> {
    const cleaned = this.cleanTargetInput(platform, rawInput);

    let endpoint = '';
    switch (platform) {
      case 'ig':
        endpoint = `/api/scraper/instagram-post/?post_url=${encodeURIComponent(cleaned)}`;
        break;
      case 'tk':
        endpoint = `/api/scraper/tiktok-post/?videoId=${encodeURIComponent(cleaned)}`;
        break;
      case 'x':
        endpoint = `/api/scraper/x-post/?tweet_id=${encodeURIComponent(cleaned)}`;
        break;
      case 'fb':
        // Facebook requiere codificación estricta por posibles ampersands
        endpoint = `/api/scraper/facebook-post/?post_url=${encodeURIComponent(cleaned)}`;
        break;
      case 'yt':
        endpoint = `/api/scraper/youtube-post/?video_id=${encodeURIComponent(cleaned)}`;
        break;
    }

    try {
      return await this.fetchWithAuth<SinglePostResponse>(endpoint);
    } catch (error) {
      // Si falla la conexión local y no hay backend disponible, proveer simulación interactiva rica
      if (localStorage.getItem('scraper_demo_mode') === 'true' || (error as Error).message.includes('Failed to fetch')) {
        return this.getMockSinglePost(platform, cleaned);
      }
      throw error;
    }
  }

  // COMENTARIOS POR POST UNITARIO
  public async getPostComments(postId: number): Promise<PostComment[]> {
    const endpoint = `/api/scraper/post-comments/?post_id=${postId}`;
    try {
      return await this.fetchWithAuth<PostComment[]>(endpoint);
    } catch (error) {
      if (localStorage.getItem('scraper_demo_mode') === 'true' || (error as Error).message.includes('Failed to fetch')) {
        return this.getMockPostComments(postId);
      }
      throw error;
    }
  }

  // COMENTARIOS POR USUARIO
  public async getUserComments(username: string, platform: Platform, limit: number = 1000): Promise<UserCommentsResponse> {
    const endpoint = `/api/scraper/user-comments/?username=${encodeURIComponent(username)}&platform=${platform}&limit=${limit}`;
    try {
      return await this.fetchWithAuth<UserCommentsResponse>(endpoint);
    } catch (error) {
      if (localStorage.getItem('scraper_demo_mode') === 'true' || (error as Error).message.includes('Failed to fetch')) {
        return this.getMockUserComments(username, platform);
      }
      throw error;
    }
  }

  // RESULTADOS RECIENTES
  public async getLatestResults(params: { platform?: Platform; since?: string; limit?: number } = {}): Promise<ScrapeResult[]> {
    const query = new URLSearchParams();
    if (params.platform) query.set('platform', params.platform);
    if (params.since) query.set('since', params.since);
    if (params.limit) query.set('limit', String(params.limit));

    const endpoint = `/api/scraper/latest_results/?${query.toString()}`;
    try {
      return await this.fetchWithAuth<ScrapeResult[]>(endpoint);
    } catch (error) {
      if (localStorage.getItem('scraper_demo_mode') === 'true' || (error as Error).message.includes('Failed to fetch')) {
        return this.getMockLatestResults(params.platform);
      }
      throw error;
    }
  }

  // HISTORIAL Y PERFIL DE INFLUENCER
  public async getUserHistory(query: string): Promise<ScrapeResult[]> {
    const endpoint = `/api/scraper/user_history/?query=${encodeURIComponent(query)}`;
    try {
      return await this.fetchWithAuth<ScrapeResult[]>(endpoint);
    } catch (error) {
      if (localStorage.getItem('scraper_demo_mode') === 'true' || (error as Error).message.includes('Failed to fetch')) {
        return this.getMockLatestResults();
      }
      throw error;
    }
  }

  public async getInfluencerProfile(username: string): Promise<{ influencer: InfluencerProfileData; influencers_list: string[] }> {
    const endpoint = `/api/scraper/user_history/?username=${encodeURIComponent(username)}`;
    try {
      return await this.fetchWithAuth<{ influencer: InfluencerProfileData; influencers_list: string[] }>(endpoint);
    } catch (error) {
      if (localStorage.getItem('scraper_demo_mode') === 'true' || (error as Error).message.includes('Failed to fetch')) {
        return this.getMockInfluencerProfile(username);
      }
      throw error;
    }
  }

  // DASHBOARD DE MÉTRICAS
  public async getMetrics(): Promise<MetricsData> {
    const endpoint = `/api/scraper/get_metrics/`;
    try {
      return await this.fetchWithAuth<MetricsData>(endpoint);
    } catch (error) {
      if (localStorage.getItem('scraper_demo_mode') === 'true' || (error as Error).message.includes('Failed to fetch')) {
        return this.getMockMetrics();
      }
      throw error;
    }
  }

  // EXTRACCIÓN MASIVA (TRIGGER)
  public async triggerExtraction(payload: TriggerExtractionPayload): Promise<{ status: string; platform: string; started_at: string }> {
    return await this.fetchWithAuth<{ status: string; platform: string; started_at: string }>(
      '/api/scraper/trigger_extraction/',
      {
        method: 'POST',
        body: JSON.stringify(payload)
      }
    );
  }

  // LLAVES API BULK UPDATE
  public async bulkUpdateKeys(payload: Record<string, Record<string, string[]>>): Promise<any> {
    return await this.fetchWithAuth('/api/scraper/bulk_update/', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  // --- MOCK DATA PARA PRUEBAS Y MODO DEMOSTRACIÓN ---

  private getMockSinglePost(platform: Platform, queryId: string): SinglePostResponse {
    const mockPost: ScrapeResult = {
      id: Math.floor(Math.random() * 9000) + 1000,
      platform,
      username: 'loto_honduras',
      followers: 142500,
      post_date: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
      likes: 3420,
      comments: 64,
      views: 28900,
      description: `¡Gran sorteo de la suerte con Loto! 🍀 Participa con tus números favoritos y sé el próximo millonario de Honduras. #LotoHN #SuperPremio (ID Ref: ${queryId})`,
      created_at: new Date().toISOString(),
      is_loto: true,
      sentimiento_global: 'Positivo',
      alegria: 18.4,
      confianza: 12.1,
      miedo: 1.2,
      sorpresa: 8.7,
      tristeza: 0.4,
      aversion: 0.2,
      ira: 0.1,
      anticipacion: 15.9,
      usuario: {
        platform,
        username: 'loto_honduras',
        followers: 145000,
        followers_updated_at: new Date().toISOString()
      }
    };

    return {
      status: Math.random() > 0.4 ? 'created' : 'already_exists',
      post_id: mockPost.id,
      username: mockPost.username,
      platform,
      comments_saved: 15,
      post: mockPost
    };
  }

  private getMockPostComments(postId: number): PostComment[] {
    const sampleTexts = [
      '¡Felicidades al ganador! Ojalá el próximo sea para mí en San Pedro Sula 🙌',
      '¿A qué hora es el sorteo de hoy en la noche?',
      'Excelente premio, siempre comprando la jugada diaria 🍀✨',
      'Muy buen servicio y transparencia en los resultados',
      '¿Tienen la tabla de premios actualizada para el fin de semana?',
      '¡Vamos por la revancha con mi fecha de nacimiento!',
      '¿Dónde puedo ver la transmisión en vivo por canal 11?',
      'Loto te cambia la vida, 100% recomendado'
    ];

    return sampleTexts.map((texto, i) => ({
      id: postId * 100 + i,
      post: postId,
      texto,
      platform: 'ig',
      created_at: new Date(Date.now() - (i + 1) * 3600 * 1000 * 3).toISOString()
    }));
  }

  private getMockUserComments(username: string, platform: Platform): UserCommentsResponse {
    const comments = this.getMockPostComments(77);
    return {
      username,
      platform,
      total_posts: 42,
      total_comments: 318,
      comments
    };
  }

  private getMockLatestResults(platformFilter?: Platform): ScrapeResult[] {
    const platforms: Platform[] = platformFilter ? [platformFilter] : ['ig', 'tk', 'x', 'yt', 'fb'];
    const mockUsers = ['loto_honduras', 'diario_diez', 'honduras_viral', 'roatan_travel', 'noticias_hn'];

    return Array.from({ length: 12 }).map((_, idx) => {
      const p = platforms[idx % platforms.length];
      const u = mockUsers[idx % mockUsers.length];
      const likes = Math.floor(Math.random() * 5000) + 120;
      const comments = Math.floor(Math.random() * 200) + 10;
      const followers = Math.floor(Math.random() * 200000) + 20000;

      return {
        id: 2000 + idx,
        platform: p,
        username: u,
        followers,
        post_date: new Date(Date.now() - (idx + 1) * 12 * 3600 * 1000).toISOString(),
        likes,
        comments,
        views: p === 'tk' || p === 'yt' ? likes * 8 : likes * 3,
        description: `Contenido especial de monitoreo en redes sociales #${p} sobre las tendencias del día en Honduras. Extracción automatizada multi-canal.`,
        created_at: new Date().toISOString(),
        is_loto: idx % 2 === 0,
        sentimiento_global: idx % 3 === 0 ? 'Positivo' : idx % 3 === 1 ? 'Neutro' : 'Positivo',
        alegria: +(Math.random() * 20).toFixed(1),
        confianza: +(Math.random() * 15).toFixed(1),
        miedo: +(Math.random() * 4).toFixed(1),
        sorpresa: +(Math.random() * 8).toFixed(1),
        tristeza: +(Math.random() * 2).toFixed(1),
        aversion: +(Math.random() * 1).toFixed(1),
        ira: +(Math.random() * 1.5).toFixed(1),
        anticipacion: +(Math.random() * 14).toFixed(1),
        usuario: {
          platform: p,
          username: u,
          followers: followers + 1500,
          followers_updated_at: new Date().toISOString()
        }
      };
    });
  }

  private getMockInfluencerProfile(username: string): { influencer: InfluencerProfileData; influencers_list: string[] } {
    const posts = this.getMockLatestResults('ig');
    return {
      influencer: {
        username: username || 'loto_honduras',
        total_posts: 58,
        latest_platform: 'ig',
        latest_followers: 185400,
        latest_post_date: new Date().toISOString(),
        last_updated: new Date().toISOString(),
        sentimiento_global: 'Positivo',
        is_loto: true,
        alegria: 45.8,
        confianza: 32.4,
        miedo: 3.1,
        sorpresa: 14.6,
        tristeza: 1.2,
        aversion: 0.8,
        ira: 0.5,
        anticipacion: 28.9,
        posts
      },
      influencers_list: ['loto_honduras', 'honduras_viral', 'diario_diez', 'teleceiba_hn', 'will_tk']
    };
  }

  private getMockMetrics(): MetricsData {
    return {
      total_extracted: 18450,
      total_profiles: 342,
      avg_engagement: 5.84,
      platform_distribution: {
        ig: 6200,
        tk: 5400,
        x: 3150,
        yt: 2100,
        fb: 1600
      },
      weekly_volume: {
        Mon: 180,
        Tue: 260,
        Wed: 230,
        Thu: 290,
        Fri: 340,
        Sat: 140,
        Sun: 95
      },
      users_api_calls: {
        admin_scraper: 84,
        analista_bi: 42,
        director_mkt: 28,
        gerente_ops: 19
      }
    };
  }
}

export const scraperApi = ScraperApiService.getInstance();
