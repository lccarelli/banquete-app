import { Component, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';
import { FactsForm } from './publish-recipe.form';
import { COST_LEVELS, YIELD_LABELS, costLabel } from './recipe-labels';

@Component({
  selector: 'app-recipe-facts-fields',
  imports: [
    ReactiveFormsModule,
    IonList,
    IonListHeader,
    IonLabel,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
  ],
  templateUrl: './recipe-facts-fields.html',
  styleUrl: './recipe-editor.scss',
})
export class RecipeFactsFields {
  readonly facts = input.required<FactsForm>();

  protected readonly yieldLabels = YIELD_LABELS;
  protected readonly costLevels = COST_LEVELS;
  protected readonly costLabel = costLabel;
}
