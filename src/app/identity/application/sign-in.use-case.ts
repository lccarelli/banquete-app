import { Injectable, inject } from '@angular/core';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';
import { SignInCommand } from './sign-in.command';

@Injectable({ providedIn: 'root' })
export class SignIn {
  private readonly authentication = inject(AuthenticationGateway);
  private readonly currentSession = inject(CurrentSession);

  async execute(command: SignInCommand): Promise<void> {
    const cook = await this.authentication.signIn(command.emailOrUsername.trim(), command.password);
    this.currentSession.start(cook);
  }
}
