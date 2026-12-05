import { DomainError } from '@shared/domain/domain-error';

export class RecipeNotLiked extends DomainError {
  constructor() {
    super('Todavía no le diste me gusta a esta receta');
  }
}
