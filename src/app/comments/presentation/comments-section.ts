import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { CommentItem } from './comment-item';
import { CommentsSheet } from './comments-sheet';
import { CommentsStore } from './comments.store';

const PREVIEW = 2;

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

  protected readonly sheet = signal<'reading' | 'writing' | null>(null);
  protected readonly preview = computed(() => this.store.comments().slice(0, PREVIEW));

  ngOnInit(): void {
    void this.store.open(this.recipeId());
  }

  open(writing = false): void {
    this.sheet.set(writing ? 'writing' : 'reading');
  }
}
