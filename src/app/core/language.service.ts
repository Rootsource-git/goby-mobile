import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type Lang = 'fr' | 'ar' | 'en' | 'es' | 'nl';
export const LANGS: readonly { code: Lang; label: string }[] = [
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'nl', label: 'Nederlands' },
];
const KEY = 'goby.owner.lang';

/** Langue de l'application ; l'arabe bascule toute la mise en page de droite à gauche. */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly translate = inject(TranslateService);
  private readonly doc = inject(DOCUMENT);
  readonly current = signal<Lang>('fr');

  init(): Promise<void> {
    let saved: Lang | null = null;
    try {
      saved = localStorage.getItem(KEY) as Lang | null;
    } catch {
      saved = null;
    }
    const device = (navigator.language ?? 'fr').slice(0, 2) as Lang;
    const pick = [saved, device].find((l): l is Lang => !!l && LANGS.some((x) => x.code === l));
    return this.use(pick ?? 'fr');
  }

  /** Change de langue une fois les textes chargés : les écrans qui lisent `current()` se recalculent dans la bonne langue. */
  async use(lang: Lang): Promise<void> {
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* rien */
    }
    await new Promise((resolve) => this.translate.use(lang).subscribe({ complete: () => resolve(undefined), error: () => resolve(undefined) }));
    this.doc.documentElement.lang = lang;
    this.doc.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    this.current.set(lang);
  }

  /** Locale Intl des dates et nombres (le Maroc pour le français et l'arabe, chiffres latins). */
  locale(): string {
    return { fr: 'fr-MA', ar: 'ar-MA-u-nu-latn', en: 'en-GB', es: 'es-ES', nl: 'nl-NL' }[this.current()];
  }
}
