import { newPublishRecipeForm, toPublishRecipeCommand } from './publish-recipe.form';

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
