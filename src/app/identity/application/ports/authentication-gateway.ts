import { Session } from '../../domain/session';

export abstract class AuthenticationGateway {
  abstract signIn(identifier: string, password: string): Promise<Session>;
}
