import { PasswordRulesComponent } from '../ui/password-rules';
import { passwordOk } from '../core/password-rules';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DomSanitizer, type SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService, type SignInStep } from '../core/auth.service';
import { qrDataUrl } from '../core/qr';

/**
 * Connexion du copropriétaire (mode « cognito ») : e-mail et mot de passe reçus dans l'invitation du syndic,
 * puis mot de passe personnel à la première connexion et double authentification (application d'authentification).
 */
@Component({
  selector: 'app-login',
  imports: [LucideDynamicIcon, TranslatePipe, PasswordRulesComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <button type="button" class="back" (click)="back()" [attr.aria-label]="'common.back' | translate">
        <svg lucideIcon="chevron-left" class="flip" [size]="22"></svg>
      </button>
      <span class="tile"><svg lucideIcon="lock" [size]="24"></svg></span>
      <h1>{{ 'login.title' | translate }}</h1>

      <div class="card">
        @if (recovery() === 'request') {
          <!-- Mot de passe oublié (rapport de test du 13 décembre 2026, n° 83). -->
          <form class="form" (submit)="$event.preventDefault(); sendResetCode()">
            <h2>{{ 'login.reset.title' | translate }}</h2>
            <p class="hint">{{ 'login.reset.requestText' | translate }}</p>
            <label class="field">
              <span>{{ 'login.email' | translate }}</span>
              <input class="input" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" required [value]="email()" (input)="email.set($any($event.target).value)" />
            </label>
            <button class="btn block" [disabled]="busy() || !email().trim()">{{ 'login.reset.send' | translate }}</button>
            <button type="button" class="link" (click)="restart()">{{ 'login.restart' | translate }}</button>
          </form>
        } @else if (recovery() === 'confirm') {
          <form class="form" (submit)="$event.preventDefault(); saveNewPassword()">
            <h2>{{ 'login.reset.title' | translate }}</h2>
            <p class="ok-box" role="status">{{ 'login.reset.sent' | translate: { email: email().trim() } }}</p>
            <label class="field">
              <span>{{ 'login.reset.code' | translate }}</span>
              <input class="input code" name="code" inputmode="numeric" autocomplete="one-time-code" required [value]="code()" (input)="code.set(digits($any($event.target).value)); $any($event.target).value = code()" />
            </label>
            <label class="field">
              <span>{{ 'login.newPassword' | translate }}</span>
              <input class="input" name="newPassword" type="password" autocomplete="new-password" required [value]="newPassword()" (input)="newPassword.set($any($event.target).value)" />
            </label>
            <app-password-rules [value]="newPassword()" />
            <label class="field">
              <span>{{ 'login.reset.repeat' | translate }}</span>
              <input class="input" name="newPassword2" type="password" autocomplete="new-password" required [value]="newPassword2()" (input)="newPassword2.set($any($event.target).value)" />
            </label>
            @if (newPassword2() && newPassword2() !== newPassword()) {
              <p class="hint small bad">{{ 'login.reset.mismatch' | translate }}</p>
            }
            <button class="btn block" [disabled]="busy() || code().length !== 6 || !passwordOk(newPassword()) || newPassword() !== newPassword2()">{{ 'login.reset.save' | translate }}</button>
            <div class="links">
              <button type="button" class="link" [disabled]="busy()" (click)="sendResetCode()">{{ 'login.reset.resend' | translate }}</button>
              <button type="button" class="link" (click)="restart()">{{ 'login.restart' | translate }}</button>
            </div>
          </form>
        } @else {
        @if (resetDone()) {
          <p class="ok-box" role="status">{{ 'login.reset.done' | translate }}</p>
        }
        @switch (step().kind) {
          @case ('credentials') {
            <form class="form" (submit)="$event.preventDefault(); submit()">
              <p class="hint">{{ 'login.intro' | translate }}</p>
              <label class="field">
                <span>{{ 'login.email' | translate }}</span>
                <input class="input" name="email" type="email" inputmode="email" autocomplete="username" autocapitalize="none" required [value]="email()" (input)="email.set($any($event.target).value)" />
              </label>
              <label class="field">
                <span>{{ 'login.password' | translate }}</span>
                <input class="input" name="password" type="password" autocomplete="current-password" required [value]="password()" (input)="password.set($any($event.target).value)" />
              </label>
              <button type="button" class="link forgot" (click)="forgot()">{{ 'login.reset.link' | translate }}</button>
              <button class="btn block" [disabled]="busy() || !email() || !password()">{{ 'login.submit' | translate }}</button>
            </form>
          }
          @case ('newPassword') {
            <form class="form" (submit)="$event.preventDefault(); confirm(newPassword())">
              <p class="hint">{{ 'login.newPasswordText' | translate }}</p>
              <label class="field">
                <span>{{ 'login.newPassword' | translate }}</span>
                <input class="input" name="newPassword" type="password" autocomplete="new-password" minlength="12" required [value]="newPassword()" (input)="newPassword.set($any($event.target).value)" />
              </label>
              <app-password-rules [value]="newPassword()" />
              <button class="btn block" [disabled]="busy() || !passwordOk(newPassword())">{{ 'login.save' | translate }}</button>
            </form>
          }
          @case ('totpSetup') {
            <form class="form" (submit)="$event.preventDefault(); confirm()">
              <p class="hint">{{ 'login.totpSetupText' | translate }}</p>
              <div class="setup">
                <!-- Sur téléphone : le bouton ajoute Goby à l'application d'authentification de cet appareil. -->
                <a class="btn white-outline block open-app" [href]="uri()">{{ 'login.openAuthenticator' | translate }}</a>
                <!-- Sur ordinateur : le QR code se scanne avec le téléphone (le bouton y est masqué). -->
                @if (qr(); as src) {
                  <figure class="qr">
                    <img [src]="src" width="176" height="176" [alt]="'login.qrAlt' | translate" />
                    <figcaption class="hint small">{{ 'login.qrScan' | translate }}</figcaption>
                  </figure>
                }
              </div>
              <details class="manual" [open]="!qr()">
                <summary>{{ 'login.cantScan' | translate }}</summary>
                <p class="hint small">{{ 'login.secretText' | translate }}</p>
                <code class="secret">{{ secret() }}</code>
              </details>
              <label class="field">
                <span>{{ 'login.code' | translate }}</span>
                <input class="input code" name="code" inputmode="numeric" autocomplete="one-time-code" required [value]="code()" (input)="onCode($event)" />
                @if (codeNote()) {
                  <!-- Des lettres tapées ou collées : on le dit (rapport de test, n° 03). -->
                  <span class="hint small bad">{{ 'login.codeDigits' | translate }}</span>
                }
              </label>
              <button class="btn block" [disabled]="busy() || code().trim().length !== 6">{{ 'login.verify' | translate }}</button>
            </form>
          }
          @case ('totp') {
            <form class="form" (submit)="$event.preventDefault(); confirm()">
              <p class="hint">{{ 'login.totpText' | translate }}</p>
              <label class="field">
                <span>{{ 'login.code' | translate }}</span>
                <input class="input code" name="code" inputmode="numeric" autocomplete="one-time-code" required [value]="code()" (input)="onCode($event)" />
                @if (codeNote()) {
                  <!-- Des lettres tapées ou collées : on le dit (rapport de test, n° 03). -->
                  <span class="hint small bad">{{ 'login.codeDigits' | translate }}</span>
                }
              </label>
              <button class="btn block" [disabled]="busy() || code().trim().length !== 6">{{ 'login.verify' | translate }}</button>
            </form>
          }
        }
        }
        @if (error()) {
          <p class="error-box" role="alert">{{ error() }}</p>
          @if (expired() && step().kind !== 'credentials') {
            <!-- Délai dépassé : retour direct au début, sans recharger (rapport de test du 13 décembre 2026, n° 01). -->
            <button type="button" class="btn block" (click)="restart()">{{ 'login.restart' | translate }}</button>
          }
        }
      </div>
      <p class="note-mfa"><svg lucideIcon="shield" [size]="16"></svg>{{ 'login.mfaNotice' | translate }}</p>
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: linear-gradient(160deg, #0d554e 0%, #083338 75%); color: #fff; }
    .wrap { max-width: 480px; margin: 0 auto; min-height: 100dvh; display: flex; flex-direction: column; gap: 16px; padding: calc(12px + env(safe-area-inset-top)) 22px calc(24px + env(safe-area-inset-bottom)); }
    .back { width: 44px; height: 44px; border-radius: 50%; border: 0; background: rgba(255,255,255,0.12); color: #fff; display: grid; place-items: center; }
    .tile { width: 56px; height: 56px; border-radius: 16px; background: rgba(255,255,255,0.12); display: grid; place-items: center; margin-top: 2vh; }
    h1 { font-size: 28px; line-height: 34px; letter-spacing: -0.5px; font-weight: 700; }
    .card { color: var(--ink); gap: 14px; padding: 20px; }
    .form { display: flex; flex-direction: column; gap: 14px; }
    .field span { font-size: 13px; font-weight: 600; color: var(--ink-2); }
    .hint { font-size: 14px; line-height: 20px; color: var(--ink-2); }
    .hint.small { font-size: 12px; line-height: 17px; }
    .hint.bad { color: var(--rose-ink); }
    .card h2 { margin: 0; font-size: 18px; }
    .link { border: 0; background: none; padding: 0; font: inherit; font-size: 14px; font-weight: 600; color: var(--primary-2); cursor: pointer; align-self: center; }
    .link.forgot { align-self: flex-end; margin-top: -4px; }
    .links { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .ok-box { margin: 0; padding: 10px 12px; border-radius: 12px; background: var(--mint); color: var(--mint-ink); font-size: 14px; line-height: 20px; }
    .code { letter-spacing: 6px; font-size: 20px; text-align: center; }
    .secret { display: block; margin-top: 6px; background: var(--soft, #f4f5f7); padding: 10px 12px; border-radius: 12px; word-break: break-all; font-size: 13px; user-select: all; }
    .setup { display: flex; flex-direction: column; gap: 14px; }
    .open-app { justify-content: center; text-align: center; }
    .qr { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
    .qr img { border: 1px solid var(--line); border-radius: 14px; padding: 8px; background: #fff; }
    .manual summary { cursor: pointer; color: var(--primary); font-size: 14px; font-weight: 600; }
    /* Ordinateur (souris) : le lien otpauth:// ne mène nulle part, on ne garde que le QR code. */
    @media (hover: hover) and (pointer: fine) { .open-app { display: none; } }
    .white-outline { background: transparent; color: var(--primary); border: 1px solid var(--line); }
    .note-mfa { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; line-height: 18px; color: var(--hero-sub); }
    .note-mfa svg { flex: none; margin-top: 1px; }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly i18n = inject(TranslateService);
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly step = signal<{ kind: 'credentials' } | SignInStep>({ kind: 'credentials' });
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly expired = signal(false);
  protected readonly recovery = signal<'request' | 'confirm' | null>(null);
  protected readonly resetDone = signal(false);
  protected readonly newPassword2 = signal('');
  protected readonly passwordOk = passwordOk;
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly newPassword = signal('');
  protected readonly code = signal('');
  /** QR code de la clé TOTP, calculé dans le navigateur ; null tant qu'il n'existe pas (la clé reste affichée). */
  protected readonly qr = signal<SafeUrl | null>(null);

  protected secret(): string {
    const s = this.step();
    return s.kind === 'totpSetup' ? s.secret : '';
  }

  protected uri(): string {
    const s = this.step();
    return s.kind === 'totpSetup' ? s.uri : '';
  }

  protected back(): void {
    void this.router.navigateByUrl('/bienvenue');
  }

  protected submit(): Promise<void> {
    this.resetDone.set(false);
    return this.run(() => this.auth.signIn(this.email(), this.password()));
  }

  protected confirm(value?: string): Promise<void> {
    const v = value ?? this.code().trim();
    this.code.set('');
    return this.run(() => this.auth.confirm(v));
  }

  private async showQr(uri: string): Promise<void> {
    this.qr.set(null);
    try {
      // data:image/svg+xml que nous venons de calculer nous-mêmes : sûr à afficher tel quel.
      this.qr.set(this.sanitizer.bypassSecurityTrustUrl(await qrDataUrl(uri)));
    } catch {
      this.qr.set(null); // sans QR code, la clé à recopier reste visible
    }
  }

  protected readonly codeNote = signal(false);

  protected onCode(ev: Event): void {
    const el = ev.target as HTMLInputElement;
    const raw = el.value.replace(/\s/g, '');
    this.code.set(this.digits(raw));
    this.codeNote.set(/\D/.test(raw) || raw.length > 6);
    el.value = this.code();
  }

  protected digits(v: string): string {
    return (v ?? '').replace(/\D/g, '').slice(0, 6);
  }

  protected forgot(): void {
    this.error.set(null);
    this.resetDone.set(false);
    this.recovery.set('request');
  }

  protected async sendResetCode(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.auth.requestPasswordReset(this.email());
      this.code.set('');
      this.recovery.set('confirm');
    } catch (e) {
      this.error.set(this.message(e));
    } finally {
      this.busy.set(false);
    }
  }

  protected async saveNewPassword(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.auth.confirmPasswordReset(this.email(), this.code(), this.newPassword());
      this.restart();
      this.resetDone.set(true);
    } catch (e) {
      // Ici le code vient de l'e-mail, pas de l'application d'authentification.
      const name = (e as { name?: string } | null)?.name;
      this.error.set(name === 'CodeMismatchException' ? this.i18n.instant('login.reset.badCode') : name === 'ExpiredCodeException' ? this.i18n.instant('login.reset.expiredCode') : this.message(e));
    } finally {
      this.busy.set(false);
    }
  }

  /** Retour à l'écran de connexion : l'e-mail reste rempli, le reste est effacé. */
  protected restart(): void {
    this.recovery.set(null);
    this.resetDone.set(false);
    this.newPassword2.set('');
    this.step.set({ kind: 'credentials' });
    this.password.set('');
    this.newPassword.set('');
    this.code.set('');
    this.qr.set(null);
    this.error.set(null);
    this.expired.set(false);
  }

  private async run(fn: () => Promise<SignInStep>): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      const next = await fn();
      if (next.kind === 'done') void this.router.navigateByUrl('/');
      else {
        this.step.set(next);
        if (next.kind === 'totpSetup') await this.showQr(next.uri);
      }
    } catch (e) {
      this.error.set(this.message(e));
      const err = e as { name?: string; message?: string } | null;
      this.expired.set(err?.name === 'NotAuthorizedException' && (err.message ?? '').toLowerCase().includes('session') && !(err.message ?? '').toLowerCase().includes('temporary password'));
    } finally {
      this.busy.set(false);
    }
  }

  /** Erreurs Cognito en clair, dans la langue de l'application (Cognito ne répond qu'en anglais). */
  private message(e: unknown): string {
    const name = (e as { name?: string } | null)?.name ?? '';
    const text = ((e as { message?: string } | null)?.message ?? '').toLowerCase();
    if (name === 'NotAuthorizedException' && text.includes('temporary password has expired')) return this.i18n.instant('login.errors.tempExpired');
    if (name === 'NotAuthorizedException' && text.includes('session')) return this.i18n.instant('login.errors.session');
    // Mot de passe oublié sur un compte jamais activé (mot de passe provisoire pas encore changé).
    if ((name === 'NotAuthorizedException' && text.includes('cannot be reset')) || (name === 'InvalidParameterException' && text.includes('verified'))) return this.i18n.instant('login.errors.notActivated');
    const known: Record<string, string> = {
      NotAuthorizedException: 'login.errors.credentials',
      UserNotFoundException: 'login.errors.credentials',
      CodeMismatchException: 'login.errors.code',
      ExpiredCodeException: 'login.errors.code',
      EnableSoftwareTokenMFAException: 'login.errors.code',
      InvalidPasswordException: 'login.errors.password',
      LimitExceededException: 'login.errors.tooMany',
      TooManyRequestsException: 'login.errors.tooMany',
      TooManyFailedAttemptsException: 'login.errors.tooMany',
      NetworkError: 'login.errors.network',
      // Réponse illisible ou requête bloquée (réseau coupé, proxy, mode avion).
      SyntaxError: 'login.errors.network',
      TypeError: 'login.errors.network',
    };
    return this.i18n.instant(known[name] ?? 'login.errors.generic');
  }
}
