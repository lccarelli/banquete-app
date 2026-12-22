import { TestBed } from '@angular/core/testing';
import { Recipe } from '../domain/recipe';
import { RecipeSearch } from '../domain/recipe-search';
import { aRecipe } from '../testing/a-recipe';
import { SearchRecipes } from './search-recipes.use-case';

describe('SearchRecipes', () => {
  const asked: (readonly string[])[] = [];
  const found = [aRecipe()];

  beforeEach(() => {
    asked.length = 0;
    TestBed.configureTestingModule({
      providers: [
        {
          provide: RecipeSearch,
          useValue: {
            byTitle: async (words: readonly string[]): Promise<Recipe[]> => {
              asked.push(words);
              return found;
            },
          },
        },
      ],
    });
  });

  it('searches by the normalized words of the text', async () => {
    expect(await TestBed.inject(SearchRecipes).execute('  Tarta ACÉLGA ')).toBe(found);
    expect(asked).toEqual([['tarta', 'acelga']]);
  });

  it('does not search with blank text', async () => {
    expect(await TestBed.inject(SearchRecipes).execute(' ¡! ')).toEqual([]);
    expect(asked).toEqual([]);
  });
});
