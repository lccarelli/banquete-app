export const INDEX_LETTERS = [...'ABCDEFGHIJKLMN', 'Ñ', ...'OPQRSTUVWXYZ', '#'] as const;

export type IndexLetter = (typeof INDEX_LETTERS)[number];

export interface InitialGroup<T> {
  readonly letter: IndexLetter;
  readonly items: readonly T[];
}

const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

export function initialOf(title: string): IndexLetter {
  const first = title.trim().charAt(0).toUpperCase();
  if (first === 'Ñ') {
    return 'Ñ';
  }
  const plain = first.normalize('NFD').replace(/\p{Diacritic}/gu, '');
  return (INDEX_LETTERS as readonly string[]).includes(plain) ? (plain as IndexLetter) : '#';
}

export function groupByInitial<T>(
  items: readonly T[],
  titleOf: (item: T) => string,
): InitialGroup<T>[] {
  const sorted = [...items].sort((a, b) => collator.compare(titleOf(a).trim(), titleOf(b).trim()));
  return INDEX_LETTERS.map((letter) => ({
    letter,
    items: sorted.filter((item) => initialOf(titleOf(item)) === letter),
  })).filter((group) => group.items.length > 0);
}
