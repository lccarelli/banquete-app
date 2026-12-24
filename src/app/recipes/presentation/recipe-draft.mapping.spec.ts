import { toSelectedPhoto, toStoredPhoto } from './photo-picker';
import { newPublishRecipeForm } from './publish-recipe.form';
import {
  isBlankDraft,
  restoreRecipeDraft,
  toPublishRecipeCommand,
  toRecipeDraft,
} from './recipe-draft.mapping';

describe('toPublishRecipeCommand', () => {
  it('leaves out the rows the cook did not fill in', () => {
    const form = newPublishRecipeForm();
    form.patchValue({ title: 'Flan', note: 'Baño María', facts: { yieldAmount: 8, cost: 2 } });

    const command = toPublishRecipeCommand(form, []);

    expect(command.ingredients).toEqual([]);
    expect(command.steps).toEqual([]);
    expect(command.facts).toEqual({
      yield: { amount: 8, per: 'servings' },
      preparationMinutes: undefined,
      cost: 2,
      caloriesPerServing: undefined,
    });
  });

  it('sends no recipe body for a tip', () => {
    const form = newPublishRecipeForm();
    form.patchValue({ kind: 'tip', title: 'Arroz suelto', note: 'Lavalo' });
    form.controls.ingredients.at(0).patchValue({ name: 'Arroz', quantity: 1 });

    const command = toPublishRecipeCommand(form, []);

    expect(command).toEqual({
      kind: 'tip',
      title: 'Arroz suelto',
      note: 'Lavalo',
      ingredients: [],
      steps: [],
      facts: {},
      photos: [],
    });
  });
});

describe('recipe drafts', () => {
  it('restores everything the cook wrote', () => {
    const written = newPublishRecipeForm();
    written.patchValue({ title: 'Flan', note: 'Baño María', facts: { cost: 3 } });
    written.controls.ingredients.at(0).patchValue({ name: 'Sal', unit: 'to-taste' });
    written.controls.steps.at(0).patchValue({ text: 'Batir' });
    const draft = toRecipeDraft(written, []);

    const restored = newPublishRecipeForm();
    restoreRecipeDraft(restored, draft);

    expect(toRecipeDraft(restored, [])).toEqual(draft);
  });

  it('keeps the recipe body while the cook tries another kind', () => {
    const form = newPublishRecipeForm();
    form.patchValue({ kind: 'tip' });
    form.controls.ingredients.at(0).patchValue({ name: 'Arroz', quantity: 1 });

    expect(toRecipeDraft(form, []).ingredients).toHaveLength(1);
  });

  it('recognizes an untouched form as a blank draft', () => {
    expect(isBlankDraft(toRecipeDraft(newPublishRecipeForm(), []))).toBe(true);
    expect(isBlankDraft(toRecipeDraft(newPublishRecipeForm(), [new Blob()]))).toBe(false);
  });

  it('keeps the photos of every step, stored and new', () => {
    const photo = new Blob(['foto'], { type: 'image/jpeg' });
    const written = newPublishRecipeForm();
    written.patchValue({ title: 'Empanadas', note: 'Cortadas a cuchillo' });
    written.controls.steps.at(0).patchValue({
      text: 'Picar la carne',
      photos: [toStoredPhoto('https://fotos.test/carne.jpg'), toSelectedPhoto(photo)],
    });
    const draft = toRecipeDraft(written, []);

    const restored = newPublishRecipeForm();
    restoreRecipeDraft(restored, draft);

    expect(draft.steps).toEqual([
      {
        title: '',
        text: 'Picar la carne',
        photoUrls: ['https://fotos.test/carne.jpg'],
        newPhotos: [photo],
      },
    ]);
    expect(toRecipeDraft(restored, [])).toEqual(draft);
  });

  it('keeps a step that only has photos so the cook is asked for its text', () => {
    const form = newPublishRecipeForm();
    form.controls.steps.at(0).patchValue({ photos: [toStoredPhoto('https://fotos.test/a.jpg')] });

    expect(toRecipeDraft(form, []).steps).toHaveLength(1);
  });
});
