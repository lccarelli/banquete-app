import { DestroyRef, Signal, WritableSignal, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, filter, merge } from 'rxjs';
import { RecipeDrafts } from '../application/ports/recipe-drafts';
import { SelectedPhoto, newPhotoContents, toSelectedPhoto } from './photo-picker';
import { PublishRecipeForm, newPublishRecipeForm } from './publish-recipe.form';
import { isBlankDraft, restoreRecipeDraft, toRecipeDraft } from './recipe-draft.mapping';

const SAVE_DELAY_MS = 400;

export class RecipeDraftAutosave {
  private readonly drafts = inject(RecipeDrafts);
  private readonly destroyRef = inject(DestroyRef);
  private readonly photoChanges;

  readonly restored = signal(false);
  readonly saved = signal(false);

  constructor(
    private readonly form: PublishRecipeForm,
    private readonly photos: WritableSignal<readonly SelectedPhoto[]>,
    private readonly paused: Signal<boolean>,
  ) {
    this.photoChanges = toObservable(photos);
  }

  async start(): Promise<void> {
    const draft = await this.drafts.load().catch(() => null);
    if (draft && !isBlankDraft(draft)) {
      restoreRecipeDraft(this.form, draft);
      this.photos.set(draft.photos.map(toSelectedPhoto));
      this.restored.set(true);
    }
    merge(this.form.valueChanges, this.photoChanges)
      .pipe(
        debounceTime(SAVE_DELAY_MS),
        filter(() => !this.paused()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => void this.save());
  }

  dismiss(): void {
    this.restored.set(false);
  }

  startOver(): void {
    this.photos().forEach((photo) => URL.revokeObjectURL(photo.previewUrl));
    this.photos.set([]);
    restoreRecipeDraft(this.form, toRecipeDraft(newPublishRecipeForm(), []));
    this.form.markAsUntouched();
    this.restored.set(false);
  }

  private async save(): Promise<void> {
    const draft = toRecipeDraft(this.form, newPhotoContents(this.photos()));
    const blank = isBlankDraft(draft);
    await (blank ? this.drafts.discard() : this.drafts.save(draft));
    this.saved.set(!blank);
  }
}
