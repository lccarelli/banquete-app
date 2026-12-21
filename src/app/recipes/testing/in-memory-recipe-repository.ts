import { FeedOrder } from '../domain/feed-order';
import { NewRecipe } from '../domain/new-recipe';
import { Recipe, RecipeId } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';

export class InMemoryRecipeRepository implements RecipeRepository {
  readonly likedIds = new Set<RecipeId>();
  readonly published: NewRecipe[] = [];
  readonly removedIds: RecipeId[] = [];
  readonly requestedPages: { order: FeedOrder; after: FeedCursor | null }[] = [];

  constructor(private readonly recipes: readonly Recipe[] = []) {}

  async findFeedPage(order: FeedOrder, after: FeedCursor | null): Promise<RecipePage> {
    this.requestedPages.push({ order, after });
    return { recipes: this.recipes, next: null };
  }

  async findByAuthor(username: string, after: FeedCursor | null): Promise<RecipePage> {
    const recipes = this.recipes.filter((recipe) => recipe.author.username === username);
    return { recipes, next: after };
  }

  async findById(id: RecipeId): Promise<Recipe | null> {
    return this.recipes.find((recipe) => recipe.id === id) ?? null;
  }

  async publish(recipe: NewRecipe): Promise<RecipeId> {
    this.published.push(recipe);
    return `recipe-published-${this.published.length}` as RecipeId;
  }

  async remove(id: RecipeId): Promise<void> {
    this.removedIds.push(id);
  }

  async addLike(id: RecipeId): Promise<void> {
    this.likedIds.add(id);
  }

  async removeLike(id: RecipeId): Promise<void> {
    this.likedIds.delete(id);
  }
}
