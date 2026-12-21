import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonLabel,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ModalController,
} from '@ionic/angular';
import { FormSubmission } from '@shared/presentation/form-submission';
import { PublishRecipe } from '../application/publish-recipe.use-case';
import { IngredientRows } from './ingredient-rows';
import { PhotoPicker, SelectedPhoto } from './photo-picker';
import { PreparationSteps } from './preparation-steps';
import { newPublishRecipeForm, toPublishRecipeCommand } from './publish-recipe.form';
import { RecipeFactsFields } from './recipe-facts-fields';
import { KIND_LABELS } from './recipe-labels';

export const PUBLISHED = 'published';

@Component({
  selector: 'app-publish-recipe',
  imports: [
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonButton,
    IonTitle,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonContent,
    IonInput,
    IonTextarea,
    IonNote,
    IonSpinner,
    PhotoPicker,
    RecipeFactsFields,
    IngredientRows,
    PreparationSteps,
  ],
  templateUrl: './publish-recipe.page.html',
  styleUrl: './publish-recipe.page.scss',
})
export class PublishRecipePage {
  private readonly publishRecipe = inject(PublishRecipe);
  private readonly modals = inject(ModalController);

  protected readonly form = newPublishRecipeForm();
  protected readonly photos = signal<readonly SelectedPhoto[]>([]);
  protected readonly kindLabels = KIND_LABELS;
  protected readonly submission = new FormSubmission();
  protected readonly kind = toSignal(this.form.controls.kind.valueChanges, {
    initialValue: this.form.controls.kind.value,
  });

  protected cancel(): void {
    void this.modals.dismiss(null, 'cancel');
  }

  protected submit(): void {
    const { title, note } = this.form.controls;
    if (title.invalid || note.invalid) {
      title.markAsTouched();
      note.markAsTouched();
      return;
    }
    void this.submission.run(async () => {
      const id = await this.publishRecipe.execute(
        toPublishRecipeCommand(
          this.form,
          this.photos().map((photo) => photo.content),
        ),
      );
      await this.modals.dismiss(id, PUBLISHED);
    });
  }
}
