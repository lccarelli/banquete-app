import { Author } from './author';
import { Likes } from './likes';
import { RecipeBody } from './recipe-body';

export type RecipeId = string & { readonly brand: 'RecipeId' };

export interface RecipeContent extends RecipeBody {
  readonly photoUrls: readonly string[];
  readonly publishedAt: Date;
}

export class Recipe {
  constructor(
    readonly id: RecipeId,
    readonly content: RecipeContent,
    readonly author: Author,
    readonly likes: Likes,
    readonly commentCount: number,
  ) {}

  like(): Recipe {
    return this.withLikes(this.likes.add());
  }

  unlike(): Recipe {
    return this.withLikes(this.likes.remove());
  }

  private withLikes(likes: Likes): Recipe {
    return new Recipe(this.id, this.content, this.author, likes, this.commentCount);
  }
}
