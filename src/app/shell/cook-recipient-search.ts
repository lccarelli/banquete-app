import { Injectable, inject } from '@angular/core';
import { SearchCooks } from '@identity/application/search-cooks.use-case';
import { RecipientSearch } from '@recipes/application/ports/recipient-search';
import { Recipient } from '@recipes/domain/recipient';

@Injectable()
export class CookRecipientSearch implements RecipientSearch {
  private readonly searchCooks = inject(SearchCooks);

  byName(text: string): Promise<Recipient[]> {
    return this.searchCooks.execute(text);
  }
}
