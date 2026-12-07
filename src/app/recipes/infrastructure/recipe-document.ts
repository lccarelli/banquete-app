import { Timestamp } from 'firebase/firestore';
import { RecipeKind } from '../domain/recipe-kind';

export interface RecipeDocument {
  readonly kind: RecipeKind;
  readonly title: string;
  readonly note: string;
  readonly coverUrl?: string;
  readonly publishedAt: Timestamp;
  readonly author: {
    readonly id: string;
    readonly username: string;
    readonly displayName: string;
    readonly avatarUrl?: string;
  };
  readonly likeCount: number;
  readonly commentCount: number;
}
