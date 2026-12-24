import { InvalidShare } from './invalid-share';
import { MAX_RECIPIENTS, toShareRecipients } from './recipe-share';

describe('toShareRecipients', () => {
  it('keeps each recipient once', () => {
    expect(toShareRecipients('laura', ['ana', 'juan', 'ana'])).toEqual(['ana', 'juan']);
  });

  it('rejects sharing with nobody or with oneself', () => {
    expect(() => toShareRecipients('laura', [])).toThrow(InvalidShare);
    expect(() => toShareRecipients('laura', ['ana', 'laura'])).toThrow(InvalidShare);
  });

  it(`accepts up to ${MAX_RECIPIENTS} recipients`, () => {
    const many = Array.from({ length: MAX_RECIPIENTS + 1 }, (_, index) => `cook-${index}`);

    expect(toShareRecipients('laura', many.slice(1))).toHaveLength(MAX_RECIPIENTS);
    expect(() => toShareRecipients('laura', many)).toThrow(InvalidShare);
  });
});
