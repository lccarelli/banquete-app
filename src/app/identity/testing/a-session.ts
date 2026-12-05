import { CookId } from '../domain/cook';
import { Session } from '../domain/session';

export function aSession(): Session {
  return {
    token: 'token-de-prueba',
    cook: { id: 'cook-1' as CookId, username: 'laura', displayName: 'Laura Carelli', role: 'cook' },
  };
}
