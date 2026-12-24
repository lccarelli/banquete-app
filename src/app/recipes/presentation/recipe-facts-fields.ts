import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { Icon } from '@shared/presentation/icon';
import { FactsForm } from './publish-recipe.form';
import { COST_LEVELS } from './recipe-labels';

type CountedFact = 'yieldAmount' | 'preparationMinutes' | 'caloriesPerServing';

const EXAMPLES: Record<CountedFact, number> = {
  yieldAmount: 4,
  preparationMinutes: 30,
  caloriesPerServing: 250,
};
const STEPS: Record<CountedFact, number> = {
  yieldAmount: 1,
  preparationMinutes: 5,
  caloriesPerServing: 50,
};
const LIMITS: Record<CountedFact, number> = {
  yieldAmount: 100,
  preparationMinutes: 10080,
  caloriesPerServing: 10000,
};

@Component({
  selector: 'app-recipe-facts-fields',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './recipe-facts-fields.html',
})
export class RecipeFactsFields {
  readonly facts = input.required<FactsForm>();

  protected readonly examples = EXAMPLES;
  protected readonly costLevels = COST_LEVELS;
  protected readonly costNames = ['Económico', 'Accesible', 'Algo caro', 'Para ocasión especial'];
  protected readonly yieldTitles = { servings: 'Porciones', units: 'Unidades' };
  protected readonly steppers = [
    {
      name: 'caloriesPerServing' as const,
      suffix: 'kcal',
      label: () =>
        this.facts().controls.yieldPer.value === 'units'
          ? 'Calorías por unidad'
          : 'Calorías por porción',
    },
    { name: 'preparationMinutes' as const, suffix: 'min', label: () => 'Tiempo de preparación' },
  ];

  protected adjust(field: CountedFact, direction: 1 | -1): void {
    const control = this.facts().controls[field];
    const current = control.value ?? 0;
    const next =
      current === 0 && direction === 1 ? EXAMPLES[field] : current + direction * STEPS[field];
    control.setValue(next < 1 ? null : Math.min(next, LIMITS[field]));
    control.markAsDirty();
  }

  protected chooseCost(level: number): void {
    const control = this.facts().controls.cost;
    control.setValue(control.value === level ? null : level);
    control.markAsDirty();
  }

  protected readableTime(): string | null {
    const minutes = this.facts().controls.preparationMinutes.value ?? 0;
    if (!Number.isInteger(minutes) || minutes < 60) {
      return null;
    }
    const rest = minutes % 60;
    return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
  }
}
