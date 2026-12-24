import { PublicProfile } from './cook';

export abstract class CookSearch {
  abstract byName(words: readonly string[]): Promise<PublicProfile[]>;
}
