import { Injectable, inject } from '@angular/core';
import { RecipePage } from '../domain/recipe-page';
import { SavedRecipes } from '../domain/saved-recipes';
import { GetSavedRecipesQuery } from './get-saved-recipes.query';

@Injectable({ providedIn: 'root' })
export class GetSavedRecipes {
  private readonly saved = inject(SavedRecipes);

  execute(query: GetSavedRecipesQuery): Promise<RecipePage> {
    return this.saved.findPage(query.after);
  }
}
