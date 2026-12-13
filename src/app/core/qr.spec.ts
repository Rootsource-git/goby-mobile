import { describe, expect, it } from 'vitest';
import { qrDataUrl } from './qr';

describe('qrDataUrl', () => {
  it('returns an SVG image built locally from the otpauth link', async () => {
    const url = await qrDataUrl('otpauth://totp/Goby:salma%40exemple.ma?secret=JBSWY3DPEHPK3PXP&issuer=Goby');
    expect(url.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    const svg = decodeURIComponent(url.slice(url.indexOf(',') + 1));
    expect(svg).toContain('<svg');
    expect(svg).toContain('#0b3b37');
  });

  it('gives a different picture for a different key', async () => {
    const a = await qrDataUrl('otpauth://totp/Goby:a?secret=JBSWY3DPEHPK3PXP&issuer=Goby');
    const b = await qrDataUrl('otpauth://totp/Goby:a?secret=KRSXG5CTMVRXEZLU&issuer=Goby');
    expect(a).not.toBe(b);
  });
});
