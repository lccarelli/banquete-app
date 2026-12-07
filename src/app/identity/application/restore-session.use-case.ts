import { Injectable, inject } from '@angular/core';
import { CurrentSession } from './current-session';
import { AuthenticationGateway } from './ports/authentication-gateway';

@Injectable({ providedIn: 'root' })
export class RestoreSession {
  private readonly authentication = inject(AuthenticationGateway);
  private readonly currentSession = inject(CurrentSession);

  async execute(): Promise<void> {
    const cook = await this.authentication.restore();
    if (cook) {
      this.currentSession.start(cook);
    }
  }
}
