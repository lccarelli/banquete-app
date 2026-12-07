import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { RestoreSession } from '../application/restore-session.use-case';
import { FirebaseAuthenticationGateway } from './firebase-authentication-gateway';

export function provideIdentity(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: AuthenticationGateway, useClass: FirebaseAuthenticationGateway },
    provideAppInitializer(() => inject(RestoreSession).execute()),
  ]);
}
