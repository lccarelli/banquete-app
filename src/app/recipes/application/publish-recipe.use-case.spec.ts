import { TestBed } from '@angular/core/testing';
import { InvalidRecipe } from '../domain/invalid-recipe';
import { RecipeRepository } from '../domain/recipe-repository';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { PublishRecipe } from './publish-recipe.use-case';

const tip = { kind: 'tip', ingredients: [], steps: [], facts: {}, photos: [] } as const;

describe('PublishRecipe', () => {
  let repository: InMemoryRecipeRepository;

  beforeEach(() => {
    repository = new InMemoryRecipeRepository();
    TestBed.configureTestingModule({
      providers: [{ provide: RecipeRepository, useValue: repository }],
    });
  });

  it('publishes the recipe once the domain accepts it', async () => {
    const id = await TestBed.inject(PublishRecipe).execute({
      ...tip,
      title: ' Arroz suelto ',
      note: 'Lavalo bien',
    });

    expect(id).toBe('recipe-published-1');
    expect(repository.published.map((recipe) => recipe.title)).toEqual(['Arroz suelto']);
  });

  it('does not publish a recipe the domain rejects', async () => {
    await expect(
      TestBed.inject(PublishRecipe).execute({ ...tip, title: '', note: 'Sin nombre' }),
    ).rejects.toThrow(InvalidRecipe);
    expect(repository.published).toHaveLength(0);
  });
});
