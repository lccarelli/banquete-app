import { DomainError } from '@shared/domain/domain-error';

export class RecipeAlreadyLiked extends DomainError {
  constructor() {
    super('Ya le diste me gusta a esta receta');
  }
}
