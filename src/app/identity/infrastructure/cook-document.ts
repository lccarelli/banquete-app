import { CookRole } from '../domain/cook';

export interface CookDocument {
  readonly username: string;
  readonly displayName: string;
  readonly bio?: string;
  readonly avatarUrl?: string;
  readonly role: CookRole;
  readonly searchPrefixes?: readonly string[];
}

export interface UsernameDocument {
  readonly cookId: string;
}
