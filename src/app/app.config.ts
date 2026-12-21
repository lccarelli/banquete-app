import { registerLocaleData } from '@angular/common';
import localeEsAr from '@angular/common/locales/es-AR';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { environment } from '@environments/environment';
import { provideFirebase } from '@shared/infrastructure/firebase';
import { provideIdentity } from '@identity/infrastructure/identity.providers';
import { provideRecipes } from '@recipes/infrastructure/recipes.providers';
import { provideComments } from '@comments/infrastructure/comments.providers';
import { routes } from './app.routes';

registerLocaleData(localeEsAr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es-AR' },
    provideIonicAngular({ mode: 'ios' }),
    provideRouter(routes, withComponentInputBinding()),
    provideFirebase(environment.firebase),
    provideIdentity(),
    provideRecipes(),
    provideComments(),
  ],
};
