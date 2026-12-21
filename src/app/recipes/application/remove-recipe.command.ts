import { Recipe } from '../domain/recipe';

export interface RemoveRecipeCommand {
  readonly recipe: Recipe;
}
