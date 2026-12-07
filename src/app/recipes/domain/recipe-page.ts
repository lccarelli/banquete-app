import { Recipe } from './recipe';

export type FeedCursor = { readonly brand: 'FeedCursor' };

export interface RecipePage {
  readonly recipes: readonly Recipe[];
  readonly next: FeedCursor | null;
}
