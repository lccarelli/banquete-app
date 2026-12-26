import { FieldValue, Timestamp } from 'firebase/firestore';
import { PhotoCredit } from '../domain/photo-credit';
import { RecipeBody } from '../domain/recipe-body';
import { StepDocument, StepPhotoFields } from './step-photo-documents';

export interface AuthorDocument {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
}

export interface RecipeDocument extends Omit<RecipeBody, 'steps'>, StepPhotoFields {
  readonly steps: readonly StepDocument[];
  readonly photoUrls: readonly string[];
  readonly photoCredits?: readonly PhotoCredit[];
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
