import { Injectable, inject } from '@angular/core';
import { Cookbook, CookbookId } from '../domain/cookbook';
import { Cookbooks } from '../domain/cookbooks';
import { RecipeId } from '../domain/recipe';

@Injectable({ providedIn: 'root' })
export class GetMyCookbooks {
  private readonly cookbooks = inject(Cookbooks);

  execute(): Promise<Cookbook[]> {
    return this.cookbooks.mine();
  }

  containing(recipeId: RecipeId): Promise<CookbookId[]> {
    return this.cookbooks.containing(recipeId);
  }
}
