import { Injectable, inject } from '@angular/core';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { AuthService } from './auth.service';
import { ConfigService } from './config';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Appels à l'espace copropriétaire de l'API (/owner/…). */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly cfg = inject(ConfigService);
  private readonly auth = inject(AuthService);

  get<T>(path: string, query: Record<string, string> = {}): Promise<T> {
    const qs = new URLSearchParams(query).toString();
    return this.send<T>('GET', `${path}${qs ? `?${qs}` : ''}`);
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.send<T>('POST', path, body);
  }

  private async send<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = `${this.cfg.config.apiUrl}${path}`;
    const headers = { ...(await this.auth.headers()), ...(body === undefined ? {} : { 'content-type': 'application/json' }) };
    const { status, json } = Capacitor.isNativePlatform() ? await this.native(method, url, headers, body) : await this.web(method, url, headers, body);
    if (status < 200 || status >= 300) {
      const err = (json as { error?: { code?: string; message?: string } } | undefined)?.error;
      throw new ApiError(status, err?.code ?? 'ERROR', err?.message ?? 'Erreur');
    }
    return json as T;
  }

  private async web(method: string, url: string, headers: Record<string, string>, body?: unknown): Promise<{ status: number; json: unknown }> {
    const res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await res.text();
    return { status: res.status, json: text ? (JSON.parse(text) as unknown) : undefined };
  }

  /**
   * Coques iOS et Android : la requête part du code natif (CapacitorHttp), sans passer par CORS.
   * L'API n'autorise pas l'origine capacitor://localhost de la coque iOS (API Gateway refuse ce schéma).
   */
  private async native(method: string, url: string, headers: Record<string, string>, body?: unknown): Promise<{ status: number; json: unknown }> {
    const res = await CapacitorHttp.request({ method, url, headers, data: body, responseType: 'text' });
    const text = typeof res.data === 'string' ? res.data : res.data === undefined || res.data === null ? '' : JSON.stringify(res.data);
    return { status: res.status, json: text ? (JSON.parse(text) as unknown) : undefined };
  }
}
