import { DomainError } from '@shared/domain/domain-error';

export class InvalidCredentials extends DomainError {
  constructor() {
    super('El correo o la clave no coinciden');
  }
}
