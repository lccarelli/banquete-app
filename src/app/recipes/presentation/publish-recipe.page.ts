import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormSubmission } from '@shared/presentation/form-submission';
import { Notice } from '@shared/presentation/notice';
import { PublishRecipe } from '../application/publish-recipe.use-case';
import { SelectedPhoto, newPhotoContents } from './photo-picker';
import { newPublishRecipeForm } from './publish-recipe.form';
import { RecipeDraftAutosave } from './recipe-draft-autosave';
import { toPublishRecipeCommand } from './recipe-draft.mapping';
import { RecipeForm } from './recipe-form';

@Component({
  selector: 'app-publish-recipe',
  imports: [RouterLink, Notice, RecipeForm],
  templateUrl: './publish-recipe.page.html',
})
export class PublishRecipePage implements OnInit {
  private readonly publishRecipe = inject(PublishRecipe);
  private readonly router = inject(Router);

  protected readonly form = newPublishRecipeForm();
  protected readonly photos = signal<readonly SelectedPhoto[]>([]);
  protected readonly submission = new FormSubmission();
  protected readonly draft = new RecipeDraftAutosave(
    this.form,
    this.photos,
    this.submission.submitting,
  );

  ngOnInit(): void {
    void this.draft.start();
  }

  protected submit(): void {
    void this.submission.run(async () => {
      await this.publishRecipe.execute(
        toPublishRecipeCommand(this.form, newPhotoContents(this.photos())),
      );
      await this.router.navigateByUrl('/recipes', { replaceUrl: true });
    });
  }
}
