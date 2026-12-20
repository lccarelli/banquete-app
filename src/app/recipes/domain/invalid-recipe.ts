import { DomainError } from '@shared/domain/domain-error';

export class InvalidRecipe extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
