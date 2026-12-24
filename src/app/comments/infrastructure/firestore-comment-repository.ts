import { Injectable, inject } from '@angular/core';
import {
  QueryDocumentSnapshot,
  collection,
  doc,
  getCountFromServer,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { refreshAuthors } from '@shared/infrastructure/current-authors';
import { readSignedInAuthor } from '@shared/infrastructure/signed-in-author';
import { Comment, CommentId } from '../domain/comment';
import { CommentCursor, CommentPage } from '../domain/comment-page';
import { CommentRepository } from '../domain/comment-repository';
import { CommentDocument } from './comment-document';
import { toComment } from './to-comment';

const PAGE_SIZE = 10;

@Injectable()
export class FirestoreCommentRepository implements CommentRepository {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);

  async findPage(recipeId: string, after: CommentCursor | null): Promise<CommentPage> {
    const cursor = after ? [startAfter(after as unknown as QueryDocumentSnapshot)] : [];
    const pageQuery = query(
      this.commentsOf(recipeId),
      orderBy('writtenAt', 'desc'),
      ...cursor,
      limit(PAGE_SIZE + 1),
    );
    const { docs } = await getDocs(pageQuery);
    const pageDocs = docs.slice(0, PAGE_SIZE);
    const documents = await refreshAuthors(
      this.firestore,
      pageDocs.map((snapshot) => snapshot.data() as CommentDocument),
    );
    return {
      comments: pageDocs.map((snapshot, index) =>
        toComment(snapshot.id, recipeId, documents[index]),
      ),
      next: docs.length > PAGE_SIZE ? (pageDocs.at(-1) as unknown as CommentCursor) : null,
    };
  }

  async count(recipeId: string): Promise<number> {
    return (await getCountFromServer(this.commentsOf(recipeId))).data().count;
  }

  async add(recipeId: string, text: string): Promise<Comment> {
    const author = await readSignedInAuthor(this.firestore, this.auth);
    const reference = doc(this.commentsOf(recipeId));
    const batch = writeBatch(this.firestore);
    batch.set(reference, { text, author, writtenAt: serverTimestamp() });
    batch.update(doc(this.firestore, 'recipes', recipeId), {
      commentCount: increment(1),
      lastCommentId: reference.id,
    });
    await batch.commit();
    const [written] = await refreshAuthors(this.firestore, [{ author }]);
    return new Comment(reference.id as CommentId, recipeId, written.author, text, new Date(), null);
  }

  async update(comment: Comment): Promise<void> {
    await updateDoc(doc(this.commentsOf(comment.recipeId), comment.id), {
      text: comment.text,
      editedAt: serverTimestamp(),
    });
  }

  private commentsOf(recipeId: string) {
    return collection(this.firestore, 'recipes', recipeId, 'comments');
  }
}
