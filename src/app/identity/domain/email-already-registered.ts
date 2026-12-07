import { DomainError } from '@shared/domain/domain-error';

export class EmailAlreadyRegistered extends DomainError {
  constructor() {
    super('Ya hay una cuenta con ese correo');
  }
}
