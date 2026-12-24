import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, input } from '@angular/core';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import { Icon } from '@shared/presentation/icon';
import { StepForm, newStepForm } from './publish-recipe.form';

@Component({
  selector: 'app-preparation-steps',
  imports: [ReactiveFormsModule, CdkDropList, CdkDrag, CdkDragHandle, Icon],
  templateUrl: './preparation-steps.html',
})
export class PreparationSteps {
  readonly steps = input.required<FormArray<StepForm>>();

  protected readonly maxSteps = 40;

  protected add(): void {
    this.steps().push(newStepForm());
  }

  protected remove(index: number): void {
    this.steps().removeAt(index);
  }

  protected drop(event: CdkDragDrop<unknown>): void {
    this.move(event.previousIndex, event.currentIndex);
  }

  protected move(from: number, to: number): void {
    const steps = this.steps();
    if (from === to || to < 0 || to >= steps.length) {
      return;
    }
    const step = steps.at(from);
    steps.removeAt(from);
    steps.insert(to, step);
  }
}
