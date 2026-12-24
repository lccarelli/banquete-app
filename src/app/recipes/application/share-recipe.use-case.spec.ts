import { TestBed } from '@angular/core/testing';
import { InvalidShare } from '../domain/invalid-share';
import { RecipeId } from '../domain/recipe';
import { SharedRecipes } from '../domain/shared-recipes';
import { FixedCurrentCook } from '../testing/fixed-current-cook';
import { FixedRecipientSearch } from '../testing/fixed-recipient-search';
import { InMemorySharedRecipes } from '../testing/in-memory-shared-recipes';
import { CurrentCook } from './ports/current-cook';
import { RecipientSearch } from './ports/recipient-search';
import { FindRecipients } from './find-recipients.use-case';
import { ShareRecipe } from './share-recipe.use-case';

const RECIPE = 'tarta' as RecipeId;
const LAURA = { id: 'laura', username: 'laura', displayName: 'Laura' };
const ANA = { id: 'ana', username: 'ana.cocina', displayName: 'Ana' };

describe('ShareRecipe and FindRecipients', () => {
  let shared: InMemorySharedRecipes;

  beforeEach(() => {
    shared = new InMemorySharedRecipes();
    TestBed.configureTestingModule({
      providers: [
        { provide: SharedRecipes, useValue: shared },
        { provide: CurrentCook, useValue: new FixedCurrentCook({ id: 'laura', isAdmin: false }) },
        { provide: RecipientSearch, useValue: new FixedRecipientSearch([LAURA, ANA]) },
      ],
    });
  });

  it('shares with each chosen person once and tells how many', async () => {
    const count = await TestBed.inject(ShareRecipe).execute({
      recipeId: RECIPE,
      recipientIds: ['ana', 'juan', 'ana'],
    });

    expect(count).toBe(2);
    expect(shared.shares).toEqual([{ recipeId: RECIPE, recipientIds: ['ana', 'juan'] }]);
  });

  it('does not share with the sender', async () => {
    const share = TestBed.inject(ShareRecipe).execute({
      recipeId: RECIPE,
      recipientIds: ['laura'],
    });

    await expect(share).rejects.toThrow(InvalidShare);
    expect(shared.shares).toEqual([]);
  });

  it('leaves the sender out of the people to choose', async () => {
    expect(await TestBed.inject(FindRecipients).execute('a')).toEqual([ANA]);
  });
});
