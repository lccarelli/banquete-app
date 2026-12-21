import { Component, DestroyRef, inject, model, signal } from '@angular/core';
import { IonButton, IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cameraOutline, closeCircle } from 'ionicons/icons';
import { MAX_PHOTOS } from '../domain/recipe-photos';
import { shrinkPhoto } from '@shared/presentation/shrink-photo';

export interface SelectedPhoto {
  readonly content: Blob;
  readonly previewUrl: string;
}

export const toSelectedPhoto = (content: Blob): SelectedPhoto => ({
  content,
  previewUrl: URL.createObjectURL(content),
});

@Component({
  selector: 'app-photo-picker',
  imports: [IonButton, IonIcon, IonSpinner],
  templateUrl: './photo-picker.html',
  styleUrl: './photo-picker.scss',
})
export class PhotoPicker {
  readonly photos = model<readonly SelectedPhoto[]>([]);

  protected readonly maxPhotos = MAX_PHOTOS;
  protected readonly preparing = signal(false);

  constructor() {
    addIcons({ cameraOutline, closeCircle });
    inject(DestroyRef).onDestroy(() =>
      this.photos().forEach((photo) => URL.revokeObjectURL(photo.previewUrl)),
    );
  }

  protected async add(input: HTMLInputElement): Promise<void> {
    const room = MAX_PHOTOS - this.photos().length;
    const files = Array.from(input.files ?? []).slice(0, room);
    input.value = '';
    this.preparing.set(true);
    const shrunk = await Promise.all(files.map((file) => shrinkPhoto(file)));
    this.preparing.set(false);
    this.photos.update((photos) => [...photos, ...shrunk.map(toSelectedPhoto)]);
  }

  protected remove(removed: SelectedPhoto): void {
    URL.revokeObjectURL(removed.previewUrl);
    this.photos.update((photos) => photos.filter((photo) => photo !== removed));
  }
}
