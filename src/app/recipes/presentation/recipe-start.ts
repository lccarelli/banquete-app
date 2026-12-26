import { Component, input, output } from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { MAX_PHOTOS } from '../domain/recipe-photos';
import { DraftSummary } from './draft-summary';
import { SelectedPhoto, pickPhotos } from './photo-picker';

export type StartChoice = 'continue' | 'paste' | 'voice' | 'blank' | 'tip' | 'experience';

@Component({
  selector: 'app-recipe-start',
  imports: [Icon],
  templateUrl: './recipe-start.html',
})
export class RecipeStart {
  readonly draft = input<DraftSummary | null>(null);
  readonly canDictate = input(false);
  readonly chosen = output<StartChoice>();
  readonly photosPicked = output<SelectedPhoto[]>();

  protected async pick(field: HTMLInputElement): Promise<void> {
    const photos = await pickPhotos(field, MAX_PHOTOS);
    if (photos.length) {
      this.photosPicked.emit(photos);
    }
  }
}
