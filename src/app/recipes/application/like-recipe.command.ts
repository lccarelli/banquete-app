import { Recipe } from '../domain/recipe';

export interface LikeRecipeCommand {
  readonly recipe: Recipe;
}
