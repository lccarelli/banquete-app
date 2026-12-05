import { Injectable, inject } from '@angular/core';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';
import { SessionStore } from './ports/session-store';
import { SignInCommand } from './sign-in.command';

@Injectable({ providedIn: 'root' })
export class SignIn {
  private readonly authentication = inject(AuthenticationGateway);
  private readonly store = inject(SessionStore);
  private readonly currentSession = inject(CurrentSession);

  async execute(command: SignInCommand): Promise<void> {
    const session = await this.authentication.signIn(command.identifier.trim(), command.password);
    await this.store.save(session);
    this.currentSession.start(session);
  }
}
