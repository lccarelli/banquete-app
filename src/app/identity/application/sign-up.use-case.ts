import { Injectable, inject } from '@angular/core';
import { toUsername } from '../domain/username';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';
import { SignUpCommand } from './sign-up.command';

@Injectable({ providedIn: 'root' })
export class SignUp {
  private readonly authentication = inject(AuthenticationGateway);
  private readonly currentSession = inject(CurrentSession);

  async execute(command: SignUpCommand): Promise<void> {
    const profile = {
      username: toUsername(command.username),
      displayName: command.displayName.trim(),
    };
    const cook = await this.authentication.signUp(command.email.trim(), command.password, profile);
    this.currentSession.start(cook);
  }
}
