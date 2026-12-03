import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';

/** Cadre à cinq onglets des maquettes : Accueil, Immeuble, Paiements, Agenda, Profil. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main><router-outlet /></main>
    <nav class="tabs" [attr.aria-label]="'shell.nav' | translate">
      @for (t of tabs; track t.path) {
        <a [routerLink]="t.path" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: t.path === '/' }" class="tab">
          <svg [lucideIcon]="t.icon" [size]="24" [strokeWidth]="1.8"></svg>
          <span>{{ 'tabs.' + t.key | translate }}</span>
        </a>
      }
    </nav>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    .tabs { position: fixed; z-index: 20; inset-inline: 0; bottom: 0; display: flex; justify-content: space-between; background: #fff; border-top: 1px solid var(--line); padding: 10px max(16px, calc((100% - 560px) / 2 + 16px)) calc(10px + env(safe-area-inset-bottom)); }
    .tab { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 56px; padding: 0 4px; color: var(--ink-3); font-size: 11px; font-weight: 500; line-height: 14px; }
    .tab span { white-space: nowrap; }
    .tab.on { color: var(--primary); font-weight: 600; }
  `,
})
export class Shell {
  protected readonly tabs = [
    { path: '/', key: 'home', icon: 'house' },
    { path: '/immeuble', key: 'buildingTab', icon: 'building' },
    { path: '/paiements', key: 'payments', icon: 'credit-card' },
    { path: '/agenda', key: 'agenda', icon: 'calendar' },
    { path: '/profil', key: 'profile', icon: 'user-round' },
  ];
}
