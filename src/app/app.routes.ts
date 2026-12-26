import { Routes } from '@angular/router';
import { guestGuard } from '@identity/presentation/guest.guard';
import { sessionGuard } from '@identity/presentation/session.guard';
import { Layout } from './shell/layout';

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
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('@identity/presentation/forgot-password.page').then((m) => m.ForgotPasswordPage),
  },
  {
    path: '',
    component: Layout,
    canActivate: [sessionGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'recipes' },
      {
        path: 'recipes',
        loadComponent: () => import('@recipes/presentation/feed.page').then((m) => m.FeedPage),
      },
      {
        path: 'explore',
        loadComponent: () => import('./shell/explore.page').then((m) => m.ExplorePage),
      },
      {
        path: 'recipes/new',
        loadComponent: () =>
          import('@recipes/presentation/publish-recipe.page').then((m) => m.PublishRecipePage),
      },
      {
        path: 'recipes/temporada',
        loadComponent: () => import('@recipes/presentation/season.page').then((m) => m.SeasonPage),
      },
      {
        path: 'recipes/cook/:username',
        loadComponent: () => import('./shell/cook.page').then((m) => m.CookPage),
      },
      {
        path: 'recipes/:recipeId/edit',
        loadComponent: () =>
          import('@recipes/presentation/edit-recipe.page').then((m) => m.EditRecipePage),
      },
      {
        path: 'recipes/:recipeId',
        loadComponent: () => import('./shell/recipe.page').then((m) => m.RecipePage),
      },
      {
        path: 'account',
        loadComponent: () => import('./shell/my-profile.page').then((m) => m.MyProfilePage),
      },
      {
        path: 'account/edit',
        loadComponent: () =>
          import('@identity/presentation/edit-profile.page').then((m) => m.EditProfilePage),
      },
      {
        path: 'account/recipes',
        data: { shelf: 'mine' },
        loadComponent: () => import('./shell/recipe-shelf.page').then((m) => m.RecipeShelfPage),
      },
      {
        path: 'account/saved',
        loadComponent: () =>
          import('@recipes/presentation/saved-recipes.page').then((m) => m.SavedRecipesPage),
      },
      {
        path: 'account/saved/cookbooks',
        loadComponent: () =>
          import('@recipes/presentation/cookbooks.page').then((m) => m.CookbooksPage),
      },
      {
        path: 'account/saved/cookbooks/:cookbookId',
        loadComponent: () =>
          import('@recipes/presentation/cookbook.page').then((m) => m.CookbookPage),
      },
      {
        path: 'account/shared',
        loadComponent: () =>
          import('@recipes/presentation/shared-recipes.page').then((m) => m.SharedRecipesPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
