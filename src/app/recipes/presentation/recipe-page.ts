import { INGREDIENT_HEADER, ReadRecipe, readRecipeText, STEP_HEADER } from './recipe-text';

const NOISE = 'script, style, noscript, nav, header, footer, form, aside';
const BLOCKS = 'h1, h2, h3, h4, h5, h6, p, li, div, tr, section, article';
const NOTE_MAX_LENGTH = 2000;

const textOf = (element: Element | undefined): string =>
  element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

const headerOf = (element: Element): string => textOf(element).replace(/[:\s]+$/, '');

const follows = (earlier: Element, later: Element): boolean =>
  Boolean(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING);

export function readRecipePage(html: string, source: string): ReadRecipe | null {
  const page = new DOMParser().parseFromString(html, 'text/html');
  page.querySelectorAll(NOISE).forEach((element) => element.remove());
  const headings = [...page.querySelectorAll('h1, h2, h3, h4, h5, h6')];
  const start = headings.find((heading) => INGREDIENT_HEADER.test(headerOf(heading)));
  if (!start) {
    return null;
  }
  const steps = headings.find(
    (heading) => follows(start, heading) && STEP_HEADER.test(headerOf(heading)),
  );
  const end = headings.find(
    (heading) => steps && follows(steps, heading) && /^H[1-3]$/.test(heading.tagName),
  );
  page.querySelectorAll('br').forEach((element) => element.replaceWith('\n'));
  page.querySelectorAll(BLOCKS).forEach((element) => element.append('\n'));
  const range = page.createRange();
  range.setStartBefore(start);
  if (end) {
    range.setEndBefore(end);
  } else {
    range.setEndAfter(page.body.lastChild ?? start);
  }
  const recipe = readRecipeText(`${textOf(page.querySelector('h1') ?? undefined)}\n${range}`);
  const origin = `Receta de ${new URL(source).hostname.replace(/^www\./, '')}`;
  return {
    ...recipe,
    note: [recipe.note, origin].filter(Boolean).join('\n\n').slice(-NOTE_MAX_LENGTH),
  };
}
