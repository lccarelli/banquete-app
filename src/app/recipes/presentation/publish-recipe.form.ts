import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { MeasureUnit } from '../domain/measure-unit';
import { YieldKind } from '../domain/recipe-facts';
import { RecipeKind } from '../domain/recipe-kind';
import { SelectedPhoto } from './photo-picker';

const text = (maxLength: number, required = false, initial = '') =>
  new FormControl(initial, {
    nonNullable: true,
    validators: [Validators.maxLength(maxLength), ...(required ? [Validators.required] : [])],
  });

const wholeNumber = (max: number) =>
  new FormControl<number | null>(null, [Validators.min(1), Validators.max(max)]);

export interface IngredientValue {
  readonly name: string;
  readonly quantity: number | null;
  readonly unit: MeasureUnit;
}

const EMPTY_INGREDIENT: IngredientValue = { name: '', quantity: null, unit: 'g' };
export interface StepValue {
  readonly title: string;
  readonly text: string;
  readonly photos: readonly SelectedPhoto[];
}

const EMPTY_STEP: StepValue = { title: '', text: '', photos: [] };

export const newIngredientForm = (value: IngredientValue = EMPTY_INGREDIENT) =>
  new FormGroup({
    name: text(100, false, value.name),
    quantity: new FormControl<number | null>(value.quantity, Validators.min(0.01)),
    unit: new FormControl<MeasureUnit>(value.unit, { nonNullable: true }),
  });

export const newStepForm = (value: StepValue = EMPTY_STEP) =>
  new FormGroup({
    title: text(80, false, value.title),
    text: text(2000, false, value.text),
    photos: new FormControl<readonly SelectedPhoto[]>(value.photos, { nonNullable: true }),
  });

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
