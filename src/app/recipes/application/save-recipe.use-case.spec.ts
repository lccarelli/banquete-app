import { TestBed } from '@angular/core/testing';
import { RecipeAlreadySaved } from '../domain/recipe-already-saved';
import { SavedRecipes } from '../domain/saved-recipes';
import { aRecipe } from '../testing/a-recipe';
import { InMemorySavedRecipes } from '../testing/in-memory-saved-recipes';
import { GetSavedRecipes } from './get-saved-recipes.use-case';
import { SaveRecipe } from './save-recipe.use-case';
import { UnsaveRecipe } from './unsave-recipe.use-case';

describe('SaveRecipe, UnsaveRecipe and GetSavedRecipes', () => {
  let saved: InMemorySavedRecipes;

  beforeEach(() => {
    saved = new InMemorySavedRecipes([aRecipe({ savedByMe: true })]);
    TestBed.configureTestingModule({ providers: [{ provide: SavedRecipes, useValue: saved }] });
  });

  it('saves a recipe and lists it among the saved ones', async () => {
    const recipe = await TestBed.inject(SaveRecipe).execute({ recipe: aRecipe() });
    const page = await TestBed.inject(GetSavedRecipes).execute({ after: null });

    expect(recipe.savedByMe).toBe(true);
    expect(page.recipes.map((each) => each.id)).toEqual([recipe.id]);
  });

  it('lists every saved recipe at once', async () => {
    const first = await TestBed.inject(SaveRecipe).execute({ recipe: aRecipe() });

    const all = await TestBed.inject(GetSavedRecipes).all();

    expect(all.map((each) => each.id)).toEqual([first.id]);
  });

  it('does not persist saving twice', async () => {
    const recipe = aRecipe({ savedByMe: true });

    await expect(TestBed.inject(SaveRecipe).execute({ recipe })).rejects.toThrow(
      RecipeAlreadySaved,
    );
    expect(saved.ids.size).toBe(0);
  });

  it('removes a recipe from the saved ones', async () => {
    const recipe = aRecipe({ savedByMe: true });
    saved.ids.add(recipe.id);

    const unsaved = await TestBed.inject(UnsaveRecipe).execute({ recipe });

    expect(unsaved.savedByMe).toBe(false);
    expect(saved.ids.size).toBe(0);
  });
});
