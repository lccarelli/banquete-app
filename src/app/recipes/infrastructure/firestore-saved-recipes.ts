import { Injectable, inject } from '@angular/core';
import {
  QueryDocumentSnapshot,
  collection,
  deleteDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
} from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { signedInCookId } from '@shared/infrastructure/signed-in-author';
import { Recipe, RecipeId } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { SavedRecipes } from '../domain/saved-recipes';
import { FirestoreRecipeReader } from './firestore-recipe-reader';

const PAGE_SIZE = 10;

@Injectable()
export class FirestoreSavedRecipes implements SavedRecipes {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly reader = inject(FirestoreRecipeReader);

  async findPage(after: FeedCursor | null): Promise<RecipePage> {
    const cursor = after ? [startAfter(after as unknown as QueryDocumentSnapshot)] : [];
    const savedQuery = query(
      collection(this.firestore, 'cooks', signedInCookId(this.auth), 'saved'),
      orderBy('savedAt', 'desc'),
      ...cursor,
      limit(PAGE_SIZE + 1),
    );
    const { docs } = await getDocs(savedQuery);
    const pageDocs = docs.slice(0, PAGE_SIZE);
    const recipes = await Promise.all(pageDocs.map((saved) => this.reader.byId(saved.id)));
    return {
      recipes: recipes.filter((recipe): recipe is Recipe => recipe !== null),
      next: docs.length > PAGE_SIZE ? (pageDocs.at(-1) as unknown as FeedCursor) : null,
    };
  }

  async add(id: RecipeId): Promise<void> {
    await setDoc(this.reader.savedRef(id), { savedAt: serverTimestamp() });
  }

  async remove(id: RecipeId): Promise<void> {
    await deleteDoc(this.reader.savedRef(id));
  }
}
