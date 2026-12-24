import { registerLocaleData } from '@angular/common';
import localeEsAr from '@angular/common/locales/es-AR';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { environment } from '@environments/environment';
import { provideFirebase } from '@shared/infrastructure/firebase';
import { provideIdentity } from '@identity/infrastructure/identity.providers';
import { provideRecipes } from '@recipes/infrastructure/recipes.providers';
import { provideComments } from '@comments/infrastructure/comments.providers';
import { RecipientSearch } from '@recipes/application/ports/recipient-search';
import { routes } from './app.routes';
import { CookRecipientSearch } from './shell/cook-recipient-search';

registerLocaleData(localeEsAr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es-AR' },
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideFirebase(environment.firebase),
    provideIdentity(),
    provideRecipes(),
    provideComments(),
    { provide: RecipientSearch, useClass: CookRecipientSearch },
  ],
};
