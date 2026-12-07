import { InvalidUsername } from './invalid-username';
import { toUsername } from './username';

describe('toUsername', () => {
  it('normalizes to lowercase without surrounding spaces', () => {
    expect(toUsername('  Laura_C ')).toBe('laura_c');
  });

  it.each(['ab', 'con espacio', 'ñandú', 'x'.repeat(31)])('rejects %s', (raw) => {
    expect(() => toUsername(raw)).toThrow(InvalidUsername);
  });
});
