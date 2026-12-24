import { Injectable, inject } from '@angular/core';
import { SharedRecipes } from '../domain/shared-recipes';

@Injectable({ providedIn: 'root' })
export class CountUnseenShares {
  private readonly shared = inject(SharedRecipes);

  execute(): Promise<number> {
    return this.shared.countUnseen();
  }
}
