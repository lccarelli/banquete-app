import { FeedOrder } from '../domain/feed-order';

export interface GetFeedQuery {
  readonly order: FeedOrder;
  readonly offset: number;
}
