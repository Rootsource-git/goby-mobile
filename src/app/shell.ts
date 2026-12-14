import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { DataStore } from './core/data.store';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';

/** Cadre à cinq onglets des maquettes : Accueil, Immeuble, Paiements, Agenda, Profil. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (data.noLot()) {
      <main class="no-lot">
        <div class="card">
          <svg lucideIcon="house" [size]="32"></svg>
          <h1>{{ 'noLot.title' | translate }}</h1>
          <p>{{ 'noLot.text' | translate }}</p>
          <p class="muted">{{ 'noLot.manager' | translate }}</p>
          <button type="button" class="btn block" (click)="signOut()">{{ 'profile.signOut' | translate }}</button>
        </div>
      </main>
    } @else {
    <main><router-outlet /></main>
    <nav class="tabs" [attr.aria-label]="'shell.nav' | translate">
      @for (t of tabs; track t.path) {
        <a [routerLink]="t.path" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: t.path === '/' }" class="tab">
          <svg [lucideIcon]="t.icon" [size]="24" [strokeWidth]="1.8"></svg>
          <span>{{ 'tabs.' + t.key | translate }}</span>
        </a>
      }
    </nav>
    }
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    .tabs { position: fixed; z-index: 20; inset-inline: 0; bottom: 0; display: flex; justify-content: space-between; background: #fff; border-top: 1px solid var(--line); padding: 10px max(16px, calc((100% - 560px) / 2 + 16px)) calc(10px + env(safe-area-inset-bottom)); }
    .tab { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 56px; padding: 0 4px; color: var(--ink-3); font-size: 11px; font-weight: 500; line-height: 14px; }
    .tab span { white-space: nowrap; }
    .tab.on { color: var(--primary); font-weight: 600; }
    .no-lot { min-height: 100dvh; display: grid; place-items: center; padding: 24px 16px; }
    .no-lot .card { max-width: 420px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; color: var(--ink-2); }
    .no-lot h1 { margin: 0; font-size: 20px; color: var(--ink); }
    .no-lot p { margin: 0; }
    .no-lot .muted { color: var(--ink-3); font-size: 14px; }
  `,
})
export class Shell {
  protected readonly data = inject(DataStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected async signOut(): Promise<void> {
    await this.auth.signOut();
    void this.router.navigateByUrl('/bienvenue');
  }

  protected readonly tabs = [
    { path: '/', key: 'home', icon: 'house' },
    { path: '/immeuble', key: 'buildingTab', icon: 'building' },
    { path: '/paiements', key: 'payments', icon: 'credit-card' },
    { path: '/agenda', key: 'agenda', icon: 'calendar' },
    { path: '/profil', key: 'profile', icon: 'user-round' },
  ];
}
