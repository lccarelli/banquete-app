import { TestBed } from '@angular/core/testing';
import { RecipeRepository } from '../domain/recipe-repository';
import { aRecipe } from '../testing/a-recipe';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { GetFeed } from './get-feed.use-case';

describe('GetFeed', () => {
  it('returns the page for the requested order and offset', async () => {
    const repository = new InMemoryRecipeRepository([aRecipe()]);
    TestBed.configureTestingModule({
      providers: [{ provide: RecipeRepository, useValue: repository }],
    });

    const page = await TestBed.inject(GetFeed).execute({ order: 'most-liked', offset: 10 });

    expect(repository.requestedPages).toEqual([{ order: 'most-liked', offset: 10 }]);
    expect(page.recipes).toHaveLength(1);
    expect(page.nextOffset).toBe(11);
  });
});
