import { PublishRecipeCommand } from '../application/publish-recipe.command';
import { NewRecipe } from '../domain/new-recipe';
import { hasFacts } from '../domain/recipe-facts';
import { PreparationStep } from '../domain/preparation-step';
import { newPhotoContents, storedPhotoUrls, toSelectedPhoto, toStoredPhoto } from './photo-picker';
import {
  PublishRecipeForm,
  StepValue,
  newIngredientForm,
  newStepForm,
} from './publish-recipe.form';

const optional = (value: number | null): number | undefined => value ?? undefined;

const isFilledStep = (step: StepValue): boolean =>
  step.title.trim() !== '' || step.text.trim() !== '' || step.photos.length > 0;

const toStep = ({ title, text, photos }: StepValue): PreparationStep => ({
  title,
  text,
  photoUrls: storedPhotoUrls(photos),
  newPhotos: newPhotoContents(photos),
});

const toStepValue = (step: PreparationStep): StepValue => ({
  title: step.title ?? '',
  text: step.text,
  photos: [
    ...(step.photoUrls ?? []).map(toStoredPhoto),
    ...(step.newPhotos ?? []).map(toSelectedPhoto),
  ],
});

export function toRecipeDraft(form: PublishRecipeForm, photos: readonly Blob[]): NewRecipe {
  const { kind, title, note, ingredients, steps, facts } = form.getRawValue();
  return {
    kind,
    title,
    note,
    ingredients: ingredients
      .filter((ingredient) => ingredient.name.trim() !== '' || ingredient.quantity !== null)
      .map((ingredient) => ({ ...ingredient, quantity: optional(ingredient.quantity) })),
    steps: steps.filter(isFilledStep).map(toStep),
    facts: {
      yield:
        facts.yieldAmount === null ? undefined : { amount: facts.yieldAmount, per: facts.yieldPer },
      preparationMinutes: optional(facts.preparationMinutes),
      cost: optional(facts.cost),
      caloriesPerServing: optional(facts.caloriesPerServing),
    },
    photos,
  };
}

export function toPublishRecipeCommand(
  form: PublishRecipeForm,
  photos: readonly Blob[],
): PublishRecipeCommand {
  const draft = toRecipeDraft(form, photos);
  return draft.kind === 'recipe' ? draft : { ...draft, ingredients: [], steps: [], facts: {} };
}

export function isBlankDraft(draft: NewRecipe): boolean {
  return (
    [draft.title, draft.note].every((text) => text.trim() === '') &&
    [draft.ingredients, draft.steps, draft.photos].every((list) => list.length === 0) &&
    !hasFacts(draft.facts)
  );
}

export function restoreRecipeDraft(form: PublishRecipeForm, draft: NewRecipe): void {
  const { ingredients, steps } = form.controls;
  ingredients.clear();
  draft.ingredients.forEach((ingredient) =>
    ingredients.push(newIngredientForm({ ...ingredient, quantity: ingredient.quantity ?? null })),
  );
  steps.clear();
  draft.steps.forEach((step) => steps.push(newStepForm(toStepValue(step))));
  if (ingredients.length === 0) {
    ingredients.push(newIngredientForm());
  }
  if (steps.length === 0) {
    steps.push(newStepForm());
  }
  const { facts } = draft;
  form.patchValue({
    kind: draft.kind,
    title: draft.title,
    note: draft.note,
    facts: {
      yieldAmount: facts.yield?.amount ?? null,
      yieldPer: facts.yield?.per ?? 'servings',
      preparationMinutes: facts.preparationMinutes ?? null,
      cost: facts.cost ?? null,
      caloriesPerServing: facts.caloriesPerServing ?? null,
    },
  });
}
