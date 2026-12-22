import { matchesAll, searchPrefixes, searchWords } from './search-terms';

describe('search terms', () => {
  it('splits text into lowercase words without accents', () => {
    expect(searchWords('  Ñoquis del 29, ¡CASEROS! ')).toEqual(['noquis', 'del', '29', 'caseros']);
  });

  it('indexes every prefix of every word once', () => {
    expect(searchPrefixes(['Tarta de té'])).toEqual([
      't',
      'ta',
      'tar',
      'tart',
      'tarta',
      'd',
      'de',
      'te',
    ]);
  });

  it('finds a title by the start of any of its words', () => {
    const prefixes = searchPrefixes(['Tarta de acelga']);

    expect(matchesAll(searchWords('ACEL'), prefixes)).toBe(true);
    expect(matchesAll(searchWords('tarta acel'), prefixes)).toBe(true);
    expect(matchesAll(searchWords('tarta queso'), prefixes)).toBe(false);
    expect(matchesAll(searchWords('celga'), prefixes)).toBe(false);
  });

  it('keeps the index bounded', () => {
    const long = Array.from({ length: 30 }, (_, index) => `palabra${index}larguisima`).join(' ');

    expect(searchPrefixes([long]).length).toBeLessThanOrEqual(200);
    expect(searchWords('x'.repeat(40))[0]).toHaveLength(20);
  });
});
