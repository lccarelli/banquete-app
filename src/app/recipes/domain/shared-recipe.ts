import { Author } from './author';
import { Recipe } from './recipe';
import { FeedCursor } from './recipe-page';

export interface SharedRecipe {
  readonly recipe: Recipe;
  readonly from: Author;
  readonly sharedAt: Date;
  readonly seen: boolean;
}

export interface SharedRecipePage {
  readonly shares: readonly SharedRecipe[];
  readonly next: FeedCursor | null;
}
