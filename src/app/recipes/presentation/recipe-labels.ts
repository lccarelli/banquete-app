import { Ingredient } from '../domain/ingredient';
import { MeasureUnit } from '../domain/measure-unit';
import { RecipeFacts, YieldKind } from '../domain/recipe-facts';
import { RecipeKind } from '../domain/recipe-kind';
import { timerText } from './kitchen-times';

export const KIND_LABELS: Record<RecipeKind, string> = {
  recipe: 'Receta',
  tip: 'Tip culinario',
  experience: 'Experiencia',
};

export const KIND_PLURAL_LABELS: Record<RecipeKind, string> = {
  recipe: 'Recetas',
  tip: 'Tips',
  experience: 'Experiencias',
};

export const UNIT_LABELS: Record<MeasureUnit, readonly [one: string, many: string]> = {
  g: ['g', 'g'],
  kg: ['kg', 'kg'],
  ml: ['ml', 'ml'],
  l: ['l', 'l'],
  cup: ['taza', 'tazas'],
  tablespoon: ['cucharada', 'cucharadas'],
  teaspoon: ['cucharadita', 'cucharaditas'],
  unit: ['unidad', 'unidades'],
  pinch: ['pizca', 'pizcas'],
  'to-taste': ['a gusto', 'a gusto'],
};

export const YIELD_LABELS: Record<YieldKind, string> = {
  servings: 'porciones',
  units: 'unidades',
};

export const COST_LEVELS = [1, 2, 3, 4] as const;

export const costLabel = (cost: number): string => '$'.repeat(cost);

const amountOf = (value: number): string => value.toLocaleString('es-AR');

export function describeIngredient(ingredient: Ingredient): string {
  if (ingredient.quantity === undefined) {
    return `${ingredient.name}: ${UNIT_LABELS[ingredient.unit][0]}`;
  }
  const [one, many] = UNIT_LABELS[ingredient.unit];
  const unit = ingredient.quantity === 1 ? one : many;
  return `${ingredient.name}: ${amountOf(ingredient.quantity)} ${unit}`;
}

export function describeFacts(facts: RecipeFacts): string {
  return [
    facts.yield && `${facts.yield.amount} ${YIELD_LABELS[facts.yield.per]}`,
    facts.preparationMinutes && timerText(facts.preparationMinutes),
    facts.cost && costLabel(facts.cost),
    facts.caloriesPerServing && `${amountOf(facts.caloriesPerServing)} kcal por porción`,
  ]
    .filter(Boolean)
    .join(' · ');
}

export const UNIT_NAMES: Record<MeasureUnit, string> = {
  g: 'gramos',
  kg: 'kilogramos',
  ml: 'mililitros',
  l: 'litros',
  cup: 'taza',
  tablespoon: 'cucharada',
  teaspoon: 'cucharadita',
  unit: 'unidad',
  pinch: 'pizca',
  'to-taste': 'a gusto',
};

export const UNIT_SHORT_NAMES: Record<MeasureUnit, string> = {
  g: 'g',
  kg: 'kg',
  ml: 'ml',
  l: 'l',
  cup: 'taza',
  tablespoon: 'cda.',
  teaspoon: 'cdita.',
  unit: 'u.',
  pinch: 'pizca',
  'to-taste': 'a gusto',
};
