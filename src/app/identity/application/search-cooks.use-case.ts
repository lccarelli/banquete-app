import { Injectable, inject } from '@angular/core';
import { searchWords } from '@shared/domain/search-terms';
import { PublicProfile } from '../domain/cook';
import { CookSearch } from '../domain/cook-search';

@Injectable({ providedIn: 'root' })
export class SearchCooks {
  private readonly search = inject(CookSearch);

  async execute(text: string): Promise<PublicProfile[]> {
    const words = searchWords(text);
    return words.length ? this.search.byName(words) : [];
  }
}
