import { DomainError } from '@shared/domain/domain-error';

export class InvalidCredentials extends DomainError {
  constructor() {
    super('El usuario o la clave no coinciden');
  }
}
