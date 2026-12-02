import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { NewsStore } from './core/news.store';
import { OwnerService } from './core/owner.service';
import { ToastService } from './ui/toast.service';

/** Cadre de l'application : en-tête (lot et immeuble) et barre d'onglets en bas. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="top">
      <div class="who">
        @if (me(); as m) {
          <span class="hello">{{ 'shell.hello' | translate: { name: firstName() } }}</span>
          <span class="where">{{ m.building.name }} · {{ 'lot.' + m.lot.type | translate: { n: m.lot.number } }}</span>
        } @else {
          <span class="hello skeleton line"></span>
        }
      </div>
      <a class="avatar" routerLink="/profil" [attr.aria-label]="'shell.profile' | translate">{{ initials() }}</a>
    </header>

    <main><router-outlet /></main>

    <nav class="tabs" [attr.aria-label]="'shell.nav' | translate">
      @for (t of tabs; track t.path) {
        <a [routerLink]="t.path" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: t.path === '/' }" class="tab">
          <span class="ic">
            <svg [lucideIcon]="t.icon" [size]="22"></svg>
            @if (t.path === '/annonces' && news.unread() > 0) {
              <span class="badge">{{ news.unread() }}</span>
            }
          </span>
          <span class="lbl">{{ 'tabs.' + t.key | translate }}</span>
        </a>
      }
    </nav>
    @if (toast.message(); as msg) {
      <div class="toast" role="status">{{ msg }}</div>
    }
  `,
  styles: `
    :host { display: block; min-height: 100dvh; }
    .top { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 12px; max-width: 560px; margin: 0 auto; padding: calc(10px + env(safe-area-inset-top)) 16px 10px; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); }
    .who { display: flex; flex-direction: column; min-width: 0; }
    .hello { font-size: 20px; font-weight: 700; letter-spacing: -0.3px; }
    .hello.line { width: 160px; height: 22px; }
    .where { color: var(--ink-2); font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--primary); color: #fff; display: grid; place-items: center; font-weight: 700; flex: none; }
    .tabs { position: fixed; z-index: 20; inset-inline: 0; bottom: 0; display: flex; justify-content: space-around; background: rgba(255,255,255,0.94); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-top: 1px solid var(--line); padding: 6px max(4px, calc((100% - 560px) / 2)) calc(6px + env(safe-area-inset-bottom)); }
    .tab { flex: 1; max-width: 112px; min-height: 52px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--ink-3); font-size: 11px; font-weight: 600; border-radius: 14px; }
    .tab .ic { position: relative; display: grid; place-items: center; width: 52px; height: 30px; border-radius: 999px; transition: background 0.15s; }
    .tab.on { color: var(--primary); }
    .tab.on .ic { background: var(--mint); }
    .lbl { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 2px; }
    .badge { position: absolute; top: -2px; inset-inline-end: 6px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: var(--rose-ink); color: #fff; font-size: 11px; font-weight: 700; display: grid; place-items: center; }
  `,
})
export class Shell {
  private readonly owner = inject(OwnerService);
  protected readonly news = inject(NewsStore);
  protected readonly toast = inject(ToastService);
  protected readonly me = computed(() => this.owner.value());
  protected readonly firstName = computed(() => this.me()?.name.split(' ')[0] ?? '');
  protected readonly initials = computed(() =>
    (this.me()?.name ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join(''),
  );
  protected readonly tabs = [
    { path: '/', key: 'account', icon: 'wallet' },
    { path: '/depenses', key: 'expenses', icon: 'receipt-text' },
    { path: '/annonces', key: 'news', icon: 'megaphone' },
    { path: '/signaler', key: 'report', icon: 'wrench' },
    { path: '/numeros', key: 'numbers', icon: 'phone' },
  ];
}
