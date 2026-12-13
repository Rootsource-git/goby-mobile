import { toString as qrToString } from 'qrcode';

/**
 * QR code d'un lien otpauth:// (double authentification), en image SVG.
 * Il est calculé dans le navigateur : la clé secrète ne quitte jamais l'appareil.
 */
export async function qrDataUrl(text: string): Promise<string> {
  const svg = await qrToString(text, {
    type: 'svg',
    errorCorrectionLevel: 'M',
    margin: 1,
    color: { dark: '#0b3b37', light: '#ffffff' },
  });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
