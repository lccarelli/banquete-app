import { Injectable, inject } from '@angular/core';
import { CurrentSession } from './current-session';
import { SessionStore } from './ports/session-store';

@Injectable({ providedIn: 'root' })
export class RestoreSession {
  private readonly store = inject(SessionStore);
  private readonly currentSession = inject(CurrentSession);

  async execute(): Promise<void> {
    const session = await this.store.load();
    if (session) {
      this.currentSession.start(session);
    }
  }
}
