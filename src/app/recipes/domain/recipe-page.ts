import { Recipe } from './recipe';

export interface RecipePage {
  readonly recipes: readonly Recipe[];
  readonly nextOffset: number;
  readonly hasMore: boolean;
}
