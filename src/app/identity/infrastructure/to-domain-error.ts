import { FirebaseError } from 'firebase/app';
import { EmailAlreadyRegistered } from '../domain/email-already-registered';
import { InvalidCredentials } from '../domain/invalid-credentials';
import { WeakPassword } from '../domain/weak-password';

const ERRORS_BY_CODE: Record<string, () => Error> = {
  'auth/invalid-credential': () => new InvalidCredentials(),
  'auth/invalid-email': () => new InvalidCredentials(),
  'auth/user-not-found': () => new InvalidCredentials(),
  'auth/wrong-password': () => new InvalidCredentials(),
  'functions/unauthenticated': () => new InvalidCredentials(),
  'auth/email-already-in-use': () => new EmailAlreadyRegistered(),
  'auth/weak-password': () => new WeakPassword(),
};

export function toDomainError(error: unknown): unknown {
  const translate = error instanceof FirebaseError ? ERRORS_BY_CODE[error.code] : undefined;
  return translate ? translate() : error;
}
