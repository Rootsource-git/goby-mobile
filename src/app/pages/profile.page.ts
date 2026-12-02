import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../core/auth.service';
import { LANGS, LanguageService } from '../core/language.service';
import { OwnerService } from '../core/owner.service';
import { StateComponent } from '../ui/state';

/** Profil : mon lot (en lecture : le syndic le tient à jour), la langue, la déconnexion. */
@Component({
  selector: 'app-profile',
  imports: [StateComponent, RouterLink, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen top-pad">
      <div class="bar">
        <a class="icon-btn" routerLink="/" [attr.aria-label]="'common.back' | translate"><svg lucideIcon="arrow-left" class="flip" [size]="20"></svg></a>
        <h1>{{ 'profile.title' | translate }}</h1>
      </div>
      @if (owner.me.hasValue()) {
        @let m = owner.me.value();
        <section class="hero id">
          <span class="avatar">{{ initials() }}</span>
          <div>
            <h2>{{ m.name }}</h2>
            <p>{{ 'lot.' + m.lot.type | translate: { n: m.lot.number } }} · {{ m.building.name }}, {{ m.building.city }}</p>
            @if (m.council) {
              <span class="chip council">{{ 'profile.council' | translate }}</span>
            }
          </div>
        </section>

        <h3 class="section-title">{{ 'profile.myLot' | translate }}</h3>
        <div class="list">
          @for (f of facts(); track f.key) {
            <div class="row fact"><span class="k">{{ 'profile.f.' + f.key | translate }}</span><span class="v num">{{ f.value }}</span></div>
          }
        </div>
        <p class="subtle pad">{{ 'profile.lotHint' | translate: { syndic: m.syndic.name ?? ('report.yourSyndic' | translate) } }}</p>
      } @else {
        <app-state [error]="owner.me.status() === 'error'" (retry)="owner.me.reload()" [heights]="[110, 200]" />
      }

      <h3 class="section-title">{{ 'profile.language' | translate }}</h3>
      <div class="list" role="radiogroup">
        @for (l of langs; track l.code) {
          <button type="button" class="row lang" role="radio" [attr.aria-checked]="lang.current() === l.code" (click)="lang.use(l.code)">
            <span class="grow">{{ l.label }}</span>
            @if (lang.current() === l.code) {
              <svg lucideIcon="check" [size]="20"></svg>
            }
          </button>
        }
      </div>

      <button class="btn block out" type="button" (click)="signOut()"><svg lucideIcon="log-out" class="flip" [size]="18"></svg>{{ 'profile.signOut' | translate }}</button>
    </div>
  `,
  styles: `
    .top-pad { padding-top: calc(10px + env(safe-area-inset-top)); padding-bottom: calc(28px + env(safe-area-inset-bottom)); }
    .bar { display: flex; align-items: center; gap: 12px; }
    .id { display: flex; align-items: center; gap: 14px; }
    .id p { opacity: 0.85; font-size: 14px; }
    .avatar { width: 56px; height: 56px; border-radius: 50%; background: rgba(255,255,255,0.18); display: grid; place-items: center; font-size: 20px; font-weight: 700; flex: none; }
    .council { margin-top: 6px; background: rgba(255,255,255,0.18); color: #fff; }
    .fact { min-height: 50px; justify-content: space-between; }
    .fact .k { color: var(--ink-2); }
    .fact .v { font-weight: 650; }
    .pad { padding: 0 4px; }
    .lang { width: 100%; border: 0; background: transparent; text-align: start; font-size: 15px; font-weight: 550; }
    .lang + .lang { border-top: 1px solid var(--line); }
    .lang svg { color: var(--primary-2); }
    .out { color: var(--rose-ink); margin-top: 8px; }
  `,
})
export class ProfilePage {
  protected readonly owner = inject(OwnerService);
  protected readonly lang = inject(LanguageService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly langs = LANGS;

  protected readonly initials = computed(() =>
    (this.owner.value()?.name ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join(''),
  );

  /** Caractéristiques connues du lot, dans l'ordre de la fiche du back-office. */
  protected readonly facts = computed(() => {
    const m = this.owner.value();
    if (!m) return [];
    const l = m.lot;
    const out: { key: string; value: string }[] = [];
    if (l.floor && l.floor !== '0') out.push({ key: 'floor', value: l.floor });
    out.push({ key: 'shares', value: `${l.shares} / ${m.building.sharesTotal}` });
    if (l.surface) out.push({ key: 'surface', value: `${l.surface} m²` });
    if (l.rooms) out.push({ key: 'rooms', value: String(l.rooms) });
    if (l.terrace) out.push({ key: 'terrace', value: `${l.terrace} m²` });
    if (l.garden) out.push({ key: 'garden', value: `${l.garden} m²` });
    if (l.parking) out.push({ key: 'parking', value: l.parking });
    if (l.cellar) out.push({ key: 'cellar', value: l.cellar });
    return out;
  });

  protected signOut(): void {
    this.auth.signOut();
    void this.router.navigateByUrl('/bienvenue');
  }
}
