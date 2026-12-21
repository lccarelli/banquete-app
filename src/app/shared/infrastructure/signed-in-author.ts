import { Auth } from 'firebase/auth';
import { Firestore, doc, getDoc } from 'firebase/firestore';

export interface SignedInAuthor {
  readonly id: string;
  readonly username: string;
  readonly displayName: string;
}

export function signedInCookId(auth: Auth): string {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('There is no signed-in cook');
  }
  return user.uid;
}

export async function readSignedInAuthor(
  firestore: Firestore,
  auth: Auth,
): Promise<SignedInAuthor> {
  const id = signedInCookId(auth);
  const cook = (await getDoc(doc(firestore, 'cooks', id))).data() as Omit<SignedInAuthor, 'id'>;
  return { id, username: cook.username, displayName: cook.displayName };
}
