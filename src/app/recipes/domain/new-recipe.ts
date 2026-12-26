import { toIngredient } from './ingredient';
import { InvalidRecipe } from './invalid-recipe';
import { toPreparationStep } from './preparation-step';
import { RecipeBody } from './recipe-body';
import { hasFacts, toRecipeFacts } from './recipe-facts';
import { toRecipePhotos } from './recipe-photos';
import { optionalText, requiredText } from './required-text';
import { assertRecipeStepPhotos } from './step-photos';

export interface NewRecipe extends RecipeBody {
  readonly photos: readonly Blob[];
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
  assertRecipeStepPhotos(draft.steps);
  return {
    kind: draft.kind,
    title: requiredText(draft.title, TITLE_MAX_LENGTH, 'el nombre'),
    note:
      draft.kind === 'recipe'
        ? optionalText(draft.note, NOTE_MAX_LENGTH, 'la nota')
        : requiredText(draft.note, NOTE_MAX_LENGTH, 'la nota'),
    ingredients: draft.ingredients.map((ingredient, index) => toIngredient(ingredient, index + 1)),
    steps: draft.steps.map((step, index) => toPreparationStep(step, index + 1)),
    facts: toRecipeFacts(draft.facts),
    photos: toRecipePhotos(draft.photos),
  };
}
