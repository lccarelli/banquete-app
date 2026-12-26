import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { AppLock } from '../application/app-lock';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { Biometrics } from '../application/ports/biometrics';
import { LockPreference } from '../application/ports/lock-preference';
import { RestoreSession } from '../application/restore-session.use-case';
import { CookDirectory } from '../domain/cook-directory';
import { CookSearch } from '../domain/cook-search';
import { CapacitorBiometrics } from './capacitor-biometrics';
import { FirebaseAuthenticationGateway } from './firebase-authentication-gateway';
import { FirestoreCookSearch } from './firestore-cook-search';
import { FirestoreCooks } from './firestore-cooks';
import { LocalLockPreference } from './local-lock-preference';

export function provideIdentity(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: AuthenticationGateway, useClass: FirebaseAuthenticationGateway },
    { provide: CookDirectory, useExisting: FirestoreCooks },
    { provide: CookSearch, useClass: FirestoreCookSearch },
    { provide: Biometrics, useClass: CapacitorBiometrics },
    { provide: LockPreference, useClass: LocalLockPreference },
    provideAppInitializer(() => {
      const restoreSession = inject(RestoreSession);
      const appLock = inject(AppLock);
      return restoreSession.execute().then(() => appLock.start());
    }),
  ]);
}
