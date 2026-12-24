import { Injectable, inject } from '@angular/core';
import { DocumentSnapshot, doc, getDoc } from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { refreshAuthors } from '@shared/infrastructure/current-authors';
import { signedInCookId } from '@shared/infrastructure/signed-in-author';
import { Recipe, RecipeId } from '../domain/recipe';
import { RecipeDocument } from './recipe-document';
import { MyMarks, toRecipe } from './to-recipe';

const nullWhenHidden = (error: { code?: string }): null => {
  if (error.code === 'permission-denied') {
    return null;
  }
  throw error;
};

@Injectable({ providedIn: 'root' })
export class FirestoreRecipeReader {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);

  async byId(id: string): Promise<Recipe | null> {
    const snapshot = await getDoc(doc(this.firestore, 'recipes', id)).catch(nullWhenHidden);
    return snapshot?.exists() ? (await this.fromSnapshots([snapshot]))[0] : null;
  }

  async fromSnapshots(snapshots: readonly DocumentSnapshot[]): Promise<Recipe[]> {
    const documents = await refreshAuthors(
      this.firestore,
      snapshots.map((snapshot) => snapshot.data() as RecipeDocument),
    );
    return Promise.all(
      snapshots.map(async (snapshot, index) => {
        const id = snapshot.id as RecipeId;
        return toRecipe(id, documents[index], await this.marksOf(id));
      }),
    );
  }

  likeRef(id: RecipeId) {
    return doc(this.firestore, 'recipes', id, 'likes', signedInCookId(this.auth));
  }

  savedRef(id: RecipeId) {
    return doc(this.firestore, 'cooks', signedInCookId(this.auth), 'saved', id);
  }

  private async marksOf(id: RecipeId): Promise<MyMarks> {
    const [like, saved] = await Promise.all([getDoc(this.likeRef(id)), getDoc(this.savedRef(id))]);
    return { liked: like.exists(), saved: saved.exists() };
  }
}
