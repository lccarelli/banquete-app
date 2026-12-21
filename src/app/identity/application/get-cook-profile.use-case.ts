import { Injectable, inject } from '@angular/core';
import { PublicProfile } from '../domain/cook';
import { CookDirectory } from '../domain/cook-directory';
import { CookNotFound } from '../domain/cook-not-found';
import { toUsername } from '../domain/username';
import { GetCookProfileQuery } from './get-cook-profile.query';

@Injectable({ providedIn: 'root' })
export class GetCookProfile {
  private readonly cooks = inject(CookDirectory);

  async execute(query: GetCookProfileQuery): Promise<PublicProfile> {
    const profile = await this.cooks.findByUsername(toUsername(query.username));
    if (!profile) {
      throw new CookNotFound();
    }
    return profile;
  }
}
