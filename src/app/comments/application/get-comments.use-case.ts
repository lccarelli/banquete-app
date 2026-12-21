import { Injectable, inject } from '@angular/core';
import { CommentPage } from '../domain/comment-page';
import { CommentRepository } from '../domain/comment-repository';
import { GetCommentsQuery } from './get-comments.query';

@Injectable({ providedIn: 'root' })
export class GetComments {
  private readonly comments = inject(CommentRepository);

  execute(query: GetCommentsQuery): Promise<CommentPage> {
    return this.comments.findPage(query.recipeId, query.after);
  }
}
