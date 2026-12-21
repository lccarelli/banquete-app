import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { CurrentCook } from '../application/ports/current-cook';
import { RecipeDrafts } from '../application/ports/recipe-drafts';
import { RecipeRepository } from '../domain/recipe-repository';
import { FirebaseCurrentCook } from './firebase-current-cook';
import { FirestoreRecipeRepository } from './firestore-recipe-repository';
import { IndexedDbRecipeDrafts } from './indexed-db-recipe-drafts';

export function provideRecipes(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: RecipeRepository, useClass: FirestoreRecipeRepository },
    { provide: RecipeDrafts, useClass: IndexedDbRecipeDrafts },
    { provide: CurrentCook, useClass: FirebaseCurrentCook },
  ]);
}
