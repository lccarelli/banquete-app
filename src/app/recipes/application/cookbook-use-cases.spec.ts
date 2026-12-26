import { TestBed } from '@angular/core/testing';
import { Cookbooks } from '../domain/cookbooks';
import { InvalidCookbook } from '../domain/invalid-cookbook';
import { SavedRecipes } from '../domain/saved-recipes';
import { aRecipe } from '../testing/a-recipe';
import { InMemoryCookbooks } from '../testing/in-memory-cookbooks';
import { InMemorySavedRecipes } from '../testing/in-memory-saved-recipes';
import { CreateCookbook } from './create-cookbook.use-case';
import { FillCookbook } from './fill-cookbook.use-case';
import { GetMyCookbooks } from './get-my-cookbooks.use-case';
import { OpenCookbook } from './open-cookbook.use-case';

describe('cookbooks', () => {
  const flan = aRecipe({ id: 'flan' });
  let cookbooks: InMemoryCookbooks;
  let saved: InMemorySavedRecipes;

  beforeEach(() => {
    cookbooks = new InMemoryCookbooks([flan]);
    saved = new InMemorySavedRecipes([flan]);
    TestBed.configureTestingModule({
      providers: [
        { provide: Cookbooks, useValue: cookbooks },
        { provide: SavedRecipes, useValue: saved },
      ],
    });
  });

  const create = (name = 'Fiestas 2026') =>
    TestBed.inject(CreateCookbook).execute({ name, about: 'Para el 24 y el 31' });

  it('creates a cookbook and lists it among mine', async () => {
    await create();

    const mine = await TestBed.inject(GetMyCookbooks).execute();

    expect(mine.map((each) => [each.name, each.recipeCount])).toEqual([['Fiestas 2026', 0]]);
  });

  it('rejects a cookbook without a name', async () => {
    await expect(create('  ')).rejects.toThrow(InvalidCookbook);
    expect(cookbooks.drafts.size).toBe(0);
  });

  it('adds a recipe, keeps it in the saved ones and opens the cookbook with it', async () => {
    const id = await create();

    const added = await TestBed.inject(FillCookbook).add(id, flan);
    const opened = await TestBed.inject(OpenCookbook).execute(id);

    expect(added.savedByMe).toBe(true);
    expect(saved.ids.has(flan.id)).toBe(true);
    expect(opened?.recipes.map((each) => each.content.title)).toEqual(['Tarta de acelga']);
    expect(await TestBed.inject(GetMyCookbooks).containing(flan.id)).toEqual([id]);
  });

  it('takes a recipe out without removing it from the saved ones', async () => {
    const id = await create();
    await TestBed.inject(FillCookbook).add(id, flan);

    await TestBed.inject(FillCookbook).take(id, flan.id);

    expect((await TestBed.inject(OpenCookbook).execute(id))?.recipes).toEqual([]);
    expect(saved.ids.has(flan.id)).toBe(true);
  });

  it('removes a cookbook', async () => {
    const id = await create();

    await TestBed.inject(FillCookbook).remove(id);

    expect(await TestBed.inject(OpenCookbook).execute(id)).toBeNull();
  });
});
