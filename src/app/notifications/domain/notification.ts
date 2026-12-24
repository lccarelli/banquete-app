export type NotificationKind = 'comment' | 'like' | 'share';

export interface Actor {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
}

export interface Notification {
  readonly id: string;
  readonly kind: NotificationKind;
  readonly actor: Actor;
  readonly recipe: { readonly id: string; readonly title: string };
  readonly createdAt: Date;
  readonly read: boolean;
}
