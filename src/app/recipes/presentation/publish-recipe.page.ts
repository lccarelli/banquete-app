import { Router, RouterLink } from '@angular/router';
import { fieldError } from '@shared/presentation/field-error';
import { Notice } from '@shared/presentation/notice';
import { RECIPE_KINDS, RecipeKind } from '../domain/recipe-kind';
import { Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { FormSubmission } from '@shared/presentation/form-submission';
import { PublishRecipe } from '../application/publish-recipe.use-case';
import { IngredientRows } from './ingredient-rows';
import { PhotoPicker, SelectedPhoto } from './photo-picker';
import { PreparationSteps } from './preparation-steps';
import { newPublishRecipeForm } from './publish-recipe.form';
import { RecipeDraftAutosave } from './recipe-draft-autosave';
import { toPublishRecipeCommand } from './recipe-draft.mapping';
import { RecipeFactsFields } from './recipe-facts-fields';
import { KIND_LABELS } from './recipe-labels';

const NOTE_PROMPTS: Record<RecipeKind, string> = {
  recipe: 'Contanos sobre tu receta',
  tip: 'Tu tip',
  experience: 'Tu experiencia',
};

@Component({
  selector: 'app-publish-recipe',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    Notice,
    PhotoPicker,
    RecipeFactsFields,
    IngredientRows,
    PreparationSteps,
  ],
  templateUrl: './publish-recipe.page.html',
})
export class PublishRecipePage implements OnInit {
  private readonly publishRecipe = inject(PublishRecipe);
  private readonly router = inject(Router);

  protected readonly form = newPublishRecipeForm();
  protected readonly photos = signal<readonly SelectedPhoto[]>([]);
  protected readonly kindLabels = KIND_LABELS;
  protected readonly kinds = RECIPE_KINDS;
  protected readonly notePrompts = NOTE_PROMPTS;
  protected readonly fieldError = fieldError;
  protected readonly submission = new FormSubmission();
  protected readonly draft = new RecipeDraftAutosave(
    this.form,
    this.photos,
    this.submission.submitting,
  );
  protected readonly kind = toSignal(this.form.controls.kind.valueChanges, {
    initialValue: this.form.controls.kind.value,
  });

  ngOnInit(): void {
    void this.draft.start();
  }

  protected submit(): void {
    const { title, note } = this.form.controls;
    if (title.invalid || note.invalid) {
      title.markAsTouched();
      note.markAsTouched();
      return;
    }
    void this.submission.run(async () => {
      await this.publishRecipe.execute(
        toPublishRecipeCommand(
          this.form,
          this.photos().map((photo) => photo.content),
        ),
      );
      await this.router.navigateByUrl('/recipes', { replaceUrl: true });
    });
  }
}
