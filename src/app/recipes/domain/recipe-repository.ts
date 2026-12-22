import { FeedFilter } from './feed-filter';
import { NewRecipe } from './new-recipe';
import { Recipe, RecipeId } from './recipe';
import { RecipeEdit } from './recipe-edit';
import { FeedCursor, RecipePage } from './recipe-page';

export abstract class RecipeRepository {
  abstract findFeedPage(filter: FeedFilter, after: FeedCursor | null): Promise<RecipePage>;
  abstract findByAuthor(username: string, after: FeedCursor | null): Promise<RecipePage>;
  abstract findById(id: RecipeId): Promise<Recipe | null>;
  abstract publish(recipe: NewRecipe): Promise<RecipeId>;
  abstract edit(id: RecipeId, edit: RecipeEdit): Promise<void>;
  abstract remove(id: RecipeId): Promise<void>;
  abstract addLike(id: RecipeId): Promise<void>;
  abstract removeLike(id: RecipeId): Promise<void>;
}
