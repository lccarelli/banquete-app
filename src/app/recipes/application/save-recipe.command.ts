import { Recipe } from '../domain/recipe';

export interface SaveRecipeCommand {
  readonly recipe: Recipe;
}
