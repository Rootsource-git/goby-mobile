import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DataStore } from '../core/data.store';
import { LanguageService } from '../core/language.service';
import { GDatePipe, MadPipe, formatMad } from '../core/format';
import { PageHead } from '../ui/page-head';
import { RingComponent } from '../ui/ring';
import { StateComponent } from '../ui/state';
import { REPORT_CATEGORY, REPORT_PROGRESS } from '../ui/status';

/** Accueil (maquette « Owner / Dashboard ») : mes charges, raccourcis, à venir, mes signalements, mon immeuble. */
@Component({
  selector: 'app-home',
  imports: [PageHead, RingComponent, StateComponent, RouterLink, LucideDynamicIcon, TranslatePipe, MadPipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <app-page-head [title]="hello()" [subtitle]="where()" [bell]="true">
        <a class="circle-btn dark" routerLink="/profil" [attr.aria-label]="'tabs.profile' | translate"><svg lucideIcon="user-round" [size]="20"></svg></a>
      </app-page-head>

      @if (data.account.hasValue()) {
        @let a = data.account.value();
        <section class="hero">
          <div class="hero-top">
            <span class="eyebrow">{{ 'home.charges' | translate }}</span>
            <span class="pill" [class.late]="a.status === 'late'" [class.due]="a.status === 'due'">
              @if (a.status === 'ok') {
                <svg lucideIcon="check" [size]="13" [strokeWidth]="3"></svg>
              }
              {{ 'status.' + a.status | translate }}
            </span>
          </div>
          <div class="balance">
            <div class="amount">
              <span class="big num">{{ (a.balance > 0 ? a.balance : 0) | mad: 2 }}</span>
              <span class="sub">
                @if (a.status === 'ok') {
                  {{ 'home.noDebt' | translate: { name: firstName() } }}
                } @else if (a.next) {
                  {{ (a.status === 'late' ? 'home.lateSince' : 'home.dueBy') | translate: { date: (a.next.dueDate | gdate: 'long') } }}
                }
              </span>
            </div>
            <figure class="ring">
              <app-ring [value]="a.year.paid" [max]="a.year.called" [label]="ringLabel()" />
              <figcaption>{{ 'home.paidIn' | translate: { year: a.year.year } }}</figcaption>
            </figure>
          </div>
          <div class="rule"></div>
          <div class="hero-top">
            <div class="next">
              <span class="k">{{ 'home.next' | translate }}</span>
              <span class="v num">
                @if (a.next; as n) {
                  {{ n.amount | mad }} · {{ n.dueDate | gdate }}
                } @else {
                  {{ 'home.nothingDue' | translate }}
                }
              </span>
            </div>
            @if (a.next) {
              <a class="btn white sm" routerLink="/paiements/payer">{{ 'home.pay' | translate }}<svg lucideIcon="chevron-right" class="flip" [size]="16"></svg></a>
            }
          </div>
        </section>
      } @else {
        <app-state [error]="data.account.status() === 'error'" (retry)="data.account.reload()" [heights]="[240]" />
      }

      <nav class="shortcuts">
        @for (s of shortcuts; track s.key) {
          <a [routerLink]="s.link" class="shortcut">
            <span class="bubble lg" [class]="s.tone"><svg [lucideIcon]="s.icon" [size]="20"></svg></span>
            <span>{{ 'home.short.' + s.key | translate }}</span>
          </a>
        }
      </nav>

      @if (data.owner()?.modules?.agenda) {
        <section class="section">
          <div class="section-head"><h2>{{ 'home.upcoming' | translate }}</h2><a routerLink="/agenda">{{ 'common.seeAll' | translate }}</a></div>
          @if (data.upcoming()[0]; as e) {
            <a class="card row-card" routerLink="/agenda">
              <span class="date-tile"><b>{{ e.date.slice(8, 10) }}</b><span>{{ e.date | gdate: 'monthShort' }}</span></span>
              <span class="grow">
                <span class="t">{{ e.title }}</span>
                <span class="s">{{ [e.start, e.place].filter(isSet).join(' · ') }}</span>
              </span>
              <svg lucideIcon="chevron-right" class="flip chev" [size]="20"></svg>
            </a>
          } @else {
            <div class="card empty">{{ 'agenda.none' | translate }}</div>
          }
        </section>
      }

      @if (data.owner()?.modules?.incidents) {
        <section class="section">
          <div class="section-head"><h2>{{ 'home.reports' | translate }}</h2><a routerLink="/signaler">{{ 'home.history' | translate }}</a></div>
          @if (lastReport(); as r) {
            <a class="card row-card" routerLink="/signaler">
              <span class="bubble lg" [class]="category(r.category).tone"><svg [lucideIcon]="category(r.category).icon" [size]="22"></svg></span>
              <span class="grow">
                <span class="t">{{ r.title }}</span>
                <span class="s">{{ r.number }} · {{ r.createdAt | gdate }}</span>
                <span class="bar"><span [style.width.%]="progress(r.status) * 100"></span></span>
              </span>
              <span class="chip" [class.good]="progress(r.status) === 1" [class.warn]="progress(r.status) < 1">{{ 'report.status.' + r.status | translate }}</span>
            </a>
          } @else {
            <a class="card row-card" routerLink="/signaler">
              <span class="bubble lg rose"><svg lucideIcon="triangle-alert" [size]="22"></svg></span>
              <span class="grow"><span class="t">{{ 'home.noReport' | translate }}</span><span class="s">{{ 'home.noReportHint' | translate }}</span></span>
              <svg lucideIcon="chevron-right" class="flip chev" [size]="20"></svg>
            </a>
          }
        </section>
      }

      @if (data.building.hasValue()) {
        @let f = data.building.value().finances;
        <section class="section">
          <div class="section-head"><h2>{{ 'tabs.building' | translate }}</h2></div>
          <a class="card row-card" routerLink="/immeuble/finances">
            <span class="grow">
              <span class="s big-s">{{ 'building.reserve' | translate }}</span>
              <span class="v num">{{ f.reserve.total | mad: 0 }}</span>
              @if (f.reserve.quarter > 0) {
                <span class="good">{{ 'building.quarter' | translate: { amount: fmt(f.reserve.quarter) } }}</span>
              }
            </span>
            <span class="bubble round lg"><svg lucideIcon="shield" [size]="22"></svg></span>
          </a>
        </section>
      }
    </div>
  `,
  styles: `
    .balance { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .amount { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .ring { margin: 0; width: 84px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .ring app-ring { width: 76px; }
    figcaption { font-size: 11px; color: var(--hero-ink); text-align: center; white-space: nowrap; }
    .next { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .next .k { font-size: 12px; color: var(--hero-ink); }
    .next .v { font-size: 15px; font-weight: 600; }
    .shortcuts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
    .shortcut { background: #fff; border-radius: 18px; padding: 14px 4px; display: flex; flex-direction: column; align-items: center; gap: 10px; font-size: 12px; font-weight: 500; min-width: 0; }
    .shortcut .bubble { width: 44px; height: 44px; border-radius: 14px; }
    .shortcut span:last-child { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .row-card { flex-direction: row; align-items: center; gap: 14px; padding: 16px 18px; min-height: 92px; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
    .t { font-size: 15px; font-weight: 600; line-height: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .s { font-size: 13px; color: var(--ink-2); line-height: 17px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .v { font-size: 20px; font-weight: 700; letter-spacing: -0.4px; }
    .good { font-size: 12px; font-weight: 500; color: var(--mint-ink); }
    .chev { color: var(--ink-3); flex: none; }
    .bar { display: block; height: 6px; border-radius: 999px; background: var(--line); overflow: hidden; margin-top: 2px; }
    .bar span { display: block; height: 100%; border-radius: 999px; background: var(--primary-2); }
    .bubble.muted { background: #eceff2; color: var(--ink-2); }
  `,
})
export class HomePage {
  protected readonly data = inject(DataStore);
  private readonly t = inject(TranslateService);
  private readonly lang = inject(LanguageService);

  protected readonly firstName = computed(() => this.data.owner()?.name.split(' ')[0] ?? '');
  protected readonly hello = computed(() => {
    this.lang.current();
    return this.data.owner() ? this.t.instant('home.hello', { name: this.firstName() }) : '';
  });
  protected readonly where = computed(() => {
    this.lang.current();
    const m = this.data.owner();
    return m ? `${m.building.name} · ${this.t.instant('lot.short.' + m.lot.type, { n: m.lot.number })}` : '';
  });
  protected readonly lastReport = computed(() => (this.data.reports.hasValue() ? (this.data.reports.value()[0] ?? null) : null));
  protected readonly ringLabel = computed(() => {
    this.lang.current();
    if (!this.data.account.hasValue()) return '';
    const y = this.data.account.value().year;
    return this.t.instant('home.ringA11y', { paid: formatMad(y.paid, 0), called: formatMad(y.called, 0), year: y.year });
  });

  protected readonly shortcuts = [
    { key: 'report', link: '/signaler', icon: 'triangle-alert', tone: 'rose' },
    { key: 'documents', link: '/immeuble/documents', icon: 'file-text', tone: 'amber' },
    { key: 'agenda', link: '/agenda', icon: 'calendar', tone: 'mint' },
    { key: 'contacts', link: '/contacts', icon: 'user-round', tone: '' },
  ];

  protected readonly category = (c: keyof typeof REPORT_CATEGORY) => REPORT_CATEGORY[c] ?? REPORT_CATEGORY.autre;
  protected readonly progress = (s: keyof typeof REPORT_PROGRESS) => REPORT_PROGRESS[s] ?? 0;
  protected readonly isSet = (v: string | null) => !!v;

  protected fmt(cents: number): string {
    return formatMad(cents, 0);
  }
}
