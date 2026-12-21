import { Injectable, inject } from '@angular/core';
import { CookDirectory } from '../domain/cook-directory';
import { toProfileChanges } from '../domain/profile-changes';
import { CurrentSession } from './current-session';
import { UpdateMyProfileCommand } from './update-my-profile.command';

@Injectable({ providedIn: 'root' })
export class UpdateMyProfile {
  private readonly cooks = inject(CookDirectory);
  private readonly session = inject(CurrentSession);

  async execute(command: UpdateMyProfileCommand): Promise<void> {
    const cook = this.session.cook();
    if (!cook) {
      throw new Error('There is no signed-in cook');
    }
    const updated = await this.cooks.update(cook.id, toProfileChanges(command));
    this.session.start({ ...cook, ...updated, avatarUrl: updated.avatarUrl ?? cook.avatarUrl });
  }
}
