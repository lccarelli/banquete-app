import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { RecipeRepository } from '../domain/recipe-repository';
import { HttpRecipeRepository } from './http-recipe-repository';

export function provideRecipes(): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: RecipeRepository, useClass: HttpRecipeRepository }]);
}
