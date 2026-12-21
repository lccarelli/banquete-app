import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { RestoreSession } from '../application/restore-session.use-case';
import { CookDirectory } from '../domain/cook-directory';
import { FirebaseAuthenticationGateway } from './firebase-authentication-gateway';
import { FirestoreCooks } from './firestore-cooks';

export function provideIdentity(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: AuthenticationGateway, useClass: FirebaseAuthenticationGateway },
    { provide: CookDirectory, useExisting: FirestoreCooks },
    provideAppInitializer(() => inject(RestoreSession).execute()),
  ]);
}
