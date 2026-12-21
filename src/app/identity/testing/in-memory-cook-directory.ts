import { CookId, PublicProfile } from '../domain/cook';
import { CookDirectory, EditableProfile } from '../domain/cook-directory';
import { ProfileChanges } from '../domain/profile-changes';
import { Username } from '../domain/username';

export class InMemoryCookDirectory implements CookDirectory {
  readonly updates: { id: CookId; changes: ProfileChanges }[] = [];

  constructor(private readonly profiles: readonly PublicProfile[] = []) {}

  async findByUsername(username: Username): Promise<PublicProfile | null> {
    return this.profiles.find((profile) => profile.username === username) ?? null;
  }

  async update(id: CookId, changes: ProfileChanges): Promise<EditableProfile> {
    this.updates.push({ id, changes });
    const avatarUrl = changes.avatar ? `https://fotos.test/${id}` : undefined;
    return { displayName: changes.displayName, bio: changes.bio, avatarUrl };
  }
}
