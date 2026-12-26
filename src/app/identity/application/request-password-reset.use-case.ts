import { Injectable, inject } from '@angular/core';
import { AuthenticationGateway } from './ports/authentication-gateway';

@Injectable({ providedIn: 'root' })
export class RequestPasswordReset {
  private readonly authentication = inject(AuthenticationGateway);

  execute(email: string): Promise<void> {
    return this.authentication.sendPasswordReset(email.trim());
  }
}
