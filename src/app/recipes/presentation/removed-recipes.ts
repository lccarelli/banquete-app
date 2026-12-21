import { Injectable, signal } from '@angular/core';
import { RecipeId } from '../domain/recipe';

@Injectable({ providedIn: 'root' })
export class RemovedRecipes {
  private readonly ids = signal<ReadonlySet<RecipeId>>(new Set());

  has(id: RecipeId): boolean {
    return this.ids().has(id);
  }

  add(id: RecipeId): void {
    this.ids.update((ids) => new Set([...ids, id]));
  }
}
