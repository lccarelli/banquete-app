import { FeedOrder } from '../domain/feed-order';
import { Recipe, RecipeId } from '../domain/recipe';
import { RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';

export class InMemoryRecipeRepository implements RecipeRepository {
  readonly likedIds = new Set<RecipeId>();
  readonly requestedPages: { order: FeedOrder; offset: number }[] = [];

  constructor(private readonly recipes: readonly Recipe[] = []) {}

  async findFeedPage(order: FeedOrder, offset: number): Promise<RecipePage> {
    this.requestedPages.push({ order, offset });
    return { recipes: this.recipes, nextOffset: offset + this.recipes.length, hasMore: false };
  }

  async addLike(id: RecipeId): Promise<void> {
    this.likedIds.add(id);
  }

  async removeLike(id: RecipeId): Promise<void> {
    this.likedIds.delete(id);
  }
}
