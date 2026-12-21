import { aComment } from '../testing/a-comment';
import { CommentNotYours } from './comment-not-yours';
import { toCommentText } from './comment-text';
import { InvalidComment } from './invalid-comment';

const now = new Date('2026-12-21T12:00:00.000Z');

describe('Comment', () => {
  it('lets its author change the text and marks it as edited', () => {
    const edited = aComment().edit('  La probé con queso  ', 'cook-ana', now);

    expect(edited.text).toBe('La probé con queso');
    expect(edited.editedAt).toBe(now);
    expect(edited.writtenAt).toEqual(aComment().writtenAt);
  });

  it('is not marked as edited when the text stays the same', () => {
    const comment = aComment({ text: 'Riquísima' });

    expect(comment.edit(' Riquísima ', 'cook-ana', now)).toBe(comment);
  });

  it('cannot be edited by another cook', () => {
    expect(() => aComment().edit('Mía', 'cook-juan', now)).toThrow(CommentNotYours);
  });
});

describe('toCommentText', () => {
  it('requires from 1 to 500 characters once trimmed', () => {
    expect(() => toCommentText('   ')).toThrow(InvalidComment);
    expect(() => toCommentText('a'.repeat(501))).toThrow('hasta 500 caracteres');
    expect(toCommentText(` ${'a'.repeat(500)} `)).toHaveLength(500);
  });
});
