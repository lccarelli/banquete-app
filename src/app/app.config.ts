import { registerLocaleData } from '@angular/common';
import localeEsAr from '@angular/common/locales/es-AR';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling } from '@angular/router';
import { environment } from '@environments/environment';
import { provideFirebase } from '@shared/infrastructure/firebase';
import { providePhotoUploader } from '@shared/infrastructure/photo-uploader.providers';
import { provideIdentity } from '@identity/infrastructure/identity.providers';
import { provideRecipes } from '@recipes/infrastructure/recipes.providers';
import { provideComments } from '@comments/infrastructure/comments.providers';
import { CommentActivity } from '@comments/application/ports/comment-activity';
import { provideNotifications } from '@notifications/infrastructure/notifications.providers';
import { RecipeActivity } from '@recipes/application/ports/recipe-activity';
import { RecipientSearch } from '@recipes/application/ports/recipient-search';
import { routes } from './app.routes';
import { ActivityNotifier } from './shell/activity-notifier';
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
    providePhotoUploader(environment.cloudinary),
    provideIdentity(),
    provideRecipes(),
    provideComments(),
    provideNotifications(),
    { provide: RecipeActivity, useExisting: ActivityNotifier },
    { provide: CommentActivity, useExisting: ActivityNotifier },
    { provide: RecipientSearch, useClass: CookRecipientSearch },
  ],
};
