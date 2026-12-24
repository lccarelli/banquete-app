import { RecipeId } from '../domain/recipe';
import { FeedCursor } from '../domain/recipe-page';
import { SharedRecipe, SharedRecipePage } from '../domain/shared-recipe';
import { SharedRecipes } from '../domain/shared-recipes';

export class InMemorySharedRecipes implements SharedRecipes {
  readonly shares: { recipeId: RecipeId; recipientIds: readonly string[] }[] = [];

  constructor(private received: readonly SharedRecipe[] = []) {}

  async share(recipeId: RecipeId, recipientIds: readonly string[]): Promise<void> {
    this.shares.push({ recipeId, recipientIds });
  }

  async findPage(_after: FeedCursor | null): Promise<SharedRecipePage> {
    return { shares: this.received, next: null };
  }

  async countUnseen(): Promise<number> {
    return this.received.filter((share) => !share.seen).length;
  }

  async markAllSeen(): Promise<void> {
    this.received = this.received.map((share) => ({ ...share, seen: true }));
  }
}
