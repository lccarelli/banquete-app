import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';
import { FirebaseApp, FirebaseOptions, initializeApp } from 'firebase/app';
import {
  Auth,
  browserLocalPersistence,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  initializeAuth,
} from 'firebase/auth';
import { Firestore, connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore';
import { Functions, connectFunctionsEmulator, getFunctions } from 'firebase/functions';
import { FirebaseStorage, connectStorageEmulator, getStorage } from 'firebase/storage';

export interface FirebaseSettings {
  readonly options: FirebaseOptions;
  readonly useEmulators: boolean;
  readonly useFunctions: boolean;
}

export const FIREBASE_AUTH = new InjectionToken<Auth>('FirebaseAuth');
export const FIRESTORE = new InjectionToken<Firestore>('Firestore');
export const FIREBASE_STORAGE = new InjectionToken<FirebaseStorage>('FirebaseStorage');
export const FIREBASE_FUNCTIONS = new InjectionToken<Functions>('FirebaseFunctions');

const EMULATOR_HOST = 'localhost';
const AUTH_EMULATOR_PORT = 9099;
const FIRESTORE_EMULATOR_PORT = 8080;
const STORAGE_EMULATOR_PORT = 9199;
const FUNCTIONS_EMULATOR_PORT = 5001;

export function provideFirebase(settings: FirebaseSettings): EnvironmentProviders {
  const app = initializeApp(settings.options);
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  });
  const firestore = initializeFirestore(app, { ignoreUndefinedProperties: true });
  const storage = getStorage(app);
  if (settings.useEmulators) {
    connectAuthEmulator(auth, `http://${EMULATOR_HOST}:${AUTH_EMULATOR_PORT}`, {
      disableWarnings: true,
    });
    connectFirestoreEmulator(firestore, EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
    connectStorageEmulator(storage, EMULATOR_HOST, STORAGE_EMULATOR_PORT);
  }
  return makeEnvironmentProviders([
    { provide: FIREBASE_AUTH, useValue: auth },
    { provide: FIRESTORE, useValue: firestore },
    { provide: FIREBASE_STORAGE, useValue: storage },
    ...(settings.useFunctions ? [provideFunctions(app, settings.useEmulators)] : []),
  ]);
}

function provideFunctions(app: FirebaseApp, useEmulators: boolean) {
  const functions = getFunctions(app);
  if (useEmulators) {
    connectFunctionsEmulator(functions, EMULATOR_HOST, FUNCTIONS_EMULATOR_PORT);
  }
  return { provide: FIREBASE_FUNCTIONS, useValue: functions };
}
