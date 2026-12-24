import { DomainError } from '@shared/domain/domain-error';

export class CookNotFound extends DomainError {
  constructor() {
    super('No encontramos este perfil');
  }
}
