import { Ingredient } from './ingredient';
import { MeasureUnit } from './measure-unit';

const FINE_UNITS: readonly MeasureUnit[] = ['g', 'ml'];

function round(value: number, unit: MeasureUnit): number {
  if (FINE_UNITS.includes(unit)) {
    return Math.max(1, Math.round(value / 5) * 5);
  }
  return Math.max(0.25, Math.round(value * 4) / 4);
}

export function scaleIngredient(ingredient: Ingredient, factor: number): Ingredient {
  if (ingredient.quantity === undefined || factor === 1) {
    return ingredient;
  }
  return { ...ingredient, quantity: round(ingredient.quantity * factor, ingredient.unit) };
}
