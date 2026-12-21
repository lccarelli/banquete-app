import { aRecipe } from '../testing/a-recipe';
import { RecipeAlreadySaved } from './recipe-already-saved';
import { RecipeNotSaved } from './recipe-not-saved';

describe('saving a recipe', () => {
  it('marks it as saved and back', () => {
    const saved = aRecipe().save();

    expect(saved.savedByMe).toBe(true);
    expect(saved.unsave().savedByMe).toBe(false);
  });

  it('keeps the likes when saving', () => {
    expect(aRecipe().like().save().likes.givenByMe).toBe(true);
  });

  it('does not save twice nor unsave what is not saved', () => {
    expect(() => aRecipe({ savedByMe: true }).save()).toThrow(RecipeAlreadySaved);
    expect(() => aRecipe().unsave()).toThrow(RecipeNotSaved);
  });
});
