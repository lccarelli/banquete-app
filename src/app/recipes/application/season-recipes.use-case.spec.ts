import { TestBed } from '@angular/core/testing';
import { CHRISTMAS } from '@shared/domain/seasons';
import { Likes } from '../domain/likes';
import { Recipe } from '../domain/recipe';
import { RecipeSearch } from '../domain/recipe-search';
import { aRecipe } from '../testing/a-recipe';
import { SeasonRecipes } from './season-recipes.use-case';

describe('SeasonRecipes', () => {
  const flan = aRecipe({ id: 'flan', likes: new Likes(2, false) });
  const matambre = aRecipe({ id: 'matambre', likes: new Likes(9, false) });
  const byWord: Record<string, Recipe[]> = { matambre: [matambre], flan: [flan, matambre] };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: RecipeSearch,
          useValue: { byTitle: async ([word]: readonly string[]) => byWord[word] ?? [] },
        },
      ],
    });
  });

  it('gathers the recipes of every keyword once, the most liked first', async () => {
    const recipes = await TestBed.inject(SeasonRecipes).execute(CHRISTMAS);

    expect(recipes.map(({ id }) => id)).toEqual(['matambre', 'flan']);
  });
});
