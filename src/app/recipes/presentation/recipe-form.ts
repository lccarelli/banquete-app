import { Component, input, model, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { fieldError } from '@shared/presentation/field-error';
import { RECIPE_KINDS, RecipeKind } from '../domain/recipe-kind';
import { IngredientRows } from './ingredient-rows';
import { PhotoPicker, SelectedPhoto } from './photo-picker';
import { PreparationSteps } from './preparation-steps';
import { PublishRecipeForm } from './publish-recipe.form';
import { RecipeFactsFields } from './recipe-facts-fields';
import { KIND_LABELS } from './recipe-labels';

const NOTE_PROMPTS: Record<RecipeKind, string> = {
  recipe: 'Contanos sobre tu receta (opcional)',
  tip: 'Tu tip',
  experience: 'Tu experiencia',
};

@Component({
  selector: 'app-recipe-form',
  imports: [ReactiveFormsModule, PhotoPicker, RecipeFactsFields, IngredientRows, PreparationSteps],
  templateUrl: './recipe-form.html',
})
export class RecipeForm {
  readonly form = input.required<PublishRecipeForm>();
  readonly photos = model<readonly SelectedPhoto[]>([]);
  readonly submitting = input(false);
  readonly status = input<string | null>(null);
  readonly submitLabel = input.required<string>();
  readonly submittingLabel = input.required<string>();
  readonly submitted = output<void>();

  protected readonly kindLabels = KIND_LABELS;
  protected readonly kinds = RECIPE_KINDS;
  protected readonly notePrompts = NOTE_PROMPTS;
  protected readonly fieldError = fieldError;

  protected kind(): RecipeKind {
    return this.form().controls.kind.value;
  }

  protected submit(): void {
    const { title, note } = this.form().controls;
    if (title.invalid || note.invalid) {
      title.markAsTouched();
      note.markAsTouched();
      return;
    }
    this.submitted.emit();
  }
}
