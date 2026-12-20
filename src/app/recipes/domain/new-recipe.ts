import { Ingredient, toIngredient } from './ingredient';
import { InvalidRecipe } from './invalid-recipe';
import { PreparationStep, toPreparationStep } from './preparation-step';
import { RecipeFacts, hasFacts, toRecipeFacts } from './recipe-facts';
import { RecipeKind } from './recipe-kind';
import { requiredText } from './required-text';

export interface NewRecipe {
  readonly kind: RecipeKind;
  readonly title: string;
  readonly note: string;
  readonly ingredients: readonly Ingredient[];
  readonly steps: readonly PreparationStep[];
  readonly facts: RecipeFacts;
}

const TITLE_MAX_LENGTH = 55;
const NOTE_MAX_LENGTH = 2000;
const MAX_ITEMS = 40;

function hasRecipeBody(draft: NewRecipe): boolean {
  return draft.ingredients.length > 0 || draft.steps.length > 0 || hasFacts(draft.facts);
}

export function toNewRecipe(draft: NewRecipe): NewRecipe {
  if (draft.kind !== 'recipe' && hasRecipeBody(draft)) {
    throw new InvalidRecipe('Solo una receta lleva ingredientes, pasos y ficha');
  }
  if (draft.ingredients.length > MAX_ITEMS) {
    throw new InvalidRecipe(`Una receta lleva hasta ${MAX_ITEMS} ingredientes`);
  }
  if (draft.steps.length > MAX_ITEMS) {
    throw new InvalidRecipe(`Una receta lleva hasta ${MAX_ITEMS} pasos`);
  }
  return {
    kind: draft.kind,
    title: requiredText(draft.title, TITLE_MAX_LENGTH, 'el nombre'),
    note: requiredText(draft.note, NOTE_MAX_LENGTH, 'la nota'),
    ingredients: draft.ingredients.map((ingredient, index) => toIngredient(ingredient, index + 1)),
    steps: draft.steps.map((step, index) => toPreparationStep(step, index + 1)),
    facts: toRecipeFacts(draft.facts),
  };
}
