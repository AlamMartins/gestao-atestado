// src/webservice/oms/oms.service.ts
import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

type TokenCache = { accessToken: string; expiresAt: number } | null;

@Injectable()
export class OmsService {
  private readonly logger = new Logger(OmsService.name);
  private token: TokenCache = null;

  // cache de resultados por termo (fallback/offline) – 15 min
  private readonly searchCache = new Map<string, { data: any[]; exp: number }>();
  private readonly SEARCH_TTL_MS = 15 * 60 * 1000;

  constructor(private http: HttpService, private cfg: ConfigService) {}

  private async getToken(): Promise<string> {
    const now = Date.now();
    if (this.token && this.token.expiresAt > now + 10_000) {
      return this.token.accessToken;
    }

    const url = this.cfg.get<string>('OMS_TOKEN_URL')!;
    const client_id = this.cfg.get<string>('OMS_CLIENT_ID')!;
    const client_secret = this.cfg.get<string>('OMS_CLIENT_SECRET')!;

    const body = new URLSearchParams({
      grant_type: 'client_credentials',
      scope: 'icdapi_access',
      client_id,
      client_secret,
    });

    const resp = await firstValueFrom(
      this.http.post(url, body.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 10_000,
      }),
    );

    const access_token = resp.data.access_token as string;
    const expires_in = Number(resp.data.expires_in ?? 3600); // segundos
    this.token = { accessToken: access_token, expiresAt: now + expires_in * 1000 };
    return access_token;
  }

  private async withRetry<T>(fn: () => Promise<T>, retries = 2, delayMs = 600): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      const ax = err as AxiosError;
      const status = ax.response?.status ?? 0;
      const shouldRetry = status >= 500 || status === 0;
      if (retries > 0 && shouldRetry) {
        await new Promise((r) => setTimeout(r, delayMs));
        return this.withRetry(fn, retries - 1, delayMs * 2);
      }
      throw err;
    }
  }

  /**
   * Busca CIDs na OMS. Mapeia para { code, title, id }.
   * Fallback: se OMS falhar, retorna dado em cache (se houver) em vez de quebrar a UX.
   */
async searchCid(q: string): Promise<Array<{ code?: string; title?: string; id?: string }>> {
  const cacheKey = q.trim().toLowerCase();
  const now = Date.now();

  const cached = this.searchCache.get(cacheKey);
  if (cached && cached.exp > now) {
    return cached.data;
  }

  const base = this.cfg.get<string>('OMS_API_BASE')!; // ex: https://id.who.int/icd/release/11/2024-01/mms

  // parâmetros recomendados para o endpoint de busca
  const url =
    `${base}/search` +
    `?q=${encodeURIComponent(q)}` +
    `&useFlexisearch=true` +
    `&flatResults=true` +
    `&includeKeyword=true` +
    `&limit=20`;

  const data = await this.withRetry(async () => {
    const token = await this.getToken();
    const resp = await firstValueFrom(
      this.http.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Accept-Language': this.cfg.get('OMS_LANG') || 'pt',
          'API-Version': 'v2', 
        },
        timeout: 10_000,
      }),
    );

    const arr =
      resp.data?.destinationEntities ??
      resp.data?.results ??
      (Array.isArray(resp.data) ? resp.data : []);

  const stripTags = (s: any) =>
    typeof s === 'string' ? s.replace(/<[^>]*>/g, '').trim() : s;

  const items = (arr as any[]).map((it: any) => ({
    code: it.theCode ?? it.code ?? it.id?.split('/').pop(),
    title: stripTags(
      typeof it.title === 'string'
        ? it.title
        : it.title?.['@value'] ?? it.title?.value ?? it.title?.label ?? it.titleText
    ),
    id: it.id ?? it.uri ?? it.stemId,
  }));

    return items;
  }).catch((err: any) => {
    const msg =
      err?.response?.data?.message ||
      err?.response?.statusText ||
      (err?.message as string) ||
      String(err);
    this.logger.error(`OMS search failed for "${q}": ${msg}`);
    // fallback do cache se existir
    if (cached) return cached.data;
    return [];
  });

  this.searchCache.set(cacheKey, { data, exp: now + this.SEARCH_TTL_MS });
  return data;
}

}
