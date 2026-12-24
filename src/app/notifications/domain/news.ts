import { NotificationKind } from './notification';

export interface News {
  readonly kind: NotificationKind;
  readonly recipeId: string;
  readonly commentId?: string;
  readonly recipientIds?: readonly string[];
}

export function recipientsOf(news: News, actorId: string, recipeAuthorId: string): string[] {
  const recipients = news.kind === 'share' ? (news.recipientIds ?? []) : [recipeAuthorId];
  return [...new Set(recipients)].filter((id) => id !== actorId);
}
