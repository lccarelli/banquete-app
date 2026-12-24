import { Injectable, inject } from '@angular/core';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { refreshAuthors } from '@shared/infrastructure/current-authors';
import { FIREBASE_AUTH, FIRESTORE } from '@shared/infrastructure/firebase';
import { readSignedInAuthor, signedInCookId } from '@shared/infrastructure/signed-in-author';
import { News, recipientsOf } from '../domain/news';
import { Actor, Notification, NotificationKind } from '../domain/notification';
import { Notifications } from '../domain/notifications';

const LATEST = 30;

interface NotificationDocument {
  readonly kind: NotificationKind;
  readonly author: Actor;
  readonly recipeId: string;
  readonly recipeTitle: string;
  readonly commentId?: string;
  readonly createdAt: Timestamp;
  readonly read: boolean;
}

const idOf = (news: News, actorId: string) =>
  news.kind === 'comment'
    ? `comment_${news.commentId}`
    : `${news.kind}_${news.recipeId}_${actorId}`;

@Injectable()
export class FirestoreNotifications implements Notifications {
  private readonly firestore = inject(FIRESTORE);
  private readonly auth = inject(FIREBASE_AUTH);

  async send(news: News): Promise<void> {
    const author = await readSignedInAuthor(this.firestore, this.auth);
    const recipe = (await getDoc(doc(this.firestore, 'recipes', news.recipeId))).data();
    if (!recipe) {
      return;
    }
    const notification = {
      kind: news.kind,
      author,
      recipeId: news.recipeId,
      recipeTitle: recipe['title'],
      ...(news.commentId ? { commentId: news.commentId } : {}),
      createdAt: serverTimestamp(),
      read: false,
    };
    await Promise.all(
      recipientsOf(news, author.id, recipe['author'].id).map((recipientId) =>
        setDoc(this.inboxOf(recipientId, idOf(news, author.id)), notification),
      ),
    );
  }

  async latest(): Promise<Notification[]> {
    const { docs } = await getDocs(
      query(this.inbox(), orderBy('createdAt', 'desc'), limit(LATEST)),
    );
    const documents = await refreshAuthors(
      this.firestore,
      docs.map((snapshot) => snapshot.data() as NotificationDocument),
    );
    return documents.map((document, index) => ({
      id: docs[index].id,
      kind: document.kind,
      actor: document.author,
      recipe: { id: document.recipeId, title: document.recipeTitle },
      createdAt: document.createdAt?.toDate() ?? new Date(),
      read: document.read,
    }));
  }

  watchUnread(onCount: (unread: number) => void): () => void {
    return onSnapshot(
      query(this.inbox(), where('read', '==', false)),
      (snapshot) => onCount(snapshot.size),
      () => onCount(0),
    );
  }

  async markRead(id: string): Promise<void> {
    await updateDoc(doc(this.inbox(), id), { read: true });
  }

  async markAllRead(): Promise<void> {
    const { docs } = await getDocs(query(this.inbox(), where('read', '==', false)));
    await Promise.all(docs.map((snapshot) => updateDoc(snapshot.ref, { read: true })));
  }

  async remove(id: string): Promise<void> {
    await deleteDoc(doc(this.inbox(), id));
  }

  private inbox() {
    return collection(this.firestore, 'cooks', signedInCookId(this.auth), 'notifications');
  }

  private inboxOf(cookId: string, id: string) {
    return doc(this.firestore, 'cooks', cookId, 'notifications', id);
  }
}
