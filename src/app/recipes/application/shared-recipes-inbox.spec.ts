import { TestBed } from '@angular/core/testing';
import { SharedRecipe } from '../domain/shared-recipe';
import { SharedRecipes } from '../domain/shared-recipes';
import { aRecipe } from '../testing/a-recipe';
import { InMemorySharedRecipes } from '../testing/in-memory-shared-recipes';
import { CountUnseenShares } from './count-unseen-shares.use-case';
import { GetSharedRecipes } from './get-shared-recipes.use-case';
import { MarkSharesSeen } from './mark-shares-seen.use-case';

const ANA = { id: 'ana', username: 'ana.cocina', displayName: 'Ana' };
const aShare = (id: string, seen: boolean): SharedRecipe => ({
  recipe: aRecipe({ id }),
  from: ANA,
  sharedAt: new Date(),
  seen,
});

describe('the shared recipes inbox', () => {
  beforeEach(() => {
    const shared = new InMemorySharedRecipes([aShare('tarta', false), aShare('flan', true)]);
    TestBed.configureTestingModule({ providers: [{ provide: SharedRecipes, useValue: shared }] });
  });

  it('lists what was shared with who sent it', async () => {
    const { shares } = await TestBed.inject(GetSharedRecipes).execute(null);

    expect(shares.map((share) => [share.recipe.id, share.from.username])).toEqual([
      ['tarta', 'ana.cocina'],
      ['flan', 'ana.cocina'],
    ]);
  });

  it('counts the unseen ones until they are marked as seen', async () => {
    const count = TestBed.inject(CountUnseenShares);
    expect(await count.execute()).toBe(1);

    await TestBed.inject(MarkSharesSeen).execute();

    expect(await count.execute()).toBe(0);
  });
});
