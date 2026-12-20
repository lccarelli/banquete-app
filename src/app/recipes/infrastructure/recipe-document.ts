import { FieldValue, Timestamp } from 'firebase/firestore';
import { NewRecipe } from '../domain/new-recipe';

export interface AuthorDocument {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
}

export interface RecipeDocument extends NewRecipe {
  readonly coverUrl?: string;
  readonly publishedAt: Timestamp;
  readonly author: AuthorDocument;
  readonly likeCount: number;
  readonly commentCount: number;
}

export type NewRecipeDocument = Omit<RecipeDocument, 'publishedAt'> & {
  readonly publishedAt: FieldValue;
};
