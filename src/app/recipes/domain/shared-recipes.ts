import { RecipeId } from './recipe';

export abstract class SharedRecipes {
  abstract share(id: RecipeId, recipientIds: readonly string[]): Promise<void>;
}
