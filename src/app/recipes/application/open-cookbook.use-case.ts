import { Injectable, inject } from '@angular/core';
import { Cookbook, CookbookId } from '../domain/cookbook';
import { Cookbooks } from '../domain/cookbooks';
import { Recipe } from '../domain/recipe';

export interface OpenedCookbook {
  readonly cookbook: Cookbook;
  readonly recipes: readonly Recipe[];
}

@Injectable({ providedIn: 'root' })
export class OpenCookbook {
  private readonly cookbooks = inject(Cookbooks);

  async execute(id: CookbookId): Promise<OpenedCookbook | null> {
    const cookbook = await this.cookbooks.byId(id);
    return cookbook ? { cookbook, recipes: await this.cookbooks.recipesOf(id) } : null;
  }
}
