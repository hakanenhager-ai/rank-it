import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rankit.party',
  appName: 'Rank it!',
  webDir: 'capacitor-web',
  server: {
    url: 'https://rank-it-mu.vercel.app',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
