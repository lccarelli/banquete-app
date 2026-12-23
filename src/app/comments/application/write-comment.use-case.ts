import { Injectable, inject } from '@angular/core';
import { Comment } from '../domain/comment';
import { CommentRepository } from '../domain/comment-repository';
import { toCommentText } from '../domain/comment-text';
import { CommentActivity } from './ports/comment-activity';
import { WriteCommentCommand } from './write-comment.command';

@Injectable({ providedIn: 'root' })
export class WriteComment {
  private readonly comments = inject(CommentRepository);
  private readonly activity = inject(CommentActivity);

  async execute(command: WriteCommentCommand): Promise<Comment> {
    const comment = await this.comments.add(command.recipeId, toCommentText(command.text));
    void this.activity.commented(command.recipeId, comment.id).catch(() => undefined);
    return comment;
  }
}
