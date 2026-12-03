import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DataStore } from '../core/data.store';
import type { Contacts } from '../core/models';
import { PageHead } from '../ui/page-head';
import { StateComponent } from '../ui/state';

type Contact = Contacts['contacts'][number];

const LOOK: Record<string, { icon: string; tone: string }> = {
  gardien: { icon: 'shield', tone: '' },
  syndic: { icon: 'file-text', tone: '' },
  conseil: { icon: 'user-round', tone: '' },
  ascenseur: { icon: 'arrow-up-down', tone: 'amber' },
  plomberie: { icon: 'droplet', tone: 'blue' },
  electricite: { icon: 'zap', tone: 'amber' },
  securite: { icon: 'lock', tone: 'rose' },
  nettoyage: { icon: 'sparkles', tone: 'mint' },
  autre: { icon: 'phone', tone: '' },
};
/** « Votre résidence » : les personnes de l'immeuble ; le reste va dans « Dépannage et services ». */
const RESIDENCE = new Set(['gardien', 'syndic', 'conseil', 'autre']);

/** Contacts (maquette « Owner / Contacts ») : urgences nationales, résidence, dépannage et services. */
@Component({
  selector: 'app-contacts',
  imports: [PageHead, StateComponent, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen no-tabs">
      <app-page-head [title]="'contacts.title' | translate" [subtitle]="place()" back="/" />
      @if (data.contacts.hasValue()) {
        @let d = data.contacts.value();
        <section class="section">
          <div class="section-head">
            <h2 class="urgent"><span class="red"></span>{{ 'contacts.emergency' | translate }}</h2>
            <span class="hint">{{ 'contacts.tap' | translate }}</span>
          </div>
          <div class="sos">
            @for (e of d.emergency; track e.id) {
              <a class="sos-tile" [href]="'tel:' + e.number" [attr.aria-label]="e.label + ' ' + e.number">
                <b class="num">{{ e.number }}</b>
                <span>{{ 'contacts.sos.' + e.id | translate }}</span>
              </a>
            }
          </div>
        </section>

        @for (g of groups(); track g.key) {
          @if (g.items.length) {
            <section class="section">
              <div class="section-head"><h2>{{ 'contacts.' + g.key | translate }}</h2></div>
              <div class="list">
                @for (c of g.items; track c.id) {
                  <div class="item">
                    <span class="bubble" [class]="look(c).tone"><svg [lucideIcon]="look(c).icon" [size]="18"></svg></span>
                    <span class="grow">
                      <span class="t">{{ c.name }}@if (c.category === 'syndic' && c.name !== c.role && c.role) { · {{ c.role }}}</span>
                      <span class="s"><span class="num" dir="ltr">{{ c.phone ?? c.email }}</span>@if (c.hours || c.role) { · {{ c.hours || c.role }}}</span>
                    </span>
                    @if (c.phone) {
                      <a class="call" [href]="'tel:' + tel(c.phone)" [attr.aria-label]="'contacts.call' | translate: { name: c.name }"><svg lucideIcon="phone" [size]="18"></svg></a>
                    } @else if (c.email) {
                      <a class="call" [href]="'mailto:' + c.email" [attr.aria-label]="'contacts.mail' | translate: { name: c.name }"><svg lucideIcon="mail" [size]="18"></svg></a>
                    }
                  </div>
                }
              </div>
            </section>
          }
        }
        @if (!d.contacts.length) {
          <div class="card empty"><svg lucideIcon="user-round" [size]="26"></svg>{{ 'contacts.none' | translate: { syndic: d.syndic.name ?? ('common.yourSyndic' | translate) } }}</div>
        }
      } @else {
        <app-state [error]="data.contacts.status() === 'error'" (retry)="data.contacts.reload()" [heights]="[110, 260]" />
      }
    </div>
  `,
  styles: `
    .urgent { display: inline-flex; align-items: center; gap: 8px; }
    .red { width: 8px; height: 8px; border-radius: 50%; background: #e53935; }
    .hint { font-size: 12px; color: var(--ink-2); }
    .sos { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
    .sos-tile { background: #fff; border: 1.5px solid var(--rose-line); border-radius: 16px; padding: 12px 4px; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; text-align: center; }
    .sos-tile b { font-size: 22px; font-weight: 700; color: var(--rose-ink); line-height: 26px; }
    .sos-tile span { font-size: 11px; color: var(--ink-2); line-height: 14px; overflow-wrap: anywhere; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .t { font-size: 15px !important; }
    .s { white-space: nowrap; }
    .call { width: 40px; height: 40px; border-radius: 50%; background: var(--mint); color: var(--mint-ink); display: grid; place-items: center; flex: none; }
  `,
})
export class ContactsPage {
  protected readonly data = inject(DataStore);
  protected readonly place = computed(() => {
    const m = this.data.owner();
    return m ? `${m.building.name} · ${m.building.city}` : '';
  });
  protected readonly groups = computed(() => {
    const list = this.data.contacts.hasValue() ? this.data.contacts.value().contacts : [];
    return [
      { key: 'residence', items: list.filter((c) => RESIDENCE.has(c.category)) },
      { key: 'services', items: list.filter((c) => !RESIDENCE.has(c.category)) },
    ];
  });

  protected look(c: Contact) {
    return LOOK[c.category] ?? LOOK['autre']!;
  }

  protected tel(phone: string): string {
    return phone.replace(/[^\d+]/g, '');
  }
}
