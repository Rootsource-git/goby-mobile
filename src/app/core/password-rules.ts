/** Règles de mot de passe du groupe d'utilisateurs Cognito (infra/terraform/modules/goby/auth.tf). */
export const PASSWORD_RULES = ['length', 'lower', 'upper', 'digit', 'symbol'] as const;
export type PasswordRule = (typeof PASSWORD_RULES)[number];

// Symboles acceptés par Cognito : un caractère accentué ne compte pas comme symbole.
const SYMBOL = /[\^$*.[\]{}()?"!@#%&/\\,><':;|_~`=+\- ]/;

export function passwordChecks(pw: string): Record<PasswordRule, boolean> {
  return {
    length: pw.length >= 12,
    lower: /[a-z]/.test(pw),
    upper: /[A-Z]/.test(pw),
    digit: /\d/.test(pw),
    symbol: SYMBOL.test(pw),
  };
}

export function passwordOk(pw: string): boolean {
  return Object.values(passwordChecks(pw)).every(Boolean);
}
