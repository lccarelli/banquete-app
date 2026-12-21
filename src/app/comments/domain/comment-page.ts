import { Comment } from './comment';

export type CommentCursor = { readonly brand: 'CommentCursor' };

export interface CommentPage {
  readonly comments: readonly Comment[];
  readonly next: CommentCursor | null;
}
