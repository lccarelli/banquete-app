import { Timestamp } from 'firebase/firestore';
import { toComment } from './to-comment';

describe('toComment', () => {
  it('builds the comment and keeps when it was edited', () => {
    const comment = toComment('comment-1', 'recipe-1', {
      text: 'La probé',
      author: { id: 'cook-ana', username: 'ana.cocina', displayName: 'Ana' },
      writtenAt: Timestamp.fromDate(new Date('2026-12-20T10:00:00.000Z')),
      editedAt: Timestamp.fromDate(new Date('2026-12-20T11:00:00.000Z')),
    });

    expect(comment.recipeId).toBe('recipe-1');
    expect(comment.writtenAt.toISOString()).toBe('2026-12-20T10:00:00.000Z');
    expect(comment.editedAt?.toISOString()).toBe('2026-12-20T11:00:00.000Z');
  });
});
