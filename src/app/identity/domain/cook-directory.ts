import { PublicProfile } from './cook';
import { Username } from './username';

export abstract class CookDirectory {
  abstract findByUsername(username: Username): Promise<PublicProfile | null>;
}
