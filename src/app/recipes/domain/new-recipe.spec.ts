import { InvalidRecipe } from './invalid-recipe';
import { NewRecipe, toNewRecipe } from './new-recipe';

const draft = (overrides: Partial<NewRecipe> = {}): NewRecipe => ({
  kind: 'recipe',
  title: '  Tarta de acelga ',
  note: 'La de mi abuela',
  ingredients: [{ name: 'Acelga', quantity: 1, unit: 'kg' }],
  steps: [{ title: ' ', text: 'Hervir la acelga' }],
  facts: { yield: { amount: 6, per: 'servings' }, cost: 2 },
  photos: [],
  ...overrides,
});

const rejection = (overrides: Partial<NewRecipe>) => () => toNewRecipe(draft(overrides));

describe('toNewRecipe', () => {
  it('trims the texts and drops an empty step title', () => {
    const recipe = toNewRecipe(draft());

    expect(recipe.title).toBe('Tarta de acelga');
    expect(recipe.steps).toEqual([{ text: 'Hervir la acelga' }]);
  });

  it('requires a title of up to 55 characters', () => {
    expect(rejection({ title: '   ' })).toThrow('Falta el nombre');
    expect(rejection({ title: 'a'.repeat(56) })).toThrow('El nombre lleva hasta 55 caracteres');
  });

  it('lets a recipe go without a note but asks one of a tip', () => {
    expect(toNewRecipe(draft({ note: '  ' })).note).toBe('');
    expect(rejection({ kind: 'tip', note: '', ingredients: [], steps: [], facts: {} })).toThrow(
      InvalidRecipe,
    );
  });

  it('keeps ingredients, steps and facts for recipes only', () => {
    expect(rejection({ kind: 'tip' })).toThrow('Solo una receta lleva ingredientes, pasos y ficha');
    expect(toNewRecipe(draft({ kind: 'tip', ingredients: [], steps: [], facts: {} })).kind).toBe(
      'tip',
    );
  });

  it('drops the quantity of an ingredient added to taste', () => {
    const recipe = toNewRecipe(
      draft({ ingredients: [{ name: 'Sal', quantity: 3, unit: 'to-taste' }] }),
    );

    expect(recipe.ingredients).toEqual([{ name: 'Sal', unit: 'to-taste' }]);
  });

  it('requires a positive quantity with up to 2 decimals', () => {
    const ingredient = { name: 'Harina', unit: 'g' } as const;

    expect(rejection({ ingredients: [{ ...ingredient }] })).toThrow('ingrediente 1');
    expect(rejection({ ingredients: [{ ...ingredient, quantity: 0 }] })).toThrow(InvalidRecipe);
    expect(rejection({ ingredients: [{ ...ingredient, quantity: 1.255 }] })).toThrow(InvalidRecipe);
    expect(toNewRecipe(draft({ ingredients: [{ ...ingredient, quantity: 0.25 }] }))).toBeTruthy();
  });

  it('allows up to 40 ingredients', () => {
    const ingredients = Array.from({ length: 41 }, () => ({
      name: 'Huevo',
      quantity: 1,
      unit: 'unit' as const,
    }));

    expect(rejection({ ingredients })).toThrow('hasta 40 ingredientes');
  });

  it('requires the text of every step', () => {
    expect(rejection({ steps: [{ text: 'Picar' }, { text: '' }] })).toThrow(
      'Falta la descripción del paso 2',
    );
  });

  it('requires whole facts within their range', () => {
    expect(rejection({ facts: { cost: 5 } })).toThrow('El costo va de $ a $$$$');
    expect(rejection({ facts: { preparationMinutes: 1.5 } })).toThrow(InvalidRecipe);
    expect(rejection({ facts: { yield: { amount: 101, per: 'units' } } })).toThrow('rinde');
  });

  it('allows up to 5 photos of up to 2 MB in a known format', () => {
    const photo = (bytes: number, type = 'image/jpeg') =>
      new Blob([new Uint8Array(bytes)], { type });

    expect(toNewRecipe(draft({ photos: Array(5).fill(photo(10)) })).photos).toHaveLength(5);
    expect(rejection({ photos: Array(6).fill(photo(10)) })).toThrow('hasta 5 fotos');
    expect(rejection({ photos: [photo(2 * 1024 * 1024 + 1)] })).toThrow('hasta 2 MB');
    expect(rejection({ photos: [photo(10, 'image/heic')] })).toThrow('JPG, PNG, WEBP o GIF');
  });
});
