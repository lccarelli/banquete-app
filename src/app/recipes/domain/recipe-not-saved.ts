import { DomainError } from '@shared/domain/domain-error';

export class RecipeNotSaved extends DomainError {
  constructor() {
    super('Esta receta no está entre tus guardadas');
  }
}
