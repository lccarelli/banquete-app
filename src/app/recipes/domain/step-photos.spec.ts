import { NewRecipe, toNewRecipe } from './new-recipe';

const photo = (type = 'image/jpeg') => new Blob([new Uint8Array(10)], { type });
const url = (n: number) => `https://fotos.test/paso-${n}.jpg`;

const withSteps = (steps: NewRecipe['steps']) => () =>
  toNewRecipe({
    kind: 'recipe',
    title: 'Empanadas',
    note: 'Cortadas a cuchillo',
    ingredients: [],
    steps,
    facts: {},
    photos: [],
  });

describe('step photos', () => {
  it('keeps the stored and the new photos of each step', () => {
    const steps = withSteps([
      { text: 'Picar la carne', photoUrls: [url(1)], newPhotos: [photo()] },
      { text: 'Armar', photoUrls: [], newPhotos: [] },
    ])().steps;

    expect(steps).toEqual([
      { text: 'Picar la carne', photoUrls: [url(1)], newPhotos: [photo()] },
      { text: 'Armar' },
    ]);
  });

  it('allows up to 5 photos per step', () => {
    const urls = [1, 2, 3, 4].map(url);

    expect(withSteps([{ text: 'Picar', photoUrls: urls, newPhotos: [photo()] }])).not.toThrow();
    expect(withSteps([{ text: 'Picar', photoUrls: urls, newPhotos: [photo(), photo()] }])).toThrow(
      'El paso 1 lleva hasta 5 fotos',
    );
  });

  it('allows up to 20 step photos in the whole recipe', () => {
    const fullStep = { text: 'Picar', photoUrls: [1, 2, 3, 4, 5].map(url) };

    expect(withSteps(Array(4).fill(fullStep))).not.toThrow();
    expect(
      withSteps([...Array(4).fill(fullStep), { text: 'Servir', photoUrls: [url(6)] }]),
    ).toThrow('Los pasos llevan hasta 20 fotos en total');
  });

  it('accepts only known formats', () => {
    expect(withSteps([{ text: 'Picar', newPhotos: [photo('image/heic')] }])).toThrow(
      'JPG, PNG, WEBP o GIF',
    );
  });
});
