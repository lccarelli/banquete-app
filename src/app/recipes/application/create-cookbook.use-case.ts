import { Injectable, inject } from '@angular/core';
import { CookbookId, toCookbookDraft } from '../domain/cookbook';
import { Cookbooks } from '../domain/cookbooks';

@Injectable({ providedIn: 'root' })
export class CreateCookbook {
  private readonly cookbooks = inject(Cookbooks);

  async execute(command: { readonly name: string; readonly about: string }): Promise<CookbookId> {
    return this.cookbooks.create(toCookbookDraft(command.name, command.about));
  }
}
