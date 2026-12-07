import { FeedOrder } from '../domain/feed-order';
import { FeedCursor } from '../domain/recipe-page';

export interface GetFeedQuery {
  readonly order: FeedOrder;
  readonly after: FeedCursor | null;
}
