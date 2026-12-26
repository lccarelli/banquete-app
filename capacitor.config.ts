import type { CapacitorConfig } from '@capacitor/cli';
import { KeyboardResize } from '@capacitor/keyboard';

const config: CapacitorConfig = {
  appId: 'com.trantor.banquete',
  appName: 'Banquete',
  webDir: 'dist/banquete-app/browser',
  plugins: {
    SplashScreen: {
      backgroundColor: '#eeece8',
      launchShowDuration: 300,
    },
    Keyboard: {
      resize: KeyboardResize.None,
    },
  },
};

export default config;
