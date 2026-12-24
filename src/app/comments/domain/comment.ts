import { CommentNotYours } from './comment-not-yours';
import { toCommentText } from './comment-text';

export type CommentId = string & { readonly brand: 'CommentId' };

export interface CommentAuthor {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
}

export class Comment {
  constructor(
    readonly id: CommentId,
    readonly recipeId: string,
    readonly author: CommentAuthor,
    readonly text: string,
    readonly writtenAt: Date,
    readonly editedAt: Date | null,
  ) {}

  isWrittenBy(cookId: string | null): boolean {
    return this.author.id === cookId;
  }

  edit(rawText: string, editorId: string | null, now: Date): Comment {
    if (!this.isWrittenBy(editorId)) {
      throw new CommentNotYours();
    }
    const text = toCommentText(rawText);
    if (text === this.text) {
      return this;
    }
    return new Comment(this.id, this.recipeId, this.author, text, this.writtenAt, now);
  }
}
