import { DomainError } from '@shared/domain/domain-error';

export class RecipeNotFound extends DomainError {
  constructor() {
    super('Esta receta ya no está');
  }
}
