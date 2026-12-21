import { DomainError } from '@shared/domain/domain-error';

export class CommentNotYours extends DomainError {
  constructor() {
    super('Solo podés editar tus comentarios');
  }
}
