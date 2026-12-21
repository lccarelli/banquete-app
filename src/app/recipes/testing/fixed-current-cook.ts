import { CurrentCook } from '../application/ports/current-cook';
import { Remover } from '../domain/remover';

export class FixedCurrentCook implements CurrentCook {
  constructor(private readonly remover: Remover | null) {}

  async asRemover(): Promise<Remover | null> {
    return this.remover;
  }
}
