import { TestBed } from '@angular/core/testing';
import { RecipeRepository } from '../domain/recipe-repository';
import { aRecipe } from '../testing/a-recipe';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { GetFeed } from './get-feed.use-case';

describe('GetFeed', () => {
  it('returns the page for the requested order', async () => {
    const repository = new InMemoryRecipeRepository([aRecipe()]);
    TestBed.configureTestingModule({
      providers: [{ provide: RecipeRepository, useValue: repository }],
    });

    const page = await TestBed.inject(GetFeed).execute({
      order: 'most-liked',
      kind: null,
      after: null,
    });

    expect(repository.requestedPages).toEqual([
      { filter: { order: 'most-liked', kind: null }, after: null },
    ]);
    expect(page.recipes).toHaveLength(1);
    expect(page.next).toBeNull();
  });

  it('returns only the recipes of the requested kind', async () => {
    const repository = new InMemoryRecipeRepository([
      aRecipe({ kind: 'recipe' }),
      aRecipe({ kind: 'tip' }),
    ]);
    TestBed.configureTestingModule({
      providers: [{ provide: RecipeRepository, useValue: repository }],
    });

    const page = await TestBed.inject(GetFeed).execute({
      order: 'newest',
      kind: 'tip',
      after: null,
    });

    expect(page.recipes.map((recipe) => recipe.content.kind)).toEqual(['tip']);
  });
});
