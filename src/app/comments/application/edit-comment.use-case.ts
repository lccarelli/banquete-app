import { Injectable, inject } from '@angular/core';
import { Comment } from '../domain/comment';
import { CommentRepository } from '../domain/comment-repository';
import { EditCommentCommand } from './edit-comment.command';
import { CurrentCook } from './ports/current-cook';

@Injectable({ providedIn: 'root' })
export class EditComment {
  private readonly comments = inject(CommentRepository);
  private readonly currentCook = inject(CurrentCook);

  async execute(command: EditCommentCommand): Promise<Comment> {
    const edited = command.comment.edit(command.text, this.currentCook.id(), new Date());
    if (edited !== command.comment) {
      await this.comments.update(edited);
    }
    return edited;
  }
}
