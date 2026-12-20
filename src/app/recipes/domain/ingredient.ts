import { InvalidRecipe } from './invalid-recipe';
import { MeasureUnit } from './measure-unit';
import { requiredText } from './required-text';

export interface Ingredient {
  readonly name: string;
  readonly quantity?: number;
  readonly unit: MeasureUnit;
}

const NAME_MAX_LENGTH = 100;
const QUANTITY_PATTERN = /^\d+(\.\d{1,2})?$/;

export function toIngredient(raw: Ingredient, position: number): Ingredient {
  const name = requiredText(raw.name, NAME_MAX_LENGTH, `el nombre del ingrediente ${position}`);
  if (raw.unit === 'to-taste') {
    return { name, unit: raw.unit };
  }
  const quantity = raw.quantity;
  if (quantity === undefined || quantity <= 0 || !QUANTITY_PATTERN.test(String(quantity))) {
    throw new InvalidRecipe(
      `La cantidad del ingrediente ${position} es mayor que 0 y lleva hasta 2 decimales`,
    );
  }
  return { name, quantity, unit: raw.unit };
}
