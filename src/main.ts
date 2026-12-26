import { bootstrapApplication } from '@angular/platform-browser';
import { Capacitor } from '@capacitor/core';
import { setUpMobileKeyboard } from '@shared/presentation/mobile-keyboard';
import { appConfig } from './app/app.config';
import { App } from './app/app';

if (Capacitor.isNativePlatform()) {
  setUpMobileKeyboard(Capacitor.getPlatform());
}

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
