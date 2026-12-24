import { InvalidRecipe } from './invalid-recipe';
import { RecipeEdit, toRecipeEdit } from './recipe-edit';

const anEdit = (changes: Partial<RecipeEdit> = {}): RecipeEdit => ({
  kind: 'recipe',
  title: '  Tarta de acelga  ',
  note: 'Con mucha cebolla',
  ingredients: [],
  steps: [],
  facts: {},
  keptPhotoUrls: [],
  newPhotos: [],
  ...changes,
});

const aPhoto = () => new Blob(['x'], { type: 'image/jpeg' });

describe('toRecipeEdit', () => {
  it('validates the body like a new recipe', () => {
    expect(toRecipeEdit(anEdit()).title).toBe('Tarta de acelga');
    expect(() => toRecipeEdit(anEdit({ title: ' ' }))).toThrow(InvalidRecipe);
    expect(() => toRecipeEdit(anEdit({ kind: 'tip', steps: [{ text: 'Picar' }] }))).toThrow(
      InvalidRecipe,
    );
  });

  it('keeps the stored photos and adds the new ones up to five', () => {
    const edit = toRecipeEdit(anEdit({ keptPhotoUrls: ['a', 'b'], newPhotos: [aPhoto()] }));

    expect(edit.keptPhotoUrls).toEqual(['a', 'b']);
    expect(edit.newPhotos).toHaveLength(1);
    expect(() =>
      toRecipeEdit(
        anEdit({ keptPhotoUrls: ['a', 'b', 'c'], newPhotos: [aPhoto(), aPhoto(), aPhoto()] }),
      ),
    ).toThrow(InvalidRecipe);
  });
});
