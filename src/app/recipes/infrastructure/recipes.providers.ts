import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { RecipeRepository } from '../domain/recipe-repository';
import { FirestoreRecipeRepository } from './firestore-recipe-repository';

export function provideRecipes(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: RecipeRepository, useClass: FirestoreRecipeRepository },
  ]);
}
