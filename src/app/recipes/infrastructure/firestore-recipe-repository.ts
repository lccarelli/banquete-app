import { Injectable, inject } from '@angular/core';
import {
  QueryConstraint,
  QueryDocumentSnapshot,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { readSignedInAuthor, signedInCookId } from '@shared/infrastructure/signed-in-author';
import { FeedOrder } from '../domain/feed-order';
import { NewRecipe } from '../domain/new-recipe';
import { Recipe, RecipeId } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';
import { RecipePhotoStorage } from './recipe-photo-storage';
import { RecipeDocument } from './recipe-document';
import { toRecipe } from './to-recipe';
import { toRecipeDocument } from './to-recipe-document';

const PAGE_SIZE = 10;

const SORT_FIELDS: Record<FeedOrder, keyof RecipeDocument> = {
  newest: 'publishedAt',
  'most-liked': 'likeCount',
};

const nullWhenHidden = (error: { code?: string }): null => {
  if (error.code === 'permission-denied') {
    return null;
  }
  throw error;
};

@Injectable()
export class FirestoreRecipeRepository implements RecipeRepository {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly photoStorage = inject(RecipePhotoStorage);

  findFeedPage(order: FeedOrder, after: FeedCursor | null): Promise<RecipePage> {
    return this.findPage([orderBy(SORT_FIELDS[order], 'desc')], after);
  }

  findByAuthor(username: string, after: FeedCursor | null): Promise<RecipePage> {
    const byAuthor = [where('author.username', '==', username), orderBy('publishedAt', 'desc')];
    return this.findPage(byAuthor, after);
  }

  private async findPage(
    constraints: QueryConstraint[],
    after: FeedCursor | null,
  ): Promise<RecipePage> {
    const cursor = after ? [startAfter(after as unknown as QueryDocumentSnapshot)] : [];
    const pageQuery = query(
      collection(this.firestore, 'recipes'),
      where('removed', '==', false),
      ...constraints,
      ...cursor,
      limit(PAGE_SIZE + 1),
    );
    const { docs } = await getDocs(pageQuery);
    const pageDocs = docs.slice(0, PAGE_SIZE);
    const likedFlags = await Promise.all(pageDocs.map((snapshot) => this.isLikedByMe(snapshot.id)));
    return {
      recipes: pageDocs.map((snapshot, index) =>
        toRecipe(snapshot.id, snapshot.data() as RecipeDocument, likedFlags[index]),
      ),
      next: docs.length > PAGE_SIZE ? (pageDocs.at(-1) as unknown as FeedCursor) : null,
    };
  }

  async findById(id: RecipeId): Promise<Recipe | null> {
    const snapshot = await getDoc(doc(this.firestore, 'recipes', id)).catch(nullWhenHidden);
    if (!snapshot?.exists()) {
      return null;
    }
    return toRecipe(id, snapshot.data() as RecipeDocument, await this.isLikedByMe(id));
  }

  async publish(recipe: NewRecipe): Promise<RecipeId> {
    const author = await readSignedInAuthor(this.firestore, this.auth);
    const reference = doc(collection(this.firestore, 'recipes'));
    const photoUrls = await this.photoStorage.upload(author.id, reference.id, recipe.photos);
    await setDoc(reference, toRecipeDocument(recipe, author, photoUrls));
    return reference.id as RecipeId;
  }

  async remove(id: RecipeId): Promise<void> {
    await updateDoc(doc(this.firestore, 'recipes', id), {
      removed: true,
      removedAt: serverTimestamp(),
    });
  }

  async addLike(id: RecipeId): Promise<void> {
    const batch = writeBatch(this.firestore);
    batch.set(this.likeRef(id), { likedAt: serverTimestamp() });
    batch.update(doc(this.firestore, 'recipes', id), { likeCount: increment(1) });
    await batch.commit();
  }

  async removeLike(id: RecipeId): Promise<void> {
    const batch = writeBatch(this.firestore);
    batch.delete(this.likeRef(id));
    batch.update(doc(this.firestore, 'recipes', id), { likeCount: increment(-1) });
    await batch.commit();
  }

  private async isLikedByMe(id: string): Promise<boolean> {
    return (await getDoc(this.likeRef(id))).exists();
  }

  private likeRef(id: string) {
    return doc(this.firestore, 'recipes', id, 'likes', signedInCookId(this.auth));
  }
}
