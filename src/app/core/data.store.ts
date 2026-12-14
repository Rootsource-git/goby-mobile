import { Injectable, computed, inject, resource } from '@angular/core';
import { ApiError, ApiService } from './api.service';
import { AuthService } from './auth.service';
import { LanguageService } from './language.service';
import type { Account, AgendaEvent, Announcement, BuildingInfo, Contacts, Expenses, OwnerMe, Report, SharedDoc } from './models';

/**
 * Données du copropriétaire connecté, partagées entre les écrans (l'accueil reprend un peu de chaque onglet).
 * Les modules fermés par le syndic ne sont pas demandés à l'API.
 */
@Injectable({ providedIn: 'root' })
export class DataStore {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly lang = inject(LanguageService);

  readonly me = resource({
    params: () => (this.auth.signedIn() ? true : undefined),
    loader: () => this.api.get<OwnerMe>('/owner/me'),
  });

  /**
   * Compte connecté sans logement (un gestionnaire, ou un copropriétaire dont le lot a été retiré) : l'API répond
   * 403 OWNER_ONLY ou 404, ce n'est pas une panne de réseau (rapport de test du 13 décembre 2026, n° 90).
   */
  readonly noLot = computed(() => {
    if (this.me.status() !== 'error') return false;
    const e = this.me.error();
    return e instanceof ApiError && (e.code === 'OWNER_ONLY' || e.status === 404);
  });

  /** Fiche courante, sans lever d'erreur quand le chargement a échoué. */
  readonly owner = computed(() => (this.me.hasValue() ? this.me.value() : undefined));
  private readonly modules = computed(() => this.owner()?.modules);
  private readonly lng = () => (this.auth.signedIn() ? this.lang.current() : undefined);

  readonly account = resource({ params: () => (this.auth.signedIn() ? true : undefined), loader: () => this.api.get<Account>('/owner/account') });
  readonly building = resource({ params: () => (this.auth.signedIn() ? true : undefined), loader: () => this.api.get<BuildingInfo>('/owner/building') });
  readonly expenses = resource({ params: () => (this.auth.signedIn() ? true : undefined), loader: () => this.api.get<Expenses>('/owner/expenses') });
  readonly news = resource({
    params: this.lng,
    loader: ({ params }) => this.api.get<{ items: Announcement[] }>('/owner/announcements', { lang: params }).then((r) => r.items),
  });
  readonly contacts = resource({ params: this.lng, loader: ({ params }) => this.api.get<Contacts>('/owner/contacts', { lang: params }) });
  readonly events = resource({
    params: () => (this.modules()?.agenda ? this.lng() : undefined),
    loader: ({ params }) => this.api.get<{ items: AgendaEvent[] }>('/owner/events', { lang: params }).then((r) => r.items),
  });
  readonly documents = resource({
    params: () => (this.modules()?.documents ? this.lng() : undefined),
    loader: ({ params }) => this.api.get<{ items: SharedDoc[] }>('/owner/documents', { lang: params }).then((r) => r.items),
  });
  readonly reports = resource({
    params: () => (this.modules()?.incidents ? true : undefined),
    loader: () => this.api.get<{ items: Report[] }>('/owner/incidents').then((r) => r.items),
  });

  readonly unread = computed(() => (this.news.hasValue() ? this.news.value().filter((a) => !a.read).length : 0));
  /** Événements à partir d'aujourd'hui. */
  readonly upcoming = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this.events.hasValue() ? this.events.value().filter((e) => e.date >= today) : [];
  });

  async markRead(a: Announcement): Promise<void> {
    if (a.read) return;
    this.news.update((list) => list?.map((x) => (x.id === a.id ? { ...x, read: true } : x)));
    try {
      await this.api.post(`/owner/announcements/${a.id}/read`);
    } catch {
      /* la lecture sera renvoyée à la prochaine ouverture */
    }
  }

  /** Lien signé d'un fichier (facture ou document), ouvert dans un nouvel onglet ; la fenêtre s'ouvre tout de suite pour Safari. */
  async open(path: string, query: Record<string, string> = {}): Promise<boolean> {
    const win = window.open('', '_blank');
    try {
      const { url } = await this.api.get<{ url: string }>(path, query);
      if (win) win.location.href = url;
      else window.location.href = url;
      return true;
    } catch {
      win?.close();
      return false;
    }
  }
}
