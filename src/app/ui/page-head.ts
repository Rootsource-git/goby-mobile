import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DataStore } from '../core/data.store';

/** En-tête d'écran des maquettes : retour éventuel, titre et sous-titre, cloche des annonces. */
@Component({
  selector: 'app-page-head',
  imports: [RouterLink, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (back(); as b) {
      <a class="circle-btn" [routerLink]="b" [attr.aria-label]="'common.back' | translate"><svg lucideIcon="chevron-left" class="flip" [size]="20"></svg></a>
    }
    <div class="titles">
      <h1 [class.small]="!!back()">{{ title() }}</h1>
      @if (subtitle()) {
        <p>{{ subtitle() }}</p>
      }
    </div>
    @if (bell()) {
      <a class="circle-btn" routerLink="/immeuble/annonces" [attr.aria-label]="'news.title' | translate">
        <svg lucideIcon="bell" [size]="20"></svg>
        @if (data.unread() > 0) {
          <span class="dot"></span>
        }
      </a>
    }
    <ng-content />
  `,
  styles: `
    :host { display: flex; align-items: center; gap: 12px; min-height: 52px; }
    .titles { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
    h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.4px; line-height: 29px; overflow-wrap: anywhere; }
    h1.small { font-size: 20px; line-height: 26px; }
    p { font-size: 14px; color: var(--ink-2); line-height: 18px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  `,
})
export class PageHead {
  protected readonly data = inject(DataStore);
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
  readonly back = input<string | null>(null);
  readonly bell = input(false);
}
