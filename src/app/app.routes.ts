import { Routes } from '@angular/router';
import { guestGuard } from '@identity/presentation/guest.guard';
import { sessionGuard } from '@identity/presentation/session.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'recipes' },
  {
    path: 'sign-in',
    canActivate: [guestGuard],
    loadComponent: () => import('@identity/presentation/sign-in.page').then((m) => m.SignInPage),
  },
  {
    path: 'recipes',
    canActivate: [sessionGuard],
    loadChildren: () => import('@recipes/presentation/recipes.routes').then((m) => m.recipesRoutes),
  },
  { path: '**', redirectTo: 'recipes' },
];
