import { Username } from './username';

export type CookId = string & { readonly brand: 'CookId' };

export type CookRole = 'cook' | 'admin';

export interface CookProfile {
  readonly username: Username;
  readonly displayName: string;
}

export interface PublicProfile extends CookProfile {
  readonly id: CookId;
  readonly bio?: string;
  readonly avatarUrl?: string;
}

export interface Cook extends PublicProfile {
  readonly role: CookRole;
}
