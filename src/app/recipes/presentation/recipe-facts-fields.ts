import { Component, input, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { followForm } from '@shared/presentation/follow-form';
import { FactsForm } from './publish-recipe.form';
import { COST_LEVELS, costLabel, YIELD_LABELS } from './recipe-labels';
import { timerText } from './kitchen-times';

type ChosenFact = 'preparationMinutes' | 'yieldAmount';

interface Choice {
  readonly name: ChosenFact;
  readonly label: string;
  readonly options: readonly number[];
  readonly text: (option: number) => string;
  readonly start: number;
  readonly step: number;
  readonly max: number;
}

@Component({
  selector: 'app-recipe-facts-fields',
  imports: [ReactiveFormsModule],
  templateUrl: './recipe-facts-fields.html',
})
export class RecipeFactsFields {
  readonly facts = input.required<FactsForm>();

  private readonly typing = signal<ReadonlySet<ChosenFact>>(new Set());

  protected readonly costLevels = COST_LEVELS;
  protected readonly costLabel = costLabel;
  protected readonly costNames = ['Económico', 'Accesible', 'Algo caro', 'Para ocasión especial'];
  protected readonly yieldUnits = ['servings', 'units'] as const;
  protected readonly yieldLabels = YIELD_LABELS;
  protected readonly choices: readonly Choice[] = [
    {
      name: 'preparationMinutes',
      label: 'Tiempo',
      options: [15, 30, 45, 60, 90, 120],
      text: timerText,
      start: 180,
      step: 15,
      max: 10080,
    },
    {
      name: 'yieldAmount',
      label: 'Rinde',
      options: [2, 4, 6, 8, 12],
      text: String,
      start: 10,
      step: 1,
      max: 100,
    },
  ];

  constructor() {
    followForm(this.facts);
  }

  protected caloriesLabel(): string {
    return this.facts().controls.yieldPer.value === 'units'
      ? 'Calorías por unidad'
      : 'Calorías por porción';
  }

  protected valueOf(choice: Choice): number | null {
    return this.facts().controls[choice.name].value;
  }

  protected isTyped(choice: Choice): boolean {
    const value = this.valueOf(choice);
    return this.typing().has(choice.name) || (value !== null && !choice.options.includes(value));
  }

  protected choose(choice: Choice, option: number): void {
    this.set(choice, this.valueOf(choice) === option ? null : option);
    this.typing.update((names) => new Set([...names].filter((name) => name !== choice.name)));
  }

  protected typeOther(choice: Choice): void {
    this.typing.update((names) => new Set([...names, choice.name]));
    const value = this.valueOf(choice);
    if (value === null || choice.options.includes(value)) {
      this.set(choice, choice.start);
    }
  }

  protected nudge(choice: Choice, direction: 1 | -1): void {
    const next = (this.valueOf(choice) ?? choice.start) + direction * choice.step;
    this.set(choice, Math.min(choice.max, Math.max(choice.step, next)));
  }

  protected chooseUnit(value: 'servings' | 'units'): void {
    this.facts().controls.yieldPer.setValue(value);
    this.facts().controls.yieldPer.markAsDirty();
  }

  protected chooseCost(level: number): void {
    const control = this.facts().controls.cost;
    control.setValue(control.value === level ? null : level);
    control.markAsDirty();
  }

  private set(choice: Choice, value: number | null): void {
    const control = this.facts().controls[choice.name];
    control.setValue(value);
    control.markAsDirty();
  }
}
