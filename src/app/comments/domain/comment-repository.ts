import { Comment } from './comment';
import { CommentCursor, CommentPage } from './comment-page';

export abstract class CommentRepository {
  abstract findPage(recipeId: string, after: CommentCursor | null): Promise<CommentPage>;
  abstract count(recipeId: string): Promise<number>;
  abstract add(recipeId: string, text: string): Promise<Comment>;
  abstract update(comment: Comment): Promise<void>;
}
