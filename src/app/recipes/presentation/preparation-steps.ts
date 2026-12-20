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
  IonReorder,
  IonReorderGroup,
  IonTextarea,
  ReorderEndCustomEvent,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addCircleOutline, removeCircleOutline } from 'ionicons/icons';
import { StepForm, newStepForm } from './publish-recipe.form';

@Component({
  selector: 'app-preparation-steps',
  imports: [
    ReactiveFormsModule,
    IonList,
    IonListHeader,
    IonLabel,
    IonItem,
    IonInput,
    IonTextarea,
    IonReorderGroup,
    IonReorder,
    IonButton,
    IonIcon,
  ],
  templateUrl: './preparation-steps.html',
  styleUrl: './recipe-editor.scss',
})
export class PreparationSteps {
  readonly steps = input.required<FormArray<StepForm>>();

  protected readonly maxSteps = 40;

  constructor() {
    addIcons({ addCircleOutline, removeCircleOutline });
  }

  protected add(): void {
    this.steps().push(newStepForm());
  }

  protected remove(index: number): void {
    this.steps().removeAt(index);
  }

  protected move(event: ReorderEndCustomEvent): void {
    const { from, to } = event.detail;
    event.detail.complete();
    if (from === to) {
      return;
    }
    const steps = this.steps();
    const step = steps.at(from);
    steps.removeAt(from);
    steps.insert(to, step);
  }
}
