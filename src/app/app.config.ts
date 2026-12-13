import { type ApplicationConfig, inject, isDevMode, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { routes } from './app.routes';
import { AuthService } from './core/auth.service';
import { ConfigService } from './core/config';
import { provideGobyIcons } from './core/icons';
import { LanguageService } from './core/language.service';

/**
 * Les traductions gardent le même nom d'une version à l'autre : on ajoute l'empreinte du build (celle de main-XXXX.js,
 * lue dans index.html, jamais mis en cache) pour qu'un navigateur ne garde jamais d'anciens textes après une publication.
 */
function translationSuffix(): string {
  try {
    const src = document.querySelector<HTMLScriptElement>('script[src*="main-"]')?.src ?? '';
    const build = /main-([A-Z0-9]+)\.js/i.exec(src)?.[1];
    return build ? `.json?v=${build}` : '.json';
  } catch {
    return '.json';
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    provideGobyIcons(),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideTranslateService({ loader: provideTranslateHttpLoader({ prefix: 'i18n/', suffix: translationSuffix() }), fallbackLang: 'fr' }),
    // Hors ligne : l'application et le dernier état du compte restent lisibles (PWA ; inactif dans les coques natives en dev).
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode(), registrationStrategy: 'registerWhenStable:30000' }),
    provideAppInitializer(async () => {
      const config = inject(ConfigService);
      const lang = inject(LanguageService);
      const auth = inject(AuthService);
      await config.load();
      // Session Cognito encore valide : le copropriétaire arrive directement sur son accueil.
      await Promise.all([lang.init(), auth.restore()]);
    }),
  ],
};
