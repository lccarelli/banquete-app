import { FeedOrder } from './feed-order';
import { RecipeKind } from './recipe-kind';

export interface FeedFilter {
  readonly order: FeedOrder;
  readonly kind: RecipeKind | null;
}
