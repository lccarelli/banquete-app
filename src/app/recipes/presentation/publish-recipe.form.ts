import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { PublishRecipeCommand } from '../application/publish-recipe.command';
import { MeasureUnit } from '../domain/measure-unit';
import { YieldKind } from '../domain/recipe-facts';
import { RecipeKind } from '../domain/recipe-kind';

const text = (maxLength: number, required = false) =>
  new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(maxLength), ...(required ? [Validators.required] : [])],
  });

const wholeNumber = (max: number) =>
  new FormControl<number | null>(null, [Validators.min(1), Validators.max(max)]);

export const newIngredientForm = () =>
  new FormGroup({
    name: text(100),
    quantity: new FormControl<number | null>(null, Validators.min(0.01)),
    unit: new FormControl<MeasureUnit>('g', { nonNullable: true }),
  });

export const newStepForm = () => new FormGroup({ title: text(80), text: text(2000) });

export const newFactsForm = () =>
  new FormGroup({
    yieldAmount: wholeNumber(100),
    yieldPer: new FormControl<YieldKind>('servings', { nonNullable: true }),
    preparationMinutes: wholeNumber(10080),
    cost: new FormControl<number | null>(null),
    caloriesPerServing: wholeNumber(10000),
  });

export const newPublishRecipeForm = () =>
  new FormGroup({
    kind: new FormControl<RecipeKind>('recipe', { nonNullable: true }),
    title: text(55, true),
    note: text(2000, true),
    facts: newFactsForm(),
    ingredients: new FormArray([newIngredientForm()]),
    steps: new FormArray([newStepForm()]),
  });

export type IngredientForm = ReturnType<typeof newIngredientForm>;
export type StepForm = ReturnType<typeof newStepForm>;
export type FactsForm = ReturnType<typeof newFactsForm>;
export type PublishRecipeForm = ReturnType<typeof newPublishRecipeForm>;

const optional = (value: number | null): number | undefined => value ?? undefined;

export function toPublishRecipeCommand(
  form: PublishRecipeForm,
  photos: readonly Blob[],
): PublishRecipeCommand {
  const value = form.getRawValue();
  const base = { kind: value.kind, title: value.title, note: value.note, photos };
  if (value.kind !== 'recipe') {
    return { ...base, ingredients: [], steps: [], facts: {} };
  }
  const { facts } = value;
  return {
    ...base,
    ingredients: value.ingredients
      .filter((ingredient) => ingredient.name.trim() !== '' || ingredient.quantity !== null)
      .map((ingredient) => ({ ...ingredient, quantity: optional(ingredient.quantity) })),
    steps: value.steps.filter((step) => step.title.trim() !== '' || step.text.trim() !== ''),
    facts: {
      yield:
        facts.yieldAmount === null ? undefined : { amount: facts.yieldAmount, per: facts.yieldPer },
      preparationMinutes: optional(facts.preparationMinutes),
      cost: optional(facts.cost),
      caloriesPerServing: optional(facts.caloriesPerServing),
    },
  };
}
