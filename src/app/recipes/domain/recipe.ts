import { Author } from './author';
import { Likes } from './likes';
import { PhotoCredit } from './photo-credit';
import { RecipeBody } from './recipe-body';
import { RecipeAlreadySaved } from './recipe-already-saved';
import { RecipeNotSaved } from './recipe-not-saved';
import { RecipeNotYours } from './recipe-not-yours';
import { Remover } from './remover';

export type RecipeId = string & { readonly brand: 'RecipeId' };

export interface RecipeContent extends RecipeBody {
  readonly photoUrls: readonly string[];
  readonly photoCredits?: readonly PhotoCredit[];
  readonly publishedAt: Date;
  readonly editedAt?: Date;
}

export class Recipe {
  constructor(
    readonly id: RecipeId,
    readonly content: RecipeContent,
    readonly author: Author,
    readonly likes: Likes,
    readonly commentCount: number,
    readonly savedByMe: boolean,
  ) {}

  canBeRemovedBy(remover: Remover | null): boolean {
    return remover !== null && (remover.isAdmin || remover.id === this.author.id);
  }

  canBeEditedBy(cookId: string | null): boolean {
    return cookId === this.author.id;
  }

  assertEditableBy(cookId: string | null): void {
    if (!this.canBeEditedBy(cookId)) {
      throw new RecipeNotYours();
    }
  }

  assertRemovableBy(remover: Remover | null): void {
    if (!this.canBeRemovedBy(remover)) {
      throw new RecipeNotYours();
    }
  }

  like(): Recipe {
    return this.with({ likes: this.likes.add() });
  }

  unlike(): Recipe {
    return this.with({ likes: this.likes.remove() });
  }

  save(): Recipe {
    if (this.savedByMe) {
      throw new RecipeAlreadySaved();
    }
    return this.with({ savedByMe: true });
  }

  unsave(): Recipe {
    if (!this.savedByMe) {
      throw new RecipeNotSaved();
    }
    return this.with({ savedByMe: false });
  }

  private with(changes: { likes?: Likes; savedByMe?: boolean }): Recipe {
    return new Recipe(
      this.id,
      this.content,
      this.author,
      changes.likes ?? this.likes,
      this.commentCount,
      changes.savedByMe ?? this.savedByMe,
    );
  }
}
