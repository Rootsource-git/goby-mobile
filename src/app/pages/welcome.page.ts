import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { AuthService } from '../core/auth.service';
import { LANGS, LanguageService } from '../core/language.service';

/** Bienvenue (maquette « Owner / Bienvenue ») : l'invitation du syndic, le lot rattaché, trois bénéfices. */
@Component({
  selector: 'app-welcome',
  imports: [LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <div class="langs" role="radiogroup" [attr.aria-label]="'profile.language' | translate">
        @for (l of langs; track l.code) {
          <button type="button" role="radio" [attr.aria-checked]="lang.current() === l.code" [class.on]="lang.current() === l.code" (click)="lang.use(l.code)">{{ l.code.toUpperCase() }}</button>
        }
      </div>
      <span class="tile"><svg lucideIcon="building" [size]="26"></svg></span>
      <h1>{{ 'welcome.title' | translate }}</h1>
      <p class="lead">{{ (auth.mode() === 'dev' ? 'welcome.leadDemo' : 'welcome.lead') | translate }}</p>
      @if (auth.mode() === 'dev') {
        <div class="lot">
          <span class="lot-ic"><svg lucideIcon="file-text" [size]="20"></svg></span>
          <span><small>{{ 'welcome.yourLot' | translate }}</small><b>{{ 'welcome.demoLot' | translate }}</b></span>
        </div>
      }
      <ul class="perks">
        <li><span class="ic"><svg lucideIcon="credit-card" [size]="16"></svg></span>{{ 'welcome.perk1' | translate }}</li>
        <li><span class="ic"><svg lucideIcon="message-square" [size]="16"></svg></span>{{ 'welcome.perk2' | translate }}</li>
        <li><span class="ic"><svg lucideIcon="bell" [size]="16"></svg></span>{{ 'welcome.perk3' | translate }}</li>
      </ul>
      <div class="cta">
        @if (auth.mode() === 'dev') {
          <button class="btn white block" type="button" (click)="start()">{{ 'welcome.start' | translate }}</button>
          <p class="foot">{{ 'welcome.demoNote' | translate }}</p>
        } @else {
          <button class="btn white block" type="button" (click)="signIn()">{{ 'welcome.signIn' | translate }}</button>
          <p class="foot strong"><svg lucideIcon="mail" [size]="18"></svg>{{ 'welcome.invite' | translate }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: linear-gradient(160deg, #0d554e 0%, #083338 75%); color: #fff; }
    .wrap { max-width: 480px; margin: 0 auto; min-height: 100dvh; display: flex; flex-direction: column; gap: 18px; padding: calc(16px + env(safe-area-inset-top)) 28px calc(28px + env(safe-area-inset-bottom)); }
    .langs { display: flex; gap: 6px; justify-content: flex-end; flex-wrap: wrap; }
    .langs button { min-width: 44px; min-height: 34px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.25); background: transparent; color: #fff; font-size: 12px; font-weight: 700; }
    .langs button.on { background: #fff; color: var(--primary); border-color: #fff; }
    .tile { width: 64px; height: 64px; border-radius: 18px; background: rgba(255,255,255,0.12); display: grid; place-items: center; margin-top: 4vh; }
    h1 { font-size: 30px; line-height: 36px; letter-spacing: -0.6px; font-weight: 700; }
    .lead { font-size: 15px; line-height: 22px; color: var(--hero-sub); }
    .lot { display: flex; align-items: center; gap: 14px; background: rgba(255,255,255,0.1); border-radius: 18px; padding: 16px; }
    .lot-ic { width: 40px; height: 40px; border-radius: 12px; background: #fff; color: var(--primary); display: grid; place-items: center; flex: none; }
    .lot small { display: block; font-size: 12px; color: var(--hero-sub); }
    .lot b { display: block; font-size: 16px; line-height: 21px; }
    .perks { list-style: none; margin: 4px 0 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
    .perks li { display: flex; align-items: center; gap: 12px; font-size: 14px; font-weight: 500; line-height: 19px; }
    .ic { width: 32px; height: 32px; border-radius: 10px; background: rgba(255,255,255,0.12); display: grid; place-items: center; flex: none; }
    .cta { margin-top: auto; display: flex; flex-direction: column; gap: 14px; padding-top: 24px; }
    .foot { font-size: 13px; color: var(--hero-sub); text-align: center; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .foot.strong { font-size: 15px; color: #fff; background: rgba(255,255,255,0.1); border-radius: 14px; padding: 14px; }
  `,
})
export class WelcomePage {
  protected readonly auth = inject(AuthService);
  protected readonly lang = inject(LanguageService);
  private readonly router = inject(Router);
  protected readonly langs = LANGS;

  protected signIn(): void {
    void this.router.navigateByUrl('/connexion');
  }

  protected start(): void {
    this.auth.signInDemo();
    void this.router.navigateByUrl('/');
  }
}
