import { Injectable, inject } from '@angular/core';
import { CookbookId } from '../domain/cookbook';
import { Cookbooks } from '../domain/cookbooks';
import { Recipe, RecipeId } from '../domain/recipe';
import { SavedRecipes } from '../domain/saved-recipes';

@Injectable({ providedIn: 'root' })
export class FillCookbook {
  private readonly cookbooks = inject(Cookbooks);
  private readonly saved = inject(SavedRecipes);

  async add(id: CookbookId, recipe: Recipe): Promise<Recipe> {
    await this.cookbooks.add(id, recipe.id);
    if (recipe.savedByMe) {
      return recipe;
    }
    await this.saved.add(recipe.id);
    return recipe.save();
  }

  take(id: CookbookId, recipeId: RecipeId): Promise<void> {
    return this.cookbooks.take(id, recipeId);
  }

  remove(id: CookbookId): Promise<void> {
    return this.cookbooks.remove(id);
  }
}
