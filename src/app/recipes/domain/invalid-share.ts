import { DomainError } from '@shared/domain/domain-error';

export class InvalidShare extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
