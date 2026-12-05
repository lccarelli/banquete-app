import { RecipeAlreadyLiked } from './recipe-already-liked';
import { RecipeNotLiked } from './recipe-not-liked';

export class Likes {
  constructor(
    readonly count: number,
    readonly givenByMe: boolean,
  ) {}

  add(): Likes {
    if (this.givenByMe) {
      throw new RecipeAlreadyLiked();
    }
    return new Likes(this.count + 1, true);
  }

  remove(): Likes {
    if (!this.givenByMe) {
      throw new RecipeNotLiked();
    }
    return new Likes(this.count - 1, false);
  }
}
