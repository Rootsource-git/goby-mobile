import { Injectable, inject, resource } from '@angular/core';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import type { OwnerMe } from './models';

/** Le copropriétaire connecté : son lot, son immeuble et les modules ouverts par le syndic. */
@Injectable({ providedIn: 'root' })
export class OwnerService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  readonly me = resource({
    params: () => (this.auth.signedIn() ? true : undefined),
    loader: () => this.api.get<OwnerMe>('/owner/me'),
  });

  /** Valeur courante, sans lever d'erreur quand le chargement a échoué. */
  value(): OwnerMe | undefined {
    return this.me.hasValue() ? this.me.value() : undefined;
  }
}
