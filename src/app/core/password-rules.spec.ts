import { describe, expect, it } from 'vitest';
import { passwordChecks, passwordOk } from './password-rules';

describe('passwordChecks', () => {
  it('douze minuscules identiques ne suffisent pas (rapport de test, n° 49)', () => {
    expect(passwordChecks('aaaaaaaaaaaa')).toEqual({ length: true, lower: true, upper: false, digit: false, symbol: false });
    expect(passwordOk('aaaaaaaaaaaa')).toBe(false);
  });
  it('accepte un mot de passe qui suit toutes les règles', () => {
    expect(passwordOk('Riad-Sale-2026')).toBe(true);
  });
  it('un accent n’est pas un symbole pour Cognito', () => {
    expect(passwordChecks('Éteindre2026é').symbol).toBe(false);
  });
});
