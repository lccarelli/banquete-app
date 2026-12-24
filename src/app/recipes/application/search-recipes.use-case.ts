import { Injectable, inject } from '@angular/core';
import { searchWords } from '@shared/domain/search-terms';
import { Recipe } from '../domain/recipe';
import { RecipeSearch } from '../domain/recipe-search';

@Injectable({ providedIn: 'root' })
export class SearchRecipes {
  private readonly search = inject(RecipeSearch);

  async execute(text: string): Promise<Recipe[]> {
    const words = searchWords(text);
    return words.length ? this.search.byTitle(words) : [];
  }
}
