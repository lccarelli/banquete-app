import { Injectable, inject } from '@angular/core';
import { FIREBASE_AUTH } from '@shared/infrastructure/firebase';
import { RecipeDrafts } from '../application/ports/recipe-drafts';
import { NewRecipe } from '../domain/new-recipe';

const DATABASE = 'banquete';
const STORE = 'recipe-drafts';
const VERSION = 2;

@Injectable()
export class IndexedDbRecipeDrafts implements RecipeDrafts {
  private readonly auth = inject(FIREBASE_AUTH);
  private database: Promise<IDBDatabase> | null = null;

  async load(): Promise<NewRecipe | null> {
    const key = await this.key();
    return (await this.request('readonly', (store) => store.get(key))) ?? null;
  }

  async save(draft: NewRecipe): Promise<void> {
    const key = await this.key();
    await this.request('readwrite', (store) => store.put(draft, key));
  }

  async discard(): Promise<void> {
    const key = await this.key();
    await this.request('readwrite', (store) => store.delete(key));
  }

  private async key(): Promise<string> {
    await this.auth.authStateReady();
    return this.auth.currentUser?.uid ?? 'guest';
  }

  private async request<T>(
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const database = await (this.database ??= this.open());
    return new Promise((resolve, reject) => {
      const request = operation(database.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('IndexedDB falló', { cause: request.error }));
    });
  }

  private open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE, VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) {
          request.result.createObjectStore(STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('IndexedDB falló', { cause: request.error }));
    });
  }
}
