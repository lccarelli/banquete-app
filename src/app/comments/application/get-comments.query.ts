import { CommentCursor } from '../domain/comment-page';

export interface GetCommentsQuery {
  readonly recipeId: string;
  readonly after: CommentCursor | null;
}
