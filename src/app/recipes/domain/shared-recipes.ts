import { RecipeId } from './recipe';
import { FeedCursor } from './recipe-page';
import { SharedRecipePage } from './shared-recipe';

export abstract class SharedRecipes {
  abstract share(id: RecipeId, recipientIds: readonly string[]): Promise<void>;
  abstract findPage(after: FeedCursor | null): Promise<SharedRecipePage>;
  abstract countUnseen(): Promise<number>;
  abstract markAllSeen(): Promise<void>;
}
