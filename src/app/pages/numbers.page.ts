import { ChangeDetectionStrategy, Component, inject, resource } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { ApiService } from '../core/api.service';
import { LanguageService } from '../core/language.service';
import type { Contacts } from '../core/models';
import { StateComponent } from '../ui/state';

const EMERGENCY_ICONS: Record<string, string> = { police: 'shield', 'protection-civile': 'flame', samu: 'heart-pulse', gendarmerie: 'siren' };
const CONTACT_ICONS: Record<string, string> = {
  gardien: 'user-round',
  syndic: 'building',
  conseil: 'users',
  ascenseur: 'move-vertical',
  plomberie: 'droplets',
  electricite: 'zap',
  securite: 'shield',
  nettoyage: 'sparkles',
};

/** Numéros utiles : urgences nationales en un geste, puis les contacts de la résidence choisis par le syndic. */
@Component({
  selector: 'app-numbers',
  imports: [StateComponent, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <div class="screen-title"><h1>{{ 'numbers.title' | translate }}</h1></div>
      @if (data.hasValue()) {
        @let d = data.value();
        <h3 class="section-title">{{ 'numbers.emergency' | translate }}</h3>
        <div class="sos">
          @for (e of d.emergency; track e.id) {
            <a class="sos-tile" [href]="'tel:' + e.number">
              <span class="sos-top"><svg [lucideIcon]="emergencyIcon(e.id)" [size]="20"></svg><span class="n num">{{ e.number }}</span></span>
              <span class="l">{{ e.label }}</span>
            </a>
          }
        </div>

        <h3 class="section-title">{{ 'numbers.residence' | translate }}</h3>
        @if (d.contacts.length) {
          <div class="list">
            @for (c of d.contacts; track c.id) {
              <div class="row">
                <span class="icon-bubble"><svg [lucideIcon]="contactIcon(c.category)" [size]="18"></svg></span>
                <div class="grow">
                  <div class="title">{{ c.name }}</div>
                  <div class="sub">{{ c.role || ('numbers.cat.' + c.category | translate) }}@if (c.hours) { · {{ c.hours }}}</div>
                </div>
                @if (c.email) {
                  <a class="icon-btn soft" [href]="'mailto:' + c.email" [attr.aria-label]="'numbers.mail' | translate: { name: c.name }"><svg lucideIcon="mail" [size]="19"></svg></a>
                }
                @if (c.phone) {
                  <a class="icon-btn call" [href]="'tel:' + tel(c.phone)" [attr.aria-label]="'numbers.call' | translate: { name: c.name }"><svg lucideIcon="phone" [size]="19"></svg></a>
                }
              </div>
            }
          </div>
        } @else {
          <div class="card empty">
            <svg lucideIcon="users" [size]="26"></svg>
            <span>{{ 'numbers.none' | translate: { syndic: d.syndic.name ?? ('report.yourSyndic' | translate) } }}</span>
          </div>
        }
      } @else {
        <app-state [error]="data.status() === 'error'" (retry)="data.reload()" [heights]="[200, 220]" />
      }
    </div>
  `,
  styles: `
    .sos { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .sos-tile { background: var(--surface); border-radius: var(--radius); padding: 14px; display: flex; flex-direction: column; gap: 6px; min-height: 92px; box-shadow: 0 1px 2px rgba(16,24,40,0.04); border: 1.5px solid #ffd9d9; }
    .sos-top { display: flex; align-items: center; justify-content: space-between; color: var(--rose-ink); }
    .n { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; }
    .l { font-size: 13px; font-weight: 600; color: var(--ink-2); line-height: 1.3; }
    .icon-btn.call { background: var(--primary); color: #fff; }
    .icon-btn.soft { background: var(--soft); }
  `,
})
export class NumbersPage {
  private readonly api = inject(ApiService);
  private readonly lang = inject(LanguageService);
  protected readonly data = resource({
    params: () => this.lang.current(),
    loader: ({ params }) => this.api.get<Contacts>('/owner/contacts', { lang: params }),
  });

  protected emergencyIcon(id: string): string {
    return EMERGENCY_ICONS[id] ?? 'phone';
  }

  protected contactIcon(c: string): string {
    return CONTACT_ICONS[c] ?? 'phone';
  }

  protected tel(phone: string): string {
    return phone.replace(/[^\d+]/g, '');
  }
}
