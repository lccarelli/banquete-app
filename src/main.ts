import { bootstrapApplication } from '@angular/platform-browser';
import { Capacitor } from '@capacitor/core';
import { Keyboard } from '@capacitor/keyboard';
import { appConfig } from './app/app.config';
import { App } from './app/app';

if (Capacitor.getPlatform() === 'ios') {
  const root = document.documentElement.style;
  Keyboard.setAccessoryBarVisible({ isVisible: false }).catch(() => undefined);
  Keyboard.addListener('keyboardWillShow', ({ keyboardHeight }) =>
    root.setProperty('--teclado', `${keyboardHeight}px`),
  );
  Keyboard.addListener('keyboardWillHide', () => root.setProperty('--teclado', '0px'));
}

bootstrapApplication(App, appConfig).catch((err) => console.error(err));
