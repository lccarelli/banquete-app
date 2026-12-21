import { FeedCursor } from '../domain/recipe-page';

export interface GetSavedRecipesQuery {
  readonly after: FeedCursor | null;
}
