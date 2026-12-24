import { scaleIngredient } from './ingredient-scaling';

describe('scaleIngredient', () => {
  it('keeps the quantity when the servings do not change', () => {
    const flour = { name: 'Harina', quantity: 333, unit: 'g' as const };

    expect(scaleIngredient(flour, 1)).toBe(flour);
  });

  it('rounds grams and milliliters to the nearest five', () => {
    const scaled = scaleIngredient({ name: 'Zapallo', quantity: 500, unit: 'g' }, 3 / 8);

    expect(scaled.quantity).toBe(190);
  });

  it('rounds other units to the nearest quarter', () => {
    const scaled = scaleIngredient({ name: 'Huevos', quantity: 3, unit: 'unit' }, 1 / 2);

    expect(scaled.quantity).toBe(1.5);
  });

  it('never drops a quantity to zero', () => {
    const scaled = scaleIngredient({ name: 'Ají', quantity: 1, unit: 'teaspoon' }, 1 / 8);

    expect(scaled.quantity).toBe(0.25);
  });

  it('leaves what goes to taste as it is', () => {
    const salt = { name: 'Sal', unit: 'to-taste' as const };

    expect(scaleIngredient(salt, 2)).toBe(salt);
  });
});
