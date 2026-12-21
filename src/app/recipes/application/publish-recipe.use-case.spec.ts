import { TestBed } from '@angular/core/testing';
import { InvalidRecipe } from '../domain/invalid-recipe';
import { RecipeRepository } from '../domain/recipe-repository';
import { InMemoryRecipeDrafts } from '../testing/in-memory-recipe-drafts';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { RecipeDrafts } from './ports/recipe-drafts';
import { PublishRecipe } from './publish-recipe.use-case';

const tip = { kind: 'tip', ingredients: [], steps: [], facts: {}, photos: [] } as const;
const draft = { ...tip, title: 'Arroz', note: 'A medio escribir' };

describe('PublishRecipe', () => {
  let repository: InMemoryRecipeRepository;
  let drafts: InMemoryRecipeDrafts;

  beforeEach(() => {
    repository = new InMemoryRecipeRepository();
    drafts = new InMemoryRecipeDrafts(draft);
    TestBed.configureTestingModule({
      providers: [
        { provide: RecipeRepository, useValue: repository },
        { provide: RecipeDrafts, useValue: drafts },
      ],
    });
  });

  it('publishes the recipe and discards the draft', async () => {
    const id = await TestBed.inject(PublishRecipe).execute({
      ...tip,
      title: ' Arroz suelto ',
      note: 'Lavalo bien',
    });

    expect(id).toBe('recipe-published-1');
    expect(repository.published.map((recipe) => recipe.title)).toEqual(['Arroz suelto']);
    expect(drafts.draft).toBeNull();
  });

  it('keeps the draft of a recipe the domain rejects', async () => {
    await expect(
      TestBed.inject(PublishRecipe).execute({ ...tip, title: '', note: 'Sin nombre' }),
    ).rejects.toThrow(InvalidRecipe);
    expect(repository.published).toHaveLength(0);
    expect(drafts.draft).toEqual(draft);
  });
});
