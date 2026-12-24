import { Component, OnInit, effect, inject, input, output, signal } from '@angular/core';
import { CommentItem } from './comment-item';
import { CommentsSheet } from './comments-sheet';
import { CommentsStore } from './comments.store';
import { QUICK_REPLIES } from './quick-replies';

@Component({
  selector: 'app-comments-section',
  imports: [CommentItem, CommentsSheet],
  providers: [CommentsStore],
  templateUrl: './comments-section.html',
})
export class CommentsSection implements OnInit {
  protected readonly store = inject(CommentsStore);

  readonly recipeId = input.required<string>();
  readonly myAvatarUrl = input<string | undefined>();
  readonly counted = output<number>();

  protected readonly sheet = signal<'reading' | 'writing' | null>(null);
  protected readonly draft = signal('');
  protected readonly quickReplies = QUICK_REPLIES;

  constructor() {
    effect(() => this.counted.emit(this.store.total()));
  }

  ngOnInit(): void {
    void this.store.open(this.recipeId());
  }

  open(writing = false, draft = ''): void {
    this.draft.set(draft);
    this.sheet.set(writing ? 'writing' : 'reading');
  }
}
