import { readRecipeText } from './recipe-text';

describe('readRecipeText', () => {
  it('reads a recipe pasted from a chat', () => {
    const recipe = readRecipeText(`Tarta de acelga
La de los domingos.
Rinde 6 porciones

Ingredientes:
- 1 atado de acelga
- 200 g de queso cremoso
Para la masa:
- 2 tapas de tarta
- sal a gusto

Preparación:
1. Hervir la acelga 5 minutos.
2. Mezclar con el queso.
3. Hornear 40 min.`);

    expect(recipe.title).toBe('Tarta de acelga');
    expect(recipe.note).toBe('La de los domingos.');
    expect(recipe.facts.yield).toEqual({ amount: 6, per: 'servings' });
    expect(recipe.ingredients.map((each) => each.name)).toEqual([
      'atado de acelga',
      'queso cremoso',
      'tapas de tarta',
      'sal',
    ]);
    expect(recipe.steps.map((step) => step.text)).toEqual([
      'Hervir la acelga 5 minutos.',
      'Mezclar con el queso.',
      'Hornear 40 min.',
    ]);
    expect(recipe.minutes).toBe(45);
  });

  it('tells ingredients from steps without headers', () => {
    const recipe = readRecipeText(`Arroz con leche
1 taza de arroz
1 litro de leche
Cocinar todo a fuego bajo durante 1 hora, revolviendo.`);

    expect(recipe.ingredients).toHaveLength(2);
    expect(recipe.steps).toEqual([
      { text: 'Cocinar todo a fuego bajo durante 1 hora, revolviendo.' },
    ]);
    expect(recipe.facts.preparationMinutes).toBe(60);
  });

  it('splits a paragraph into steps', () => {
    const recipe = readRecipeText(`Tarta
2 cebollas
Rehogar la cebolla 10 min. Sumar la acelga. Hornear 40 minutos a 180°.`);

    expect(recipe.steps).toHaveLength(3);
    expect(recipe.minutes).toBe(50);
  });

  it('gives an empty draft for empty text', () => {
    const recipe = readRecipeText('  \n ');

    expect([recipe.title, recipe.ingredients.length, recipe.steps.length]).toEqual(['', 0, 0]);
  });
});
