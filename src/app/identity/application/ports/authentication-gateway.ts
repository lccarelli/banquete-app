import { Cook, CookProfile } from '../../domain/cook';

export abstract class AuthenticationGateway {
  abstract signIn(emailOrUsername: string, password: string): Promise<Cook>;
  abstract signUp(email: string, password: string, profile: CookProfile): Promise<Cook>;
  abstract sendPasswordReset(email: string): Promise<void>;
  abstract signOut(): Promise<void>;
  abstract restore(): Promise<Cook | null>;
}
