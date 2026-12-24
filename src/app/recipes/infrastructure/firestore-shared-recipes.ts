import { Injectable, inject } from '@angular/core';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { readSignedInAuthor } from '@shared/infrastructure/signed-in-author';
import { RecipeId } from '../domain/recipe';
import { SharedRecipes } from '../domain/shared-recipes';

@Injectable()
export class FirestoreSharedRecipes implements SharedRecipes {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);

  async share(recipeId: RecipeId, recipientIds: readonly string[]): Promise<void> {
    const from = await readSignedInAuthor(this.firestore, this.auth);
    const share = { recipeId, from, sharedAt: serverTimestamp(), seen: false };
    await Promise.all(
      recipientIds.map((recipientId) =>
        setDoc(
          doc(this.firestore, 'cooks', recipientId, 'shared', `${recipeId}_${from.id}`),
          share,
        ),
      ),
    );
  }
}
