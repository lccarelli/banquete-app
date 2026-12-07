import { DomainError } from '@shared/domain/domain-error';

export class WeakPassword extends DomainError {
  constructor() {
    super('La clave tiene que tener al menos 6 caracteres');
  }
}
