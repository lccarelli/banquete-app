import { Recipe } from './recipe';

export abstract class RecipeSearch {
  abstract byTitle(words: readonly string[]): Promise<Recipe[]>;
}
