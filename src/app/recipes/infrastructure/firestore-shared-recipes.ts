import { Injectable, inject } from '@angular/core';
import {
  QueryDocumentSnapshot,
  Timestamp,
  collection,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { readSignedInAuthor, signedInCookId } from '@shared/infrastructure/signed-in-author';
import { Author } from '../domain/author';
import { RecipeId } from '../domain/recipe';
import { FeedCursor } from '../domain/recipe-page';
import { SharedRecipe, SharedRecipePage } from '../domain/shared-recipe';
import { SharedRecipes } from '../domain/shared-recipes';
import { FirestoreRecipeReader } from './firestore-recipe-reader';

const PAGE_SIZE = 10;

interface ShareDocument {
  readonly recipeId: string;
  readonly from: Author;
  readonly sharedAt: Timestamp;
  readonly seen: boolean;
}

@Injectable()
export class FirestoreSharedRecipes implements SharedRecipes {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly reader = inject(FirestoreRecipeReader);

  async share(recipeId: RecipeId, recipientIds: readonly string[]): Promise<void> {
    const from = await readSignedInAuthor(this.firestore, this.auth);
    const share = { recipeId, from, sharedAt: serverTimestamp(), seen: false };
    await Promise.all(
      recipientIds.map((recipientId) =>
        setDoc(doc(this.firestore, 'cooks', recipientId, 'shared', recipeId), share),
      ),
    );
  }

  async findPage(after: FeedCursor | null): Promise<SharedRecipePage> {
    const cursor = after ? [startAfter(after as unknown as QueryDocumentSnapshot)] : [];
    const page = query(this.inbox(), orderBy('sharedAt', 'desc'), ...cursor, limit(PAGE_SIZE + 1));
    const { docs } = await getDocs(page);
    const pageDocs = docs.slice(0, PAGE_SIZE);
    const shares = await Promise.all(
      pageDocs.map((snapshot) => this.toShare(snapshot.data() as ShareDocument)),
    );
    return {
      shares: shares.filter((share): share is SharedRecipe => share !== null),
      next: docs.length > PAGE_SIZE ? (pageDocs.at(-1) as unknown as FeedCursor) : null,
    };
  }

  async countUnseen(): Promise<number> {
    const unseen = await getCountFromServer(this.unseen());
    return unseen.data().count;
  }

  async markAllSeen(): Promise<void> {
    const { docs } = await getDocs(this.unseen());
    await Promise.all(docs.map((snapshot) => updateDoc(snapshot.ref, { seen: true })));
  }

  private inbox() {
    return collection(this.firestore, 'cooks', signedInCookId(this.auth), 'shared');
  }

  private unseen() {
    return query(this.inbox(), where('seen', '==', false));
  }

  private async toShare(share: ShareDocument): Promise<SharedRecipe | null> {
    const recipe = await this.reader.byId(share.recipeId);
    return (
      recipe && { recipe, from: share.from, sharedAt: share.sharedAt.toDate(), seen: share.seen }
    );
  }
}
