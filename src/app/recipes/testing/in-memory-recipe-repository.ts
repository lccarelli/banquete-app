import { FeedFilter } from '../domain/feed-filter';
import { NewRecipe } from '../domain/new-recipe';
import { Recipe, RecipeId } from '../domain/recipe';
import { RecipeEdit } from '../domain/recipe-edit';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';

export class InMemoryRecipeRepository implements RecipeRepository {
  readonly likedIds = new Set<RecipeId>();
  readonly published: NewRecipe[] = [];
  readonly removedIds: RecipeId[] = [];
  readonly edited: { id: RecipeId; edit: RecipeEdit }[] = [];
  readonly requestedPages: { filter: FeedFilter; after: FeedCursor | null }[] = [];

  constructor(private readonly recipes: readonly Recipe[] = []) {}

  async findFeedPage(filter: FeedFilter, after: FeedCursor | null): Promise<RecipePage> {
    this.requestedPages.push({ filter, after });
    const recipes = this.recipes.filter(
      (recipe) => !filter.kind || recipe.content.kind === filter.kind,
    );
    return { recipes, next: null };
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

  async edit(id: RecipeId, edit: RecipeEdit): Promise<void> {
    this.edited.push({ id, edit });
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
