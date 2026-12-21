import { Comment, CommentId } from '../domain/comment';
import { CommentDocument } from './comment-document';

export function toComment(id: string, recipeId: string, document: CommentDocument): Comment {
  return new Comment(
    id as CommentId,
    recipeId,
    document.author,
    document.text,
    document.writtenAt?.toDate() ?? new Date(),
    document.editedAt?.toDate() ?? null,
  );
}
