import { describe, expect, it } from 'vitest';
import { formatMad, formatRib } from './money';

const plain = (s: string) => s.replace(/[⁦⁩]/g, '').replace(/ /g, ' ');

describe('montants et RIB', () => {
  it('centimes en MAD, entiers ou avec décimales', () => {
    expect(plain(formatMad(124950))).toBe('1 249,50 MAD');
    expect(plain(formatMad(375000))).toBe('3 750 MAD');
    expect(plain(formatMad(1374450, 0))).toBe('13 744 MAD');
    expect(plain(formatMad(-5000))).toBe('−50 MAD');
  });

  it('le montant est isolé pour garder son ordre en arabe', () => {
    expect(formatMad(100).startsWith('⁦')).toBe(true);
    expect(formatMad(100).endsWith('⁩')).toBe(true);
  });

  it('RIB par blocs ; une autre valeur reste telle quelle', () => {
    expect(formatRib('007780000123456789012345')).toBe('007 780 0001 2345 6789 0123 45');
    expect(formatRib('FR76 1234')).toBe('FR76 1234');
  });
});
