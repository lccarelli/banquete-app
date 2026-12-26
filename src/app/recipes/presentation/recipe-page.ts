import { looksLikeIngredient, ReadRecipe, readRecipeText } from './recipe-text';

const NOISE = 'script, style, noscript, svg, nav, header, footer, form, aside';
const BLOCKS = 'h1, h2, h3, h4, h5, h6, p, li, div, tr, section, article';
const HEADING_MARK = '\u0002';
const INGREDIENTS_START = /^ingredientes?\b/i;
const STEPS_START =
  /(?:^(?:preparaci[oó]n|procedimiento|pasos|elaboraci[oó]n|instrucciones|modo de preparaci[oó]n)\b)|(?:paso a paso)/i;
const TITLE_MAX_LENGTH = 55;
const NOTE_MAX_LENGTH = 2000;
const INGREDIENT_LOOKAHEAD = 3;

const plain = (line: string): string => line.replace(HEADING_MARK, '').trim();

function pageLines(html: string): { lines: string[]; title: string } {
  const page = new DOMParser().parseFromString(html, 'text/html');
  page.querySelectorAll(NOISE).forEach((element) => element.remove());
  const title = page.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  page.querySelectorAll('br').forEach((element) => element.replaceWith('\n'));
  page
    .querySelectorAll('h1, h2, h3, h4, h5, h6')
    .forEach((heading) => heading.prepend(`\n${HEADING_MARK}`));
  page.querySelectorAll(BLOCKS).forEach((element) => element.append('\n'));
  const lines = (page.body.textContent ?? '')
    .split('\n')
    .map((line) => line.replace(/[ \t\u00a0]+/g, ' ').trim())
    .filter((line) => plain(line) !== '');
  return { lines, title: title.split(/:\s| [|–-] /)[0].slice(0, TITLE_MAX_LENGTH) };
}

export function readRecipePage(html: string, source: string): ReadRecipe | null {
  const { lines, title } = pageLines(html);
  const start = lines.findIndex(
    (line, index) =>
      INGREDIENTS_START.test(plain(line)) &&
      lines
        .slice(index + 1, index + 1 + INGREDIENT_LOOKAHEAD)
        .some((next) => looksLikeIngredient(plain(next))),
  );
  const steps = lines.findIndex((line, index) => index > start && STEPS_START.test(plain(line)));
  if (start < 0 || steps < 0) {
    return null;
  }
  const end = lines.findIndex((line, index) => index > steps && line.startsWith(HEADING_MARK));
  const text = [
    title,
    'Ingredientes',
    ...lines.slice(start + 1, steps),
    'Preparación',
    ...lines.slice(steps + 1, end < 0 ? undefined : end),
  ].map(plain);
  const recipe = readRecipeText(text.join('\n'));
  const origin = `Receta de ${new URL(source).hostname.replace(/^www\./, '')}`;
  return {
    ...recipe,
    title,
    note: [recipe.note, origin].filter(Boolean).join('\n\n').slice(-NOTE_MAX_LENGTH),
  };
}
