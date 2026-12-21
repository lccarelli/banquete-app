import { DomainError } from '@shared/domain/domain-error';

export class RecipeAlreadySaved extends DomainError {
  constructor() {
    super('Ya guardaste esta receta');
  }
}
