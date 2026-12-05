import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { SessionStore } from '../application/ports/session-store';
import { Session } from '../domain/session';

const SESSION_KEY = 'banquete.session';

@Injectable()
export class PreferencesSessionStore implements SessionStore {
  async load(): Promise<Session | null> {
    const { value } = await Preferences.get({ key: SESSION_KEY });
    return value ? (JSON.parse(value) as Session) : null;
  }

  async save(session: Session): Promise<void> {
    await Preferences.set({ key: SESSION_KEY, value: JSON.stringify(session) });
  }

  async clear(): Promise<void> {
    await Preferences.remove({ key: SESSION_KEY });
  }
}
