import { Injectable, inject } from '@angular/core';
import { searchWords } from '@shared/domain/search-terms';
import { PublicProfile } from '../domain/cook';
import { CookSearch } from '../domain/cook-search';
import { CurrentSession } from './current-session';

@Injectable({ providedIn: 'root' })
export class SearchCooks {
  private readonly search = inject(CookSearch);
  private readonly session = inject(CurrentSession);

  async execute(text: string): Promise<PublicProfile[]> {
    const words = searchWords(text);
    if (!words.length) {
      return [];
    }
    const me = this.session.cook()?.id;
    return (await this.search.byName(words)).filter((cook) => cook.id !== me);
  }
}
