import { Injectable, inject } from '@angular/core';
import {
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
  writeBatch,
} from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { FeedOrder } from '../domain/feed-order';
import { NewRecipe } from '../domain/new-recipe';
import { RecipeId } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';
import { RecipePhotoStorage } from './recipe-photo-storage';
import { AuthorDocument, RecipeDocument } from './recipe-document';
import { toRecipe } from './to-recipe';
import { toRecipeDocument } from './to-recipe-document';

const PAGE_SIZE = 10;

const SORT_FIELDS: Record<FeedOrder, keyof RecipeDocument> = {
  newest: 'publishedAt',
  'most-liked': 'likeCount',
};

@Injectable()
export class FirestoreRecipeRepository implements RecipeRepository {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);
  private readonly photoStorage = inject(RecipePhotoStorage);

  async findFeedPage(order: FeedOrder, after: FeedCursor | null): Promise<RecipePage> {
    const cursor = after ? [startAfter(after as unknown as QueryDocumentSnapshot)] : [];
    const feedQuery = query(
      collection(this.firestore, 'recipes'),
      orderBy(SORT_FIELDS[order], 'desc'),
      ...cursor,
      limit(PAGE_SIZE + 1),
    );
    const { docs } = await getDocs(feedQuery);
    const pageDocs = docs.slice(0, PAGE_SIZE);
    const likedFlags = await Promise.all(pageDocs.map((snapshot) => this.isLikedByMe(snapshot.id)));
    return {
      recipes: pageDocs.map((snapshot, index) =>
        toRecipe(snapshot.id, snapshot.data() as RecipeDocument, likedFlags[index]),
      ),
      next: docs.length > PAGE_SIZE ? (pageDocs.at(-1) as unknown as FeedCursor) : null,
    };
  }

  async publish(recipe: NewRecipe): Promise<RecipeId> {
    const author = await this.signedInAuthor();
    const reference = doc(collection(this.firestore, 'recipes'));
    const photoUrls = await this.photoStorage.upload(author.id, reference.id, recipe.photos);
    await setDoc(reference, toRecipeDocument(recipe, author, photoUrls));
    return reference.id as RecipeId;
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
    return doc(this.firestore, 'recipes', id, 'likes', this.signedInCookId());
  }

  private async signedInAuthor(): Promise<AuthorDocument> {
    const id = this.signedInCookId();
    const cook = (await getDoc(doc(this.firestore, 'cooks', id))).data() as AuthorDocument;
    return { id, username: cook.username, displayName: cook.displayName };
  }

  private signedInCookId(): string {
    const user = this.auth.currentUser;
    if (!user) {
      throw new Error('There is no signed-in cook');
    }
    return user.uid;
  }
}
