import { Injectable, inject } from '@angular/core';
import { doc, getDoc } from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { CurrentCook } from '../application/ports/current-cook';
import { Remover } from '../domain/remover';

@Injectable()
export class FirebaseCurrentCook implements CurrentCook {
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly firestore = inject(FIRESTORE);

  async asRemover(): Promise<Remover | null> {
    const id = this.auth.currentUser?.uid;
    if (!id) {
      return null;
    }
    const cook = await getDoc(doc(this.firestore, 'cooks', id));
    return { id, isAdmin: cook.get('role') === 'admin' };
  }
}
