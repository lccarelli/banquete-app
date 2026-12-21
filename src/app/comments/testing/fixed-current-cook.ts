import { CurrentCook } from '../application/ports/current-cook';

export class FixedCurrentCook implements CurrentCook {
  constructor(private readonly cookId: string | null) {}

  id(): string | null {
    return this.cookId;
  }
}
