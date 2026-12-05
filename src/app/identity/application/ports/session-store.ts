import { Session } from '../../domain/session';

export abstract class SessionStore {
  abstract load(): Promise<Session | null>;
  abstract save(session: Session): Promise<void>;
  abstract clear(): Promise<void>;
}
