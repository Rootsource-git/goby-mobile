import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DataStore } from '../core/data.store';
import { GDatePipe, MadPipe, formatMad } from '../core/format';
import { LanguageService } from '../core/language.service';
import type { Announcement, AnnouncementCategory, DocumentCategory, SharedDoc } from '../core/models';
import { PageHead } from '../ui/page-head';
import { StateComponent } from '../ui/state';
import { ToastService } from '../ui/toast.service';

type Section = 'overview' | 'finances' | 'documents' | 'news';

const NEWS_ICON: Record<AnnouncementCategory, string> = {
  information: 'info',
  travaux: 'hammer',
  assemblee: 'calendar',
  securite: 'shield',
  'eau-electricite': 'bell',
  evenement: 'calendar',
  charges: 'wallet',
};
/** Couleurs du graphique « Où va l'argent » (maquette « Mon immeuble · Finances »). */
const SPLIT = ['#0d554e', '#2ea38a', '#f2b14c', '#7d8fc9', '#b8c0cc'];

/**
 * Mon immeuble (maquettes « Mon immeuble », « · Finances », « · Documents », « · Annonces ») :
 * un écran, quatre onglets, chacun avec sa propre adresse.
 */
@Component({
  selector: 'app-building',
  imports: [NgTemplateOutlet, PageHead, StateComponent, RouterLink, RouterLinkActive, LucideDynamicIcon, TranslatePipe, MadPipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <app-page-head [title]="'tabs.building' | translate" [subtitle]="section() === 'overview' ? ('building.subtitle' | translate) : place()" [bell]="true" />

      @if (section() === 'overview') {
        @if (data.building.hasValue()) {
          @let b = data.building.value().building;
          <section class="hero bld">
            <div class="who">
              <span class="tile"><svg lucideIcon="building" [size]="22"></svg></span>
              <span><b>{{ b.name }}</b><small>{{ b.city }}</small></span>
            </div>
            <div class="facts">
              <span><b class="num">{{ b.lots }}</b>{{ 'building.lots' | translate }}</span>
              <span><b class="num">{{ b.floors }}</b>{{ 'building.floors' | translate }}</span>
              <span><b class="num">{{ b.elevators }}</b>{{ 'building.elevators' | translate }}</span>
            </div>
          </section>
        } @else {
          <app-state [error]="data.building.status() === 'error'" (retry)="data.building.reload()" [heights]="[150]" />
        }
      }

      <nav class="seg">
        @for (t of tabs; track t.key) {
          <a [routerLink]="t.link" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">{{ 'building.tab.' + t.key | translate }}</a>
        }
      </nav>

      @switch (section()) {
        @case ('overview') {
          @if (data.building.hasValue()) {
            @let f = data.building.value().finances;
            <div class="stats">
              <a class="stat" routerLink="/immeuble/finances">
                <span class="k">{{ 'building.reserve' | translate }}</span>
                <span class="v num">{{ f.reserve.total | mad: 0 }}</span>
                @if (f.reserve.quarter > 0) {
                  <span class="n good">{{ 'building.quarter' | translate: { amount: fmt(f.reserve.quarter) } }}</span>
                }
              </a>
              <a class="stat" routerLink="/immeuble/finances">
                <span class="k">{{ 'building.spentShort' | translate: { year: f.year } }}</span>
                <span class="v num">{{ usedPct() }} %</span>
                <span class="bar"><span [style.width.%]="min(usedPct(), 100)"></span></span>
              </a>
            </div>
          }
          @if (lastNews(); as a) {
            <a class="card news-card" routerLink="/immeuble/annonces">
              <span class="bubble lg amber"><svg [lucideIcon]="newsIcon(a.category)" [size]="20"></svg></span>
              <span class="grow">
                <span class="eyebrow amber">{{ 'building.announcement' | translate }}@if (!a.read) { · {{ 'news.new' | translate }}}</span>
                <span class="t">{{ a.title }}</span>
                <span class="s clamp2">{{ a.body }}</span>
              </span>
              <svg lucideIcon="chevron-right" class="flip chev" [size]="20"></svg>
            </a>
          }
          @if (data.owner()?.modules?.documents && data.documents.hasValue()) {
            <section class="section">
              <div class="section-head">
                <h2>{{ 'building.tab.documents' | translate }}</h2>
                <a routerLink="/immeuble/documents">{{ 'common.seeAllN' | translate: { n: data.documents.value().length } }}</a>
              </div>
              <div class="list">
                @for (d of data.documents.value().slice(0, 2); track d.id) {
                  <ng-container *ngTemplateOutlet="docRow; context: { $implicit: d }" />
                } @empty {
                  <div class="empty">{{ 'docs.none' | translate }}</div>
                }
              </div>
            </section>
          }
        }

        @case ('finances') {
          @if (data.building.hasValue()) {
            @let f = data.building.value().finances;
            <section class="hero">
              <div class="hero-top">
                <span class="eyebrow">{{ 'building.spentTitle' | translate: { year: f.year } }}</span>
                <span class="pill">{{ usedPct() }} %</span>
              </div>
              <div class="amount">
                <span class="big num">{{ f.spent | mad: 0 }}</span>
                <span class="sub">
                  @if (f.called > 0) {
                    {{ (f.spent <= f.called ? 'building.ofCalled' : 'building.overCalled') | translate: { called: fmt(f.called), rest: fmt(abs(f.called - f.spent)) } }}
                  } @else {
                    {{ 'building.noCall' | translate }}
                  }
                </span>
              </div>
              <span class="hero-bar"><span [style.width.%]="min(usedPct(), 100)"></span></span>
            </section>

            <section class="section">
              <div class="section-head"><h2>{{ 'building.whereMoney' | translate }}</h2></div>
              @if (split().length) {
                <div class="card split">
                  <div class="stack">
                    @for (c of split(); track c.key) {
                      <span [style.flex-grow]="c.amount" [style.background]="c.color"></span>
                    }
                  </div>
                  @for (c of split(); track c.key) {
                    <div class="legend">
                      <span class="dot-c" [style.background]="c.color"></span>
                      <span class="grow">{{ c.label }}</span>
                      <span class="pct num">{{ c.pct }} %</span>
                      <span class="amt num">{{ c.amount | mad: 0 }}</span>
                    </div>
                  }
                </div>
              } @else {
                <div class="card empty">{{ 'building.noSpend' | translate }}</div>
              }
            </section>

            <div class="card reserve">
              <span class="bubble lg"><svg lucideIcon="shield" [size]="22"></svg></span>
              <span class="grow"><span class="s">{{ 'building.reserveLong' | translate }}</span><span class="v num">{{ f.reserve.total | mad: 0 }}</span></span>
              @if (f.reserve.quarter > 0) {
                <span class="chip good num">+{{ f.reserve.quarter | mad: 0 }}</span>
              }
            </div>
          } @else {
            <app-state [error]="data.building.status() === 'error'" (retry)="data.building.reload()" [heights]="[150, 200]" />
          }

          @if (data.expenses.hasValue()) {
            @let e = data.expenses.value();
            <section class="section">
              <div class="section-head">
                <h2>{{ 'building.recent' | translate }}</h2>
                @if (e.items.length > 6) {
                  <button type="button" class="more link-btn" (click)="allExp.set(!allExp())">{{ (allExp() ? 'common.less' : 'common.seeAllN') | translate: { n: e.items.length } }}</button>
                }
              </div>
              <div class="list">
                @for (x of allExp() ? e.items : e.items.slice(0, 6); track x.id) {
                  <div class="item">
                    <span class="bubble"><svg lucideIcon="receipt-text" [size]="18"></svg></span>
                    <span class="grow"><span class="t">{{ x.supplier }}</span><span class="s">{{ x.date | gdate }} · {{ x.label }}</span></span>
                    <span class="end">
                      <span class="t num">{{ x.amount | mad }}</span>
                      @if (x.hasInvoice) {
                        <button type="button" class="dl" (click)="invoice(x.id)"><svg lucideIcon="download" [size]="14"></svg>{{ 'building.invoice' | translate }}</button>
                      }
                    </span>
                  </div>
                } @empty {
                  <div class="empty">{{ 'building.noSpend' | translate }}</div>
                }
              </div>
            </section>
          }
        }

        @case ('documents') {
          @if (data.owner()?.modules?.documents) {
            <label class="search">
              <svg lucideIcon="search" [size]="18"></svg>
              <input type="search" [placeholder]="'docs.search' | translate" [value]="query()" (input)="query.set($any($event.target).value)" />
            </label>
            <div class="chips">
              <button type="button" class="filter" [class.on]="cat() === null" (click)="cat.set(null)">{{ 'docs.all' | translate }}</button>
              @for (c of categories(); track c) {
                <button type="button" class="filter" [class.on]="cat() === c" (click)="cat.set(c)">{{ 'docs.cat.' + c | translate }}</button>
              }
            </div>
            @if (data.documents.hasValue()) {
              <div class="list">
                @for (d of filtered(); track d.id) {
                  <ng-container *ngTemplateOutlet="docRow; context: { $implicit: d }" />
                } @empty {
                  <div class="empty"><svg lucideIcon="file-text" [size]="26"></svg>{{ 'docs.none' | translate }}</div>
                }
              </div>
            } @else {
              <app-state [error]="data.documents.status() === 'error'" (retry)="data.documents.reload()" [heights]="[300]" />
            }
          } @else {
            <div class="card empty"><svg lucideIcon="file-text" [size]="26"></svg>{{ 'docs.off' | translate }}</div>
          }
        }

        @case ('news') {
          @if (data.news.hasValue()) {
            @for (a of data.news.value(); track a.id) {
              <button type="button" class="card ann" [class.unread]="!a.read" [attr.aria-expanded]="openNews() === a.id" (click)="toggle(a)">
                <span class="ann-head">
                  <span class="bubble" [class.amber]="!a.read"><svg [lucideIcon]="newsIcon(a.category)" [size]="18"></svg></span>
                  <span class="grow">
                    <span class="eyebrow" [class.amber]="!a.read">
                      {{ (a.read ? 'news.cat.' + a.category : 'news.new') | translate }} · {{ a.publishedAt | gdate }}
                    </span>
                    <span class="t">{{ a.title }}</span>
                  </span>
                </span>
                <span class="body" [class.clamp3]="openNews() !== a.id">{{ a.body }}</span>
                @if (a.machineTranslated && openNews() === a.id) {
                  <span class="machine"><svg lucideIcon="languages" [size]="14"></svg>{{ 'news.machine' | translate }}</span>
                }
              </button>
            } @empty {
              <div class="card empty"><svg lucideIcon="megaphone" [size]="26"></svg>{{ 'news.none' | translate }}</div>
            }
          } @else {
            <app-state [error]="data.news.status() === 'error'" (retry)="data.news.reload()" [heights]="[130, 130, 130]" />
          }
        }
      }
    </div>

    <ng-template #docRow let-d>
      <div class="item">
        <span class="bubble" [class.amber]="d.isNew"><svg lucideIcon="file-text" [size]="18"></svg></span>
        <span class="grow">
          <span class="t">{{ d.title }}</span>
          <span class="s" [class.new]="d.isNew">
            @if (d.isNew) {
              {{ 'news.new' | translate }} ·
            }
            {{ 'docs.cat.' + d.category | translate }} · {{ kind(d) }} · {{ size(d.size) }}
          </span>
        </span>
        <button type="button" class="icon-dl" (click)="download(d)" [attr.aria-label]="'docs.download' | translate"><svg lucideIcon="download" [size]="20"></svg></button>
      </div>
    </ng-template>
  `,
  styles: `
    .bld { gap: 14px; padding: 18px; }
    .who { display: flex; align-items: center; gap: 12px; }
    .who b { display: block; font-size: 18px; font-weight: 700; letter-spacing: -0.3px; }
    .who small { font-size: 13px; color: var(--hero-sub); }
    .tile { width: 44px; height: 44px; border-radius: 12px; background: rgba(255,255,255,0.14); display: grid; place-items: center; flex: none; }
    .facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .facts span { background: rgba(255,255,255,0.12); border-radius: 12px; padding: 10px 12px; font-size: 12px; color: var(--hero-sub); display: flex; flex-direction: column; min-width: 0; }
    .facts b { font-size: 18px; color: #fff; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
    .t { font-size: 15px; font-weight: 600; line-height: 20px; }
    .s { font-size: 13px; color: var(--ink-2); line-height: 17px; }
    .s.new { color: var(--amber-ink); }
    .v { font-size: 20px; font-weight: 700; letter-spacing: -0.4px; }
    .eyebrow { font-size: 11px; font-weight: 600; letter-spacing: 0.6px; text-transform: uppercase; color: var(--ink-3); }
    .eyebrow.amber { color: var(--amber-ink); }
    .clamp2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .clamp3 { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .chev { color: var(--ink-3); flex: none; }
    .bar, .hero-bar { display: block; height: 6px; border-radius: 999px; background: var(--line); overflow: hidden; }
    .bar span { display: block; height: 100%; background: var(--primary-2); border-radius: 999px; }
    .hero-bar { height: 8px; background: rgba(255,255,255,0.2); }
    .hero-bar span { display: block; height: 100%; background: #fff; border-radius: 999px; }
    .stat { color: inherit; }
    .news-card { flex-direction: row; align-items: center; gap: 14px; padding: 16px; }
    .amount { display: flex; flex-direction: column; gap: 4px; }
    .split { gap: 12px; }
    .stack { display: flex; gap: 3px; height: 12px; border-radius: 999px; overflow: hidden; margin-bottom: 4px; }
    .stack span { flex-basis: 0; min-width: 6px; }
    .legend { display: flex; align-items: center; gap: 10px; font-size: 14px; }
    .dot-c { width: 9px; height: 9px; border-radius: 50%; flex: none; }
    .legend .grow { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; display: block; }
    .pct { color: var(--ink-2); font-size: 12px; width: 40px; text-align: end; }
    .amt { font-weight: 600; min-width: 92px; text-align: end; }
    .reserve { flex-direction: row; align-items: center; gap: 14px; }
    .dl { display: inline-flex; align-items: center; gap: 4px; border: 0; background: var(--mint); color: var(--mint-ink); border-radius: 999px; padding: 4px 10px; font-size: 12px; font-weight: 600; min-height: 28px; }
    .icon-dl { width: 40px; height: 40px; border: 0; background: none; color: var(--primary); display: grid; place-items: center; flex: none; }
    .search { display: flex; align-items: center; gap: 10px; background: #fff; border-radius: 999px; padding: 0 16px; min-height: 48px; color: var(--ink-3); }
    .search input { flex: 1; border: 0; outline: none; background: none; font-size: 15px; min-width: 0; color: var(--ink); }
    .chips { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 -20px; padding: 0 20px; }
    .chips::-webkit-scrollbar { display: none; }
    .filter { border: 0; background: #fff; border-radius: 999px; padding: 8px 14px; font-size: 14px; font-weight: 500; color: var(--ink); white-space: nowrap; }
    .filter.on { background: var(--primary); color: #fff; font-weight: 600; }
    .ann { border: 1.5px solid transparent; text-align: start; width: 100%; padding: 16px; gap: 10px; }
    .ann.unread { border-color: var(--amber-line); }
    .ann-head { display: flex; align-items: center; gap: 12px; }
    .body { font-size: 14px; color: var(--ink-2); line-height: 20px; white-space: pre-line; }
    .machine { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--ink-3); }
    .link-btn { border: 0; background: none; padding: 0; }
    .empty svg { color: var(--ink-3); }
  `,
})
export class BuildingPage {
  protected readonly data = inject(DataStore);
  private readonly lang = inject(LanguageService);
  private readonly t = inject(TranslateService);
  private readonly toast = inject(ToastService);
  /** Onglet, depuis la route (`data.section`). */
  readonly section = input<Section>('overview');

  protected readonly tabs = [
    { key: 'overview', link: '/immeuble' },
    { key: 'finances', link: '/immeuble/finances' },
    { key: 'documents', link: '/immeuble/documents' },
    { key: 'news', link: '/immeuble/annonces' },
  ];
  protected readonly query = signal('');
  protected readonly cat = signal<DocumentCategory | null>(null);
  protected readonly openNews = signal<string | null>(null);
  protected readonly allExp = signal(false);

  protected readonly place = computed(() => {
    const m = this.data.owner();
    return m ? `${m.building.name} · ${m.building.city}` : '';
  });
  protected readonly usedPct = computed(() => {
    if (!this.data.building.hasValue()) return 0;
    const f = this.data.building.value().finances;
    return f.called > 0 ? Math.round((f.spent / f.called) * 100) : 0;
  });
  protected readonly split = computed(() => {
    this.lang.current();
    if (!this.data.building.hasValue()) return [];
    const f = this.data.building.value().finances;
    const total = f.categories.reduce((s, c) => s + c.amount, 0) || 1;
    return f.categories.map((c, i) => ({
      key: c.key,
      label: c.label ?? this.t.instant('building.rubric.' + c.key),
      amount: c.amount,
      pct: Math.round((c.amount / total) * 100),
      color: SPLIT[i] ?? SPLIT[SPLIT.length - 1]!,
    }));
  });
  protected readonly lastNews = computed(() => (this.data.news.hasValue() ? (this.data.news.value()[0] ?? null) : null));
  protected readonly categories = computed(() => [...new Set((this.data.documents.hasValue() ? this.data.documents.value() : []).map((d) => d.category))]);
  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return (this.data.documents.hasValue() ? this.data.documents.value() : []).filter((d) => (this.cat() === null || d.category === this.cat()) && (!q || d.title.toLowerCase().includes(q)));
  });

  protected readonly min = Math.min;
  protected readonly abs = Math.abs;

  protected newsIcon(c: AnnouncementCategory): string {
    return NEWS_ICON[c] ?? 'info';
  }

  protected fmt(cents: number): string {
    return formatMad(cents, 0);
  }

  protected kind(d: SharedDoc): string {
    // Un Word ou un Excel porte son vrai nom (rapport de test, n° 57).
    const m = d.mime.toLowerCase();
    if (m === 'application/pdf') return 'PDF';
    if (m.includes('wordprocessingml') || m === 'application/msword') return 'Word';
    if (m.includes('spreadsheetml') || m === 'application/vnd.ms-excel' || m === 'text/csv') return 'Excel';
    if (m.startsWith('image/')) return 'Image';
    return (m.split('/').pop() ?? '').toUpperCase().slice(0, 4);
  }

  protected size(bytes: number): string {
    const mo = bytes / 1_000_000;
    return mo >= 0.1 ? `${mo.toLocaleString(this.lang.locale(), { maximumFractionDigits: 1 })} ${this.t.instant('docs.mb')}` : `${Math.max(1, Math.round(bytes / 1000))} ${this.t.instant('docs.kb')}`;
  }

  protected toggle(a: Announcement): void {
    this.openNews.update((o) => (o === a.id ? null : a.id));
    void this.data.markRead(a);
  }

  protected async download(d: SharedDoc): Promise<void> {
    const ok = await this.data.open(`/owner/documents/${encodeURIComponent(d.id)}/download`, { lang: this.lang.current() });
    if (ok) this.data.documents.update((list) => list?.map((x) => (x.id === d.id ? { ...x, isNew: false } : x)));
    else this.toast.show(this.t.instant('docs.error'));
  }

  protected async invoice(id: string): Promise<void> {
    if (!(await this.data.open(`/owner/expenses/${encodeURIComponent(id)}/invoice`))) this.toast.show(this.t.instant('building.invoiceError'));
  }
}
