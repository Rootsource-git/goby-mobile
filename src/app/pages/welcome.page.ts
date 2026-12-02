import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../core/auth.service';
import { LANGS, LanguageService } from '../core/language.service';
import { LogoComponent } from '../ui/logo';

/** Accueil avant connexion : à quoi sert l'application, la langue, et l'entrée. */
@Component({
  selector: 'app-welcome',
  imports: [LogoComponent, LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <div class="langs" role="radiogroup" [attr.aria-label]="'profile.language' | translate">
        @for (l of langs; track l.code) {
          <button type="button" role="radio" [attr.aria-checked]="lang.current() === l.code" [class.on]="lang.current() === l.code" (click)="lang.use(l.code)">{{ l.code.toUpperCase() }}</button>
        }
      </div>
      <div class="brand">
        <app-logo class="logo" />
        <h1>{{ 'welcome.title' | translate }}</h1>
        <p>{{ 'welcome.subtitle' | translate }}</p>
      </div>
      <ul class="perks">
        <li><span class="ic"><svg lucideIcon="wallet" [size]="20"></svg></span><span>{{ 'welcome.perk1' | translate }}</span></li>
        <li><span class="ic"><svg lucideIcon="receipt-text" [size]="20"></svg></span><span>{{ 'welcome.perk2' | translate }}</span></li>
        <li><span class="ic"><svg lucideIcon="wrench" [size]="20"></svg></span><span>{{ 'welcome.perk3' | translate }}</span></li>
      </ul>
      <div class="cta">
        @if (auth.mode() === 'dev') {
          <button class="btn white block" type="button" (click)="demo()">{{ 'welcome.demo' | translate }}</button>
          <p class="note">{{ 'welcome.demoNote' | translate }}</p>
        } @else {
          <p class="note strong"><svg lucideIcon="mail" [size]="18"></svg>{{ 'welcome.invite' | translate }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: linear-gradient(160deg, #0b3b37 0%, #0d554e 45%, #17786b 100%); color: #fff; }
    .wrap { max-width: 480px; margin: 0 auto; min-height: 100dvh; display: flex; flex-direction: column; gap: 26px; padding: calc(16px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom)); }
    .langs { display: flex; gap: 6px; justify-content: flex-end; flex-wrap: wrap; }
    .langs button { min-width: 44px; min-height: 36px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.3); background: transparent; color: #fff; font-size: 12px; font-weight: 700; }
    .langs button.on { background: #fff; color: var(--primary); border-color: #fff; }
    .brand { display: flex; flex-direction: column; gap: 12px; margin-top: 4vh; }
    .logo { width: 64px; height: 64px; filter: drop-shadow(0 8px 18px rgba(0,0,0,0.25)); }
    h1 { font-size: 30px; letter-spacing: -0.6px; }
    .brand p { font-size: 16px; opacity: 0.85; }
    .perks { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
    .perks li { display: flex; align-items: center; gap: 12px; background: rgba(255,255,255,0.09); border-radius: 16px; padding: 12px 14px; font-weight: 550; }
    .ic { width: 38px; height: 38px; border-radius: 12px; background: rgba(255,255,255,0.14); display: grid; place-items: center; flex: none; }
    .cta { margin-top: auto; display: flex; flex-direction: column; gap: 10px; }
    .note { font-size: 13px; opacity: 0.8; text-align: center; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .note.strong { font-size: 15px; opacity: 1; background: rgba(255,255,255,0.1); border-radius: 14px; padding: 14px; }
  `,
})
export class WelcomePage {
  protected readonly auth = inject(AuthService);
  protected readonly lang = inject(LanguageService);
  private readonly router = inject(Router);
  protected readonly langs = LANGS;

  protected demo(): void {
    this.auth.signInDemo();
    void this.router.navigateByUrl('/');
  }
}
