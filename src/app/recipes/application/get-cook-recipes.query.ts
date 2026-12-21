import { FeedCursor } from '../domain/recipe-page';

export interface GetCookRecipesQuery {
  readonly username: string;
  readonly after: FeedCursor | null;
}
