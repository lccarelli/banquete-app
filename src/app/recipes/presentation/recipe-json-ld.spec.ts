import { readRecipeJsonLd } from './recipe-json-ld';

const page = (data: unknown) =>
  `<html><head><script type="application/ld+json">${JSON.stringify(data)}</script></head></html>`;

describe('readRecipeJsonLd', () => {
  it('reads the recipe a page describes', () => {
    const recipe = readRecipeJsonLd(
      page({
        '@context': 'https://schema.org',
        '@graph': [
          { '@type': 'WebPage', name: 'Inicio' },
          {
            '@type': 'Recipe',
            name: 'Locro &amp; pan',
            recipeYield: ['8 porciones'],
            totalTime: 'PT3H',
            recipeIngredient: ['500 g de maíz blanco', '1 kg de zapallo'],
            recipeInstructions: [
              {
                '@type': 'HowToSection',
                itemListElement: [{ '@type': 'HowToStep', text: 'Remojar.' }],
              },
              { '@type': 'HowToStep', text: 'Cocinar <b>3 horas</b>.' },
            ],
          },
        ],
      }),
      'https://www.cocina.example/locro',
    );

    expect(recipe?.title).toBe('Locro & pan');
    expect(recipe?.note).toBe('Receta de cocina.example');
    expect(recipe?.ingredients).toHaveLength(2);
    expect(recipe?.steps).toEqual([{ text: 'Remojar.' }, { text: 'Cocinar 3 horas.' }]);
    expect(recipe?.facts).toEqual({
      yield: { amount: 8, per: 'servings' },
      preparationMinutes: 180,
    });
  });

  it('gives nothing for a page without a recipe', () => {
    expect(readRecipeJsonLd(page({ '@type': 'Article' }), 'https://a.example')).toBeNull();
    expect(readRecipeJsonLd('<p>hola</p>', 'https://a.example')).toBeNull();
  });
});
