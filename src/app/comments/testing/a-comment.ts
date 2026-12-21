import { Comment, CommentId } from '../domain/comment';

export function aComment(overrides: { id?: string; text?: string } = {}): Comment {
  return new Comment(
    (overrides.id ?? 'comment-1') as CommentId,
    'recipe-1',
    { id: 'cook-ana', username: 'ana.cocina', displayName: 'Ana' },
    overrides.text ?? 'La hice el domingo',
    new Date('2026-12-20T10:00:00.000Z'),
    null,
  );
}
