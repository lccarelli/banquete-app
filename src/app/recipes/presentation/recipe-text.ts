import { Ingredient } from '../domain/ingredient';
import { NewRecipe } from '../domain/new-recipe';
import { readIngredientLine } from './ingredient-line';
import { timesIn } from './kitchen-times';

type Section = 'intro' | 'ingredients' | 'steps';

export const INGREDIENT_HEADER = /^ingredientes?$/i;
export const STEP_HEADER =
  /^(preparaci[oó]n|procedimiento|pasos|elaboraci[oó]n|instrucciones|modo de preparaci[oó]n)$/i;
const BULLET = /^(?:[-*•·–]|\d{1,3} ?[.)-](?!\d))/;
const QUANTITY_START = /^(?:\d|½|¼|¾|una?\s|uno\s|medi[oa]\s|pizca)/i;
const YIELD = /\b(?:rinde|porciones|para):? ?(\d+)/i;
const TITLE_MAX_LENGTH = 55;
const SHORT_ITEM_WORDS = 4;
const INFINITIVE_ENDING = /(?:ar|er|ir)(?:l[oa]s?)?$/i;

const startsWithInfinitive = (line: string): boolean =>
  INFINITIVE_ENDING.test(line.split(/\s/, 1)[0].replace(/\P{L}/gu, ''));
const withoutTrailingColons = (line: string): string => {
  let end = line.length;
  while (end > 0 && (line[end - 1] === ':' || line[end - 1].trim() === '')) {
    end--;
  }
  return line.slice(0, end);
};
const headerOf = (line: string): string => withoutTrailingColons(line).replace(/^\W+/, '');
const withoutBullet = (line: string): string => line.replace(BULLET, '').trim();
const stepsOf = (line: string): string[] =>
  BULLET.test(line) ? [withoutBullet(line)] : line.split(/(?<=\.)\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/);
export const looksLikeIngredient = (line: string): boolean =>
  QUANTITY_START.test(withoutBullet(line)) || /(?:a gusto|c\/n)$/i.test(line);
const looksLikeItem = (line: string): boolean =>
  withoutBullet(line).split(/\s+/).length <= SHORT_ITEM_WORDS &&
  !/[.!?]$/.test(line) &&
  !startsWithInfinitive(withoutBullet(line));

export interface ReadRecipe extends NewRecipe {
  readonly minutes: number;
}

export function readRecipeText(text: string): ReadRecipe {
  let section: Section = 'intro';
  let title = '';
  const notes: string[] = [];
  const ingredients: Ingredient[] = [];
  const steps: { line: string; numbered: boolean }[] = [];
  const addStep = (line: string) => steps.push({ line, numbered: BULLET.test(line) });
  let servings: number | undefined;
  const addIngredient = (line: string) => {
    const ingredient = readIngredientLine(withoutBullet(line));
    if (ingredient) {
      ingredients.push(ingredient);
    }
  };

  for (const line of text.split(/\r?\n/).map((each) => each.trim())) {
    const header = headerOf(line);
    if (!header) {
      continue;
    }
    if (INGREDIENT_HEADER.test(header)) {
      section = 'ingredients';
    } else if (STEP_HEADER.test(header)) {
      section = 'steps';
    } else if (line.includes('|')) {
      notes.push(line);
      servings ??= YIELD.test(line) ? Number(YIELD.exec(line)?.[1]) : undefined;
    } else if (line.endsWith(':')) {
      continue;
    } else if (
      section !== 'steps' &&
      servings === undefined &&
      YIELD.test(line) &&
      !looksLikeIngredient(line)
    ) {
      servings = Number(YIELD.exec(line)?.[1]);
    } else if (section === 'steps') {
      addStep(line);
    } else if (section === 'ingredients' && (looksLikeIngredient(line) || looksLikeItem(line))) {
      addIngredient(line);
    } else if (section === 'ingredients') {
      section = 'steps';
      addStep(line);
    } else if (
      !title &&
      !ingredients.length &&
      line.length <= TITLE_MAX_LENGTH &&
      !looksLikeIngredient(line)
    ) {
      title = line;
    } else if (
      looksLikeIngredient(line) ||
      (ingredients.length && !steps.length && looksLikeItem(line))
    ) {
      addIngredient(line);
    } else if (ingredients.length) {
      addStep(line);
    } else {
      notes.push(line);
    }
  }

  const lastNumbered = steps.map((step) => step.numbered).lastIndexOf(true);
  const tail = lastNumbered >= 0 ? steps.splice(lastNumbered + 1) : [];
  const firstNumbered = steps.findIndex((step) => step.numbered);
  const lead = firstNumbered > 0 ? steps.splice(0, firstNumbered) : [];
  notes.push(...[...lead, ...tail].map((step) => step.line));
  const texts =
    steps.length === 1 ? stepsOf(steps[0].line) : steps.map((step) => withoutBullet(step.line));
  const minutes = texts.flatMap(timesIn).reduce((sum, each) => sum + each, 0);
  return {
    kind: 'recipe',
    title: title.slice(0, TITLE_MAX_LENGTH),
    note: notes.join('\n'),
    ingredients,
    steps: texts.map((text) => ({ text })),
    facts: {
      yield: servings ? { amount: servings, per: 'servings' } : undefined,
      preparationMinutes: minutes || undefined,
    },
    photos: [],
    minutes,
  };
}
