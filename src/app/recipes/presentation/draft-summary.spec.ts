import { NewRecipe } from '../domain/new-recipe';
import { summarizeDraft } from './draft-summary';

const draft = (overrides: Partial<NewRecipe> = {}): NewRecipe => ({
  kind: 'recipe',
  title: 'Empanadas salteñas',
  note: '',
  ingredients: [{ name: 'Carne', quantity: 1, unit: 'kg' }],
  steps: [{ text: 'Rellenar' }],
  facts: {},
  photos: [],
  ...overrides,
});

describe('summarizeDraft', () => {
  it('has nothing to say about a blank draft', () => {
    expect(summarizeDraft(draft({ title: '', ingredients: [], steps: [] }))).toBeNull();
  });

  it('says what is still missing', () => {
    expect(summarizeDraft(draft({ steps: [] }))).toEqual({
      title: 'Empanadas salteñas',
      missing: 'Faltan los pasos',
    });
    expect(summarizeDraft(draft({ title: ' ', steps: [] }))).toEqual({
      title: 'Receta sin título',
      missing: 'Faltan el título y los pasos',
    });
  });

  it('is ready to review when the recipe is complete', () => {
    expect(summarizeDraft(draft())?.missing).toBe('Lista para revisar');
  });
});
