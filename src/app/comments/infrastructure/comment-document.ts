import { Timestamp } from 'firebase/firestore';
import { CommentAuthor } from '../domain/comment';

export interface CommentDocument {
  readonly text: string;
  readonly author: CommentAuthor;
  readonly writtenAt: Timestamp | null;
  readonly editedAt?: Timestamp;
}
