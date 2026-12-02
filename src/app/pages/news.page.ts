import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { GDatePipe } from '../core/format';
import type { Announcement, AnnouncementCategory } from '../core/models';
import { NewsStore } from '../core/news.store';
import { StateComponent } from '../ui/state';

const ICONS: Record<AnnouncementCategory, string> = {
  information: 'info',
  travaux: 'hammer',
  assemblee: 'users',
  securite: 'shield',
  'eau-electricite': 'zap',
  evenement: 'calendar-days',
  charges: 'wallet',
};

/** Annonces du syndic : les non lues en tête de lecture, ouvertes d'un geste. */
@Component({
  selector: 'app-news',
  imports: [StateComponent, LucideDynamicIcon, TranslatePipe, GDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="screen">
      <div class="screen-title">
        <h1>{{ 'news.title' | translate }}</h1>
        @if (store.unread()) {
          <span class="chip warn">{{ 'news.unread' | translate: { n: store.unread() } }}</span>
        }
      </div>
      @if (store.items.hasValue()) {
        @for (a of store.items.value(); track a.id) {
          <button type="button" class="card ann" [class.unread]="!a.read" [attr.aria-expanded]="open() === a.id" (click)="toggle(a)">
            <div class="meta">
              <span class="icon-bubble" [class.amber]="a.category === 'travaux' || a.category === 'eau-electricite'" [class.rose]="a.category === 'securite'">
                <svg [lucideIcon]="icon(a.category)" [size]="18"></svg>
              </span>
              <span class="cat">{{ 'news.cat.' + a.category | translate }}</span>
              <span class="date">{{ a.publishedAt | gdate }}</span>
              @if (!a.read) {
                <span class="dot" [attr.aria-label]="'news.new' | translate"></span>
              }
            </div>
            <h2>{{ a.title }}</h2>
            <p class="body" [class.clamp]="open() !== a.id">{{ a.body }}</p>
            @if (a.machineTranslated && open() === a.id) {
              <span class="subtle"><svg lucideIcon="languages" [size]="14"></svg> {{ 'news.machine' | translate }}</span>
            }
          </button>
        } @empty {
          <div class="card empty"><svg lucideIcon="megaphone" [size]="28"></svg>{{ 'news.none' | translate }}</div>
        }
      } @else {
        <app-state [error]="store.items.status() === 'error'" (retry)="store.items.reload()" [heights]="[150, 150, 150]" />
      }
    </div>
  `,
  styles: `
    .ann { border: 0; text-align: start; width: 100%; gap: 8px; position: relative; }
    .ann.unread { box-shadow: inset 3px 0 0 var(--primary-2), 0 1px 2px rgba(16,24,40,0.04); }
    [dir='rtl'] .ann.unread { box-shadow: inset -3px 0 0 var(--primary-2), 0 1px 2px rgba(16,24,40,0.04); }
    .meta { display: flex; align-items: center; gap: 10px; }
    .meta .icon-bubble { width: 34px; height: 34px; border-radius: 10px; }
    .cat { font-size: 13px; font-weight: 650; color: var(--ink-2); }
    .date { margin-inline-start: auto; font-size: 13px; color: var(--ink-3); }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: var(--rose-ink); flex: none; }
    .body { color: var(--ink-2); white-space: pre-line; }
    .clamp { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .subtle { display: inline-flex; align-items: center; gap: 4px; }
  `,
})
export class NewsPage {
  protected readonly store = inject(NewsStore);
  protected readonly open = signal<string | null>(null);

  protected icon(c: AnnouncementCategory): string {
    return ICONS[c] ?? 'info';
  }

  protected toggle(a: Announcement): void {
    this.open.update((o) => (o === a.id ? null : a.id));
    void this.store.markRead(a);
  }
}
