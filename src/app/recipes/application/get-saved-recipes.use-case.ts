import { Injectable, inject } from '@angular/core';
import { Recipe } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { SavedRecipes } from '../domain/saved-recipes';
import { GetSavedRecipesQuery } from './get-saved-recipes.query';

@Injectable({ providedIn: 'root' })
export class GetSavedRecipes {
  private readonly saved = inject(SavedRecipes);

  execute(query: GetSavedRecipesQuery): Promise<RecipePage> {
    return this.saved.findPage(query.after);
  }

  async all(): Promise<Recipe[]> {
    const recipes: Recipe[] = [];
    let after: FeedCursor | null = null;
    do {
      const page: RecipePage = await this.saved.findPage(after);
      recipes.push(...page.recipes);
      after = page.next;
    } while (after);
    return recipes;
  }
}
