import { DomainError } from '@shared/domain/domain-error';

export class InvalidUsername extends DomainError {
  constructor() {
    super('El usuario lleva de 3 a 30 letras minúsculas, números, puntos o guiones bajos');
  }
}
