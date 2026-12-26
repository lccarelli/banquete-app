import { TestBed } from '@angular/core/testing';
import { InvalidRecipe } from '../domain/invalid-recipe';
import { RecipeEdit } from '../domain/recipe-edit';
import { RecipeNotYours } from '../domain/recipe-not-yours';
import { RecipeRepository } from '../domain/recipe-repository';
import { Remover } from '../domain/remover';
import { aRecipe } from '../testing/a-recipe';
import { FixedCurrentCook } from '../testing/fixed-current-cook';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { EditRecipe } from './edit-recipe.use-case';
import { CurrentCook } from './ports/current-cook';

const anEdit = (changes: Partial<RecipeEdit> = {}): RecipeEdit => ({
  kind: 'recipe',
  title: 'Tarta de acelga y queso',
  note: 'Ahora con queso',
  ingredients: [],
  steps: [],
  facts: {},
  keptPhotoUrls: [],
  newPhotos: [],
  ...changes,
});

describe('EditRecipe', () => {
  let repository: InMemoryRecipeRepository;

  const editAs = (editor: Remover, edit = anEdit()) => {
    repository = new InMemoryRecipeRepository();
    TestBed.configureTestingModule({
      providers: [
        { provide: RecipeRepository, useValue: repository },
        { provide: CurrentCook, useValue: new FixedCurrentCook(editor) },
      ],
    });
    return TestBed.inject(EditRecipe).execute({ recipe: aRecipe(), edit });
  };

  it('saves the changes of the author', async () => {
    await editAs({ id: 'cook-laura', isAdmin: false });

    expect(repository.edited.map(({ id, edit }) => [id, edit.title])).toEqual([
      ['recipe-1', 'Tarta de acelga y queso'],
    ]);
  });

  it('does not let another cook edit it', async () => {
    await expect(editAs({ id: 'cook-ana', isAdmin: false })).rejects.toThrow(RecipeNotYours);
    expect(repository.edited).toEqual([]);
  });

  it('does not let an admin edit it either', async () => {
    await expect(editAs({ id: 'cook-jefa', isAdmin: true })).rejects.toThrow(RecipeNotYours);
    expect(repository.edited).toEqual([]);
  });

  it('rejects an invalid edit', async () => {
    await expect(
      editAs({ id: 'cook-laura', isAdmin: false }, anEdit({ title: '' })),
    ).rejects.toThrow(InvalidRecipe);
  });
});
