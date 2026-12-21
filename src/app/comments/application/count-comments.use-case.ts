import { Injectable, inject } from '@angular/core';
import { CommentRepository } from '../domain/comment-repository';
import { CountCommentsQuery } from './count-comments.query';

@Injectable({ providedIn: 'root' })
export class CountComments {
  private readonly comments = inject(CommentRepository);

  execute(query: CountCommentsQuery): Promise<number> {
    return this.comments.count(query.recipeId);
  }
}
