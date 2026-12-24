const MAX_PREFIX_LENGTH = 20;
export const MAX_SEARCH_PREFIXES = 200;

export function searchWords(text: string): string[] {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 0)
    .map((word) => word.slice(0, MAX_PREFIX_LENGTH));
}

export function searchPrefixes(texts: readonly string[]): string[] {
  const prefixes = new Set<string>();
  texts.flatMap(searchWords).forEach((word) => {
    for (let length = 1; length <= word.length; length++) {
      prefixes.add(word.slice(0, length));
    }
  });
  return [...prefixes].slice(0, MAX_SEARCH_PREFIXES);
}

export function matchesAll(words: readonly string[], prefixes: readonly string[]): boolean {
  return words.every((word) => prefixes.includes(word));
}
