import { Ingredient } from '../domain/ingredient';
import { readIngredientLine } from './ingredient-line';
import { durationMinutes } from './kitchen-times';
import { ReadRecipe } from './recipe-text';

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : [value]);

const isRecipe = (item: Json): boolean => asList(item['@type']).includes('Recipe');

function nodesOf(value: unknown): Json[] {
  return asList(value)
    .filter(isObject)
    .flatMap((item) => [item, ...nodesOf(item['@graph'] ?? [])]);
}

function parsed(script: string): unknown {
  try {
    return JSON.parse(script);
  } catch {
    return null;
  }
}

function instructionTexts(value: unknown): string[] {
  return asList(value).flatMap((item) => {
    if (typeof item === 'string') {
      return item.split(/\n+/);
    }
    if (isObject(item) && item['itemListElement']) {
      return instructionTexts(item['itemListElement']);
    }
    return isObject(item) && typeof item['text'] === 'string' ? [item['text']] : [];
  });
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const cleanText = (value: string): string =>
  new DOMParser().parseFromString(value, 'text/html').body.textContent?.trim() ?? '';

export function readRecipeJsonLd(html: string, source: string): ReadRecipe | null {
  const page = new DOMParser().parseFromString(html, 'text/html');
  const recipe = [...page.querySelectorAll('script[type="application/ld+json"]')]
    .flatMap((script) => nodesOf(parsed(script.textContent ?? '')))
    .find(isRecipe);
  if (!recipe) {
    return null;
  }
  const ingredients = asList(recipe['recipeIngredient'])
    .map((line) => readIngredientLine(cleanText(text(line))))
    .filter((ingredient): ingredient is Ingredient => ingredient !== null);
  const steps = instructionTexts(recipe['recipeInstructions'])
    .map(cleanText)
    .filter((step) => step !== '');
  const minutes = durationMinutes(text(recipe['totalTime']) || text(recipe['cookTime'])) ?? 0;
  const servings = Number.parseInt(String(asList(recipe['recipeYield'])[0] ?? ''), 10);
  return {
    kind: 'recipe',
    title: cleanText(text(recipe['name'])).slice(0, 55),
    note: `Receta de ${new URL(source).hostname.replace(/^www\./, '')}`,
    ingredients,
    steps: steps.map((step) => ({ text: step })),
    facts: {
      yield: servings > 0 ? { amount: servings, per: 'servings' } : undefined,
      preparationMinutes: minutes || undefined,
    },
    photos: [],
    minutes,
  };
}
