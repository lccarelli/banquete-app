import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { Icon } from '@shared/presentation/icon';
import { Notice } from '@shared/presentation/notice';
import { CommentComposer } from './comment-composer';
import { CommentItem } from './comment-item';
import { CommentsStore } from './comments.store';
import { followVisibleViewport } from './visible-viewport';

@Component({
  selector: 'app-comments-sheet',
  imports: [Icon, Notice, CommentItem, CommentComposer],
  templateUrl: './comments-sheet.html',
})
export class CommentsSheet {
  protected readonly store = inject(CommentsStore);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly composer = viewChild.required(CommentComposer);

  readonly myAvatarUrl = input<string | undefined>();
  readonly writing = input(false);
  readonly draft = input('');
  readonly closed = output<void>();

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      destroyRef.onDestroy(followVisibleViewport(dialog));
      dialog.showModal();
      if (this.draft()) {
        this.composer().start(this.draft());
      } else if (this.writing()) {
        this.composer().focus();
      }
    });
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }
}
