import { CookId, PublicProfile } from './cook';
import { ProfileChanges } from './profile-changes';
import { Username } from './username';

export type EditableProfile = Pick<PublicProfile, 'displayName' | 'bio' | 'avatarUrl'>;

export abstract class CookDirectory {
  abstract findByUsername(username: Username): Promise<PublicProfile | null>;
  abstract update(id: CookId, changes: ProfileChanges): Promise<EditableProfile>;
}
