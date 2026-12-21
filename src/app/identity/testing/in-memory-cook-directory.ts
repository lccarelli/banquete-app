import { PublicProfile } from '../domain/cook';
import { CookDirectory } from '../domain/cook-directory';
import { Username } from '../domain/username';

export class InMemoryCookDirectory implements CookDirectory {
  constructor(private readonly profiles: readonly PublicProfile[] = []) {}

  async findByUsername(username: Username): Promise<PublicProfile | null> {
    return this.profiles.find((profile) => profile.username === username) ?? null;
  }
}
