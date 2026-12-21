import { TestBed } from '@angular/core/testing';
import { RecipeRepository } from '../domain/recipe-repository';
import { aRecipe } from '../testing/a-recipe';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { GetCookRecipes } from './get-cook-recipes.use-case';

describe('GetCookRecipes', () => {
  it('returns only the recipes of that cook', async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: RecipeRepository, useValue: new InMemoryRecipeRepository([aRecipe()]) },
      ],
    });

    const mine = await TestBed.inject(GetCookRecipes).execute({ username: 'Laura', after: null });
    const theirs = await TestBed.inject(GetCookRecipes).execute({ username: 'ana', after: null });

    expect(mine.recipes).toHaveLength(1);
    expect(theirs.recipes).toHaveLength(0);
  });
});
