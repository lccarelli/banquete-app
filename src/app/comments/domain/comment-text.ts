import { InvalidComment } from './invalid-comment';

export const COMMENT_MAX_LENGTH = 500;

export function toCommentText(raw: string): string {
  const text = raw.trim();
  if (text.length === 0) {
    throw new InvalidComment('Escribí algo antes de enviar');
  }
  if (text.length > COMMENT_MAX_LENGTH) {
    throw new InvalidComment(`Un comentario lleva hasta ${COMMENT_MAX_LENGTH} caracteres`);
  }
  return text;
}
