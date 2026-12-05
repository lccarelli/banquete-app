import { FeedOrder } from './feed-order';
import { RecipeId } from './recipe';
import { RecipePage } from './recipe-page';

export abstract class RecipeRepository {
  abstract findFeedPage(order: FeedOrder, offset: number): Promise<RecipePage>;
  abstract addLike(id: RecipeId): Promise<void>;
  abstract removeLike(id: RecipeId): Promise<void>;
}
