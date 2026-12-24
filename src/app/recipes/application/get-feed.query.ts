import { FeedFilter } from '../domain/feed-filter';
import { FeedCursor } from '../domain/recipe-page';

export interface GetFeedQuery extends FeedFilter {
  readonly after: FeedCursor | null;
}
