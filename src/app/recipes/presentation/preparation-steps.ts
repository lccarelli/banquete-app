import { followForm } from '@shared/presentation/follow-form';
import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList } from '@angular/cdk/drag-drop';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import { Icon } from '@shared/presentation/icon';
import { MAX_RECIPE_STEP_PHOTOS, MAX_STEP_PHOTOS } from '../domain/step-photos';
import { StepForm, newStepForm } from './publish-recipe.form';
import { StepPhotoPicker } from './step-photo-picker';
import { timerText, timesIn } from './kitchen-times';

@Component({
  selector: 'app-preparation-steps',
  imports: [ReactiveFormsModule, CdkDropList, CdkDrag, CdkDragHandle, Icon, StepPhotoPicker],
  templateUrl: './preparation-steps.html',
})
export class PreparationSteps {
  readonly steps = input.required<FormArray<StepForm>>();

  constructor() {
    followForm(this.steps);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  protected readonly maxSteps = 40;
  protected readonly titled = signal<ReadonlySet<StepForm>>(new Set());

  protected timerOf(text: string): string | null {
    const [minutes] = timesIn(text);
    return minutes ? timerText(minutes) : null;
  }

  protected addTitle(step: StepForm): void {
    this.titled.update((steps) => new Set([...steps, step]));
  }

  protected next(event: Event, index: number): void {
    if ((event as KeyboardEvent).shiftKey) {
      return;
    }
    event.preventDefault();
    if (index === this.steps().length - 1) {
      this.add();
    }
    afterNextRender(() => this.focusStep(index + 1), { injector: this.injector });
  }

  private focusStep(index: number): void {
    this.host.nativeElement
      .querySelectorAll<HTMLTextAreaElement>('.paso-cuerpo textarea')
      [index]?.focus();
  }

  protected add(): void {
    this.steps().push(newStepForm());
  }

  protected photoRoom(step: StepForm): number {
    const total = this.steps().controls.reduce(
      (sum, each) => sum + each.controls.photos.value.length,
      0,
    );
    const own = step.controls.photos.value.length;
    return Math.min(MAX_STEP_PHOTOS - own, MAX_RECIPE_STEP_PHOTOS - total);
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
