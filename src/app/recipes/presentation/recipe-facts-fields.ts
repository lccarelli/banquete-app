import { Component, input, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FactsForm } from './publish-recipe.form';
import { COST_LEVELS } from './recipe-labels';

type ChosenFact = 'preparationMinutes' | 'yieldAmount';

interface Choice {
  readonly name: ChosenFact;
  readonly label: string;
  readonly options: readonly number[];
  readonly text: (option: number) => string;
  readonly suffix: string;
}

const minutesText = (minutes: number): string =>
  minutes < 60 ? `${minutes} min` : `${minutes / 60} h`;

@Component({
  selector: 'app-recipe-facts-fields',
  imports: [ReactiveFormsModule],
  templateUrl: './recipe-facts-fields.html',
})
export class RecipeFactsFields {
  readonly facts = input.required<FactsForm>();

  private readonly typing = signal<ReadonlySet<ChosenFact>>(new Set());

  protected readonly costLevels = COST_LEVELS;
  protected readonly costNames = ['Económico', 'Accesible', 'Algo caro', 'Para ocasión especial'];
  protected readonly choices: readonly Choice[] = [
    {
      name: 'preparationMinutes',
      label: 'Tiempo',
      options: [15, 30, 45, 60, 120],
      text: minutesText,
      suffix: 'min',
    },
    { name: 'yieldAmount', label: 'Rinde', options: [2, 4, 6, 8, 12], text: String, suffix: '' },
  ];

  protected caloriesLabel(): string {
    return this.facts().controls.yieldPer.value === 'units'
      ? 'Calorías por unidad'
      : 'Calorías por porción';
  }

  protected isTyped(choice: Choice): boolean {
    const value = this.facts().controls[choice.name].value;
    return this.typing().has(choice.name) || (value !== null && !choice.options.includes(value));
  }

  protected choose(choice: Choice, option: number): void {
    const control = this.facts().controls[choice.name];
    control.setValue(control.value === option ? null : option);
    control.markAsDirty();
    this.typing.update((names) => new Set([...names].filter((name) => name !== choice.name)));
  }

  protected typeOther(choice: Choice): void {
    this.typing.update((names) => new Set([...names, choice.name]));
  }

  protected chooseCost(level: number): void {
    const control = this.facts().controls.cost;
    control.setValue(control.value === level ? null : level);
    control.markAsDirty();
  }
}
