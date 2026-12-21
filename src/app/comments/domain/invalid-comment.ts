import { DomainError } from '@shared/domain/domain-error';

export class InvalidComment extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
