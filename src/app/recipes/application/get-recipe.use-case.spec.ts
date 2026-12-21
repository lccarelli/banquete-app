import { TestBed } from '@angular/core/testing';
import { RecipeNotFound } from '../domain/recipe-not-found';
import { RecipeRepository } from '../domain/recipe-repository';
import { aRecipe } from '../testing/a-recipe';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { GetRecipe } from './get-recipe.use-case';

describe('GetRecipe', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: RecipeRepository, useValue: new InMemoryRecipeRepository([aRecipe()]) },
      ],
    });
  });

  it('returns the requested recipe', async () => {
    const recipe = await TestBed.inject(GetRecipe).execute({ recipeId: 'recipe-1' });

    expect(recipe.content.title).toBe('Tarta de acelga');
  });

  it('tells when the recipe is gone', async () => {
    await expect(TestBed.inject(GetRecipe).execute({ recipeId: 'nope' })).rejects.toThrow(
      RecipeNotFound,
    );
  });
});
