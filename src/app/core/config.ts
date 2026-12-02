import { Injectable } from '@angular/core';

export interface AppConfig {
  /** URL de l'API Goby, par exemple https://api.goby.ma/v1 (en local : http://localhost:3000/v1). */
  apiUrl: string;
  /** « dev » : compte de démonstration envoyé à l'API locale (en-tête X-Dev-User). */
  auth: { mode: 'dev'; user?: string } | { mode: 'cognito'; userPoolId: string; userPoolClientId: string };
}

/** Configuration lue au démarrage dans /config.json (écrit au déploiement). */
@Injectable({ providedIn: 'root' })
export class ConfigService {
  private value?: AppConfig;

  async load(): Promise<void> {
    const res = await fetch('config.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('config.json introuvable');
    this.value = (await res.json()) as AppConfig;
  }

  get config(): AppConfig {
    if (!this.value) throw new Error('Configuration non chargée');
    return this.value;
  }
}
