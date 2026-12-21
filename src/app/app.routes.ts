import { Routes } from '@angular/router';
import { guestGuard } from '@identity/presentation/guest.guard';
import { sessionGuard } from '@identity/presentation/session.guard';
import { Tabs } from './shell/tabs';

export const routes: Routes = [
  {
    path: 'sign-in',
    canActivate: [guestGuard],
    loadComponent: () => import('@identity/presentation/sign-in.page').then((m) => m.SignInPage),
  },
  {
    path: 'sign-up',
    canActivate: [guestGuard],
    loadComponent: () => import('@identity/presentation/sign-up.page').then((m) => m.SignUpPage),
  },
  {
    path: '',
    component: Tabs,
    canActivate: [sessionGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'recipes' },
      {
        path: 'recipes/:recipeId',
        loadComponent: () => import('./shell/recipe.page').then((m) => m.RecipePage),
      },
      {
        path: 'recipes',
        loadChildren: () =>
          import('@recipes/presentation/recipes.routes').then((m) => m.recipesRoutes),
      },
      {
        path: 'account',
        loadComponent: () =>
          import('@identity/presentation/account.page').then((m) => m.AccountPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
