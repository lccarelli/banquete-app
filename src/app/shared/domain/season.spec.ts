import { seasonOn } from './season';
import { CHRISTMAS, SEASONS } from './seasons';

const on = (year: number, month: number, day: number) => new Date(year, month - 1, day);

describe('seasonOn', () => {
  it('finds Christmas from December 15 to January 4, across the new year', () => {
    expect(seasonOn(on(2026, 12, 15), SEASONS)).toBe(CHRISTMAS);
    expect(seasonOn(on(2026, 12, 25), SEASONS)).toBe(CHRISTMAS);
    expect(seasonOn(on(2027, 1, 4), SEASONS)).toBe(CHRISTMAS);
  });

  it('finds no season outside those days', () => {
    expect(seasonOn(on(2026, 12, 14), SEASONS)).toBeNull();
    expect(seasonOn(on(2027, 1, 5), SEASONS)).toBeNull();
    expect(seasonOn(on(2027, 7, 9), SEASONS)).toBeNull();
  });

  it('handles a season inside one year', () => {
    const easter = { ...CHRISTMAS, startsOn: { month: 3, day: 28 }, endsOn: { month: 4, day: 5 } };

    expect(seasonOn(on(2027, 4, 1), [easter])).toBe(easter);
    expect(seasonOn(on(2027, 4, 6), [easter])).toBeNull();
  });
});
