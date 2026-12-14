import { Injectable, computed, inject, signal } from '@angular/core';
import { ConfigService } from './config';

const KEY = 'goby.owner.session';

/** Étape suivante de la connexion Cognito (mêmes étapes que le back-office). */
export type SignInStep =
  | { kind: 'done' }
  | { kind: 'totp' }
  | { kind: 'totpSetup'; secret: string; uri: string }
  | { kind: 'newPassword' };

type StepDetail = { totpSetupDetails?: { sharedSecret: string; getSetupUri(app: string, account?: string): URL } };

/**
 * Connexion du copropriétaire.
 * - « dev » : compte de démonstration (Abdel Idrissi, appartement 16), transmis à l'API locale ;
 * - « cognito » : compte créé par le syndic (invitation par e-mail avec un mot de passe provisoire),
 *   puis mot de passe personnel et double authentification TOTP, comme le back-office.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly cfg = inject(ConfigService);
  private readonly demoUser = signal<string | null>(this.read());
  private readonly cognitoSignedIn = signal(false);
  readonly mode = computed(() => this.cfg.config.auth.mode);
  readonly signedIn = computed(() => (this.mode() === 'dev' ? this.demoUser() !== null : this.cognitoSignedIn()));

  private amplifyReady?: Promise<typeof import('aws-amplify/auth')>;

  private read(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }

  private auth(): Promise<typeof import('aws-amplify/auth')> {
    const c = this.cfg.config.auth;
    if (c.mode !== 'cognito') throw new Error('Cognito non configuré');
    this.amplifyReady ??= (async () => {
      const { Amplify } = await import('aws-amplify');
      Amplify.configure({ Auth: { Cognito: { userPoolId: c.userPoolId, userPoolClientId: c.userPoolClientId } } });
      return import('aws-amplify/auth');
    })();
    return this.amplifyReady;
  }

  /** Au démarrage : restaure une session Cognito encore valide. */
  async restore(): Promise<void> {
    if (this.mode() !== 'cognito') return;
    const a = await this.auth();
    try {
      await a.getCurrentUser();
      this.cognitoSignedIn.set(true);
    } catch {
      this.cognitoSignedIn.set(false);
    }
  }

  signInDemo(): void {
    const c = this.cfg.config.auth;
    const user = c.mode === 'dev' ? (c.user ?? 'abdel') : '';
    try {
      localStorage.setItem(KEY, user);
    } catch {
      /* stockage indisponible : session limitée à l'ouverture */
    }
    this.demoUser.set(user);
  }

  async signIn(email: string, password: string): Promise<SignInStep> {
    const a = await this.auth();
    // Une session restée ouverte (autre compte, jeton expiré) empêche une nouvelle connexion.
    try {
      await a.signOut();
    } catch {
      /* aucune session */
    }
    const res = await a.signIn({ username: email.trim().toLowerCase(), password });
    return this.next(res.nextStep.signInStep, res.nextStep as StepDetail, email.trim());
  }

  async confirm(response: string): Promise<SignInStep> {
    const a = await this.auth();
    const res = await a.confirmSignIn({ challengeResponse: response });
    return this.next(res.nextStep.signInStep, res.nextStep as StepDetail);
  }

  private next(step: string, detail: StepDetail, email?: string): SignInStep {
    switch (step) {
      case 'DONE':
        this.cognitoSignedIn.set(true);
        return { kind: 'done' };
      case 'CONFIRM_SIGN_IN_WITH_TOTP_CODE':
        return { kind: 'totp' };
      case 'CONTINUE_SIGN_IN_WITH_TOTP_SETUP': {
        const d = detail.totpSetupDetails!;
        return { kind: 'totpSetup', secret: d.sharedSecret, uri: d.getSetupUri('Goby', email).toString() };
      }
      case 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED':
        return { kind: 'newPassword' };
      default:
        throw new Error(`Étape de connexion non gérée : ${step}`);
    }
  }

  /** Mot de passe oublié, étape 1 : Cognito envoie un code à 6 chiffres (même réponse pour une adresse inconnue). */
  async requestPasswordReset(email: string): Promise<void> {
    const a = await this.auth();
    await a.resetPassword({ username: email.trim() });
  }

  /** Mot de passe oublié, étape 2 : code reçu par e-mail et nouveau mot de passe ; la connexion suit, avec la double vérification. */
  async confirmPasswordReset(email: string, code: string, newPassword: string): Promise<void> {
    const a = await this.auth();
    await a.confirmResetPassword({ username: email.trim(), confirmationCode: code.trim(), newPassword });
  }

  async signOut(): Promise<void> {
    if (this.mode() === 'cognito') {
      try {
        const a = await this.auth();
        await a.signOut();
      } catch {
        /* session déjà fermée */
      }
      this.cognitoSignedIn.set(false);
      return;
    }
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* rien */
    }
    this.demoUser.set(null);
  }

  /** En-têtes d'authentification de chaque appel à l'API (jeton d'identité Cognito, renouvelé au besoin). */
  async headers(): Promise<Record<string, string>> {
    if (this.mode() === 'dev') {
      const u = this.demoUser();
      return u ? { 'x-dev-user': u } : {};
    }
    const a = await this.auth();
    const session = await a.fetchAuthSession();
    const token = session.tokens?.idToken?.toString();
    return token ? { authorization: `Bearer ${token}` } : {};
  }
}
