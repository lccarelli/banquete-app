import { Recipe, RecipeId } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { SavedRecipes } from '../domain/saved-recipes';

export class InMemorySavedRecipes implements SavedRecipes {
  readonly ids = new Set<RecipeId>();

  constructor(private readonly recipes: readonly Recipe[] = []) {}

  async findPage(_after: FeedCursor | null): Promise<RecipePage> {
    return { recipes: this.recipes.filter((recipe) => this.ids.has(recipe.id)), next: null };
  }

  async add(id: RecipeId): Promise<void> {
    this.ids.add(id);
  }

  async remove(id: RecipeId): Promise<void> {
    this.ids.delete(id);
  }
}
