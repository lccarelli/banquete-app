import { DomainError } from '@shared/domain/domain-error';

export class UsernameTaken extends DomainError {
  constructor() {
    super('Ese nombre de usuario ya está en uso');
  }
}
