import { Injectable, inject } from '@angular/core';
import { Season } from '@shared/domain/season';
import { Recipe } from '../domain/recipe';
import { RecipeSearch } from '../domain/recipe-search';

const MOST = 12;

@Injectable({ providedIn: 'root' })
export class SeasonRecipes {
  private readonly search = inject(RecipeSearch);

  async execute(season: Season): Promise<Recipe[]> {
    const found = await Promise.all(season.keywords.map((word) => this.search.byTitle([word])));
    const unique = new Map(found.flat().map((recipe) => [recipe.id, recipe]));
    return [...unique.values()]
      .sort((first, second) => second.likes.count - first.likes.count)
      .slice(0, MOST);
  }
}
