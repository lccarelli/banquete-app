import { Recipe } from '../domain/recipe';

export interface UnlikeRecipeCommand {
  readonly recipe: Recipe;
}
