import { serverTimestamp } from 'firebase/firestore';
import { searchPrefixes } from '@shared/domain/search-terms';
import { NewRecipe } from '../domain/new-recipe';
import { RecipeBody } from '../domain/recipe-body';
import { AuthorDocument, NewRecipeDocument } from './recipe-document';
import { toStepDocuments, toStepPhotoFields } from './step-photo-documents';

export interface UploadedPhotos {
  readonly cover: readonly string[];
  readonly steps: readonly (readonly string[])[];
}

export function toRecipeDocument(
  recipe: NewRecipe,
  author: AuthorDocument,
  photos: UploadedPhotos,
): NewRecipeDocument {
  return {
    kind: recipe.kind,
    title: recipe.title,
    searchPrefixes: searchPrefixes([recipe.title, author.username, author.displayName]),
    note: recipe.note,
    ingredients: recipe.ingredients,
    steps: toStepDocuments(recipe.steps),
    ...toStepPhotoFields(photos.steps),
    facts: recipe.facts,
    photoUrls: photos.cover,
    publishedAt: serverTimestamp(),
    author,
    likeCount: 0,
    commentCount: 0,
    removed: false,
  };
}

export function toRecipeEditDocument(
  edit: RecipeBody,
  author: AuthorDocument,
  photos: UploadedPhotos,
) {
  const { kind, title, note, ingredients, steps, facts } = edit;
  return {
    kind,
    title,
    searchPrefixes: searchPrefixes([title, author.username, author.displayName]),
    note,
    ingredients,
    steps: toStepDocuments(steps),
    ...toStepPhotoFields(photos.steps),
    facts,
    photoUrls: photos.cover,
    editedAt: serverTimestamp(),
  };
}
