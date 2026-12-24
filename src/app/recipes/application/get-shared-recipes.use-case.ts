import { Injectable, inject } from '@angular/core';
import { FeedCursor } from '../domain/recipe-page';
import { SharedRecipePage } from '../domain/shared-recipe';
import { SharedRecipes } from '../domain/shared-recipes';

@Injectable({ providedIn: 'root' })
export class GetSharedRecipes {
  private readonly shared = inject(SharedRecipes);

  execute(after: FeedCursor | null): Promise<SharedRecipePage> {
    return this.shared.findPage(after);
  }
}
