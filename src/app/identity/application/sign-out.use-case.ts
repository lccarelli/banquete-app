import { Injectable, inject } from '@angular/core';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';

@Injectable({ providedIn: 'root' })
export class SignOut {
  private readonly authentication = inject(AuthenticationGateway);
  private readonly currentSession = inject(CurrentSession);

  async execute(): Promise<void> {
    await this.authentication.signOut();
    this.currentSession.end();
  }
}
