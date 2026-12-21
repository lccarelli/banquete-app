import { Ingredient } from './ingredient';
import { PreparationStep } from './preparation-step';
import { RecipeFacts } from './recipe-facts';
import { RecipeKind } from './recipe-kind';

export interface RecipeBody {
  readonly kind: RecipeKind;
  readonly title: string;
  readonly note: string;
  readonly ingredients: readonly Ingredient[];
  readonly steps: readonly PreparationStep[];
  readonly facts: RecipeFacts;
}
