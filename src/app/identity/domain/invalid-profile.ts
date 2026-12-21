import { DomainError } from '@shared/domain/domain-error';

export class InvalidProfile extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
