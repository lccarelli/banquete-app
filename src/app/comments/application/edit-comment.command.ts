import { Comment } from '../domain/comment';

export interface EditCommentCommand {
  readonly comment: Comment;
  readonly text: string;
}
