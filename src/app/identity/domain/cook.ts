import { Username } from './username';

export type CookId = string & { readonly brand: 'CookId' };

export type CookRole = 'cook' | 'admin';

export interface CookProfile {
  readonly username: Username;
  readonly displayName: string;
}

export interface Cook extends CookProfile {
  readonly id: CookId;
  readonly avatarUrl?: string;
  readonly role: CookRole;
}
