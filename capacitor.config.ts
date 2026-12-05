import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.trantor.banquete',
  appName: 'Banquete',
  webDir: 'dist/banquete-app/browser',
  plugins: {
    CapacitorHttp: { enabled: true },
  },
};

export default config;
