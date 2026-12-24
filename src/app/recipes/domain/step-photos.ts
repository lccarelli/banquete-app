import { InvalidRecipe } from './invalid-recipe';
import { MAX_PHOTOS, assertPhotoFiles } from './recipe-photos';

export const MAX_STEP_PHOTOS = MAX_PHOTOS;
export const MAX_RECIPE_STEP_PHOTOS = 20;

interface StepPhotos {
  readonly photoUrls?: readonly string[];
  readonly newPhotos?: readonly Blob[];
}

export const stepPhotoCount = (step: StepPhotos): number =>
  (step.photoUrls?.length ?? 0) + (step.newPhotos?.length ?? 0);

export function toStepPhotos(step: StepPhotos, position: number): StepPhotos {
  if (stepPhotoCount(step) > MAX_STEP_PHOTOS) {
    throw new InvalidRecipe(`El paso ${position} lleva hasta ${MAX_STEP_PHOTOS} fotos`);
  }
  assertPhotoFiles(step.newPhotos ?? []);
  return {
    ...(step.photoUrls?.length ? { photoUrls: step.photoUrls } : {}),
    ...(step.newPhotos?.length ? { newPhotos: step.newPhotos } : {}),
  };
}

export function assertRecipeStepPhotos(steps: readonly StepPhotos[]): void {
  const total = steps.reduce((sum, step) => sum + stepPhotoCount(step), 0);
  if (total > MAX_RECIPE_STEP_PHOTOS) {
    throw new InvalidRecipe(`Los pasos llevan hasta ${MAX_RECIPE_STEP_PHOTOS} fotos en total`);
  }
}
