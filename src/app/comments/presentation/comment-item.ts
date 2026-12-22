import { Notice } from '@shared/presentation/notice';
import { Icon } from '@shared/presentation/icon';
import { RelativeDatePipe } from '@shared/presentation/relative-date.pipe';
import { DatePipe } from '@angular/common';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FormSubmission } from '@shared/presentation/form-submission';
import { EditComment } from '../application/edit-comment.use-case';
import { Comment } from '../domain/comment';
import { COMMENT_MAX_LENGTH } from '../domain/comment-text';

@Component({
  selector: 'app-comment-item',
  imports: [DatePipe, ReactiveFormsModule, RouterLink, Icon, Notice, RelativeDatePipe],
  templateUrl: './comment-item.html',
})
export class CommentItem {
  private readonly editComment = inject(EditComment);

  readonly comment = input.required<Comment>();
  readonly mine = input(false);
  readonly edited = output<Comment>();

  protected readonly maxLength = COMMENT_MAX_LENGTH;
  protected readonly editing = signal(false);
  protected readonly text = new FormControl('', { nonNullable: true });
  protected readonly submission = new FormSubmission();

  protected startEditing(): void {
    this.text.setValue(this.comment().text);
    this.editing.set(true);
  }

  protected cancel(): void {
    this.submission.errorMessage.set(null);
    this.editing.set(false);
  }

  protected save(): void {
    void this.submission.run(async () => {
      const comment = this.comment();
      this.edited.emit(await this.editComment.execute({ comment, text: this.text.value }));
      this.editing.set(false);
    });
  }
}
