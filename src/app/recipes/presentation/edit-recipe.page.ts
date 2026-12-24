import { Location } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DomainError } from '@shared/domain/domain-error';
import { FormSubmission } from '@shared/presentation/form-submission';
import { Notice } from '@shared/presentation/notice';
import { EditRecipe } from '../application/edit-recipe.use-case';
import { GetRecipe } from '../application/get-recipe.use-case';
import { Recipe } from '../domain/recipe';
import { SelectedPhoto, newPhotoContents, storedPhotoUrls, toStoredPhoto } from './photo-picker';
import { newPublishRecipeForm } from './publish-recipe.form';
import { restoreRecipeDraft, toPublishRecipeCommand } from './recipe-draft.mapping';
import { RecipeForm } from './recipe-form';

const LOAD_ERROR = 'No pudimos traer la publicación.';

@Component({
  selector: 'app-edit-recipe',
  imports: [RouterLink, Notice, RecipeForm],
  templateUrl: './edit-recipe.page.html',
})
export class EditRecipePage implements OnInit {
  private readonly getRecipe = inject(GetRecipe);
  private readonly editRecipe = inject(EditRecipe);
  private readonly location = inject(Location);

  readonly recipeId = input.required<string>();

  protected readonly form = newPublishRecipeForm();
  protected readonly photos = signal<readonly SelectedPhoto[]>([]);
  protected readonly recipe = signal<Recipe | null>(null);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submission = new FormSubmission();

  async ngOnInit(): Promise<void> {
    try {
      const recipe = await this.getRecipe.execute({ recipeId: this.recipeId() });
      restoreRecipeDraft(this.form, { ...recipe.content, photos: [] });
      this.photos.set(recipe.content.photoUrls.map(toStoredPhoto));
      this.recipe.set(recipe);
    } catch (error) {
      this.loadError.set(error instanceof DomainError ? error.message : LOAD_ERROR);
    }
  }

  protected submit(recipe: Recipe): void {
    void this.submission.run(async () => {
      const { photos, ...body } = toPublishRecipeCommand(
        this.form,
        newPhotoContents(this.photos()),
      );
      const keptPhotoUrls = storedPhotoUrls(this.photos());
      await this.editRecipe.execute({
        recipe,
        edit: { ...body, keptPhotoUrls, newPhotos: photos },
      });
      this.location.back();
    });
  }
}
