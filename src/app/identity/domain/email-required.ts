import { DomainError } from '@shared/domain/domain-error';

export class EmailRequired extends DomainError {
  constructor() {
    super('Por ahora se ingresa con el correo');
  }
}
