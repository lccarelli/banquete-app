import { Injectable, inject } from '@angular/core';
import { FIREBASE_AUTH } from '@shared/infrastructure/firebase';
import { CurrentCook } from '../application/ports/current-cook';

@Injectable()
export class FirebaseCurrentCook implements CurrentCook {
  private readonly auth = inject(FIREBASE_AUTH);

  id(): string | null {
    return this.auth.currentUser?.uid ?? null;
  }
}
