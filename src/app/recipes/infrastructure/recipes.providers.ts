import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { RecipeDrafts } from '../application/ports/recipe-drafts';
import { RecipeRepository } from '../domain/recipe-repository';
import { FirestoreRecipeRepository } from './firestore-recipe-repository';
import { IndexedDbRecipeDrafts } from './indexed-db-recipe-drafts';

export function provideRecipes(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: RecipeRepository, useClass: FirestoreRecipeRepository },
    { provide: RecipeDrafts, useClass: IndexedDbRecipeDrafts },
  ]);
}
