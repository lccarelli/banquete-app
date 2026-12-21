import { TestBed } from '@angular/core/testing';
import { RecipeNotYours } from '../domain/recipe-not-yours';
import { RecipeRepository } from '../domain/recipe-repository';
import { Remover } from '../domain/remover';
import { aRecipe } from '../testing/a-recipe';
import { FixedCurrentCook } from '../testing/fixed-current-cook';
import { InMemoryRecipeRepository } from '../testing/in-memory-recipe-repository';
import { CurrentCook } from './ports/current-cook';
import { RemoveRecipe } from './remove-recipe.use-case';

describe('RemoveRecipe', () => {
  let repository: InMemoryRecipeRepository;

  const removeAs = (remover: Remover) => {
    repository = new InMemoryRecipeRepository();
    TestBed.configureTestingModule({
      providers: [
        { provide: RecipeRepository, useValue: repository },
        { provide: CurrentCook, useValue: new FixedCurrentCook(remover) },
      ],
    });
    return TestBed.inject(RemoveRecipe).execute({ recipe: aRecipe() });
  };

  it('removes a recipe of the signed-in cook', async () => {
    await removeAs({ id: 'cook-laura', isAdmin: false });

    expect(repository.removedIds).toEqual(['recipe-1']);
  });

  it('does not remove a recipe of another cook', async () => {
    await expect(removeAs({ id: 'cook-ana', isAdmin: false })).rejects.toThrow(RecipeNotYours);
    expect(repository.removedIds).toEqual([]);
  });
});
