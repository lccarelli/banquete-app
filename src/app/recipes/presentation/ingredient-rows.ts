import { Icon } from '@shared/presentation/icon';
import { Component, input } from '@angular/core';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import { MEASURE_UNITS } from '../domain/measure-unit';
import { IngredientForm, newIngredientForm } from './publish-recipe.form';
import { UNIT_NAMES } from './recipe-labels';

@Component({
  selector: 'app-ingredient-rows',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './ingredient-rows.html',
})
export class IngredientRows {
  readonly ingredients = input.required<FormArray<IngredientForm>>();

  protected readonly units = MEASURE_UNITS;
  protected readonly unitNames = UNIT_NAMES;
  protected readonly maxRows = 40;

  protected add(): void {
    this.ingredients().push(newIngredientForm());
  }

  protected remove(index: number): void {
    this.ingredients().removeAt(index);
  }
}
