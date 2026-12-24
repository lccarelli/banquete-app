import { FieldValue, Timestamp } from 'firebase/firestore';
import { RecipeBody } from '../domain/recipe-body';

export interface AuthorDocument {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
}

export interface RecipeDocument extends RecipeBody {
  readonly photoUrls: readonly string[];
  readonly publishedAt: Timestamp;
  readonly author: AuthorDocument;
  readonly likeCount: number;
  readonly commentCount: number;
  readonly removed: boolean;
  readonly editedAt?: Timestamp;
  readonly searchPrefixes?: readonly string[];
}

export type NewRecipeDocument = Omit<RecipeDocument, 'publishedAt'> & {
  readonly publishedAt: FieldValue;
};
