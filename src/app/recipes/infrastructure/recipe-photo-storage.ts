import { Injectable, inject } from '@angular/core';
import { PhotoUploader } from '@shared/infrastructure/photo-uploader';
import { PreparationStep } from '../domain/preparation-step';

@Injectable({ providedIn: 'root' })
export class RecipePhotoStorage {
  private readonly photos = inject(PhotoUploader);

  upload(
    cookId: string,
    recipeId: string,
    photos: readonly Blob[],
    name = 'photo',
  ): Promise<string[]> {
    const batch = Date.now().toString(36);
    return Promise.all(
      photos.map((photo, index) =>
        this.photos.upload(
          `cooks/${cookId}/recipes/${recipeId}/${name}-${batch}-${index + 1}`,
          photo,
        ),
      ),
    );
  }

  uploadStepPhotos(
    cookId: string,
    recipeId: string,
    steps: readonly PreparationStep[],
  ): Promise<string[][]> {
    return Promise.all(
      steps.map(async (step, index) => [
        ...(step.photoUrls ?? []),
        ...(await this.upload(cookId, recipeId, step.newPhotos ?? [], `step-${index + 1}`)),
      ]),
    );
  }
}
