import { FeedOrder } from '../domain/feed-order';
import { Recipe, RecipeId } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';

export class InMemoryRecipeRepository implements RecipeRepository {
  readonly likedIds = new Set<RecipeId>();
  readonly requestedPages: { order: FeedOrder; after: FeedCursor | null }[] = [];

  constructor(private readonly recipes: readonly Recipe[] = []) {}

  async findFeedPage(order: FeedOrder, after: FeedCursor | null): Promise<RecipePage> {
    this.requestedPages.push({ order, after });
    return { recipes: this.recipes, next: null };
  }

  async addLike(id: RecipeId): Promise<void> {
    this.likedIds.add(id);
  }

  async removeLike(id: RecipeId): Promise<void> {
    this.likedIds.delete(id);
  }
}
