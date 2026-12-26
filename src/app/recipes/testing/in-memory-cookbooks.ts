import { Cookbook, CookbookDraft, CookbookId } from '../domain/cookbook';
import { Cookbooks } from '../domain/cookbooks';
import { Recipe, RecipeId } from '../domain/recipe';

export class InMemoryCookbooks implements Cookbooks {
  readonly drafts = new Map<CookbookId, CookbookDraft>();
  readonly entries = new Map<CookbookId, RecipeId[]>();

  constructor(private readonly recipes: readonly Recipe[] = []) {}

  async mine(): Promise<Cookbook[]> {
    return [...this.drafts.keys()].map((id) => this.toCookbook(id));
  }

  async byId(id: CookbookId): Promise<Cookbook | null> {
    return this.drafts.has(id) ? this.toCookbook(id) : null;
  }

  async recipesOf(id: CookbookId): Promise<Recipe[]> {
    const ids = this.entries.get(id) ?? [];
    return this.recipes.filter((recipe) => ids.includes(recipe.id));
  }

  async containing(recipeId: RecipeId): Promise<CookbookId[]> {
    return [...this.entries].filter(([, ids]) => ids.includes(recipeId)).map(([id]) => id);
  }

  async create(draft: CookbookDraft): Promise<CookbookId> {
    const id = `recetario-${this.drafts.size + 1}` as CookbookId;
    this.drafts.set(id, draft);
    this.entries.set(id, []);
    return id;
  }

  async remove(id: CookbookId): Promise<void> {
    this.drafts.delete(id);
    this.entries.delete(id);
  }

  async add(id: CookbookId, recipeId: RecipeId): Promise<void> {
    this.entries.set(id, [...new Set([...(this.entries.get(id) ?? []), recipeId])]);
  }

  async take(id: CookbookId, recipeId: RecipeId): Promise<void> {
    this.entries.set(
      id,
      (this.entries.get(id) ?? []).filter((each) => each !== recipeId),
    );
  }

  private toCookbook(id: CookbookId): Cookbook {
    const draft = this.drafts.get(id) as CookbookDraft;
    const ids = this.entries.get(id) ?? [];
    return { id, ...draft, ownerId: 'laura', recipeCount: ids.length, coverUrls: [] };
  }
}
