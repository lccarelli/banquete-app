import { Injectable, inject } from '@angular/core';
import { CurrentSession } from './current-session';
import { SessionStore } from './ports/session-store';

@Injectable({ providedIn: 'root' })
export class SignOut {
  private readonly store = inject(SessionStore);
  private readonly currentSession = inject(CurrentSession);

  async execute(): Promise<void> {
    await this.store.clear();
    this.currentSession.end();
  }
}
