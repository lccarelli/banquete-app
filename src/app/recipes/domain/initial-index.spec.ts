import { groupByInitial, initialOf } from './initial-index';

describe('initialOf', () => {
  it.each([
    ['Alfajores de maicena', 'A'],
    ['ñoquis del 29', 'Ñ'],
    ['Ñoquis del 29', 'Ñ'],
    ['Ónix de chocolate', 'O'],
    ['  empanadas', 'E'],
    ['3 leches', '#'],
    ['¡Flan!', '#'],
  ])('puts "%s" under %s', (title, letter) => {
    expect(initialOf(title)).toBe(letter);
  });
});

describe('groupByInitial', () => {
  it('groups titles by letter in Spanish alphabetical order', () => {
    const groups = groupByInitial(
      ['Torta de naranja', 'Asado', 'Ñoquis', 'Nuez', 'alfajores', 'Tarta de acelga', '3 leches'],
      (title) => title,
    );

    expect(groups).toEqual([
      { letter: 'A', items: ['alfajores', 'Asado'] },
      { letter: 'N', items: ['Nuez'] },
      { letter: 'Ñ', items: ['Ñoquis'] },
      { letter: 'T', items: ['Tarta de acelga', 'Torta de naranja'] },
      { letter: '#', items: ['3 leches'] },
    ]);
  });

  it('gives no groups when there is nothing saved', () => {
    expect(groupByInitial([], String)).toEqual([]);
  });
});
