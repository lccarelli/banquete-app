import { NewRecipe } from '../../domain/new-recipe';

export abstract class RecipeDrafts {
  abstract load(): Promise<NewRecipe | null>;
  abstract save(draft: NewRecipe): Promise<void>;
  abstract discard(): Promise<void>;
}
