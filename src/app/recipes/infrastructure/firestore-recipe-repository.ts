import { Injectable, inject } from '@angular/core';
import {
  QueryConstraint,
  QueryDocumentSnapshot,
  collection,
  doc,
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
import { readSignedInAuthor } from '@shared/infrastructure/signed-in-author';
import { FeedFilter } from '../domain/feed-filter';
import { FeedOrder } from '../domain/feed-order';
import { NewRecipe } from '../domain/new-recipe';
import { Recipe, RecipeId } from '../domain/recipe';
import { FeedCursor, RecipePage } from '../domain/recipe-page';
import { RecipeEdit } from '../domain/recipe-edit';
import { RecipeRepository } from '../domain/recipe-repository';
import { RecipePhotoStorage } from './recipe-photo-storage';
import { FirestoreRecipeReader } from './firestore-recipe-reader';
import { RecipeDocument } from './recipe-document';
import { toRecipeDocument, toRecipeEditDocument } from './to-recipe-document';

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
  private readonly reader = inject(FirestoreRecipeReader);

  findFeedPage(filter: FeedFilter, after: FeedCursor | null): Promise<RecipePage> {
    const byKind = filter.kind ? [where('kind', '==', filter.kind)] : [];
    return this.findPage([...byKind, orderBy(SORT_FIELDS[filter.order], 'desc')], after);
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
    return {
      recipes: await this.reader.fromSnapshots(pageDocs),
      next: docs.length > PAGE_SIZE ? (pageDocs.at(-1) as unknown as FeedCursor) : null,
    };
  }

  findById(id: RecipeId): Promise<Recipe | null> {
    return this.reader.byId(id);
  }

  async publish(recipe: NewRecipe): Promise<RecipeId> {
    const author = await readSignedInAuthor(this.firestore, this.auth);
    const reference = doc(collection(this.firestore, 'recipes'));
    const [cover, steps] = await Promise.all([
      this.photoStorage.upload(author.id, reference.id, recipe.photos),
      this.photoStorage.uploadStepPhotos(author.id, reference.id, recipe.steps),
    ]);
    await setDoc(reference, toRecipeDocument(recipe, author, { cover, steps }));
    return reference.id as RecipeId;
  }

  async edit(id: RecipeId, edit: RecipeEdit): Promise<void> {
    const author = await readSignedInAuthor(this.firestore, this.auth);
    const [added, steps] = await Promise.all([
      this.photoStorage.upload(author.id, id, edit.newPhotos),
      this.photoStorage.uploadStepPhotos(author.id, id, edit.steps),
    ]);
    const cover = [...edit.keptPhotoUrls, ...added];
    await updateDoc(
      doc(this.firestore, 'recipes', id),
      toRecipeEditDocument(edit, author, { cover, steps }),
    );
  }

  async remove(id: RecipeId): Promise<void> {
    await updateDoc(doc(this.firestore, 'recipes', id), {
      removed: true,
      removedAt: serverTimestamp(),
    });
  }

  async addLike(id: RecipeId): Promise<void> {
    const batch = writeBatch(this.firestore);
    batch.set(this.reader.likeRef(id), { likedAt: serverTimestamp() });
    batch.update(doc(this.firestore, 'recipes', id), { likeCount: increment(1) });
    await batch.commit();
  }

  async removeLike(id: RecipeId): Promise<void> {
    const batch = writeBatch(this.firestore);
    batch.delete(this.reader.likeRef(id));
    batch.update(doc(this.firestore, 'recipes', id), { likeCount: increment(-1) });
    await batch.commit();
  }
}
