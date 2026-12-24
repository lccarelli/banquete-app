import { Recipient } from '../../domain/recipient';

export abstract class RecipientSearch {
  abstract byName(text: string): Promise<Recipient[]>;
}
