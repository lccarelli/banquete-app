import { Likes } from '../domain/likes';
import { Recipe, RecipeId } from '../domain/recipe';
import { RecipeDocument } from './recipe-document';
import { withStepPhotos } from './step-photo-documents';

export interface MyMarks {
  readonly liked: boolean;
  readonly saved: boolean;
}

export function toRecipe(id: string, document: RecipeDocument, mine: MyMarks): Recipe {
  return new Recipe(
    id as RecipeId,
    {
      kind: document.kind,
      title: document.title,
      note: document.note,
      ingredients: document.ingredients,
      steps: withStepPhotos(document.steps, document),
      facts: document.facts,
      photoUrls: document.photoUrls,
      photoCredits: document.photoCredits,
      publishedAt: document.publishedAt.toDate(),
      editedAt: document.editedAt?.toDate(),
    },
    {
      id: document.author.id,
      username: document.author.username,
      displayName: document.author.displayName,
      avatarUrl: document.author.avatarUrl,
    },
    new Likes(document.likeCount, mine.liked),
    document.commentCount,
    mine.saved,
  );
}
