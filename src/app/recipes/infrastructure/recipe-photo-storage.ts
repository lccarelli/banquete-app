import { Injectable, inject } from '@angular/core';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { FIREBASE_STORAGE } from '@shared/infrastructure/firebase';

@Injectable({ providedIn: 'root' })
export class RecipePhotoStorage {
  private readonly storage = inject(FIREBASE_STORAGE);

  upload(cookId: string, recipeId: string, photos: readonly Blob[]): Promise<string[]> {
    const batch = Date.now().toString(36);
    return Promise.all(
      photos.map(async (photo, index) => {
        const path = `cooks/${cookId}/recipes/${recipeId}/photo-${batch}-${index + 1}`;
        const reference = ref(this.storage, path);
        await uploadBytes(reference, photo, { contentType: photo.type });
        return getDownloadURL(reference);
      }),
    );
  }
}
