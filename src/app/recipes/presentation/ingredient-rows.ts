import { Component, input } from '@angular/core';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import {
  IonButton,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircleOutline, removeCircleOutline } from 'ionicons/icons';
import { MEASURE_UNITS } from '../domain/measure-unit';
import { IngredientForm, newIngredientForm } from './publish-recipe.form';
import { UNIT_LABELS } from './recipe-labels';

@Component({
  selector: 'app-ingredient-rows',
  imports: [
    ReactiveFormsModule,
    IonList,
    IonListHeader,
    IonLabel,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonIcon,
  ],
  templateUrl: './ingredient-rows.html',
  styleUrl: './recipe-editor.scss',
})
export class IngredientRows {
  readonly ingredients = input.required<FormArray<IngredientForm>>();

  protected readonly units = MEASURE_UNITS;
  protected readonly unitLabels = UNIT_LABELS;
  protected readonly maxRows = 40;

  constructor() {
    addIcons({ addCircleOutline, removeCircleOutline });
  }

  protected add(): void {
    this.ingredients().push(newIngredientForm());
  }

  protected remove(index: number): void {
    this.ingredients().removeAt(index);
  }
}
