import { DomainError } from '@shared/domain/domain-error';

export class InvalidCookbook extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
