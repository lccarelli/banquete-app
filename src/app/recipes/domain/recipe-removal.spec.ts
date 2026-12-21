import { aRecipe } from '../testing/a-recipe';
import { RecipeNotYours } from './recipe-not-yours';

describe('Recipe removal', () => {
  const recipe = aRecipe();

  it('is allowed to the author and to an admin', () => {
    expect(recipe.canBeRemovedBy({ id: 'cook-laura', isAdmin: false })).toBe(true);
    expect(recipe.canBeRemovedBy({ id: 'cook-admin', isAdmin: true })).toBe(true);
  });

  it('is refused to other cooks and without a session', () => {
    expect(recipe.canBeRemovedBy({ id: 'cook-ana', isAdmin: false })).toBe(false);
    expect(recipe.canBeRemovedBy(null)).toBe(false);
    expect(() => recipe.assertRemovableBy({ id: 'cook-ana', isAdmin: false })).toThrow(
      RecipeNotYours,
    );
  });
});
