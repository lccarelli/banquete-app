import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { defineString } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';

const webApiKey = defineString('WEB_API_KEY');
const USERNAME = /^[a-z0-9_.]{3,30}$/;
const app = initializeApp();

const invalidCredentials = () => new HttpsError('unauthenticated', 'invalid-credentials');

interface Credentials {
  readonly username?: unknown;
  readonly password?: unknown;
}

function identityToolkitUrl(): string {
  const emulator = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const host = emulator ? `http://${emulator}/` : 'https://';
  return `${host}identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${webApiKey.value()}`;
}

async function passwordMatches(email: string, password: string): Promise<boolean> {
  const response = await fetch(identityToolkitUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: false }),
  });
  return response.ok;
}

async function emailOf(username: string): Promise<{ cookId: string; email: string } | null> {
  const entry = await getFirestore(app).doc(`usernames/${username}`).get();
  const cookId = entry.get('cookId') as string | undefined;
  if (!cookId) {
    return null;
  }
  const { email } = await getAuth(app).getUser(cookId);
  return email ? { cookId, email } : null;
}

export const signInWithUsername = onCall(async (request): Promise<{ token: string }> => {
  const { username, password } = (request.data ?? {}) as Credentials;
  const handle = typeof username === 'string' ? username.trim().toLowerCase() : '';
  if (!USERNAME.test(handle) || typeof password !== 'string') {
    throw invalidCredentials();
  }
  const account = await emailOf(handle).catch(() => null);
  if (!account || !(await passwordMatches(account.email, password))) {
    throw invalidCredentials();
  }
  return { token: await getAuth(app).createCustomToken(account.cookId) };
});
