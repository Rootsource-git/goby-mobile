import { Injectable, computed, inject, resource } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { LanguageService } from './language.service';
import type { Announcement } from './models';

/** Annonces de l'immeuble, partagées entre l'onglet et sa pastille « non lues ». */
@Injectable({ providedIn: 'root' })
export class NewsStore {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly lang = inject(LanguageService);

  readonly items = resource({
    params: () => (this.auth.signedIn() ? this.lang.current() : undefined),
    loader: ({ params }) => this.api.get<{ items: Announcement[] }>('/owner/announcements', { lang: params }).then((r) => r.items),
  });

  readonly unread = computed(() => (this.items.hasValue() ? this.items.value().filter((a) => !a.read).length : 0));

  async markRead(a: Announcement): Promise<void> {
    if (a.read) return;
    this.items.update((list) => list?.map((x) => (x.id === a.id ? { ...x, read: true } : x)));
    try {
      await this.api.post(`/owner/announcements/${a.id}/read`);
    } catch {
      /* la lecture sera renvoyée à la prochaine ouverture */
    }
  }
}
