import { Cookbook, CookbookDraft, CookbookId } from './cookbook';
import { Recipe, RecipeId } from './recipe';

export abstract class Cookbooks {
  abstract mine(): Promise<Cookbook[]>;
  abstract byId(id: CookbookId): Promise<Cookbook | null>;
  abstract recipesOf(id: CookbookId): Promise<Recipe[]>;
  abstract containing(recipeId: RecipeId): Promise<CookbookId[]>;
  abstract create(draft: CookbookDraft): Promise<CookbookId>;
  abstract remove(id: CookbookId): Promise<void>;
  abstract add(id: CookbookId, recipeId: RecipeId): Promise<void>;
  abstract take(id: CookbookId, recipeId: RecipeId): Promise<void>;
}
