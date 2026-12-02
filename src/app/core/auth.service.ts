import { Injectable, computed, inject, signal } from '@angular/core';
import { ConfigService } from './config';

const KEY = 'goby.owner.session';

/**
 * Connexion du copropriétaire.
 * - « dev » : compte de démonstration (Abdel Idrissi, appartement 16), transmis à l'API locale ;
 * - « cognito » : invitation du syndic puis code à usage unique (à brancher quand l'inscription Cognito sera ouverte).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly cfg = inject(ConfigService);
  private readonly session = signal<string | null>(this.read());
  readonly mode = computed(() => this.cfg.config.auth.mode);
  readonly signedIn = computed(() => this.session() !== null);

  private read(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }

  signInDemo(): void {
    const c = this.cfg.config.auth;
    const user = c.mode === 'dev' ? (c.user ?? 'abdel') : '';
    try {
      localStorage.setItem(KEY, user);
    } catch {
      /* stockage indisponible : session limitée à l'ouverture */
    }
    this.session.set(user);
  }

  signOut(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* rien */
    }
    this.session.set(null);
  }

  /** En-têtes d'authentification de chaque appel à l'API. */
  headers(): Record<string, string> {
    const s = this.session();
    if (!s) return {};
    return this.mode() === 'dev' ? { 'x-dev-user': s } : { authorization: `Bearer ${s}` };
  }
}
