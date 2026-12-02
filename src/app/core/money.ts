/** Centimes → « 29 750 MAD » ; isolé (U+2066 … U+2069) pour garder cet ordre dans une page en arabe. */
export function formatMad(cents: number, decimals: 'auto' | 0 | 2 = 'auto'): string {
  const negative = cents < 0;
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const fraction = abs % 100;
  const groups = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const showFraction = decimals === 2 || (decimals === 'auto' && fraction !== 0);
  return `⁦${negative ? '−' : ''}${showFraction ? `${groups},${fraction.toString().padStart(2, '0')}` : groups} MAD⁩`;
}

/** RIB marocain (24 chiffres) lisible par blocs : banque, ville, compte en groupes de quatre, clé. */
export function formatRib(value: string): string {
  const d = value.replace(/\s/g, '');
  if (!/^\d{24}$/.test(d)) return value;
  return [d.slice(0, 3), d.slice(3, 6), ...(d.slice(6, 22).match(/.{4}/g) ?? []), d.slice(22)].join(' ');
}
