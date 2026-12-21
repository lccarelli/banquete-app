import { Injectable, inject } from '@angular/core';
import { Comment } from '../domain/comment';
import { CommentRepository } from '../domain/comment-repository';
import { toCommentText } from '../domain/comment-text';
import { WriteCommentCommand } from './write-comment.command';

@Injectable({ providedIn: 'root' })
export class WriteComment {
  private readonly comments = inject(CommentRepository);

  async execute(command: WriteCommentCommand): Promise<Comment> {
    return this.comments.add(command.recipeId, toCommentText(command.text));
  }
}
