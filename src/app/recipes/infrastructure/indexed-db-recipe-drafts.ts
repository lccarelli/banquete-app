import { Injectable, inject } from '@angular/core';
import { FIREBASE_AUTH } from '@shared/infrastructure/firebase';
import { RecipeDrafts } from '../application/ports/recipe-drafts';
import { NewRecipe } from '../domain/new-recipe';

const DATABASE = 'banquete';
const STORE = 'recipe-drafts';

@Injectable()
export class IndexedDbRecipeDrafts implements RecipeDrafts {
  private readonly auth = inject(FIREBASE_AUTH);
  private database: Promise<IDBDatabase> | null = null;

  async load(): Promise<NewRecipe | null> {
    return (await this.request('readonly', (store) => store.get(this.key()))) ?? null;
  }

  async save(draft: NewRecipe): Promise<void> {
    await this.request('readwrite', (store) => store.put(draft, this.key()));
  }

  async discard(): Promise<void> {
    await this.request('readwrite', (store) => store.delete(this.key()));
  }

  private key(): string {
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
      const request = indexedDB.open(DATABASE, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(new Error('IndexedDB falló', { cause: request.error }));
    });
  }
}
