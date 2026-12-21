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
});
