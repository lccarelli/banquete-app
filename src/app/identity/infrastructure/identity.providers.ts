import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { RestoreSession } from '../application/restore-session.use-case';
import { CookDirectory } from '../domain/cook-directory';
import { CookSearch } from '../domain/cook-search';
import { FirebaseAuthenticationGateway } from './firebase-authentication-gateway';
import { FirestoreCookSearch } from './firestore-cook-search';
import { FirestoreCooks } from './firestore-cooks';

export function provideIdentity(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: AuthenticationGateway, useClass: FirebaseAuthenticationGateway },
    { provide: CookDirectory, useExisting: FirestoreCooks },
    { provide: CookSearch, useClass: FirestoreCookSearch },
    provideAppInitializer(() => inject(RestoreSession).execute()),
  ]);
}
