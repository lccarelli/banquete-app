import { Icon } from '@shared/presentation/icon';
import { Component, DestroyRef, inject, model, signal } from '@angular/core';
import { MAX_PHOTOS } from '../domain/recipe-photos';
import { shrinkPhoto } from '@shared/presentation/shrink-photo';

export interface SelectedPhoto {
  readonly content?: Blob;
  readonly previewUrl: string;
}

export const toSelectedPhoto = (content: Blob): SelectedPhoto => ({
  content,
  previewUrl: URL.createObjectURL(content),
});

export const toStoredPhoto = (url: string): SelectedPhoto => ({ previewUrl: url });

export const newPhotoContents = (photos: readonly SelectedPhoto[]): Blob[] =>
  photos.flatMap((photo) => (photo.content ? [photo.content] : []));

export const storedPhotoUrls = (photos: readonly SelectedPhoto[]): string[] =>
  photos.filter((photo) => !photo.content).map((photo) => photo.previewUrl);

export const release = (photo: SelectedPhoto): void => {
  if (photo.content) {
    URL.revokeObjectURL(photo.previewUrl);
  }
};

export async function pickPhotos(input: HTMLInputElement, room: number): Promise<SelectedPhoto[]> {
  const files = Array.from(input.files ?? []).slice(0, room);
  input.value = '';
  const shrunk = await Promise.all(files.map((file) => shrinkPhoto(file)));
  return shrunk.map(toSelectedPhoto);
}

@Component({
  selector: 'app-photo-picker',
  imports: [Icon],
  templateUrl: './photo-picker.html',
})
export class PhotoPicker {
  readonly photos = model<readonly SelectedPhoto[]>([]);

  protected readonly maxPhotos = MAX_PHOTOS;
  protected readonly preparing = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.photos().forEach(release));
  }

  protected async add(input: HTMLInputElement): Promise<void> {
    this.preparing.set(true);
    const picked = await pickPhotos(input, MAX_PHOTOS - this.photos().length);
    this.preparing.set(false);
    this.photos.update((photos) => [...photos, ...picked]);
  }

  protected remove(removed: SelectedPhoto): void {
    release(removed);
    this.photos.update((photos) => photos.filter((photo) => photo !== removed));
  }
}
