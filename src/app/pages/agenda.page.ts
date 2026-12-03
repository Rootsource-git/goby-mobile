import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { DataStore } from '../core/data.store';
import { GDatePipe } from '../core/format';
import { LanguageService } from '../core/language.service';
import type { AgendaEvent } from '../core/models';
import { PageHead } from '../ui/page-head';
import { StateComponent } from '../ui/state';
import { daysUntil } from '../ui/status';

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Agenda (maquette « Owner / Agenda ») : la semaine avec ses jours marqués, puis les prochains événements. */
@Component({
  selector: 'app-agenda',
  imports: [PageHead, StateComponent, LucideDynamicIcon, TranslatePipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <app-page-head [title]="'tabs.agenda' | translate" [subtitle]="'agenda.subtitle' | translate" [bell]="true" />
      @if (data.owner(); as m) {
        @if (m.modules.agenda) {
          <section class="card week">
            <div class="week-head">
              <div>
                <h2>{{ (offset() === 0 ? 'agenda.thisWeek' : 'agenda.week') | translate }}</h2>
                <p>{{ range() }}</p>
              </div>
              <div class="nav">
                <button type="button" (click)="offset.set(offset() - 1)" [attr.aria-label]="'agenda.prev' | translate"><svg lucideIcon="chevron-left" class="flip" [size]="16"></svg></button>
                <button type="button" (click)="offset.set(offset() + 1)" [attr.aria-label]="'agenda.next' | translate"><svg lucideIcon="chevron-right" class="flip" [size]="16"></svg></button>
              </div>
            </div>
            <div class="days">
              @for (d of days(); track d.iso) {
                <div class="day" [class.today]="d.iso === today">
                  <span class="l">{{ d.letter }}</span>
                  <span class="n num">{{ d.n }}</span>
                  <span class="mark" [class.on]="d.busy"></span>
                </div>
              }
            </div>
          </section>

          <section class="section">
            <div class="section-head"><h2>{{ 'agenda.upcoming' | translate }}</h2></div>
            @if (data.events.hasValue()) {
              @for (e of data.upcoming(); track e.id) {
                <button type="button" class="card ev" [attr.aria-expanded]="open() === e.id" (click)="open.set(open() === e.id ? null : e.id)">
                  <span class="row">
                    <span class="date-tile sm" [class]="tone(e)"><b>{{ e.date.slice(8, 10) }}</b><span>{{ weekday(e.date) }}</span></span>
                    <span class="grow">
                      <span class="t">{{ e.title }}</span>
                      <span class="s">{{ line(e) }}</span>
                    </span>
                    <svg lucideIcon="chevron-right" class="flip chev" [class.down]="open() === e.id" [size]="18"></svg>
                  </span>
                  @if (open() === e.id) {
                    <span class="more">
                      <span class="cap">{{ e.date | gdate: 'long' }}</span>
                      @if (e.description) {
                        <span class="desc">{{ e.description }}</span>
                      }
                    </span>
                  }
                </button>
              } @empty {
                <div class="card empty"><svg lucideIcon="calendar" [size]="26"></svg>{{ 'agenda.none' | translate }}</div>
              }
            } @else {
              <app-state [error]="data.events.status() === 'error'" (retry)="data.events.reload()" [heights]="[74, 74]" />
            }
          </section>
        } @else {
          <div class="card empty"><svg lucideIcon="calendar" [size]="26"></svg>{{ 'agenda.off' | translate }}</div>
        }
      } @else {
        <app-state [error]="data.me.status() === 'error'" (retry)="data.me.reload()" [heights]="[150, 220]" />
      }
    </div>
  `,
  styles: `
    .week { padding: 16px 18px; gap: 14px; }
    .week-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .week-head h2 { font-size: 15px; font-weight: 600; }
    .week-head p { font-size: 12px; color: var(--ink-2); }
    .nav { display: flex; gap: 8px; }
    .nav button { width: 32px; height: 32px; border-radius: 10px; border: 0; background: var(--soft); color: var(--primary); display: grid; place-items: center; }
    .days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
    .day { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 0 6px; border-radius: 14px; }
    .day .l { font-size: 12px; color: var(--ink-2); text-transform: uppercase; }
    .day .n { font-size: 18px; font-weight: 600; }
    .day .mark { width: 5px; height: 5px; border-radius: 50%; }
    .day .mark.on { background: #f2a93b; }
    .day.today { background: var(--primary); color: #fff; }
    .day.today .l { color: var(--hero-ink); }
    .day.today .mark.on { background: #fff; }
    .ev { border: 0; text-align: start; width: 100%; padding: 14px 16px; gap: 10px; }
    .row { display: flex; align-items: center; gap: 14px; }
    .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    .t { font-size: 15px; font-weight: 600; }
    .s { font-size: 12px; color: var(--ink-2); }
    .chev { color: var(--ink-3); flex: none; transition: transform 0.15s; }
    .chev.down { transform: rotate(90deg); }
    .more { display: flex; flex-direction: column; gap: 6px; font-size: 14px; color: var(--ink-2); padding-inline-start: 60px; }
    .desc { white-space: pre-line; }
  `,
})
export class AgendaPage {
  protected readonly data = inject(DataStore);
  private readonly lang = inject(LanguageService);
  private readonly t = inject(TranslateService);
  protected readonly today = iso(new Date());
  protected readonly offset = signal(0);
  protected readonly open = signal<string | null>(null);

  /** Lundi de la semaine affichée. */
  private readonly monday = computed(() => {
    const d = new Date(`${this.today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 7 * this.offset());
    return d;
  });

  protected readonly days = computed(() => {
    const busy = new Set((this.data.events.hasValue() ? this.data.events.value() : []).map((e) => e.date));
    const fmt = new Intl.DateTimeFormat(this.lang.locale(), { weekday: 'narrow', timeZone: 'UTC' });
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(this.monday());
      d.setUTCDate(d.getUTCDate() + i);
      return { iso: iso(d), n: d.getUTCDate(), letter: fmt.format(d), busy: busy.has(iso(d)) };
    });
  });

  protected readonly range = computed(() => {
    const first = this.monday();
    const last = new Date(first);
    last.setUTCDate(last.getUTCDate() + 6);
    return new Intl.DateTimeFormat(this.lang.locale(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).formatRange(first, last);
  });

  protected weekday(date: string): string {
    return new Intl.DateTimeFormat(this.lang.locale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)).replace('.', '');
  }

  /** Bientôt (3 jours) en ambre, le reste en vert. */
  protected tone(e: AgendaEvent): string {
    return daysUntil(e.date, this.today) <= 3 ? 'amber' : '';
  }

  protected line(e: AgendaEvent): string {
    const time = e.start ? (e.end ? `${e.start} – ${e.end}` : e.start) : this.t.instant('agenda.allDay');
    return [time, e.place].filter(Boolean).join(' · ');
  }
}
