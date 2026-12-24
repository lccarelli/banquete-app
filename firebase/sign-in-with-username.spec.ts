import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'firebase/functions';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startRulesTestEnvironment } from './rules-test-environment';

const app = initializeApp({ projectId: 'demo-banquete', apiKey: 'demo-key' }, 'username-sign-in');
const auth = getAuth(app);
const functions = getFunctions(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
connectFunctionsEmulator(functions, '127.0.0.1', 5001);
const signInWithUsername = httpsCallable<unknown, { token: string }>(
  functions,
  'signInWithUsername',
);

let environment: RulesTestEnvironment;

beforeAll(async () => {
  environment = await startRulesTestEnvironment();
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-banquete/accounts', {
    method: 'DELETE',
  });
  const { user } = await createUserWithEmailAndPassword(auth, 'ana@banquete.test', 'clave123');
  await environment.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'usernames', 'ana.cocina'), { cookId: user.uid });
  });
});

afterAll(async () => {
  await environment.cleanup();
  await deleteApp(app);
});

const failureOf = (data: unknown) =>
  signInWithUsername(data).then(
    () => null,
    (error: { code: string; message: string }) => `${error.code} ${error.message}`,
  );

describe('signing in with a username', () => {
  it('returns a session token without revealing the email', async () => {
    const { data } = await signInWithUsername({ username: ' Ana.Cocina ', password: 'clave123' });

    expect(data.token).toEqual(expect.any(String));
    expect(JSON.stringify(data)).not.toContain('ana@banquete.test');
  });

  it('answers the same for an unknown username and a wrong password', async () => {
    const unknown = await failureOf({ username: 'nadie', password: 'clave123' });
    const wrong = await failureOf({ username: 'ana.cocina', password: 'mala' });

    expect(unknown).toBe('functions/unauthenticated invalid-credentials [401]');
    expect(wrong).toBe(unknown);
  });

  it('rejects malformed requests the same way', async () => {
    const expected = 'functions/unauthenticated invalid-credentials [401]';

    expect(await failureOf({ username: 'ana/../x', password: 'clave123' })).toBe(expected);
    expect(await failureOf({ username: 'ana.cocina' })).toBe(expected);
    expect(await failureOf(null)).toBe(expected);
  });
});
