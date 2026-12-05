export type CookId = string & { readonly brand: 'CookId' };

export type CookRole = 'cook' | 'admin';

export interface Cook {
  readonly id: CookId;
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
  readonly role: CookRole;
}
