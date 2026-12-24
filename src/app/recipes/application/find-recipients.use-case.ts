import { Injectable, inject } from '@angular/core';
import { Recipient } from '../domain/recipient';
import { CurrentCook } from './ports/current-cook';
import { RecipientSearch } from './ports/recipient-search';

@Injectable({ providedIn: 'root' })
export class FindRecipients {
  private readonly search = inject(RecipientSearch);
  private readonly currentCook = inject(CurrentCook);

  async execute(text: string): Promise<Recipient[]> {
    const [me, found] = await Promise.all([this.currentCook.asRemover(), this.search.byName(text)]);
    return found.filter((recipient) => recipient.id !== me?.id);
  }
}
