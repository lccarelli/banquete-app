import { Injectable, inject, signal } from '@angular/core';
import { FormSubmission } from '@shared/presentation/form-submission';
import { CountComments } from '../application/count-comments.use-case';
import { GetComments } from '../application/get-comments.use-case';
import { CurrentCook } from '../application/ports/current-cook';
import { WriteComment } from '../application/write-comment.use-case';
import { Comment } from '../domain/comment';
import { CommentCursor } from '../domain/comment-page';

@Injectable()
export class CommentsStore {
  private readonly getComments = inject(GetComments);
  private readonly countComments = inject(CountComments);
  private readonly writeComment = inject(WriteComment);
  private readonly currentCook = inject(CurrentCook);

  private recipeId = '';
  private next: CommentCursor | null = null;
  private readonly commentList = signal<readonly Comment[]>([]);

  readonly comments = this.commentList.asReadonly();
  readonly total = signal(0);
  readonly hasMore = signal(false);
  readonly loading = signal(false);
  readonly loadFailed = signal(false);
  readonly writing = new FormSubmission();

  async open(recipeId: string): Promise<void> {
    this.recipeId = recipeId;
    this.next = null;
    this.commentList.set([]);
    await Promise.all([this.loadMore(), this.countAll()]);
  }

  async loadMore(): Promise<void> {
    this.loading.set(true);
    this.loadFailed.set(false);
    try {
      const page = await this.getComments.execute({ recipeId: this.recipeId, after: this.next });
      this.commentList.update((comments) => [...comments, ...page.comments]);
      this.next = page.next;
      this.hasMore.set(page.next !== null);
    } catch {
      this.loadFailed.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  async write(text: string): Promise<boolean> {
    let written = false;
    await this.writing.run(async () => {
      const comment = await this.writeComment.execute({ recipeId: this.recipeId, text });
      this.commentList.update((comments) => [comment, ...comments]);
      this.total.update((total) => total + 1);
      written = true;
    });
    return written;
  }

  isMine(comment: Comment): boolean {
    return comment.isWrittenBy(this.currentCook.id());
  }

  replace(updated: Comment): void {
    this.commentList.update((comments) => comments.map((c) => (c.id === updated.id ? updated : c)));
  }

  private async countAll(): Promise<void> {
    this.total.set(await this.countComments.execute({ recipeId: this.recipeId }).catch(() => 0));
  }
}
