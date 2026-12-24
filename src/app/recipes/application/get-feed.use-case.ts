import { Injectable, inject } from '@angular/core';
import { RecipePage } from '../domain/recipe-page';
import { RecipeRepository } from '../domain/recipe-repository';
import { GetFeedQuery } from './get-feed.query';

@Injectable({ providedIn: 'root' })
export class GetFeed {
  private readonly recipes = inject(RecipeRepository);

  execute(query: GetFeedQuery): Promise<RecipePage> {
    return this.recipes.findFeedPage({ order: query.order, kind: query.kind }, query.after);
  }
}
