import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormSubmission } from '@shared/presentation/form-submission';
import { Notice } from '@shared/presentation/notice';
import { PublishRecipe } from '../application/publish-recipe.use-case';
import { SelectedPhoto, newPhotoContents } from './photo-picker';
import { newPublishRecipeForm } from './publish-recipe.form';
import { RecipeDraftAutosave } from './recipe-draft-autosave';
import { DraftSummary, summarizeDraft } from './draft-summary';
import { restoreRecipeDraft, toPublishRecipeCommand, toRecipeDraft } from './recipe-draft.mapping';
import { RecipePaste } from './recipe-paste';
import { RecipeDictation } from './recipe-dictation';
import { Dictation } from '../application/ports/dictation';
import { RecipeForm } from './recipe-form';
import { RecipePreview } from './recipe-preview';
import { RecipeStart, StartChoice } from './recipe-start';
import { NewRecipe, toNewRecipe } from '../domain/new-recipe';
import { DomainError } from '@shared/domain/domain-error';

@Component({
  selector: 'app-publish-recipe',
  imports: [
    RouterLink,
    Notice,
    RecipeForm,
    RecipePreview,
    RecipeStart,
    RecipePaste,
    RecipeDictation,
  ],
  templateUrl: './publish-recipe.page.html',
})
export class PublishRecipePage implements OnInit {
  private readonly publishRecipe = inject(PublishRecipe);
  private readonly router = inject(Router);
  private readonly dictation = inject(Dictation);

  protected readonly form = newPublishRecipeForm();
  protected readonly photos = signal<readonly SelectedPhoto[]>([]);
  protected readonly submission = new FormSubmission();
  protected readonly canDictate = signal(false);
  protected readonly told = signal('');
  protected readonly stage = signal<'start' | 'paste' | 'voice' | 'editing' | 'preview'>('start');
  protected readonly draft = new RecipeDraftAutosave(
    this.form,
    this.photos,
    this.submission.submitting,
  );

  ngOnInit(): void {
    void this.draft.start();
    void this.dictation.available().then((available) => this.canDictate.set(available));
  }

  protected pendingDraft(): DraftSummary | null {
    return summarizeDraft(toRecipeDraft(this.form, newPhotoContents(this.photos())));
  }

  protected begin(choice: StartChoice): void {
    if (choice !== 'continue') {
      this.draft.startOver();
      this.form.controls.kind.setValue(
        choice === 'tip' || choice === 'experience' ? choice : 'recipe',
      );
    }
    this.stage.set(choice === 'paste' || choice === 'voice' ? choice : 'editing');
  }

  protected readTold(text: string): void {
    this.told.set(text);
    this.stage.set('paste');
  }

  protected review(recipe: NewRecipe): void {
    restoreRecipeDraft(this.form, recipe);
    this.stage.set('editing');
  }

  protected beginWithPhotos(photos: SelectedPhoto[]): void {
    this.draft.startOver();
    this.photos.set(photos);
    this.stage.set('editing');
  }

  protected preview(): void {
    try {
      toNewRecipe(toPublishRecipeCommand(this.form, newPhotoContents(this.photos())));
      this.submission.errorMessage.set(null);
      this.stage.set('preview');
      window.scrollTo({ top: 0 });
    } catch (error) {
      if (!(error instanceof DomainError)) {
        throw error;
      }
      this.submission.errorMessage.set(error.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
