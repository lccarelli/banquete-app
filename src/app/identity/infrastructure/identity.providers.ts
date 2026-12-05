import { EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { AuthenticationGateway } from '../application/ports/authentication-gateway';
import { SessionStore } from '../application/ports/session-store';
import { RestoreSession } from '../application/restore-session.use-case';
import { HttpAuthenticationGateway } from './http-authentication-gateway';
import { PreferencesSessionStore } from './preferences-session-store';

export function provideIdentity(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: AuthenticationGateway, useClass: HttpAuthenticationGateway },
    { provide: SessionStore, useClass: PreferencesSessionStore },
    provideAppInitializer(() => inject(RestoreSession).execute()),
  ]);
}
