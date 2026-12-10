import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../core/auth.service';
import { DataStore } from '../core/data.store';
import { LANGS, LanguageService } from '../core/language.service';
import { PageHead } from '../ui/page-head';
import { StateComponent } from '../ui/state';

/** Profil (maquette « Owner / Profil ») : identité, mon lot (tenu par le syndic), langue, contacter le syndic. */
@Component({
  selector: 'app-profile',
  imports: [PageHead, StateComponent, RouterLink, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <app-page-head [title]="'tabs.profile' | translate" [subtitle]="'profile.subtitle' | translate" [bell]="true" />
      @if (data.owner(); as m) {
        <section class="card id">
          <span class="avatar">{{ initials() }}</span>
          <span class="grow">
            <span class="name">{{ m.name }}</span>
            <span class="s">{{ (m.council ? 'profile.council' : 'profile.owner') | translate }} · {{ 'lot.short.' + m.lot.type | translate: { n: m.lot.number } }}</span>
          </span>
        </section>

        <section class="section">
          <h2 class="h">{{ 'profile.myLot' | translate }}</h2>
          <div class="list">
            @for (f of facts(); track f.key) {
              <div class="item fact"><span class="k">{{ f.label }}</span><span class="v num">{{ f.value }}</span></div>
            }
          </div>
          <p class="note">{{ 'profile.lotHint' | translate: { syndic: m.syndic.name ?? ('common.yourSyndic' | translate) } }}</p>
        </section>
      } @else {
        <app-state [error]="data.me.status() === 'error'" (retry)="data.me.reload()" [heights]="[88, 180]" />
      }

      <section class="section">
        <h2 class="h">{{ 'profile.prefs' | translate }}</h2>
        <div class="list">
          <button type="button" class="item pref" [attr.aria-expanded]="langOpen()" (click)="langOpen.set(!langOpen())">
            <span class="bubble"><svg lucideIcon="globe" [size]="18"></svg></span>
            <span class="grow t">{{ 'profile.language' | translate }}</span>
            <span class="val">{{ langLabel() }}</span>
            <svg lucideIcon="chevron-right" class="flip chev" [class.down]="langOpen()" [size]="18"></svg>
          </button>
          @if (langOpen()) {
            @for (l of langs; track l.code) {
              <button type="button" class="item lang" role="radio" [attr.aria-checked]="lang.current() === l.code" (click)="choose(l.code)">
                <span class="grow">{{ l.label }}</span>
                @if (lang.current() === l.code) {
                  <svg lucideIcon="check" [size]="18"></svg>
                }
              </button>
            }
          }
        </div>
      </section>

      <a class="card contact" routerLink="/contacts">
        <span class="bubble mint"><svg lucideIcon="message-square" [size]="18"></svg></span>
        <span class="grow">
          <span class="t">{{ 'profile.contactSyndic' | translate }}</span>
          <span class="s">{{ data.owner()?.syndic?.name ?? ('common.yourSyndic' | translate) }}</span>
        </span>
        <svg lucideIcon="chevron-right" class="flip chev" [size]="18"></svg>
      </a>

      <button type="button" class="out" (click)="signOut()">{{ 'profile.signOut' | translate }}</button>
    </div>
  `,
  styles: `
    .id { flex-direction: row; align-items: center; gap: 14px; }
    .avatar { width: 56px; height: 56px; border-radius: 50%; background: var(--primary); color: #fff; display: grid; place-items: center; font-size: 19px; font-weight: 700; flex: none; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .name { font-size: 18px; font-weight: 700; letter-spacing: -0.3px; }
    .s { font-size: 13px; color: var(--ink-2); }
    .t { font-size: 15px; font-weight: 600; }
    .h { font-size: 17px; font-weight: 600; letter-spacing: -0.2px; }
    .fact { min-height: 48px; justify-content: space-between; }
    .fact .k { font-size: 14px; color: var(--ink-2); }
    .fact .v { font-size: 14px; font-weight: 600; }
    .pref, .lang { width: 100%; border: 0; background: transparent; text-align: start; }
    .pref + .lang, .lang + .lang { border-top: 1px solid var(--line); }
    .pref .t { font-size: 15px; font-weight: 500; }
    .val { font-size: 13px; color: var(--ink-2); }
    .lang { padding-inline-start: 52px; font-size: 15px; min-height: 50px; }
    .lang svg { color: var(--primary-2); }
    .chev { color: var(--ink-3); flex: none; transition: transform 0.15s; }
    .chev.down { transform: rotate(90deg); }
    .contact { flex-direction: row; align-items: center; gap: 12px; }
    .out { border: 0; background: none; color: var(--rose-ink); font-weight: 600; font-size: 15px; min-height: 44px; }
  `,
})
export class ProfilePage {
  protected readonly data = inject(DataStore);
  protected readonly lang = inject(LanguageService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly t = inject(TranslateService);
  protected readonly langs = LANGS;
  protected readonly langOpen = signal(false);

  protected readonly langLabel = computed(() => LANGS.find((l) => l.code === this.lang.current())?.label ?? '');
  protected readonly initials = computed(() =>
    (this.data.owner()?.name ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join(''),
  );

  /** Caractéristiques connues du lot, dans l'ordre de la fiche du back-office. */
  protected readonly facts = computed(() => {
    this.lang.current();
    const m = this.data.owner();
    if (!m) return [];
    const l = m.lot;
    const t = (k: string) => this.t.instant('profile.f.' + k);
    // L'étage est saisi librement par le syndic (« 2 », « 2e », « RDC ») : un chiffre reçoit le libellé traduit.
    const level = l.floor?.match(/^(\d+)\s*(e|ème|er)?$/i)?.[1];
    const floor = !l.floor || l.floor === '0' ? '' : ` · ${level ? this.t.instant('profile.floorN', { n: level }) : l.floor}`;
    const out = [{ key: 'type', label: this.t.instant('lot.type.' + l.type), value: `${l.number}${floor}` }];
    out.push({ key: 'shares', label: t('shares'), value: `\u2066${l.shares} / ${m.building.sharesTotal.toLocaleString('fr-FR').replace(/\s/g, '\u202f')}\u2069` });
    if (l.surface) out.push({ key: 'surface', label: t('surface'), value: `${l.surface} m²` });
    if (l.rooms) out.push({ key: 'rooms', label: t('rooms'), value: String(l.rooms) });
    if (l.terrace) out.push({ key: 'terrace', label: t('terrace'), value: `${l.terrace} m²` });
    if (l.garden) out.push({ key: 'garden', label: t('garden'), value: `${l.garden} m²` });
    if (l.parking) out.push({ key: 'parking', label: t('parking'), value: l.parking });
    if (l.cellar) out.push({ key: 'cellar', label: t('cellar'), value: l.cellar });
    return out;
  });

  protected choose(code: (typeof LANGS)[number]['code']): void {
    void this.lang.use(code);
    this.langOpen.set(false);
  }

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    void this.router.navigateByUrl('/bienvenue');
  }
}
