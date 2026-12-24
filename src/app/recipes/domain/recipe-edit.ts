import { InvalidRecipe } from './invalid-recipe';
import { toNewRecipe } from './new-recipe';
import { RecipeBody } from './recipe-body';
import { MAX_PHOTOS } from './recipe-photos';

export interface RecipeEdit extends RecipeBody {
  readonly keptPhotoUrls: readonly string[];
  readonly newPhotos: readonly Blob[];
}

export function toRecipeEdit(draft: RecipeEdit): RecipeEdit {
  if (draft.keptPhotoUrls.length + draft.newPhotos.length > MAX_PHOTOS) {
    throw new InvalidRecipe(`Una publicación lleva hasta ${MAX_PHOTOS} fotos`);
  }
  const { photos, ...body } = toNewRecipe({ ...draft, photos: draft.newPhotos });
  return { ...body, keptPhotoUrls: draft.keptPhotoUrls, newPhotos: photos };
}
