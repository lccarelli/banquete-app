import { CookRole } from '../domain/cook';

export interface CookDocument {
  readonly username: string;
  readonly displayName: string;
  readonly avatarUrl?: string;
  readonly role: CookRole;
}

export interface UsernameDocument {
  readonly cookId: string;
}
