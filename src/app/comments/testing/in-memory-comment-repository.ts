import { Comment, CommentId } from '../domain/comment';
import { CommentCursor, CommentPage } from '../domain/comment-page';
import { CommentRepository } from '../domain/comment-repository';

export class InMemoryCommentRepository implements CommentRepository {
  readonly updated: Comment[] = [];

  constructor(public comments: Comment[] = []) {}

  async findPage(recipeId: string, after: CommentCursor | null): Promise<CommentPage> {
    return { comments: this.comments.filter((c) => c.recipeId === recipeId), next: after };
  }

  async count(recipeId: string): Promise<number> {
    return this.comments.filter((comment) => comment.recipeId === recipeId).length;
  }

  async add(recipeId: string, text: string): Promise<Comment> {
    const id = `comment-${this.comments.length + 1}` as CommentId;
    const author = { id: 'cook-ana', username: 'ana.cocina', displayName: 'Ana' };
    const comment = new Comment(id, recipeId, author, text, new Date(), null);
    this.comments = [comment, ...this.comments];
    return comment;
  }

  async update(comment: Comment): Promise<void> {
    this.updated.push(comment);
  }
}
