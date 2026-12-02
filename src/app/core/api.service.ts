import { Injectable, inject } from '@angular/core';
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
    const res = await fetch(`${this.cfg.config.apiUrl}${path}`, {
      method,
      headers: { ...this.auth.headers(), ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    const json = text ? (JSON.parse(text) as unknown) : undefined;
    if (!res.ok) {
      const err = (json as { error?: { code?: string; message?: string } } | undefined)?.error;
      throw new ApiError(res.status, err?.code ?? 'ERROR', err?.message ?? 'Erreur');
    }
    return json as T;
  }
}
