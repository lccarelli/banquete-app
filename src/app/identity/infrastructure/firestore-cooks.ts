import { Injectable, inject } from '@angular/core';
import { doc, getDoc, runTransaction } from 'firebase/firestore';
import { FIRESTORE } from '@shared/infrastructure/firebase';
import { Cook, CookId, CookProfile } from '../domain/cook';
import { Username } from '../domain/username';
import { UsernameTaken } from '../domain/username-taken';
import { CookDocument, UsernameDocument } from './cook-document';

@Injectable({ providedIn: 'root' })
export class FirestoreCooks {
  private readonly firestore = inject(FIRESTORE);

  async find(id: string): Promise<Cook> {
    const snapshot = await getDoc(doc(this.firestore, 'cooks', id));
    const document = snapshot.data() as CookDocument;
    return { ...document, id: id as CookId, username: document.username as Username };
  }

  async create(id: string, profile: CookProfile): Promise<Cook> {
    const cook: CookDocument = { ...profile, role: 'cook' };
    const usernameRef = doc(this.firestore, 'usernames', profile.username);
    await runTransaction(this.firestore, async (transaction) => {
      if ((await transaction.get(usernameRef)).exists()) {
        throw new UsernameTaken();
      }
      const claim: UsernameDocument = { cookId: id };
      transaction.set(usernameRef, claim);
      transaction.set(doc(this.firestore, 'cooks', id), cook);
    });
    return { ...profile, id: id as CookId, role: cook.role };
  }
}
