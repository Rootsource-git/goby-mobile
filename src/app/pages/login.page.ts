import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AuthService, type SignInStep } from '../core/auth.service';

/**
 * Connexion du copropriétaire (mode « cognito ») : e-mail et mot de passe reçus dans l'invitation du syndic,
 * puis mot de passe personnel à la première connexion et double authentification (application d'authentification).
 */
@Component({
  selector: 'app-login',
  imports: [LucideDynamicIcon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap">
      <button type="button" class="back" (click)="back()" [attr.aria-label]="'common.back' | translate">
        <svg lucideIcon="chevron-left" class="flip" [size]="22"></svg>
      </button>
      <span class="tile"><svg lucideIcon="lock" [size]="24"></svg></span>
      <h1>{{ 'login.title' | translate }}</h1>

      <div class="card">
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
              <button class="btn block" [disabled]="busy() || newPassword().length < 12">{{ 'login.save' | translate }}</button>
            </form>
          }
          @case ('totpSetup') {
            <form class="form" (submit)="$event.preventDefault(); confirm()">
              <p class="hint">{{ 'login.totpSetupText' | translate }}</p>
              <a class="btn white-outline block" [href]="uri()">{{ 'login.openAuthenticator' | translate }}</a>
              <p class="hint small">{{ 'login.secretText' | translate }}</p>
              <code class="secret">{{ secret() }}</code>
              <label class="field">
                <span>{{ 'login.code' | translate }}</span>
                <input class="input code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required [value]="code()" (input)="code.set($any($event.target).value)" />
              </label>
              <button class="btn block" [disabled]="busy() || code().trim().length !== 6">{{ 'login.verify' | translate }}</button>
            </form>
          }
          @case ('totp') {
            <form class="form" (submit)="$event.preventDefault(); confirm()">
              <p class="hint">{{ 'login.totpText' | translate }}</p>
              <label class="field">
                <span>{{ 'login.code' | translate }}</span>
                <input class="input code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required [value]="code()" (input)="code.set($any($event.target).value)" />
              </label>
              <button class="btn block" [disabled]="busy() || code().trim().length !== 6">{{ 'login.verify' | translate }}</button>
            </form>
          }
        }
        @if (error()) {
          <p class="error-box" role="alert">{{ error() }}</p>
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
    .code { letter-spacing: 6px; font-size: 20px; text-align: center; }
    .secret { background: var(--soft, #f4f5f7); padding: 10px 12px; border-radius: 12px; word-break: break-all; font-size: 13px; user-select: all; }
    .white-outline { background: transparent; color: var(--primary); border: 1px solid var(--line); }
    .note-mfa { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; line-height: 18px; color: var(--hero-sub); }
    .note-mfa svg { flex: none; margin-top: 1px; }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly i18n = inject(TranslateService);
  protected readonly step = signal<{ kind: 'credentials' } | SignInStep>({ kind: 'credentials' });
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly newPassword = signal('');
  protected readonly code = signal('');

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
    return this.run(() => this.auth.signIn(this.email(), this.password()));
  }

  protected confirm(value?: string): Promise<void> {
    const v = value ?? this.code().trim();
    this.code.set('');
    return this.run(() => this.auth.confirm(v));
  }

  private async run(fn: () => Promise<SignInStep>): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    try {
      const next = await fn();
      if (next.kind === 'done') void this.router.navigateByUrl('/');
      else this.step.set(next);
    } catch (e) {
      this.error.set(this.message(e));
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
