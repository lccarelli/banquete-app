import { RecipientSearch } from '../application/ports/recipient-search';
import { Recipient } from '../domain/recipient';

export class FixedRecipientSearch implements RecipientSearch {
  constructor(private readonly recipients: readonly Recipient[]) {}

  async byName(_text: string): Promise<Recipient[]> {
    return [...this.recipients];
  }
}
