import { Recipe } from '../domain/recipe';

export interface UnsaveRecipeCommand {
  readonly recipe: Recipe;
}
