import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { environment } from '@environments/environment';
import { API_URL } from '@shared/infrastructure/api-url';
import { bearerTokenInterceptor } from '@identity/infrastructure/bearer-token.interceptor';
import { provideIdentity } from '@identity/infrastructure/identity.providers';
import { provideRecipes } from '@recipes/infrastructure/recipes.providers';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideIonicAngular({ mode: 'ios' }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([bearerTokenInterceptor])),
    { provide: API_URL, useValue: environment.apiUrl },
    provideIdentity(),
    provideRecipes(),
  ],
};
