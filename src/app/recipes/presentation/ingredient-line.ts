import { Ingredient } from '../domain/ingredient';
import { MeasureUnit } from '../domain/measure-unit';

const UNIT_WORDS: Record<string, MeasureUnit> = {
  g: 'g',
  gr: 'g',
  grs: 'g',
  gramo: 'g',
  gramos: 'g',
  kg: 'kg',
  kilo: 'kg',
  kilos: 'kg',
  kilogramo: 'kg',
  kilogramos: 'kg',
  ml: 'ml',
  cc: 'ml',
  mililitro: 'ml',
  mililitros: 'ml',
  l: 'l',
  lt: 'l',
  litro: 'l',
  litros: 'l',
  taza: 'cup',
  tazas: 'cup',
  cda: 'tablespoon',
  cdas: 'tablespoon',
  cucharada: 'tablespoon',
  cucharadas: 'tablespoon',
  cdta: 'teaspoon',
  cdtas: 'teaspoon',
  cdita: 'teaspoon',
  cditas: 'teaspoon',
  cucharadita: 'teaspoon',
  cucharaditas: 'teaspoon',
  pizca: 'pinch',
  pizcas: 'pinch',
  u: 'unit',
  unidad: 'unit',
  unidades: 'unit',
};

const NUMBER_WORDS: Record<string, number> = { un: 1, una: 1, uno: 1, medio: 0.5, media: 0.5 };
const VULGAR_FRACTIONS: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
const TO_TASTE = /(?:a gusto|c\/n|cantidad necesaria)$/i;

const SINGULAR: Partial<Record<MeasureUnit, string>> = {
  cup: 'taza',
  tablespoon: 'cucharada',
  teaspoon: 'cucharadita',
  pinch: 'pizca',
};

function readNumber(word: string): number | null {
  if (word in NUMBER_WORDS) {
    return NUMBER_WORDS[word];
  }
  if (word in VULGAR_FRACTIONS) {
    return VULGAR_FRACTIONS[word];
  }
  const fraction = /^(\d+)\/(\d+)$/.exec(word);
  if (fraction) {
    return Number(fraction[2]) > 0 ? Number(fraction[1]) / Number(fraction[2]) : null;
  }
  return /^\d+([.,]\d+)?$/.test(word) ? Number(word.replace(',', '.')) : null;
}

function readQuantity(words: string[]): { quantity: number; used: number } | null {
  const first = readNumber(words[0]?.toLowerCase() ?? '');
  if (first === null) {
    return null;
  }
  const second = /^\d+\/\d+$/.test(words[1] ?? '') ? readNumber(words[1]) : null;
  const quantity = second !== null && Number.isInteger(first) ? first + second : first;
  return { quantity: Math.round(quantity * 100) / 100, used: second === null ? 1 : 2 };
}

export function readIngredientLine(line: string): Ingredient | null {
  const text = line.trim().replace(/\s+/g, ' ');
  if (text === '') {
    return null;
  }
  if (TO_TASTE.test(text)) {
    return { name: text.replace(TO_TASTE, '').trim(), unit: 'to-taste' };
  }
  const words = text.split(' ');
  const read = readQuantity(words);
  if (read === null) {
    return { name: text, unit: 'to-taste' };
  }
  let rest = words.slice(read.used);
  const unit = UNIT_WORDS[rest[0]?.toLowerCase().replace(/\.$/, '') ?? ''];
  if (unit) {
    rest = rest.slice(1);
  }
  if (rest[0]?.toLowerCase() === 'de') {
    rest = rest.slice(1);
  }
  return { name: rest.join(' '), quantity: read.quantity, unit: unit ?? 'unit' };
}

export function quantityText(quantity: number): string {
  return String(quantity).replace('.', ',');
}

export function measureText({ quantity, unit }: Ingredient): string {
  if (unit === 'to-taste' || quantity === undefined) {
    return 'a gusto';
  }
  if (unit === 'unit') {
    return quantityText(quantity);
  }
  const word = SINGULAR[unit];
  const name = word ? (quantity > 1 ? `${word}s` : word) : unit;
  return `${quantityText(quantity)} ${name}`;
}

export function writeIngredientLine(ingredient: Ingredient): string {
  if (ingredient.unit === 'to-taste') {
    return `${ingredient.name} a gusto`;
  }
  const measure = measureText(ingredient);
  return ingredient.unit === 'unit'
    ? `${measure} ${ingredient.name}`
    : `${measure} de ${ingredient.name}`;
}
