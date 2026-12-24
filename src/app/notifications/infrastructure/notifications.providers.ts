import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { Notifications } from '../domain/notifications';
import { FirestoreNotifications } from './firestore-notifications';

export function provideNotifications(): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: Notifications, useClass: FirestoreNotifications }]);
}
