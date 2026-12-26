import { Injectable, inject } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { signedInCookId } from '@shared/infrastructure/signed-in-author';
import { Cookbook, CookbookDraft, CookbookId } from '../domain/cookbook';
import { Cookbooks } from '../domain/cookbooks';
import { Recipe, RecipeId } from '../domain/recipe';
import { coverUrlsOf, hiddenAsNull } from './cookbook-covers';
import { FirestoreRecipeReader } from './firestore-recipe-reader';

const COVER_SIZE = 4;

interface CookbookDocument extends CookbookDraft {
  readonly ownerId: string;
}

@Injectable()
export class FirestoreCookbooks implements Cookbooks {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly reader = inject(FirestoreRecipeReader);

  async mine(): Promise<Cookbook[]> {
    const docs = await this.myCookbookDocs();
    return Promise.all(
      docs.map((snapshot) => this.toCookbook(snapshot.id, snapshot.data() as CookbookDocument)),
    );
  }

  async byId(id: CookbookId): Promise<Cookbook | null> {
    const snapshot = await hiddenAsNull(getDoc(this.cookbookRef(id)));
    return snapshot?.exists() ? this.toCookbook(id, snapshot.data() as CookbookDocument) : null;
  }

  async recipesOf(id: CookbookId): Promise<Recipe[]> {
    const recipes = await Promise.all(
      (await this.entryIds(id)).map((recipeId) => this.reader.byId(recipeId)),
    );
    return recipes.filter((recipe): recipe is Recipe => recipe !== null);
  }

  async containing(recipeId: RecipeId): Promise<CookbookId[]> {
    const docs = await this.myCookbookDocs();
    const found = await Promise.all(
      docs.map(async ({ id }) => (await getDoc(this.entryRef(id, recipeId))).exists() && id),
    );
    return found.filter((id) => id !== false) as CookbookId[];
  }

  async create(draft: CookbookDraft): Promise<CookbookId> {
    const ownerId = signedInCookId(this.auth);
    const created = await addDoc(collection(this.firestore, 'cookbooks'), {
      ...draft,
      ownerId,
      memberIds: [ownerId],
      createdAt: serverTimestamp(),
    });
    return created.id as CookbookId;
  }

  async remove(id: CookbookId): Promise<void> {
    const batch = writeBatch(this.firestore);
    (await this.entryIds(id)).forEach((recipeId) => batch.delete(this.entryRef(id, recipeId)));
    await batch.commit();
    await deleteDoc(this.cookbookRef(id));
  }

  async add(id: CookbookId, recipeId: RecipeId): Promise<void> {
    await setDoc(this.entryRef(id, recipeId), {
      addedBy: signedInCookId(this.auth),
      addedAt: serverTimestamp(),
    });
  }

  async take(id: CookbookId, recipeId: RecipeId): Promise<void> {
    await deleteDoc(this.entryRef(id, recipeId));
  }

  private async toCookbook(id: string, data: CookbookDocument): Promise<Cookbook> {
    const recipeIds = await this.entryIds(id);
    return {
      id: id as CookbookId,
      name: data.name,
      about: data.about,
      ownerId: data.ownerId,
      recipeCount: recipeIds.length,
      coverUrls: await coverUrlsOf(this.firestore, recipeIds.slice(0, COVER_SIZE)),
    };
  }

  private async myCookbookDocs() {
    const { docs } = await getDocs(
      query(
        collection(this.firestore, 'cookbooks'),
        where('memberIds', 'array-contains', signedInCookId(this.auth)),
        orderBy('createdAt', 'desc'),
      ),
    );
    return docs;
  }

  private async entryIds(id: string): Promise<string[]> {
    const { docs } = await getDocs(
      query(collection(this.cookbookRef(id), 'entries'), orderBy('addedAt', 'desc')),
    );
    return docs.map((entry) => entry.id);
  }

  private cookbookRef(id: string) {
    return doc(this.firestore, 'cookbooks', id);
  }

  private entryRef(id: string, recipeId: string) {
    return doc(this.firestore, 'cookbooks', id, 'entries', recipeId);
  }
}
