import { RecipeId } from '../domain/recipe';

export interface ShareRecipeCommand {
  readonly recipeId: RecipeId;
  readonly recipientIds: readonly string[];
}
