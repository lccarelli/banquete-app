import { RecipeId } from '../domain/recipe';
import { SharedRecipes } from '../domain/shared-recipes';

export class InMemorySharedRecipes implements SharedRecipes {
  readonly shares: { recipeId: RecipeId; recipientIds: readonly string[] }[] = [];

  async share(recipeId: RecipeId, recipientIds: readonly string[]): Promise<void> {
    this.shares.push({ recipeId, recipientIds });
  }
}
