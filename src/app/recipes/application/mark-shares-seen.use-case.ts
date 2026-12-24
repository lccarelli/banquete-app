import { Injectable, inject } from '@angular/core';
import { SharedRecipes } from '../domain/shared-recipes';

@Injectable({ providedIn: 'root' })
export class MarkSharesSeen {
  private readonly shared = inject(SharedRecipes);

  execute(): Promise<void> {
    return this.shared.markAllSeen();
  }
}
