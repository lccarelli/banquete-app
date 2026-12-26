import { readIngredientLine, writeIngredientLine } from './ingredient-line';

describe('readIngredientLine', () => {
  it.each([
    ['200 g de queso cremoso', { name: 'queso cremoso', quantity: 200, unit: 'g' }],
    ['1,5 kilos de papa', { name: 'papa', quantity: 1.5, unit: 'kg' }],
    ['2 cebollas', { name: 'cebollas', quantity: 2, unit: 'unit' }],
    ['1 atado de acelga', { name: 'atado de acelga', quantity: 1, unit: 'unit' }],
    ['1 1/2 tazas de leche', { name: 'leche', quantity: 1.5, unit: 'cup' }],
    ['½ cdta. de comino', { name: 'comino', quantity: 0.5, unit: 'teaspoon' }],
    ['una pizca de sal', { name: 'sal', quantity: 1, unit: 'pinch' }],
    ['1/3 taza de aceite', { name: 'aceite', quantity: 0.33, unit: 'cup' }],
    ['3 u. huevos', { name: 'huevos', quantity: 3, unit: 'unit' }],
  ])('reads "%s"', (line, ingredient) => {
    expect(readIngredientLine(line)).toEqual(ingredient);
  });

  it('reads a line without an amount as to taste', () => {
    expect(readIngredientLine('Sal y pimienta a gusto')).toEqual({
      name: 'Sal y pimienta',
      unit: 'to-taste',
    });
    expect(readIngredientLine('  orégano ')).toEqual({ name: 'orégano', unit: 'to-taste' });
  });

  it('ignores a blank line', () => {
    expect(readIngredientLine('   ')).toBeNull();
  });
});

describe('writeIngredientLine', () => {
  it.each([
    [{ name: 'queso cremoso', quantity: 200, unit: 'g' as const }, '200 g de queso cremoso'],
    [{ name: 'leche', quantity: 1.5, unit: 'cup' as const }, '1,5 tazas de leche'],
    [{ name: 'sal', quantity: 1, unit: 'pinch' as const }, '1 pizca de sal'],
    [{ name: 'huevos', quantity: 3, unit: 'unit' as const }, '3 huevos'],
    [{ name: 'orégano', unit: 'to-taste' as const }, 'orégano a gusto'],
  ])('writes %o so it reads back the same', (ingredient, line) => {
    expect(writeIngredientLine(ingredient)).toBe(line);
    expect(readIngredientLine(line)).toEqual(ingredient);
  });
});
