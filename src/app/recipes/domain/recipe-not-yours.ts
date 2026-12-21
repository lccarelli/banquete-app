import { DomainError } from '@shared/domain/domain-error';

export class RecipeNotYours extends DomainError {
  constructor() {
    super('Solo podés borrar tus recetas');
  }
}
