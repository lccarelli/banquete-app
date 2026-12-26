import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { Cook, CookId, CookProfile } from '../domain/cook';
import { InvalidCredentials } from '../domain/invalid-credentials';
import { Username } from '../domain/username';

export const LAURA: Cook = {
  id: 'cook-1' as CookId,
  username: 'laura' as Username,
  displayName: 'Laura Carelli',
  role: 'cook',
};

export class FakeAuthenticationGateway implements AuthenticationGateway {
  readonly accounts = new Map<string, { password: string; cook: Cook }>();
  readonly passwordResets: string[] = [];
  signedIn: Cook | null = null;

  async signIn(emailOrUsername: string, password: string): Promise<Cook> {
    const account =
      this.accounts.get(emailOrUsername) ??
      [...this.accounts.values()].find(({ cook }) => cook.username === emailOrUsername);
    if (account?.password !== password) {
      throw new InvalidCredentials();
    }
    this.signedIn = account.cook;
    return account.cook;
  }

  async signUp(email: string, password: string, profile: CookProfile): Promise<Cook> {
    const cook: Cook = { ...profile, id: `cook-${email}` as CookId, role: 'cook' };
    this.accounts.set(email, { password, cook });
    this.signedIn = cook;
    return cook;
  }

  async sendPasswordReset(email: string): Promise<void> {
    this.passwordResets.push(email);
  }

  async signOut(): Promise<void> {
    this.signedIn = null;
  }

  async restore(): Promise<Cook | null> {
    return this.signedIn;
  }
}
