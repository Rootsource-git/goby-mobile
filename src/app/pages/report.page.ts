import { ChangeDetectionStrategy, Component, computed, inject, resource, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ApiService } from '../core/api.service';
import { GDatePipe } from '../core/format';
import { INCIDENT_CATEGORIES, type IncidentCategory, type IncidentStatus, type Report } from '../core/models';
import { OwnerService } from '../core/owner.service';
import { StateComponent } from '../ui/state';

const ICONS: Record<IncidentCategory, string> = {
  plomberie: 'droplets',
  electricite: 'lightbulb',
  ascenseur: 'move-vertical',
  'parties-communes': 'door-open',
  nettoyage: 'sparkles',
  securite: 'shield-alert',
  'espaces-verts': 'leaf',
  nuisances: 'volume-2',
  piscine: 'waves',
  autre: 'wrench',
};

/** Signaler un souci au syndic en trois gestes : le type, quelques mots, envoyer. Puis suivre son traitement. */
@Component({
  selector: 'app-report',
  imports: [StateComponent, RouterLink, LucideDynamicIcon, TranslatePipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <div class="screen-title"><h1>{{ 'report.title' | translate }}</h1></div>
      @if (owner.me.hasValue()) {
        @if (owner.me.value().modules.incidents) {
          @if (sent(); as s) {
            <section class="card sent">
              <span class="icon-bubble mint big"><svg lucideIcon="circle-check" [size]="30"></svg></span>
              <h2>{{ 'report.sentTitle' | translate }}</h2>
              <p class="muted">{{ 'report.sentText' | translate: { number: s.number } }}</p>
              <button class="btn primary block" type="button" (click)="sent.set(null)">{{ 'report.another' | translate }}</button>
            </section>
          } @else {
            <section class="card">
              <h2><span class="step">1</span>{{ 'report.what' | translate }}</h2>
              <div class="cats" role="radiogroup" [attr.aria-label]="'report.what' | translate">
                @for (c of categories; track c) {
                  <button type="button" class="cat" role="radio" [attr.aria-checked]="category() === c" [class.on]="category() === c" (click)="category.set(c)">
                    <svg [lucideIcon]="icons[c]" [size]="22"></svg>
                    <span>{{ 'report.cat.' + c | translate }}</span>
                  </button>
                }
              </div>
            </section>

            <section class="card" [class.dim]="!category()">
              <h2><span class="step">2</span>{{ 'report.describe' | translate }}</h2>
              <div class="seg" role="radiogroup">
                <button type="button" role="radio" [attr.aria-checked]="where() === 'common'" [class.on]="where() === 'common'" (click)="where.set('common')">
                  <svg lucideIcon="building" [size]="17"></svg>{{ 'report.common' | translate }}
                </button>
                <button type="button" role="radio" [attr.aria-checked]="where() === 'lot'" [class.on]="where() === 'lot'" (click)="where.set('lot')">
                  <svg lucideIcon="house" [size]="17"></svg>{{ 'report.home' | translate }}
                </button>
              </div>
              <div class="field">
                <label for="r-title">{{ 'report.titleLabel' | translate }}</label>
                <input id="r-title" class="input" maxlength="140" [placeholder]="'report.titlePh' | translate" [value]="title()" (input)="title.set($any($event.target).value)" />
              </div>
              <div class="field">
                <label for="r-desc">{{ 'report.details' | translate }} <span class="subtle">· {{ 'common.optional' | translate }}</span></label>
                <textarea id="r-desc" class="input" maxlength="2000" rows="3" [placeholder]="'report.detailsPh' | translate" [value]="description()" (input)="description.set($any($event.target).value)"></textarea>
              </div>
              @if (error()) {
                <div class="error-box">{{ error() }}</div>
              }
              <button class="btn primary block" type="button" [disabled]="!canSend() || sending()" (click)="send()">
                <svg lucideIcon="send" class="flip" [size]="18"></svg>{{ (sending() ? 'report.sending' : 'report.send') | translate }}
              </button>
              <p class="subtle center">{{ 'report.urgent' | translate }} <a routerLink="/numeros" class="link">{{ 'report.urgentLink' | translate }}</a></p>
            </section>
          }

          <h3 class="section-title">{{ 'report.mine' | translate }}</h3>
          @if (reports.hasValue()) {
            <div class="list">
              @for (r of reports.value(); track r.id) {
                <div class="row">
                  <span class="icon-bubble"><svg [lucideIcon]="icons[r.category] ?? 'wrench'" [size]="18"></svg></span>
                  <div class="grow">
                    <div class="title">{{ r.title }}</div>
                    <div class="sub">{{ r.number }} · {{ r.createdAt | gdate }}</div>
                  </div>
                  <span class="chip" [class.good]="done(r.status)" [class.warn]="r.status === 'new'">{{ 'report.status.' + r.status | translate }}</span>
                </div>
              } @empty {
                <div class="empty">{{ 'report.noneYet' | translate }}</div>
              }
            </div>
          } @else {
            <app-state [error]="reports.status() === 'error'" (retry)="reports.reload()" [heights]="[120]" />
          }
        } @else {
          <section class="card off">
            <span class="icon-bubble big"><svg lucideIcon="phone" [size]="26"></svg></span>
            <h2>{{ 'report.offTitle' | translate }}</h2>
            <p class="muted">{{ 'report.offText' | translate: { syndic: owner.me.value().syndic.name ?? ('report.yourSyndic' | translate) } }}</p>
            <a class="btn primary block" routerLink="/numeros">{{ 'report.offCta' | translate }}</a>
          </section>
        }
      } @else {
        <app-state [error]="owner.me.status() === 'error'" (retry)="owner.me.reload()" />
      }
    </div>
  `,
  styles: `
    h2 { display: flex; align-items: center; gap: 10px; }
    .step { width: 26px; height: 26px; border-radius: 50%; background: var(--primary); color: #fff; font-size: 13px; display: grid; place-items: center; flex: none; }
    .cats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .cat { display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 10px 12px; border-radius: 14px; border: 1.5px solid var(--line); background: var(--surface); text-align: start; font-weight: 600; font-size: 14px; color: var(--ink); }
    .cat svg { color: var(--primary-2); flex: none; }
    .cat span { min-width: 0; overflow-wrap: anywhere; }
    .cat.on { border-color: var(--primary-2); background: var(--mint); }
    .dim { opacity: 0.55; }
    .seg { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: var(--soft); border-radius: 14px; padding: 4px; }
    .seg button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; border: 0; border-radius: 11px; background: transparent; font-weight: 600; font-size: 14px; color: var(--ink-2); }
    .seg button.on { background: var(--surface); color: var(--primary); box-shadow: 0 1px 3px rgba(16,24,40,0.1); }
    .center { text-align: center; }
    .link { color: var(--primary-2); font-weight: 650; }
    .sent, .off { align-items: center; text-align: center; padding: 26px 18px; }
    .big { width: 60px; height: 60px; border-radius: 18px; }
  `,
})
export class ReportPage {
  private readonly api = inject(ApiService);
  private readonly t = inject(TranslateService);
  protected readonly owner = inject(OwnerService);
  protected readonly categories = INCIDENT_CATEGORIES;
  protected readonly icons = ICONS;
  protected readonly category = signal<IncidentCategory | null>(null);
  protected readonly where = signal<'common' | 'lot'>('common');
  protected readonly title = signal('');
  protected readonly description = signal('');
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly sent = signal<{ number: string } | null>(null);
  protected readonly canSend = computed(() => !!this.category() && this.title().trim().length >= 3);

  protected readonly reports = resource({
    params: () => (this.owner.me.hasValue() && this.owner.me.value().modules.incidents ? true : undefined),
    loader: () => this.api.get<{ items: Report[] }>('/owner/incidents').then((r) => r.items),
  });

  protected done(s: IncidentStatus): boolean {
    return s === 'resolved' || s === 'closed';
  }

  protected async send(): Promise<void> {
    if (!this.canSend()) return;
    this.sending.set(true);
    this.error.set(null);
    try {
      const r = await this.api.post<Report>('/owner/incidents', {
        category: this.category(),
        title: this.title().trim(),
        ...(this.description().trim() ? { description: this.description().trim() } : {}),
        where: this.where(),
      });
      this.sent.set({ number: r.number });
      this.category.set(null);
      this.title.set('');
      this.description.set('');
      this.reports.reload();
    } catch {
      this.error.set(this.t.instant('report.sendError'));
    } finally {
      this.sending.set(false);
    }
  }
}
