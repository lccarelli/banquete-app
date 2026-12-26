import { toCookbookDraft } from './cookbook';
import { InvalidCookbook } from './invalid-cookbook';

describe('toCookbookDraft', () => {
  it('keeps a trimmed name and purpose', () => {
    expect(toCookbookDraft('  Fiestas 2026 ', ' Para el 24 y el 31 ')).toEqual({
      name: 'Fiestas 2026',
      about: 'Para el 24 y el 31',
    });
  });

  it('asks for a name', () => {
    expect(() => toCookbookDraft('   ', '')).toThrow(InvalidCookbook);
  });

  it('limits the name and the purpose', () => {
    expect(() => toCookbookDraft('a'.repeat(61), '')).toThrow(InvalidCookbook);
    expect(() => toCookbookDraft('Fiestas', 'a'.repeat(201))).toThrow(InvalidCookbook);
  });
});
