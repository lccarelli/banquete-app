import { Author } from './author';
import { Likes } from './likes';
import { RecipeKind } from './recipe-kind';

export type RecipeId = string & { readonly brand: 'RecipeId' };

export interface RecipeContent {
  readonly kind: RecipeKind;
  readonly title: string;
  readonly note: string;
  readonly coverUrl?: string;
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
