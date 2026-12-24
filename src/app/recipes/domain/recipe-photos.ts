import { InvalidRecipe } from './invalid-recipe';

export const MAX_PHOTOS = 5;
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export function assertPhotoFiles(photos: readonly Blob[]): void {
  if (photos.some((photo) => !PHOTO_TYPES.includes(photo.type))) {
    throw new InvalidRecipe('Las fotos van en JPG, PNG, WEBP o GIF');
  }
  if (photos.some((photo) => photo.size > MAX_PHOTO_BYTES)) {
    throw new InvalidRecipe('Cada foto pesa hasta 2 MB');
  }
}

export function toRecipePhotos(photos: readonly Blob[]): readonly Blob[] {
  if (photos.length > MAX_PHOTOS) {
    throw new InvalidRecipe(`Una publicación lleva hasta ${MAX_PHOTOS} fotos`);
  }
  assertPhotoFiles(photos);
  return photos;
}
