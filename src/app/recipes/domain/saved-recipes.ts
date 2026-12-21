import { RecipeId } from './recipe';
import { FeedCursor, RecipePage } from './recipe-page';

export abstract class SavedRecipes {
  abstract findPage(after: FeedCursor | null): Promise<RecipePage>;
  abstract add(id: RecipeId): Promise<void>;
  abstract remove(id: RecipeId): Promise<void>;
}
