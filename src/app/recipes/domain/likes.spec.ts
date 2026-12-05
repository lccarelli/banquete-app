import { Likes } from './likes';
import { RecipeAlreadyLiked } from './recipe-already-liked';
import { RecipeNotLiked } from './recipe-not-liked';

describe('Likes', () => {
  it('adds my like and counts it', () => {
    const likes = new Likes(3, false).add();

    expect(likes).toEqual(new Likes(4, true));
  });

  it('allows only one like per cook', () => {
    expect(() => new Likes(1, true).add()).toThrow(RecipeAlreadyLiked);
  });

  it('removes my like and discounts it', () => {
    const likes = new Likes(4, true).remove();

    expect(likes).toEqual(new Likes(3, false));
  });

  it('cannot remove a like that was never given', () => {
    expect(() => new Likes(2, false).remove()).toThrow(RecipeNotLiked);
  });
});
