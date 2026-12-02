import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Coques iOS et Android : la même application web, servie depuis capacitor://localhost (iOS) et https://localhost (Android).
 * CAP_DEV=1 (développement) autorise l'API locale en http depuis l'émulateur Android (http://10.0.2.2:3000/v1).
 */
const dev = process.env['CAP_DEV'] === '1';

const config: CapacitorConfig = {
  appId: 'ma.goby.app',
  appName: 'Goby',
  webDir: 'dist/goby-mobile/browser',
  backgroundColor: '#f4f5f7',
  android: { allowMixedContent: dev },
  server: { cleartext: dev },
};

export default config;
