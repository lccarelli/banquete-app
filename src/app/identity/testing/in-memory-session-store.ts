import { SessionStore } from '../application/ports/session-store';
import { Session } from '../domain/session';

export class InMemorySessionStore implements SessionStore {
  constructor(public stored: Session | null = null) {}

  async load(): Promise<Session | null> {
    return this.stored;
  }

  async save(session: Session): Promise<void> {
    this.stored = session;
  }

  async clear(): Promise<void> {
    this.stored = null;
  }
}
